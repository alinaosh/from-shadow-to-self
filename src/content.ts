import data from "./content/workbook.json";

export type Field = { id: string; label: string };
export type Exercise = {
  id: string;
  title: string;
  prompt: string[];
  fields: Field[];
};
export type Block = {
  id: string;
  title: string;
  paragraphs: string[];
  exercises: Exercise[];
};
export type Stage = {
  id: string;
  numeral: string;
  title: string;
  subtitle: string;
  epigraph: string | null;
  intro: string[];
  closing: string[];
  blocks: Block[];
};
export type Workbook = { intro: string[]; stages: Stage[] };

export const workbook = data as Workbook;

export function stageById(id: string): Stage | undefined {
  return workbook.stages.find((stage) => stage.id === id);
}

export function blockById(stageId: string, blockId: string) {
  const stage = stageById(stageId);
  const block = stage?.blocks.find((item) => item.id === blockId);
  if (!stage || !block) return null;
  return { stage, block };
}

export function answerKey(stageId: string, blockId: string, exerciseId: string) {
  return `${stageId}/${blockId}/${exerciseId}`;
}
