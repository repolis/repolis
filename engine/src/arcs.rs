use bevy::prelude::*;
use std::collections::HashSet;

use crate::appearance::Appearance;
use crate::camera::CityCamera;
use crate::events::Target;
use crate::layout::{Link, LinkKinds};
use crate::picking::Hovered;
use crate::render::*;
use crate::{CityIndex, HighlightLinkLayer, HoverLinkLayer, LayerKind, LinkLayer};

#[derive(Resource, Default)]
pub(crate) struct ShowLinks(pub bool);

#[derive(Resource, Default)]
pub(crate) struct ShownKinds(pub LinkKinds);

/// Zoomed out, the arcs between two districts gather into one band.
#[derive(Resource, Default)]
pub(crate) struct Bundled(pub bool);

/// Two thresholds, so hovering at one zoom level does not flicker between views.
const BUNDLE_ABOVE: f32 = 0.65;
const UNBUNDLE_BELOW: f32 = 0.55;
/// Long enough to follow one arc into its band, short enough not to wait on.
const BUNDLING_SECONDS: f32 = 0.6;
/// Faint alone, since hundreds overlap; solid in a band, which stands for many.
const LONE_ARC_OPACITY: f32 = 0.30;
const BAND_OPACITY: f32 = 0.75;

pub(crate) fn choose_link_detail(cam_q: Query<&CityCamera>, mut bundled: ResMut<Bundled>) {
    let Ok(cam) = cam_q.single() else {
        return;
    };
    let zoom = cam.radius / cam.home_radius.max(1.0);
    let next = if bundled.0 {
        zoom > UNBUNDLE_BELOW
    } else {
        zoom > BUNDLE_ABOVE
    };
    if next != bundled.0 {
        bundled.0 = next;
    }
}

/// Highlighted and cycle arcs stay out of bands: they are what the user is looking at.
fn wants_band(link: &Link, bundled: bool, highlighted: &HashSet<(usize, usize)>) -> bool {
    bundled
        && !link.band.is_empty()
        && !link.in_cycle()
        && !highlighted.contains(&(link.source, link.target))
}

/// Moves each arc a step toward or away from its band, so every change of
/// view (zoom, selection, a clicked bundle) plays as the same motion.
pub(crate) fn animate_bundling(
    time: Res<Time>,
    bundled: Res<Bundled>,
    mut index: ResMut<CityIndex>,
) {
    let step = time.delta_secs() / BUNDLING_SECONDS;
    let index = &mut *index;
    let mut moved = false;
    for (link, amount) in index.links.iter().zip(index.bundling.iter_mut()) {
        let target = if wants_band(link, bundled.0, &index.highlighted) {
            1.0
        } else {
            0.0
        };
        if *amount == target {
            continue;
        }
        *amount = if target > *amount {
            (*amount + step).min(target)
        } else {
            (*amount - step).max(target)
        };
        moved = true;
    }
    index.bundling_moved = moved;
}

pub(crate) fn smoothstep(x: f32) -> f32 {
    x * x * (3.0 - 2.0 * x)
}

/// The links `keep` accepts, styled and placed where their animation has them.
pub(crate) fn drawn(
    index: &CityIndex,
    kinds: LinkKinds,
    keep: impl Fn(usize, &Link) -> bool,
) -> Vec<StyledLink> {
    index
        .links
        .iter()
        .zip(&index.bundling)
        .enumerate()
        .filter(|(i, (link, _))| keep(*i, link))
        .filter_map(|(_, (link, &amount))| {
            let mut style = link.style(kinds)?;
            let eased = smoothstep(amount);
            style.width *= link.width_factor_at(eased);
            Some(StyledLink {
                style,
                points: link.points_at(eased).into_owned(),
                opacity: LONE_ARC_OPACITY + (BAND_OPACITY - LONE_ARC_OPACITY) * eased,
            })
        })
        .collect()
}

/// For layers that draw a few arcs on top, where each must stand out fully.
fn opaque(links: Vec<StyledLink>) -> Vec<StyledLink> {
    links
        .into_iter()
        .map(|s| StyledLink { opacity: 1.0, ..s })
        .collect()
}

fn layer_mesh(index: &CityIndex, kinds: LinkKinds, kind: LayerKind) -> Mesh {
    match kind {
        LayerKind::Arcs => build_link_mesh(
            &drawn(index, kinds, |_, _| true),
            0.0,
            &ALL_LINKS,
            &TYPE_LINKS,
        ),
        LayerKind::Cycles => {
            let in_cycle = drawn(index, kinds, |_, l| {
                l.style(kinds).is_some_and(|style| style.in_cycle)
            });
            build_link_mesh(&opaque(in_cycle), CYCLE_LIFT, &CYCLE_LINKS, &CYCLE_LINKS)
        }
    }
}

fn highlight_mesh(index: &CityIndex, kinds: LinkKinds, cycles: bool) -> Mesh {
    let chosen = opaque(
        drawn(index, kinds, |_, l| {
            index.highlighted.contains(&(l.source, l.target))
        })
        .into_iter()
        .filter(|s| s.style.in_cycle == cycles)
        .collect(),
    );
    if cycles {
        build_link_mesh(&chosen, CYCLE_LIFT, &CYCLE_LINKS, &CYCLE_LINKS)
    } else {
        build_link_mesh(&chosen, 0.0, &HIGHLIGHT_LINKS, &HIGHLIGHT_LINKS)
    }
}

fn highlighted_pairs(look: &Appearance) -> HashSet<(usize, usize)> {
    look.links
        .as_chunks::<2>()
        .0
        .iter()
        .map(|&[a, b]| (a.min(b) as usize, a.max(b) as usize))
        .collect()
}

fn visibility(show: bool) -> Visibility {
    if show {
        Visibility::Inherited
    } else {
        Visibility::Hidden
    }
}

pub(crate) fn apply_links(
    mut meshes: ResMut<Assets<Mesh>>,
    mut index: ResMut<CityIndex>,
    look: Res<Appearance>,
    show: Res<ShowLinks>,
    kinds: Res<ShownKinds>,
    mut layers: Query<(Ref<LinkLayer>, &Mesh3d, &mut Visibility)>,
    highlights: Query<(&HighlightLinkLayer, &Mesh3d)>,
) {
    let index = &mut *index;
    let reshaped = kinds.is_changed() || index.bundling_moved;
    for (layer, handle, mut vis) in &mut layers {
        if show.is_changed() || layer.is_added() {
            *vis = visibility(show.0);
        }
        // A hidden layer is rebuilt when it is shown, not on every animation frame.
        if show.0 && (reshaped || layer.is_added() || show.is_changed()) {
            if let Some(mut mesh) = meshes.get_mut(&handle.0) {
                *mesh = layer_mesh(index, kinds.0, layer.0);
            }
        }
    }

    if look.is_changed() {
        index.highlighted = highlighted_pairs(&look);
    }
    if !look.is_changed() && !reshaped {
        return;
    }
    for (layer, handle) in &highlights {
        if let Some(mut mesh) = meshes.get_mut(&handle.0) {
            *mesh = highlight_mesh(index, kinds.0, layer.cycles);
        }
    }
}

/// Hover feedback is the engine's: a round trip per mouse move would lag.
/// A hovered bundle lights its own strands, so it reads as the arcs it holds.
pub(crate) fn show_hovered_link(
    hovered: Res<Hovered>,
    index: Res<CityIndex>,
    kinds: Res<ShownKinds>,
    mut meshes: ResMut<Assets<Mesh>>,
    layer: Query<&Mesh3d, With<HoverLinkLayer>>,
) {
    if !hovered.is_changed() && !kinds.is_changed() && !index.bundling_moved {
        return;
    }
    let Ok(handle) = layer.single() else {
        return;
    };
    let chosen = match hovered.0 {
        Some(Target::Link {
            first_building,
            second_building,
        }) => drawn(&index, kinds.0, |_, l| {
            l.source == first_building && l.target == second_building
        }),
        Some(Target::Bundle {
            first_district,
            second_district,
        }) => {
            let members: HashSet<usize> = index
                .bundles
                .iter()
                .find(|bundle| {
                    bundle.first_district == first_district
                        && bundle.second_district == second_district
                })
                .map(|bundle| bundle.members.iter().copied().collect())
                .unwrap_or_default();
            drawn(&index, kinds.0, |i, _| members.contains(&i))
        }
        _ => Vec::new(),
    };
    if let Some(mut mesh) = meshes.get_mut(&handle.0) {
        *mesh = build_link_mesh(&opaque(chosen), HOVER_LIFT, &HOVER_LINKS, &HOVER_LINKS);
    }
}
