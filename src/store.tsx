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

export type Data = {
  welcomeSeen: boolean;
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
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!alive) return;
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<Data>;
          const next: Data = {
            ...emptyData(),
            ...parsed,
            project: { ...emptyProject(), ...parsed.project },
            answers: parsed.answers ?? {},
            journal: parsed.journal ?? [],
          };
          setData(next);
          setUnlocked(!next.pinHash);
        }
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
        setData(emptyData());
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
