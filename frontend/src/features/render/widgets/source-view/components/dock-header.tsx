import { SourcePath } from "../../../components/source-path";

interface Props {
  file: string;
  language: string | null;
  hostUrl: string | null;
  hasDetails: boolean;
  detailsShown: boolean;
  onDetails: () => void;
  onFolder: (path: string) => void;
  onClose: () => void;
}

function hostName(url: string): string {
  return new URL(url).host;
}

export function DockHeader({
  file,
  language,
  hostUrl,
  hasDetails,
  detailsShown,
  onDetails,
  onFolder,
  onClose,
}: Props) {
  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <SourcePath file={file} onFolder={onFolder} />
      </div>
      {language && <span className="text-gray-500">{language}</span>}
      {hostUrl && (
        <a
          href={hostUrl}
          target="_blank"
          rel="noreferrer"
          className="text-gray-500 hover:text-gray-200"
          title="Open this file at this commit"
        >
          {hostName(hostUrl)}
        </a>
      )}
      {hasDetails && (
        <button
          onClick={onDetails}
          className="text-gray-500 hover:text-gray-200"
        >
          {detailsShown ? "hide details" : "show details"}
        </button>
      )}
      <button
        onClick={onClose}
        className="text-gray-500 hover:text-gray-200"
        title="Close the source (Esc)"
      >
        x
      </button>
    </div>
  );
}
