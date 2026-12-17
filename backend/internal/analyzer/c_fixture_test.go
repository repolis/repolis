package analyzer

import (
	"maps"
	"os"
	"path/filepath"
	"slices"
	"testing"

	"github.com/repolis/repolis/backend/internal/models"
)

const cFixture = "testdata/cfixture"

func cExtract(t *testing.T) *RawExtraction {
	t.Helper()
	raw, err := ExtractRepository(cFixture)
	if err != nil {
		t.Fatalf("ExtractRepository: %v", err)
	}
	return raw
}

func structByName(raw *RawExtraction, name string) *RawStruct {
	for i := range raw.Structs {
		if raw.Structs[i].Name == name {
			return &raw.Structs[i]
		}
	}
	return nil
}

// A forward declaration and a bare reference are both struct_specifier nodes.
// Recording them as definitions overwrote real structs with empty stubs,
// leaving 30-40% of a city as zero-field placeholders.
func TestOnlyRealDefinitionsAreExtracted(t *testing.T) {
	raw := cExtract(t)

	w := structByName(raw, "Widget")
	if w == nil {
		t.Fatal("Widget definition not extracted")
	}
	if w.SourceFile != "widget.c" {
		t.Errorf("Widget came from %q, want widget.c (the definition, not the typedef in the header)", w.SourceFile)
	}
	if len(w.Fields) != 4 {
		t.Errorf("Widget has %d fields %v, want 4", len(w.Fields), w.Fields)
	}

	for _, s := range raw.Structs {
		if len(s.Fields) == 0 {
			t.Errorf("%s from %s has no members; forward declarations must not be recorded", s.Name, s.SourceFile)
		}
	}
}

func TestTypedefAndEnumNames(t *testing.T) {
	raw := cExtract(t)
	for _, want := range []string{"Rect", "Palette", "Mode"} {
		if structByName(raw, want) == nil {
			t.Errorf("type %q not extracted", want)
		}
	}
	if r := structByName(raw, "Rect"); r != nil && len(r.Fields) != 4 {
		t.Errorf("Rect has %d fields %v, want 4", len(r.Fields), r.Fields)
	}
}

func TestFunctionSignatureExtraction(t *testing.T) {
	raw := cExtract(t)
	byName := map[string]*RawFunction{}
	for i := range raw.Functions {
		byName[raw.Functions[i].Name] = &raw.Functions[i]
	}

	n := byName["widget_new"]
	if n == nil {
		t.Fatal("widget_new not extracted")
	}
	if n.ReturnType != "Widget" {
		t.Errorf("widget_new returns %q, want Widget", n.ReturnType)
	}

	f := byName["widget_free"]
	if f == nil || len(f.ParamTypes) == 0 || f.ParamTypes[0] != "Widget" {
		t.Errorf("widget_free first param type = %v, want Widget", f.ParamTypes)
	}

	m := byName["main"]
	if m == nil {
		t.Fatal("main not extracted")
	}
	found := false
	for _, c := range m.Calls {
		if c.Name == "widget_new" {
			found = true
		}
	}
	if !found {
		t.Errorf("main's calls = %v, want widget_new among them", m.Calls)
	}
}

func TestAssociationLadder(t *testing.T) {
	raw := cExtract(t)
	st := BuildSymbolTable(raw)

	get := func(name string) *Assoc {
		for _, a := range st.Assocs {
			if a.Fn.Name == name {
				return a
			}
		}
		t.Fatalf("no association recorded for %s", name)
		return nil
	}

	if a := get("widget_free"); a.Confidence != ConfHigh || st.TypeName(a.Chosen) != "Widget" {
		t.Errorf("widget_free -> %q (%s), want Widget (high)", st.TypeName(a.Chosen), a.Confidence)
	}
	if a := get("rect_make"); st.TypeName(a.Chosen) != "Rect" {
		t.Errorf("rect_make -> %q, want Rect", st.TypeName(a.Chosen))
	}
	// Name says Widget, first parameter says Palette: ambiguous, so it must
	// reach the LLM carrying a tentative answer a missing model cannot lose.
	amb := get("widget_recolor")
	if amb.Confidence != ConfLow {
		t.Errorf("widget_recolor confidence = %s, want low", amb.Confidence)
	}
	if amb.Chosen == "" {
		t.Error("widget_recolor has no tentative answer; an unavailable LLM would drop it")
	}
	residual := st.Residual()
	inResidual := false
	for _, a := range residual {
		if a.Fn.Name == "widget_recolor" {
			inResidual = true
		}
	}
	if !inResidual {
		t.Error("widget_recolor is not offered to the LLM")
	}

	// No type fits: becomes part of the file's module building.
	if a := get("clamp"); a.Chosen != "" {
		t.Errorf("clamp -> %q, want no owner", st.TypeName(a.Chosen))
	}
}

func TestVerifierRejectsUnsupportedAttribution(t *testing.T) {
	raw := cExtract(t)
	st := BuildSymbolTable(raw)

	var clamp *Assoc
	for _, a := range st.Assocs {
		if a.Fn.Name == "clamp" {
			clamp = a
		}
	}
	if clamp == nil {
		t.Fatal("clamp not found")
	}
	// clamp mentions no type at all, so no attribution can be supported.
	if st.ApplyLLM(clamp, typeID("widget.c", "Widget")) != LLMRejected {
		t.Error("verifier accepted an attribution with no AST evidence")
	}
	if st.ApplyLLM(clamp, "nonexistent.c::Ghost") != LLMRejected {
		t.Error("verifier accepted a type that is not a candidate")
	}
}

func TestDraftAssemblesModulesAndEdges(t *testing.T) {
	raw := cExtract(t)
	d := BuildDraft(raw, nil, nil)

	var types, modules int
	byID := map[string]bool{}
	for _, b := range d.Buildings {
		if byID[b.ID] {
			t.Errorf("duplicate building id %q", b.ID)
		}
		byID[b.ID] = true
		if b.Kind == "module" {
			modules++
		} else {
			types++
		}
	}
	if types == 0 || modules == 0 {
		t.Errorf("got %d types and %d modules, want both", types, modules)
	}

	if !byID[moduleID("widget.c")] {
		t.Error("widget.c has unattached functions but produced no module building")
	}

	for _, e := range d.Edges {
		if !byID[e.Source] || !byID[e.Target] {
			t.Errorf("edge %s -> %s references an unknown building", e.Source, e.Target)
		}
	}
}

func TestClusteringCoversEveryBuilding(t *testing.T) {
	raw := cExtract(t)
	d := BuildDraft(raw, nil, nil)

	seen := map[string]int{}
	for _, c := range d.Clusters {
		for _, id := range c.Buildings {
			seen[id]++
		}
	}
	for _, b := range d.Buildings {
		if seen[b.ID] != 1 {
			t.Errorf("building %s appears in %d clusters, want exactly 1", b.ID, seen[b.ID])
		}
	}
}

func TestSpansFollowFunctionsIntoOtherFiles(t *testing.T) {
	d := BuildDraft(cExtract(t), nil, nil)

	var rect *models.Building
	for i := range d.Buildings {
		if d.Buildings[i].ID == typeID("widget.h", "Rect") {
			rect = &d.Buildings[i]
		}
	}
	if rect == nil {
		t.Fatal("no Rect building")
	}

	want := []models.Span{
		{Kind: "function", Name: "rect_make", File: "widget.c", StartLine: 28, EndLine: 32, Complexity: 1},
		{Kind: "type", Name: "Rect", StartLine: 12, EndLine: 15},
	}
	if !slices.Equal(rect.Spans, want) {
		t.Errorf("Rect spans = %+v, want %+v", rect.Spans, want)
	}
}

func TestIfdefVariantsKeepTheirOwnBuildings(t *testing.T) {
	dir := t.TempDir()
	files := map[string]string{
		"box.h": "typedef struct { int w; } Box;\n",
		"box.c": "#include \"box.h\"\n#ifdef WIDE\nvoid widen(Box *b) { b->w++; }\n#else\nvoid widen(int w) { w++; }\n#endif\n",
	}
	for name, code := range files {
		if err := os.WriteFile(filepath.Join(dir, name), []byte(code), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	raw, err := ExtractRepository(dir)
	if err != nil {
		t.Fatalf("ExtractRepository: %v", err)
	}
	d := BuildDraft(raw, nil, nil)

	lines := map[string][]int{}
	for _, b := range d.Buildings {
		for _, s := range b.Spans {
			if s.Name == "widen" {
				lines[b.ID] = append(lines[b.ID], s.StartLine)
			}
		}
	}
	want := map[string][]int{typeID("box.h", "Box"): {3}, moduleID("box.c"): {5}}
	if !maps.EqualFunc(lines, want, slices.Equal) {
		t.Errorf("widen spans by building = %v, want %v", lines, want)
	}
}
