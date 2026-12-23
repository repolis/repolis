export interface LoadStage {
  name: string;
  done: number;
  total: number;
}

const STAGES_TO_CITY = [
  "engine",
  "server",
  "cloning",
  "parsing",
  "history",
  "linking",
];
export const STEPS_TO_CITY = STAGES_TO_CITY.length;

const STAGE_LABELS: Record<string, string> = {
  engine: "Starting the engine",
  server: "Contacting the server",
  cloning: "Cloning the repository",
  parsing: "Parsing the source",
  history: "Reading the git history",
  linking: "Linking the call graph",
  refining: "Refining with the model",
  associating: "Resolving ambiguous functions",
  naming: "Naming the districts",
};

export function stageNamed(name: string): LoadStage {
  return { name, done: 0, total: 0 };
}

export function stageLabel(stage: LoadStage): string {
  const label = STAGE_LABELS[stage.name] ?? stage.name;
  if (stage.total === 0) return label;
  return `${label}, ${stage.done} of ${stage.total}`;
}

export function stageShare(stage: LoadStage): number | null {
  if (stage.total === 0) return null;
  return Math.min(stage.done / stage.total, 1);
}

export function stepOf(stage: LoadStage): number {
  const step = STAGES_TO_CITY.indexOf(stage.name);
  return step === -1 ? STEPS_TO_CITY : step;
}
