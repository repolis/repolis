use bevy::prelude::*;
use bevy::shape::{Aabb3d, RayCast3d};

use crate::appearance::Appearance;
use crate::arcs::{smoothstep, Bundled, ShowLinks, ShownKinds};
use crate::camera::CityCamera;
use crate::events::*;
use crate::layout::{Bundle, Link, LinkKinds};
use crate::CityIndex;

#[derive(Component)]
pub struct Pickable {
    pub target: Target,
    pub min: Vec3,
    pub max: Vec3,
}

const CLICK_SLOP_PX: f32 = 5.0;
/// Arcs are a few pixels wide, so a hit needs some slack around them.
const LINK_PICK_PX: f32 = 7.0;
const PICK_AS_BAND_FROM: f32 = 0.5;

/// What the cursor was over last frame, so hover is only reported on change.
#[derive(Resource, Default)]
pub struct Hovered(pub Option<Target>);

#[derive(Clone, Copy, PartialEq)]
pub(crate) struct PickInputs {
    cursor: Option<Vec2>,
    camera: GlobalTransform,
}

#[allow(clippy::too_many_arguments)]
pub(crate) fn picking_system(
    windows: Query<&Window>,
    camera_q: Query<(&Camera, &GlobalTransform), With<CityCamera>>,
    mut city_cam: Query<&mut CityCamera>,
    pickables: Query<&Pickable>,
    mut hovered: ResMut<Hovered>,
    mouse: Res<ButtonInput<MouseButton>>,
    keys: Res<ButtonInput<KeyCode>>,
    index: Res<CityIndex>,
    show: Res<ShowLinks>,
    kinds: Res<ShownKinds>,
    bundled: Res<Bundled>,
    look: Res<Appearance>,
    new_city: Query<(), Added<Pickable>>,
    mut pressed_at: Local<Option<Vec2>>,
    mut last_inputs: Local<Option<PickInputs>>,
) {
    if keys.just_pressed(KeyCode::Escape) {
        dispatch_select(None);
    }
    let (Ok(window), Ok((camera, cam_tf))) = (windows.single(), camera_q.single()) else {
        return;
    };

    let cursor = window.cursor_position();
    let inputs = PickInputs {
        cursor,
        camera: *cam_tf,
    };
    // Projecting every visible arc is the costly part, so a still frame skips it.
    let arcs_changed = index.bundling_moved
        || show.is_changed()
        || kinds.is_changed()
        || bundled.is_changed()
        || look.is_changed()
        || !new_city.is_empty();
    let clicking = mouse.just_pressed(MouseButton::Left) || mouse.just_released(MouseButton::Left);
    if *last_inputs == Some(inputs) && !arcs_changed && !clicking {
        return;
    }
    *last_inputs = Some(inputs);
    let object = cursor
        .and_then(|cursor| camera.viewport_to_world(cam_tf, cursor).ok())
        .and_then(|ray| nearest(ray, &pickables));
    let arcs = ArcView {
        camera,
        cam_tf,
        show_all: show.0,
        bundled: bundled.0,
        kinds: kinds.0,
        index: &index,
    };
    let link = cursor.and_then(|cursor| arcs.nearest(cursor));
    // An arc floats above the city, so it wins wherever it is nearer the eye.
    let hit = match (object, link) {
        (Some((t, _)), Some(l)) if l.depth < t => Hit::Arc(l.target),
        (None, Some(l)) => Hit::Arc(l.target),
        (Some((_, p)), _) => Hit::Object(p),
        (None, None) => Hit::Nothing,
    };
    let target = hit.target();

    if target != hovered.0 {
        hovered.0 = target;
        dispatch_hover(target);
    }

    if mouse.just_pressed(MouseButton::Left) {
        *pressed_at = cursor;
    }
    let clicked = mouse.just_released(MouseButton::Left)
        && matches!((pressed_at.take(), cursor), (Some(down), Some(up)) if down.distance(up) < CLICK_SLOP_PX);
    if clicked {
        // Only objects are framed: flying to an arc's midpoint loses both ends.
        if let (Hit::Object(p), Ok(mut cam)) = (hit, city_cam.single_mut()) {
            frame(&mut cam, p);
        }
        dispatch_select(target);
    }
}

/// The first box the ray enters. Buildings stand on their district's slab, so
/// a building under the cursor is always nearer than the ground beneath it.
fn nearest<'a>(ray: Ray3d, pickables: &'a Query<&Pickable>) -> Option<(f32, &'a Pickable)> {
    let cast = RayCast3d::from_ray(ray, f32::MAX);
    pickables
        .iter()
        .filter_map(|p| {
            let aabb = Aabb3d {
                min: p.min.into(),
                max: p.max.into(),
            };
            cast.aabb_intersection_at(&aabb).map(|t| (t, p))
        })
        .min_by(|a, b| a.0.total_cmp(&b.0))
}

#[derive(Clone, Copy)]
enum Hit<'a> {
    Object(&'a Pickable),
    Arc(Target),
    Nothing,
}

impl Hit<'_> {
    fn target(self) -> Option<Target> {
        match self {
            Hit::Object(p) => Some(p.target),
            Hit::Arc(target) => Some(target),
            Hit::Nothing => None,
        }
    }
}

struct LinkHit {
    target: Target,
    pixels: f32,
    depth: f32,
}

/// Only arcs the user can see are pickable.
struct ArcView<'a> {
    camera: &'a Camera,
    cam_tf: &'a GlobalTransform,
    show_all: bool,
    bundled: bool,
    kinds: LinkKinds,
    index: &'a CityIndex,
}

impl ArcView<'_> {
    /// An arc mostly gathered into its band is picked as the band instead.
    fn visible(&self, i: usize, link: &Link) -> bool {
        let shown = self.show_all || self.index.highlighted.contains(&(link.source, link.target));
        shown && link.style(self.kinds).is_some() && self.index.bundling[i] < PICK_AS_BAND_FROM
    }

    fn bundles(&self) -> &[Bundle] {
        if self.show_all && self.bundled {
            &self.index.bundles
        } else {
            &[]
        }
    }

    fn nearest(&self, cursor: Vec2) -> Option<LinkHit> {
        let links = self
            .index
            .links
            .iter()
            .enumerate()
            .filter(|(i, l)| self.visible(*i, l));
        let bundles = self
            .bundles()
            .iter()
            .filter(|b| b.style(self.kinds).is_some());
        links
            .filter_map(|(i, l)| {
                let now = l.points_at(smoothstep(self.index.bundling[i]));
                let target = Target::Link {
                    first_building: l.source,
                    second_building: l.target,
                };
                self.hit(&now, cursor, target)
            })
            .chain(bundles.filter_map(|b| {
                let target = Target::Bundle {
                    first_district: b.first_district,
                    second_district: b.second_district,
                };
                self.hit(&b.points, cursor, target)
            }))
            .min_by(|a, b| {
                a.pixels
                    .total_cmp(&b.pixels)
                    .then(a.depth.total_cmp(&b.depth))
            })
    }

    /// The arc is a polyline, so the closest point on each projected segment decides.
    fn hit(&self, points: &[Vec3], cursor: Vec2, target: Target) -> Option<LinkHit> {
        let eye = self.cam_tf.translation();
        let mut best: Option<LinkHit> = None;
        let mut previous: Option<Projected> = None;
        for &world in points {
            let current = Projected {
                world,
                screen: self.camera.world_to_viewport(self.cam_tf, world).ok(),
            };
            let candidate = previous.and_then(|start| segment_hit(start, current, cursor, eye));
            if let Some(hit) = candidate {
                if best.as_ref().is_none_or(|b| hit.pixels < b.pixels) {
                    best = Some(LinkHit {
                        target,
                        pixels: hit.pixels,
                        depth: hit.depth,
                    });
                }
            }
            previous = Some(current);
        }
        best
    }
}

#[derive(Clone, Copy)]
struct Projected {
    world: Vec3,
    screen: Option<Vec2>,
}

struct SegmentHit {
    pixels: f32,
    depth: f32,
}

fn segment_hit(start: Projected, end: Projected, cursor: Vec2, eye: Vec3) -> Option<SegmentHit> {
    let (Some(a), Some(b)) = (start.screen, end.screen) else {
        return None;
    };
    let along = b - a;
    let t = ((cursor - a).dot(along) / along.length_squared().max(1e-6)).clamp(0.0, 1.0);
    let pixels = cursor.distance(a + along * t);
    if pixels > LINK_PICK_PX {
        return None;
    }
    Some(SegmentHit {
        pixels,
        depth: eye.distance(start.world.lerp(end.world, t)),
    })
}

pub(crate) fn frame(cam: &mut CityCamera, p: &Pickable) {
    frame_box(cam, p.min, p.max);
}

pub(crate) fn frame_box(cam: &mut CityCamera, min: Vec3, max: Vec3) {
    cam.frame_object((min + max) * 0.5, (max - min).length().max(4.0));
}
