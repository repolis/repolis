interface Segment {
  name: string;
  path: string;
}

function segments(file: string): Segment[] {
  const parts = file.split("/").filter(Boolean);
  return parts.map((name, i) => ({
    name,
    path: parts.slice(0, i + 1).join("/"),
  }));
}

interface Props {
  file: string;
  onFolder: (path: string) => void;
}

export function SourcePath({ file, onFolder }: Props) {
  return (
    <div className="font-mono text-[11px] break-all text-gray-400">
      {segments(file).map((s, i) => (
        <span key={s.path}>
          {i > 0 && "/"}
          <button
            onClick={() => onFolder(s.path)}
            className="hover:text-sky-300 hover:underline"
            title={`Focus ${s.path} in the file tree`}
          >
            {s.name}
          </button>
        </span>
      ))}
    </div>
  );
}
