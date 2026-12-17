package source

import (
	"strings"
	"testing"

	"github.com/repolis/repolis/backend/internal/analyzer/lang"
)

func kindsOnLine(t *testing.T, f File, line int) map[string]string {
	t.Helper()
	if line > len(f.Lines) {
		t.Fatalf("file has %d lines, want line %d", len(f.Lines), line)
	}
	kinds := map[string]string{}
	for _, s := range f.Lines[line-1] {
		kinds[strings.TrimSpace(s.Text)] = s.Kind
	}
	return kinds
}

func highlight(t *testing.T, path, code string) File {
	t.Helper()
	f, err := Highlight(path, []byte(code))
	if err != nil {
		t.Fatalf("Highlight(%s): %v", path, err)
	}
	return f
}

func TestHighlightEachLanguage(t *testing.T) {
	cases := []struct {
		path, code string
		line       int
		want       map[string]string
	}{
		{"main.go", "package main\n\nfunc main() { println(\"hi\", 42) }\n", 3,
			map[string]string{"func": "keyword", "main": "function", `"hi"`: "string", "42": "number"}},
		{"lib.rs", "pub struct Rect { w: f64 }\n// note\nfn area(r: &Rect) -> f64 { r.w * 2.0 * SCALE }\n", 3,
			map[string]string{"fn": "keyword", "area": "function", "Rect": "type", "2.0": "number", "SCALE": "constant"}},
		{"widget.c", "#include <stdio.h>\nstatic int clamp(int v) { return v; }\n", 2,
			map[string]string{"static": "keyword", "clamp": "function", "return": "keyword"}},
	}
	for _, c := range cases {
		got := kindsOnLine(t, highlight(t, c.path, c.code), c.line)
		for text, kind := range c.want {
			if got[text] != kind {
				t.Errorf("%s line %d: %q is %q, want %q", c.path, c.line, text, got[text], kind)
			}
		}
	}
}

func TestHighlightKeepsEveryCharacterOnItsLine(t *testing.T) {
	code := "/* a\n   b */\r\nint x;\n\n"
	f := highlight(t, "x.c", code)

	var lines []string
	for _, segs := range f.Lines {
		var b strings.Builder
		for _, s := range segs {
			b.WriteString(s.Text)
		}
		lines = append(lines, b.String())
	}
	want := []string{"/* a", "   b */", "int x;", ""}
	if strings.Join(lines, "|") != strings.Join(want, "|") {
		t.Errorf("lines = %q, want %q", lines, want)
	}
	if f.Lines[1][0].Kind != "comment" {
		t.Errorf("second line of a block comment is %q, want comment", f.Lines[1][0].Kind)
	}
}

func TestHighlightRejectsUnknownAndLargeFiles(t *testing.T) {
	if _, err := Highlight("notes.txt", []byte("hi")); err == nil {
		t.Error("a file without a grammar was highlighted")
	}
	if _, err := Highlight("big.c", make([]byte, lang.MaxFileBytes+1)); err != ErrTooLarge {
		t.Errorf("oversized file: err = %v, want ErrTooLarge", err)
	}
}
