package main

import (
	"errors"
	"net/http"
	"os"

	"github.com/repolis/repolis/backend/internal/db"
	"github.com/repolis/repolis/backend/internal/git"
	"github.com/repolis/repolis/backend/internal/logger"
	"github.com/repolis/repolis/backend/internal/models"
	"github.com/repolis/repolis/backend/internal/source"
)

const immutableCache = "private, max-age=31536000, immutable"

func (s *server) handleSource(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	q := r.URL.Query()
	repoURL, err := git.NormalizeRepoURL(q.Get("repo"))
	if err != nil {
		sendError(w, err.Error(), http.StatusBadRequest)
		return
	}
	commit := q.Get("commit")
	if !git.IsCommitHash(commit) {
		sendError(w, "Commit must be a full 40-character hash", http.StatusBadRequest)
		return
	}
	path := q.Get("path")

	city := readCachedCity(cacheKey(repoURL, commit))
	if city == nil {
		sendError(w, "City not analysed yet", http.StatusConflict)
		return
	}
	if !cityHasFile(city, path) {
		sendError(w, "Unknown file", http.StatusNotFound)
		return
	}
	_, clonePath, ok := db.FindClone(repoURL, commit)
	if !ok {
		sendError(w, "Source is no longer kept for this commit", http.StatusGone)
		return
	}

	content, err := readInClone(clonePath, path)
	if err != nil {
		logger.Log(logger.WarnLevel, "Reading %s from %s: %v", path, clonePath, err)
		sendError(w, "Source is no longer kept for this commit", http.StatusGone)
		return
	}
	file, err := source.Highlight(path, content)
	if errors.Is(err, source.ErrTooLarge) {
		sendError(w, "File too large to show", http.StatusRequestEntityTooLarge)
		return
	}
	if err != nil {
		logger.Log(logger.WarnLevel, "Highlighting %s: %v", path, err)
		sendError(w, "Could not read this file", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Cache-Control", immutableCache)
	writeJSON(w, http.StatusOK, file)
}

func cityHasFile(city *models.CityMap, path string) bool {
	if path == "" {
		return false
	}
	for _, d := range city.Districts {
		for _, b := range d.Buildings {
			for _, s := range b.Spans {
				if b.FileOf(s) == path {
					return true
				}
			}
		}
	}
	return false
}

func readInClone(clonePath, path string) ([]byte, error) {
	root, err := os.OpenRoot(clonePath)
	if err != nil {
		return nil, err
	}
	defer root.Close()
	return root.ReadFile(path)
}
