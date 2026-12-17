package main

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/repolis/repolis/backend/internal/models"
)

func TestReadInCloneRefusesSymlinksOutOfTheClone(t *testing.T) {
	clone := t.TempDir()
	secret := filepath.Join(t.TempDir(), "secret")
	if err := os.WriteFile(secret, []byte("token"), 0o600); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink(secret, filepath.Join(clone, "leak.c")); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(clone, "main.c"), []byte("int x;"), 0o644); err != nil {
		t.Fatal(err)
	}

	if _, err := readInClone(clone, "leak.c"); err == nil {
		t.Error("a symlink out of the clone was read")
	}
	if _, err := readInClone(clone, "../secret"); err == nil {
		t.Error("a path out of the clone was read")
	}
	if got, err := readInClone(clone, "main.c"); err != nil || string(got) != "int x;" {
		t.Errorf("main.c = %q, %v", got, err)
	}
}

func TestCityHasFileOnlyForFilesWithCode(t *testing.T) {
	city := &models.CityMap{Districts: []models.District{{Buildings: []models.Building{{
		SourceFile: "widget.h",
		Spans: []models.Span{
			{Kind: models.SpanType, Name: "Rect"},
			{Kind: models.SpanFunction, Name: "rect_make", File: "widget.c"},
		},
	}}}}}
	for path, want := range map[string]bool{"widget.h": true, "widget.c": true, "go.mod": false, "": false} {
		if got := cityHasFile(city, path); got != want {
			t.Errorf("cityHasFile(%q) = %v, want %v", path, got, want)
		}
	}
}
