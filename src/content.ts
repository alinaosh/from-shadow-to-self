import data from "./content/workbook.json";
import german from "./content/workbook.de.json";
import russian from "./content/workbook.ru.json";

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
export const workbookRu = russian as Workbook;
export const workbookDe = german as Workbook;

export function workbookFor(lang: "ru" | "en" | "de"): Workbook {
  if (lang === "ru") return workbookRu;
  if (lang === "de") return workbookDe;
  return workbook;
}

export function stageById(id: string, book: Workbook = workbook): Stage | undefined {
  return book.stages.find((stage) => stage.id === id);
}

export function blockById(stageId: string, blockId: string, book: Workbook = workbook) {
  const stage = stageById(stageId, book);
  const block = stage?.blocks.find((item) => item.id === blockId);
  if (!stage || !block) return null;
  return { stage, block };
}

export function answerKey(stageId: string, blockId: string, exerciseId: string) {
  return `${stageId}/${blockId}/${exerciseId}`;
}
