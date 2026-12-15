import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { answerKey, workbook } from "./content";

const STORAGE_KEY = "fsts.v1";

export type Mood = "calm" | "heavy" | "angry" | "hopeful" | "numb" | "tender";
export type JournalKind = "entry" | "letter" | "insight";

export type JournalEntry = {
  id: string;
  kind: JournalKind;
  mood: Mood | null;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
};

export type Assessment = {
  completedAt: string;
  choiceId: string;
  safety: "steady" | "unsure" | "afraid";
  canNamePattern: boolean;
  selfBlame: boolean;
  alreadyCreating: boolean;
};

export type ProjectCard = {
  name: string;
  make: string;
  audience: string;
  purpose: string;
  abilities: string;
  planning: string;
  creating: string;
  practice: string;
};

type Answer = { fields: Record<string, string>; updatedAt: string };

export type Lang = "ru" | "en" | "de";

export function isLang(value: unknown): value is Lang {
  return value === "ru" || value === "en" || value === "de";
}

function langFromQuery(): Lang | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = new URLSearchParams(window.location.search).get("lang");
    if (!raw) return null;
    const code = raw.trim().toLowerCase();
    if (code === "ru" || code.startsWith("ru-")) return "ru";
    if (code === "de" || code.startsWith("de-")) return "de";
    if (code === "en" || code.startsWith("en-")) return "en";
  } catch {
    return null;
  }
  return null;
}

function initialLang(): Lang {
  const fromQuery = langFromQuery();
  if (fromQuery) return fromQuery;
  const code = typeof navigator !== "undefined" ? navigator.language.toLowerCase() : "";
  if (code.startsWith("ru")) return "ru";
  if (code.startsWith("de")) return "de";
  return "en";
}

export type Data = {
  welcomeSeen: boolean;
  tutorialSeen: boolean;
  openingSeen: boolean;
  lang: Lang;
  assessment: Assessment | null;
  answers: Record<string, Answer>;
  journal: JournalEntry[];
  project: ProjectCard;
  pinHash: string | null;
};

const emptyProject = (): ProjectCard => ({
  name: "",
  make: "",
  audience: "",
  purpose: "",
  abilities: "",
  planning: "",
  creating: "",
  practice: "",
});

export const emptyData = (): Data => ({
  welcomeSeen: false,
  tutorialSeen: false,
  openingSeen: false,
  lang: "en",
  assessment: null,
  answers: {},
  journal: [],
  project: emptyProject(),
  pinHash: null,
});

type StoreValue = {
  ready: boolean;
  data: Data;
  unlocked: boolean;
  setWelcomeSeen: () => void;
  setTutorialSeen: () => void;
  setOpeningSeen: () => void;
  setLang: (lang: Lang) => void;
  saveAssessment: (assessment: Assessment) => void;
  setAnswerField: (key: string, fieldId: string, value: string) => void;
  saveJournal: (entry: JournalEntry) => void;
  removeJournal: (id: string) => void;
  setProject: (patch: Partial<ProjectCard>) => void;
  setPin: (pin: string) => Promise<void>;
  clearPin: () => void;
  unlock: (pin: string) => Promise<boolean>;
  lock: () => void;
  erase: () => void;
};

const StoreContext = createContext<StoreValue | null>(null);

async function hashPin(pin: string) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `fsts:${pin}`);
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(emptyData);
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(true);

  useEffect(() => {
    let alive = true;
    // Share links like ?lang=de win over a previously saved language, then persist via the save effect.
    const queryLang = langFromQuery();
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!alive) return;
        if (!raw) {
          setData((prev) => ({ ...prev, lang: queryLang ?? initialLang() }));
          return;
        }
        const parsed = JSON.parse(raw) as Partial<Data>;
        const storedLang = isLang(parsed.lang) ? parsed.lang : null;
        const next: Data = {
          ...emptyData(),
          ...parsed,
          lang: queryLang ?? storedLang ?? initialLang(),
          project: { ...emptyProject(), ...parsed.project },
          answers: parsed.answers ?? {},
          journal: parsed.journal ?? [],
        };
        setData(next);
        setUnlocked(!next.pinHash);
      })
      .catch(() => undefined)
      .finally(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => undefined);
  }, [data, ready]);

  const value = useMemo<StoreValue>(
    () => ({
      ready,
      data,
      unlocked,
      setWelcomeSeen: () => setData((prev) => ({ ...prev, welcomeSeen: true })),
      setTutorialSeen: () => setData((prev) => ({ ...prev, tutorialSeen: true })),
      setOpeningSeen: () =>
        setData((prev) => ({ ...prev, openingSeen: true, tutorialSeen: true, welcomeSeen: true })),
      setLang: (lang) => setData((prev) => ({ ...prev, lang })),
      saveAssessment: (assessment) =>
        setData((prev) => ({ ...prev, assessment, welcomeSeen: true })),
      setAnswerField: (key, fieldId, fieldValue) =>
        setData((prev) => {
          const current = prev.answers[key] ?? { fields: {}, updatedAt: "" };
          return {
            ...prev,
            answers: {
              ...prev.answers,
              [key]: {
                fields: { ...current.fields, [fieldId]: fieldValue },
                updatedAt: new Date().toISOString(),
              },
            },
          };
        }),
      saveJournal: (entry) =>
        setData((prev) => {
          const exists = prev.journal.some((item) => item.id === entry.id);
          const journal = exists
            ? prev.journal.map((item) => (item.id === entry.id ? entry : item))
            : [entry, ...prev.journal];
          return { ...prev, journal };
        }),
      removeJournal: (id) =>
        setData((prev) => ({
          ...prev,
          journal: prev.journal.filter((item) => item.id !== id),
        })),
      setProject: (patch) =>
        setData((prev) => ({ ...prev, project: { ...prev.project, ...patch } })),
      setPin: async (pin) => {
        const pinHash = await hashPin(pin);
        setData((prev) => ({ ...prev, pinHash }));
        setUnlocked(true);
      },
      clearPin: () => setData((prev) => ({ ...prev, pinHash: null })),
      unlock: async (pin) => {
        const pinHash = await hashPin(pin);
        if (pinHash !== data.pinHash) return false;
        setUnlocked(true);
        return true;
      },
      lock: () => {
        if (data.pinHash) setUnlocked(false);
      },
      erase: () => {
        setData((prev) => ({ ...emptyData(), lang: prev.lang }));
        setUnlocked(true);
      },
    }),
    [data, ready, unlocked],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("Store missing");
  return value;
}

export function useShore() {
  const { data } = useStore();
  return useMemo(() => {
    const byStage: Record<string, number> = {};
    for (const stage of workbook.stages) {
      let kept = 0;
      for (const block of stage.blocks) {
        const exercises = block.exercises.length
          ? block.exercises
          : [{ id: "notes", fields: [{ id: "notes" }] }];
        for (const exercise of exercises) {
          const answer = data.answers[answerKey(stage.id, block.id, exercise.id)];
          if (answer && Object.values(answer.fields).some((value) => value.trim())) {
            kept += 1;
          }
        }
      }
      byStage[stage.id] = kept;
    }
    const total = Object.values(byStage).reduce((sum, count) => sum + count, 0);
    const lit = Object.values(byStage).filter((count) => count > 0).length;
    return { byStage, total, lit };
  }, [data.answers]);
}
