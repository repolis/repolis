use crate::data::CityMap;
use crate::treemap::{area, inset_by_share, squarify};
use bevy::math::{Rect, Vec2, Vec3, Vec3Swizzles};
use std::borrow::Cow;
use std::collections::{BTreeMap, HashMap};

const MIN_FOOTPRINT: f32 = 4.0;
const MIN_HEIGHT: f32 = 3.0;
const LOT_MARGIN: f32 = 1.1;
const STREET_WIDTH: f32 = 4.5;
const DISTRICT_PADDING: f32 = 7.0;
const DISTRICT_GAP: f32 = 8.0;
const INTER_ARC_STEPS: usize = 20;
const INTRA_ARC_STEPS: usize = 12;
/// Arcs leave a roof just above it, so they read as starting at the building.
const ROOF_GAP: f32 = 1.0;
/// Headroom over the taller end before the span adds height.
const ARC_CLEARANCE: f32 = 4.0;
/// How much the span lifts an arc: flatter between districts, where spans
/// are long and a steep arc would leave the screen.
const INTER_ARC_RISE: f32 = 0.18;
const INTRA_ARC_RISE: f32 = 0.28;
/// A bundled band never gets wider than this, however many arcs it holds.
const BAND_MAX_WIDTH: f32 = 9.0;
/// Higher keeps strands in the band longer before they fan out to their ends.
const FAN_SHARPNESS: f32 = 3.0;

pub struct PlacedBuilding {
    /// Position in city order.
    pub order: usize,
    pub district: usize,
    /// Footprint centre on the ground plane (world x, z).
    pub center: Vec2,
    pub size: Vec3,
}

#[derive(Default, Clone, Copy, PartialEq, Debug)]
pub enum Direction {
    #[default]
    Forward,
    Backward,
    Both,
}

/// The edges of one kind between a pair of buildings, both directions merged.
#[derive(Default, Clone, Copy)]
pub struct Flow {
    pub weight: u32,
    pub in_cycle: bool,
    pub forward: bool,
    pub backward: bool,
}

impl Flow {
    fn add(&mut self, other: Flow) {
        self.weight += other.weight;
        self.in_cycle |= other.in_cycle;
        self.forward |= other.forward;
        self.backward |= other.backward;
    }

    fn direction(&self) -> Direction {
        match (self.forward, self.backward) {
            (true, true) => Direction::Both,
            (false, true) => Direction::Backward,
            _ => Direction::Forward,
        }
    }
}

#[derive(Clone, Copy, PartialEq, Debug)]
pub struct LinkKinds {
    pub calls: bool,
    pub types: bool,
}

impl Default for LinkKinds {
    fn default() -> Self {
        Self {
            calls: true,
            types: true,
        }
    }
}

/// How an arc is drawn once the hidden kinds are left out.
#[derive(Clone, Copy, PartialEq, Debug)]
pub struct LinkStyle {
    pub weight: u32,
    pub width: f32,
    pub direction: Direction,
    pub in_cycle: bool,
    pub types_only: bool,
}

/// Kept per kind so a kind filter restyles arcs without a new layout.
#[derive(Default)]
pub struct Link {
    pub points: Vec<Vec3>,
    pub source: usize,
    pub target: usize,
    pub calls: Option<Flow>,
    pub types: Option<Flow>,
    /// Where this arc lies when bundled: one strand of its bundle's band,
    /// point for point with `points`. Inside one district, the arc itself,
    /// which thins away (`band_scale` 0) so the bands are what remains.
    pub band: Vec<Vec3>,
    /// Width factor in the band, so a bundle of many arcs stays readable.
    pub band_scale: f32,
}

/// One arc per pair of districts, standing for every link between them.
#[derive(Default)]
pub struct Bundle {
    pub points: Vec<Vec3>,
    pub first_district: usize,
    pub second_district: usize,
    pub calls: Option<Flow>,
    pub types: Option<Flow>,
    pub members: Vec<usize>,
}

impl Link {
    /// `bundling` 0 is the arc's own shape, 1 its strand in the band.
    pub fn points_at(&self, bundling: f32) -> Cow<'_, [Vec3]> {
        if self.band.len() != self.points.len() || bundling <= 0.0 {
            return Cow::Borrowed(&self.points);
        }
        self.points
            .iter()
            .zip(&self.band)
            .map(|(own, strand)| own.lerp(*strand, bundling))
            .collect()
    }

    pub fn width_factor_at(&self, bundling: f32) -> f32 {
        if self.band.is_empty() {
            return 1.0;
        }
        1.0 + (self.band_scale - 1.0) * bundling
    }

    pub fn style(&self, kinds: LinkKinds) -> Option<LinkStyle> {
        style_of(self.calls, self.types, kinds)
    }

    pub fn in_cycle(&self) -> bool {
        self.style(LinkKinds::default())
            .is_some_and(|style| style.in_cycle)
    }

    pub fn full_width(&self) -> f32 {
        self.style(LinkKinds::default())
            .map_or(0.0, |style| style.width)
    }
}

impl Bundle {
    pub fn style(&self, kinds: LinkKinds) -> Option<LinkStyle> {
        style_of(self.calls, self.types, kinds)
    }
}

fn style_of(calls: Option<Flow>, types: Option<Flow>, kinds: LinkKinds) -> Option<LinkStyle> {
    let calls = calls.filter(|_| kinds.calls);
    let types = types.filter(|_| kinds.types);
    let mut flow = calls.or(types)?;
    if let (Some(_), Some(t)) = (calls, types) {
        flow.add(t);
    }
    Some(LinkStyle {
        weight: flow.weight,
        width: (0.45 + (flow.weight as f32).ln_1p() * 0.5).min(3.0),
        direction: flow.direction(),
        in_cycle: flow.in_cycle,
        types_only: calls.is_none(),
    })
}

#[derive(Default)]
pub struct LayoutResult {
    /// Each district's ground, in city order.
    pub districts: Vec<Rect>,
    pub buildings: Vec<PlacedBuilding>,
    pub blocks: Vec<Rect>,
    pub lane_lines: Vec<Rect>,
    pub links: Vec<Link>,
    pub bundles: Vec<Bundle>,
    pub radius: f32,
}

struct Sized<'a> {
    order: usize,
    district: usize,
    dir: &'a str,
    size: Vec3,
}

impl Sized<'_> {
    fn lot_area(&self) -> f32 {
        (self.size.x + LOT_MARGIN * 2.0) * (self.size.z + LOT_MARGIN * 2.0)
    }
}

fn hash01(name: &str, seed: u64) -> f32 {
    let mut h: u64 = seed;
    for b in name.bytes() {
        h = h.wrapping_mul(1099511628211).wrapping_add(b as u64);
    }
    ((h >> 11) % 100_000) as f32 / 100_000.0
}

/// Above `cap`, a value grows only by the `power` of its excess, so one huge
/// type cannot dwarf the city.
fn soften(v: f32, cap: f32, power: f32) -> f32 {
    if v > cap {
        cap + (v - cap).powf(power)
    } else {
        v
    }
}

/// The city is centred on the origin.
pub fn compute_layout(city: &CityMap) -> LayoutResult {
    let sized = compute_dimensions(city);
    if sized.is_empty() {
        return LayoutResult {
            radius: 60.0,
            ..Default::default()
        };
    }

    let mut footprint = vec![0.0; city.districts.len()];
    for s in &sized {
        footprint[s.district] += s.lot_area();
    }
    let needed: Vec<f32> = footprint
        .iter()
        .zip(&city.districts)
        .map(|(&lots, d)| district_area_needed(lots, d.buildings.len()))
        .collect();

    let half = needed.iter().sum::<f32>().sqrt() * 0.5;
    let cells = squarify(&needed, Rect::new(-half, -half, half, half));

    let mut districts = Vec::with_capacity(cells.len());
    let mut buildings = Vec::new();
    let mut blocks = Vec::new();
    let mut lane_lines = Vec::new();
    centre_lines(&cells, Rect::new(-half, -half, half, half), &mut lane_lines);
    for (i, &cell) in cells.iter().enumerate() {
        let ground = inset_by_share(cell, 0.08, 1.0, DISTRICT_GAP);
        // Scaled, not fixed: a fixed inset ate a one-building district's whole plot.
        let plot = inset_by_share(ground, 0.07, 0.5, DISTRICT_PADDING);
        let mine: Vec<&Sized> = sized.iter().filter(|s| s.district == i).collect();
        pack_district(&mine, plot, &mut buildings, &mut blocks, &mut lane_lines);
        districts.push(ground);
    }

    let mut links = build_links(city, &buildings);
    let bundles = build_bundles(&mut links, &buildings, &districts);
    LayoutResult {
        districts,
        buildings,
        blocks,
        lane_lines,
        links,
        bundles,
        radius: half.max(50.0),
    }
}

/// Budget for streets, gutters and gaps too, or plots fit only the footprints.
fn district_area_needed(lot_area: f32, building_count: usize) -> f32 {
    let count = building_count.max(1) as f32;
    let side = (lot_area * 1.45 + count * STREET_WIDTH * STREET_WIDTH).sqrt() + DISTRICT_GAP * 2.0;
    (side * side).max(400.0)
}

fn footprint_side(num_fields: u32) -> f32 {
    soften(
        MIN_FOOTPRINT + (num_fields as f32).powf(0.58) * 2.4,
        26.0,
        0.5,
    )
}

fn building_height(num_methods: u32, lines_of_code: u32) -> f32 {
    let raw = if num_methods > 0 {
        MIN_HEIGHT + (num_methods as f32).powf(0.72) * 3.4
    } else if lines_of_code > 1 {
        MIN_HEIGHT + (lines_of_code as f32).powf(0.5) * 0.35
    } else {
        MIN_HEIGHT
    };
    soften(raw, 60.0, 0.55)
}

fn compute_dimensions(city: &CityMap) -> Vec<Sized<'_>> {
    let mut out = Vec::new();
    for (d, district) in city.districts.iter().enumerate() {
        for b in &district.buildings {
            let side = footprint_side(b.num_fields);
            let height = building_height(b.num_methods, b.lines_of_code);

            // Keep towers from becoming needles.
            let side = side.max(height * 0.2 + 2.2);
            let aspect = 0.78 + hash01(&b.id, 10) * 0.44;

            out.push(Sized {
                order: out.len(),
                district: d,
                dir: if b.dir.is_empty() { "root" } else { &b.dir },
                size: Vec3::new(side * aspect, height, side / aspect),
            });
        }
    }
    out
}

fn pack_district(
    mine: &[&Sized],
    plot: Rect,
    buildings: &mut Vec<PlacedBuilding>,
    blocks: &mut Vec<Rect>,
    lane_lines: &mut Vec<Rect>,
) {
    if mine.is_empty() || area(plot) <= 1.0 {
        return;
    }

    let mut by_dir: HashMap<&str, Vec<&Sized>> = HashMap::new();
    for s in mine {
        by_dir.entry(s.dir).or_default().push(s);
    }
    let mut dirs: Vec<Vec<&Sized>> = by_dir.into_values().collect();
    dirs.sort_by_key(|in_dir| in_dir[0].dir);

    let dir_areas: Vec<f32> = dirs
        .iter()
        .map(|in_dir| in_dir.iter().map(|s| s.lot_area()).sum::<f32>().max(1.0))
        .collect();

    let cells = squarify(&dir_areas, plot);
    centre_lines(&cells, plot, lane_lines);
    for (in_dir, block) in dirs.iter().zip(cells) {
        let inner = inset_by_share(block, 0.09, 0.25, STREET_WIDTH * 0.5);
        if area(inner) <= 1e-6 {
            continue;
        }
        blocks.push(inner);

        let lot_areas: Vec<f32> = in_dir.iter().map(|s| s.lot_area()).collect();
        for (s, lot) in in_dir.iter().zip(squarify(&lot_areas, inner)) {
            let cell = inset_by_share(lot, 0.12, 0.05, LOT_MARGIN);
            if cell.width() <= 1e-4 || cell.height() <= 1e-4 {
                continue;
            }
            // Shrink to fit so the building never leaves its lot.
            buildings.push(PlacedBuilding {
                order: s.order,
                district: s.district,
                center: cell.center(),
                size: Vec3::new(
                    s.size.x.min(cell.width()).max(0.4),
                    s.size.y,
                    s.size.z.min(cell.height()).max(0.4),
                ),
            });
        }
    }
}

/// Edges on `bounds` face open ground and get no centre line.
fn centre_lines(cells: &[Rect], bounds: Rect, out: &mut Vec<Rect>) {
    for c in cells {
        let top_left = Vec2::new(c.min.x, c.max.y);
        let bottom_right = Vec2::new(c.max.x, c.min.y);
        for (from, to) in [
            (c.min, bottom_right),
            (top_left, c.max),
            (c.min, top_left),
            (bottom_right, c.max),
        ] {
            if !edge_on_bounds(from, to, bounds) {
                out.push(Rect::from_corners(from, to).inflate(0.09));
            }
        }
    }
}

fn edge_on_bounds(from: Vec2, to: Vec2, bounds: Rect) -> bool {
    let near_either = |v: f32, a: f32, b: f32| (v - a).abs() < 0.01 || (v - b).abs() < 0.01;
    if from.x == to.x {
        near_either(from.x, bounds.min.x, bounds.max.x)
    } else {
        near_either(from.y, bounds.min.y, bounds.max.y)
    }
}

/// Arcs, not ground roads: a road centre to centre would cross every building between.
fn build_links(city: &CityMap, buildings: &[PlacedBuilding]) -> Vec<Link> {
    let ids: Vec<&str> = city
        .districts
        .iter()
        .flat_map(|d| d.buildings.iter().map(|b| b.id.as_str()))
        .collect();
    let placed: HashMap<&str, &PlacedBuilding> =
        buildings.iter().map(|b| (ids[b.order], b)).collect();

    // Collapse reciprocal edges; A->B and B->A would overlap exactly.
    let mut merged: HashMap<(usize, usize), Link> = HashMap::new();
    for e in &city.dependencies {
        let (Some(source), Some(target)) =
            (placed.get(e.source.as_str()), placed.get(e.target.as_str()))
        else {
            continue;
        };
        if source.order == target.order {
            continue;
        }
        let low = source.order.min(target.order);
        let high = source.order.max(target.order);
        let link = merged.entry((low, high)).or_default();
        let flow = if e.kind == "type" {
            &mut link.types
        } else {
            &mut link.calls
        };
        flow.get_or_insert_default().add(Flow {
            weight: e.weight.max(1),
            in_cycle: e.in_cycle,
            forward: source.order < target.order,
            backward: source.order > target.order,
        });
    }

    let by_order: HashMap<usize, &PlacedBuilding> =
        buildings.iter().map(|b| (b.order, b)).collect();
    let mut links: Vec<Link> = merged
        .into_iter()
        .map(|((low, high), link)| Link {
            points: arc(by_order[&low], by_order[&high]),
            source: low,
            target: high,
            ..link
        })
        .collect();
    links.sort_by_key(|l| (l.source, l.target));
    links
}

/// Links inside one district stay out: a bundle answers "how do these parts relate".
fn build_bundles(
    links: &mut [Link],
    buildings: &[PlacedBuilding],
    districts: &[Rect],
) -> Vec<Bundle> {
    let mut district_of = vec![0; buildings.len()];
    let mut height_sum = vec![0.0_f32; districts.len()];
    let mut count = vec![0_u32; districts.len()];
    for b in buildings {
        district_of[b.order] = b.district;
        height_sum[b.district] += b.size.y;
        count[b.district] += 1;
    }
    let typical: Vec<f32> = height_sum
        .iter()
        .zip(&count)
        .map(|(&sum, &n)| sum / n.max(1) as f32)
        .collect();

    let mut members: BTreeMap<(usize, usize), Vec<usize>> = BTreeMap::new();
    for (i, link) in links.iter_mut().enumerate() {
        let (from, to) = (district_of[link.source], district_of[link.target]);
        if from != to {
            members
                .entry((from.min(to), from.max(to)))
                .or_default()
                .push(i);
        } else {
            link.band = link.points.clone();
            link.band_scale = 0.0;
        }
    }

    members
        .into_iter()
        .map(|((low, high), held)| {
            let mut bundle = Bundle {
                points: bundle_arc(
                    districts[low].center(),
                    typical[low],
                    districts[high].center(),
                    typical[high],
                ),
                first_district: low,
                second_district: high,
                ..Default::default()
            };
            // City order runs district by district, so a link's direction carries over.
            for &i in &held {
                merge_flow(&mut bundle.calls, links[i].calls);
                merge_flow(&mut bundle.types, links[i].types);
            }
            lay_strands(links, &held, &bundle.points);
            bundle.members = held;
            bundle
        })
        .collect()
}

fn merge_flow(into: &mut Option<Flow>, flow: Option<Flow>) {
    if let Some(flow) = flow {
        into.get_or_insert_default().add(flow);
    }
}

/// Packs the bundle's arcs side by side across its curve, ordered by where
/// each starts, so they fan out to their buildings without crossing there.
fn lay_strands(links: &mut [Link], held: &[usize], centre: &[Vec3]) {
    let total: f32 = held.iter().map(|&i| links[i].full_width()).sum();
    let scale = (BAND_MAX_WIDTH / total.max(1e-3)).min(1.0);
    let (first, last) = (centre[0], centre[centre.len() - 1]);
    let along = (last - first).xz().normalize_or_zero();
    let across = Vec3::new(-along.y, 0.0, along.x);

    let mut order = held.to_vec();
    order.sort_by(|&a, &b| {
        let side = |i: usize| across.dot(links[i].points[0] - first);
        side(a).total_cmp(&side(b))
    });
    let mut offset = -total * scale * 0.5;
    for i in order {
        let width = links[i].full_width() * scale;
        let lateral = across * (offset + width * 0.5);
        offset += width;
        links[i].band = strand(&links[i].points, centre, lateral);
        links[i].band_scale = scale;
    }
}

fn strand(own: &[Vec3], centre: &[Vec3], lateral: Vec3) -> Vec<Vec3> {
    let n = own.len();
    if n != centre.len() || n < 2 {
        return Vec::new();
    }
    let to_start = own[0] - centre[0];
    let to_end = own[n - 1] - centre[n - 1];
    (0..n)
        .map(|i| {
            let t = i as f32 / (n - 1) as f32;
            let fan = (2.0 * t - 1.0).abs().powf(FAN_SHARPNESS);
            centre[i] + lateral * (1.0 - fan) + to_start.lerp(to_end, t) * fan
        })
        .collect()
}

/// Shaped like an arc between two typical buildings of the districts: above
/// the tallest tower, the band left the screen. As many points as an arc
/// between districts, so strands match point for point.
fn bundle_arc(from: Vec2, from_height: f32, to: Vec2, to_height: f32) -> Vec<Vec3> {
    let ends = ArcEnds {
        from,
        from_height,
        to,
        to_height,
    };
    arc_between(ends, INTER_ARC_RISE, INTER_ARC_STEPS)
}

struct ArcEnds {
    from: Vec2,
    from_height: f32,
    to: Vec2,
    to_height: f32,
}

fn arc_between(ends: ArcEnds, rise: f32, steps: usize) -> Vec<Vec3> {
    let start = Vec3::new(ends.from.x, ends.from_height + ROOF_GAP, ends.from.y);
    let end = Vec3::new(ends.to.x, ends.to_height + ROOF_GAP, ends.to.y);
    let span = ends.from.distance(ends.to);
    let mut control = (start + end) * 0.5;
    control.y = ends.from_height.max(ends.to_height) + ARC_CLEARANCE + span * rise;
    bezier(start, control, end, steps)
}

fn bezier(start: Vec3, control: Vec3, end: Vec3, steps: usize) -> Vec<Vec3> {
    (0..=steps)
        .map(|i| {
            let t = i as f32 / steps as f32;
            start.lerp(control, t).lerp(control.lerp(end, t), t)
        })
        .collect()
}

fn arc(src: &PlacedBuilding, tgt: &PlacedBuilding) -> Vec<Vec3> {
    let ends = ArcEnds {
        from: src.center,
        from_height: src.size.y,
        to: tgt.center,
        to_height: tgt.size.y,
    };
    if src.district != tgt.district {
        arc_between(ends, INTER_ARC_RISE, INTER_ARC_STEPS)
    } else {
        arc_between(ends, INTRA_ARC_RISE, INTRA_ARC_STEPS)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::data::{Building, District};

    fn city(sizes: &[(&str, usize)]) -> CityMap {
        let mut c = CityMap::default();
        for (di, (name, n)) in sizes.iter().enumerate() {
            let mut d = District {
                id: format!("d{di}"),
                ..Default::default()
            };
            for i in 0..*n {
                d.buildings.push(Building {
                    id: format!("{name}/f{}.c::T{i}", i % 4),
                    dir: format!("{name}/sub{}", i % 3),
                    num_fields: (i % 17) as u32,
                    num_methods: (i % 11) as u32,
                    lines_of_code: 10 + i as u32,
                });
            }
            c.districts.push(d);
        }
        c
    }

    fn footprint(b: &PlacedBuilding) -> Rect {
        Rect::from_center_size(b.center, Vec2::new(b.size.x, b.size.z))
    }

    /// Core invariant: no two buildings overlap, whatever the district sizes.
    #[test]
    fn no_building_overlaps_even_with_extreme_size_spread() {
        let c = city(&[
            ("huge", 221),
            ("mid", 40),
            ("tiny", 2),
            ("small", 7),
            ("m2", 60),
        ]);
        let r = compute_layout(&c);
        assert_eq!(r.buildings.len(), c.building_count());
        for (i, a) in r.buildings.iter().enumerate() {
            for b in &r.buildings[i + 1..] {
                let overlap = footprint(a).intersect(footprint(b));
                assert!(
                    overlap.width() <= 1e-3 || overlap.height() <= 1e-3,
                    "{} overlaps {}",
                    a.order,
                    b.order
                );
            }
        }
    }

    #[test]
    fn every_building_sits_inside_its_district() {
        let c = city(&[("a", 30), ("b", 12), ("c", 80)]);
        let r = compute_layout(&c);
        for b in &r.buildings {
            let g = r.districts[b.district];
            let f = footprint(b);
            assert!(
                f.min.cmpge(g.min - 1e-3).all() && f.max.cmple(g.max + 1e-3).all(),
                "building escaped district {}",
                b.district
            );
        }
    }

    #[test]
    fn district_area_scales_with_content() {
        let c = city(&[("big", 150), ("small", 6)]);
        let r = compute_layout(&c);
        let (big, small) = (area(r.districts[0]), area(r.districts[1]));
        assert!(big > small * 4.0, "big={big} small={small}");
    }

    #[test]
    fn handles_degenerate_input() {
        assert!(compute_layout(&CityMap::default()).buildings.is_empty());
        assert_eq!(compute_layout(&city(&[("solo", 1)])).buildings.len(), 1);
    }

    #[test]
    fn links_keep_their_direction() {
        let mut c = city(&[("a", 3)]);
        let edge = |s: usize, t: usize| crate::data::DependencyEdge {
            source: format!("a/f{s}.c::T{s}"),
            target: format!("a/f{t}.c::T{t}"),
            weight: 1,
            ..Default::default()
        };
        c.dependencies = vec![edge(0, 1), edge(2, 0), edge(1, 2), edge(2, 1)];
        let dirs: Vec<_> = compute_layout(&c)
            .links
            .iter()
            .map(|l| {
                (
                    l.source,
                    l.target,
                    l.style(LinkKinds::default()).unwrap().direction,
                )
            })
            .collect();
        assert_eq!(
            dirs,
            [
                (0, 1, Direction::Forward),
                (0, 2, Direction::Backward),
                (1, 2, Direction::Both),
            ]
        );
    }

    #[test]
    fn hiding_a_kind_restyles_or_hides_the_arc() {
        let mut c = city(&[("a", 3)]);
        let edge = |s: usize, t: usize, kind: &str| crate::data::DependencyEdge {
            source: format!("a/f{s}.c::T{s}"),
            target: format!("a/f{t}.c::T{t}"),
            weight: 4,
            kind: kind.into(),
            ..Default::default()
        };
        c.dependencies = vec![edge(0, 1, "call"), edge(1, 0, "type"), edge(0, 2, "type")];
        let links = compute_layout(&c).links;
        let only = |calls, types| LinkKinds { calls, types };

        let both = links[0].style(LinkKinds::default()).unwrap();
        let calls = links[0].style(only(true, false)).unwrap();
        assert_eq!(both.direction, Direction::Both);
        assert_eq!(calls.direction, Direction::Forward);
        assert!(calls.width < both.width, "width ignores the hidden kind");

        assert!(links[1].style(only(true, false)).is_none());
        assert!(links[1].style(only(false, true)).unwrap().types_only);
    }

    #[test]
    fn bundles_merge_links_between_districts_only() {
        let mut c = city(&[("a", 2), ("b", 2)]);
        let edge = |s: &str, t: &str, weight: u32| crate::data::DependencyEdge {
            source: s.into(),
            target: t.into(),
            weight,
            kind: "call".into(),
            ..Default::default()
        };
        c.dependencies = vec![
            edge("a/f0.c::T0", "b/f0.c::T0", 3),
            edge("a/f1.c::T1", "b/f1.c::T1", 2),
            edge("b/f0.c::T0", "a/f1.c::T1", 1),
            edge("a/f0.c::T0", "a/f1.c::T1", 9),
        ];
        let bundles = compute_layout(&c).bundles;
        assert_eq!(
            bundles.len(),
            1,
            "the link inside district a is not bundled"
        );
        let style = bundles[0].style(LinkKinds::default()).unwrap();
        assert_eq!(bundles[0].first_district, 0);
        assert_eq!(bundles[0].second_district, 1);
        assert_eq!(style.weight, 6);
        assert_eq!(style.direction, Direction::Both);
    }

    #[test]
    fn strands_keep_their_ends_and_run_inside_the_band() {
        let mut c = city(&[("a", 4), ("b", 4)]);
        c.dependencies = (0..4)
            .map(|i| crate::data::DependencyEdge {
                source: format!("a/f{i}.c::T{i}"),
                target: format!("b/f{i}.c::T{i}"),
                weight: 50,
                kind: "call".into(),
                ..Default::default()
            })
            .collect();
        let r = compute_layout(&c);
        let centre = &r.bundles[0].points;
        let mid = centre.len() / 2;
        for link in &r.links {
            let (own, band) = (&link.points, &link.band);
            assert_eq!(band.len(), own.len());
            assert!(band[0].distance(own[0]) < 1e-3, "strand left its start");
            assert!(band[own.len() - 1].distance(own[own.len() - 1]) < 1e-3);
            assert!(
                band[mid].distance(centre[mid]) <= BAND_MAX_WIDTH * 0.5 + 1e-3,
                "strand strays outside the band"
            );
            assert_eq!(*link.points_at(0.0), **own);
            assert_eq!(*link.points_at(1.0), **band);
        }
    }
}
