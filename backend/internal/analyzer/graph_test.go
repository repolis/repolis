package analyzer

import (
	"slices"
	"testing"

	"github.com/repolis/repolis/backend/internal/models"
)

func TestKeepStrongestBreaksTiesByKind(t *testing.T) {
	call := models.DependencyEdge{Source: "A", Target: "B", Weight: 2, Kind: "call"}
	typ := models.DependencyEdge{Source: "A", Target: "B", Weight: 2, Kind: "type"}

	for _, in := range [][]models.DependencyEdge{{call, typ}, {typ, call}} {
		got := keepStrongest(slices.Clone(in), 1)
		if len(got) != 1 || got[0].Kind != "call" {
			t.Errorf("keepStrongest(%v, 1) = %v; want the call edge whatever the input order", in, got)
		}
	}
}

func TestTopCallPairsKeepsTheMostFrequentInAFixedOrder(t *testing.T) {
	counts := map[callKey]int{}
	for i := range maxCallPairsPerEdge + 5 {
		counts[callKey{from: "f", to: string(rune('a' + i))}] = 1
	}
	counts[callKey{from: "parse", to: "next"}] = 3

	got := topCallPairs(counts)
	if len(got) != maxCallPairsPerEdge {
		t.Fatalf("kept %d pairs, want the cap %d", len(got), maxCallPairsPerEdge)
	}
	if got[0] != (models.CallPair{From: "parse", To: "next", Count: 3}) {
		t.Errorf("first pair = %+v, want the most frequent", got[0])
	}
	if got[1].To != "a" || got[2].To != "b" {
		t.Errorf("ties are not ordered by name: %+v", got[1:3])
	}
}
