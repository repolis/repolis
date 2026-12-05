use bevy::prelude::*;
use std::collections::{HashMap, HashSet};
use wasm_bindgen::prelude::*;

mod api;
mod appearance;
mod arcs;
mod camera;
mod data;
mod events;
mod layout;
mod picking;
mod render;
mod scene;
mod spawn;
mod treemap;

pub use api::queue_city_for_test;
pub use data::CityMap;
pub use render::FacadeMaterial;

use api::{consume_commands, publish_camera, publish_labels};
use appearance::{apply_appearance, Appearance};
use arcs::{
    animate_bundling, apply_links, choose_link_detail, show_hovered_link, Bundled, ShowLinks,
    ShownKinds,
};
use camera::camera_controls;
use layout::{Bundle, Link};
use picking::{picking_system, Hovered};
use render::BuildingMaterials;
use scene::{process_city_data, setup_scene, SKY_COLOR};

const GROUND_Y: f32 = 0.0;
const DISTRICT_TOP: f32 = 0.35;
const PAVEMENT_Y: f32 = 0.40;
const BUILDING_BASE: f32 = 0.45;

#[derive(Component)]
struct CityElement;

#[derive(Clone, Copy, PartialEq)]
enum LayerKind {
    Arcs,
    Cycles,
}

#[derive(Component)]
struct LinkLayer(LayerKind);

#[derive(Component)]
struct HoverLinkLayer;

#[derive(Component)]
struct HighlightLinkLayer {
    cycles: bool,
}

#[derive(Resource, Default)]
struct CityIndex {
    links: Vec<Link>,
    /// Pairs of building indices whose arc is highlighted, lower index first.
    highlighted: HashSet<(usize, usize)>,
    bundles: Vec<Bundle>,
    /// Per link, 0 drawn as its own arc to 1 drawn as a strand of its bundle.
    bundling: Vec<f32>,
    /// Some arc moved this frame, so the arc meshes need rebuilding.
    bundling_moved: bool,
    labels: Vec<Vec3>,
    materials: HashMap<u32, BuildingMaterials>,
    faded: Option<Handle<FacadeMaterial>>,
    radius: f32,
}

// Split out so a headless test can run the same schedule (Bevy checks params at runtime).
pub fn add_city_systems(app: &mut App) {
    app.init_resource::<Hovered>()
        .init_resource::<CityIndex>()
        .init_resource::<Appearance>()
        .init_resource::<ShowLinks>()
        .init_resource::<ShownKinds>()
        .init_resource::<Bundled>()
        .insert_resource(ClearColor(SKY_COLOR))
        .insert_resource(GlobalAmbientLight {
            color: Color::srgb(0.80, 0.86, 0.96),
            // Low: shadows carry the depth cue, and more washes the massing flat.
            brightness: 260.0,
            ..default()
        })
        .add_systems(Startup, setup_scene)
        .add_systems(
            Update,
            (
                process_city_data,
                consume_commands,
                camera_controls,
                picking_system,
                apply_appearance,
                choose_link_detail,
                animate_bundling,
                apply_links,
                show_hovered_link,
                publish_labels,
                publish_camera,
            )
                .chain(),
        );
}

#[wasm_bindgen(start)]
pub fn run_bevy_app() {
    console_error_panic_hook::set_once();

    let mut app = App::new();
    app.add_plugins(DefaultPlugins.set(WindowPlugin {
        primary_window: Some(Window {
            title: "Repolis".into(),
            canvas: Some("#bevy-canvas".into()),
            fit_canvas_to_parent: true,
            prevent_default_event_handling: false,
            ..default()
        }),
        ..default()
    }));
    bevy::asset::embedded_asset!(app, "shaders/facade.wesl");
    app.add_plugins(MaterialPlugin::<FacadeMaterial>::default());
    add_city_systems(&mut app);
    app.run();
}
