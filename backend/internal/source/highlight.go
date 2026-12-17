package source

import (
	"bytes"
	"embed"
	"errors"
	"fmt"
	"slices"
	"strings"
	"sync"

	sitter "github.com/tree-sitter/go-tree-sitter"

	"github.com/repolis/repolis/backend/internal/analyzer/lang"
)

const MaxFileBytes = 4 * 1024 * 1024

var ErrTooLarge = errors.New("file too large to show")

//go:embed queries/*.scm
var queryFiles embed.FS

type Segment struct {
	Text string `json:"text"`
	Kind string `json:"kind,omitempty"`
}

type File struct {
	Language string      `json:"language"`
	Lines    [][]Segment `json:"lines"`
}

type kindID uint8

// Operators, punctuation and variables stay plain so the few colours left
// carry meaning.
const (
	plain kindID = iota
	keyword
	typeName
	function
	stringLiteral
	number
	comment
	constant
)

var kindNames = [...]string{
	plain: "", keyword: "keyword", typeName: "type", function: "function",
	stringLiteral: "string", number: "number", comment: "comment", constant: "constant",
}

func kindOf(capture string) kindID {
	group, _, _ := strings.Cut(capture, ".")
	switch group {
	case "keyword":
		return keyword
	case "type", "constructor":
		return typeName
	case "function":
		return function
	case "string", "escape":
		return stringLiteral
	case "number":
		return number
	case "comment":
		return comment
	case "constant":
		return constant
	}
	return plain
}

type highlighter struct {
	query *sitter.Query
	kinds []kindID // by capture index
}

var (
	highlightersMu sync.Mutex
	highlighters   = map[string]*highlighter{}
)

func highlighterFor(l lang.Language) (*highlighter, error) {
	highlightersMu.Lock()
	defer highlightersMu.Unlock()
	if h := highlighters[l.Name()]; h != nil {
		return h, nil
	}
	text, err := queryFiles.ReadFile("queries/" + strings.ToLower(l.Name()) + ".scm")
	if err != nil {
		return nil, err
	}
	query, qerr := sitter.NewQuery(l.Grammar(), string(text))
	if qerr != nil {
		return nil, fmt.Errorf("%s highlight query: %s", l.Name(), qerr.Message)
	}
	h := &highlighter{query: query}
	for _, name := range query.CaptureNames() {
		h.kinds = append(h.kinds, kindOf(name))
	}
	highlighters[l.Name()] = h
	return h, nil
}

func Highlight(path string, content []byte) (File, error) {
	l := lang.ForFile(path)
	if l == nil {
		return File{}, fmt.Errorf("no grammar for %s", path)
	}
	if len(content) > MaxFileBytes {
		return File{}, ErrTooLarge
	}
	h, err := highlighterFor(l)
	if err != nil {
		return File{}, err
	}

	parser := sitter.NewParser()
	defer parser.Close()
	if err := parser.SetLanguage(l.Grammar()); err != nil {
		return File{}, err
	}
	tree := parser.Parse(content, nil)
	if tree == nil {
		return File{}, fmt.Errorf("tree-sitter returned no tree for %s", path)
	}
	defer tree.Close()

	kinds := h.paint(tree.RootNode(), content)
	return File{Language: l.Name(), Lines: splitLines(content, kinds)}, nil
}

type capture struct {
	start, end uint
	pattern    uint
	kind       kindID
}

// Painted in this order, later wins: an inner node over its parent, and for
// the same node a coloured capture over a plain one (the C query lists
// `(identifier) @variable` first), then the pattern written first in the query.
func paintOrder(a, b capture) int {
	if a.start != b.start {
		return int(a.start) - int(b.start)
	}
	if a.end != b.end {
		return int(b.end) - int(a.end)
	}
	if (a.kind == plain) != (b.kind == plain) {
		return plainFirst(a)
	}
	return int(b.pattern) - int(a.pattern)
}

func plainFirst(a capture) int {
	if a.kind == plain {
		return -1
	}
	return 1
}

func (h *highlighter) paint(root *sitter.Node, content []byte) []kindID {
	cursor := sitter.NewQueryCursor()
	defer cursor.Close()

	var found []capture
	captures := cursor.Captures(h.query, root, content)
	for match, index := captures.Next(); match != nil; match, index = captures.Next() {
		c := match.Captures[index]
		found = append(found, capture{
			start: c.Node.StartByte(), end: c.Node.EndByte(),
			pattern: match.PatternIndex, kind: h.kinds[c.Index],
		})
	}
	slices.SortStableFunc(found, paintOrder)

	kinds := make([]kindID, len(content))
	for _, c := range found {
		for i := c.start; i < c.end && i < uint(len(content)); i++ {
			kinds[i] = c.kind
		}
	}
	return kinds
}

func splitLines(content []byte, kinds []kindID) [][]Segment {
	lines := [][]Segment{}
	lineStart := 0
	for lineStart < len(content) {
		lineEnd := len(content)
		if i := bytes.IndexByte(content[lineStart:], '\n'); i >= 0 {
			lineEnd = lineStart + i
		}
		text := bytes.TrimSuffix(content[lineStart:lineEnd], []byte("\r"))
		lines = append(lines, segments(text, kinds[lineStart:lineStart+len(text)]))
		lineStart = lineEnd + 1
	}
	return lines
}

func segments(text []byte, kinds []kindID) []Segment {
	out := []Segment{}
	runStart := 0
	for i := 1; i <= len(text); i++ {
		if i < len(text) && kinds[i] == kinds[runStart] {
			continue
		}
		out = append(out, Segment{Text: string(text[runStart:i]), Kind: kindNames[kinds[runStart]]})
		runStart = i
	}
	return out
}
