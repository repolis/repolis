import { LINE_HEIGHT_PX } from "./code-line";

interface SketchedLine {
  indent: number;
  words: number[];
}

const SKETCH: SketchedLine[] = [
  { indent: 0, words: [28] },
  { indent: 0, words: [9, 24] },
  { indent: 0, words: [9, 17] },
  { indent: 0, words: [] },
  { indent: 0, words: [38] },
  { indent: 0, words: [6, 14, 2] },
  { indent: 2, words: [5, 12] },
  { indent: 2, words: [8, 9, 15] },
  { indent: 2, words: [5, 18] },
  { indent: 0, words: [2] },
  { indent: 0, words: [] },
  { indent: 0, words: [6, 21, 13] },
  { indent: 2, words: [3, 6, 11] },
  { indent: 2, words: [2, 16, 4] },
  { indent: 4, words: [14, 9] },
  { indent: 4, words: [6, 12, 7] },
  { indent: 4, words: [22] },
  { indent: 2, words: [1] },
  { indent: 2, words: [6, 8] },
  { indent: 0, words: [1] },
  { indent: 0, words: [] },
];
const REPEATS = 6;
const LINES = Array.from({ length: REPEATS }, () => SKETCH).flat();

export function CodeSkeleton() {
  return (
    <div className="font-code skeleton-sweep relative min-h-0 flex-1 text-[12.5px] transition-opacity delay-100 duration-200 starting:opacity-0">
      <p role="status" className="sr-only">
        Loading the file
      </p>
      <div aria-hidden className="py-1">
        {LINES.map((line, i) => (
          <div
            key={i}
            className="flex items-center"
            style={{ height: LINE_HEIGHT_PX }}
          >
            <span className="mr-10 ml-6 h-2 w-4 shrink-0 rounded-full bg-white/[0.07]" />
            <span
              className="flex gap-[1ch] pl-3"
              style={{ marginLeft: `${line.indent}ch` }}
            >
              {line.words.map((columns, word) => (
                <span
                  key={word}
                  className="h-2 rounded-full bg-white/10"
                  style={{ width: `${columns}ch` }}
                />
              ))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
