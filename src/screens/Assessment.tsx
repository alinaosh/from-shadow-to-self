import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { stageById, workbook } from "../content";
import { useNav } from "../nav";
import { useStore, type Assessment as AssessmentRecord } from "../store";
import { colors, fonts } from "../theme";
import { Button, Ornament, Screen } from "../ui";

type Safety = AssessmentRecord["safety"];

const sentences: { id: string; text: string }[] = [
  {
    id: "awakening",
    text: "I am beginning to see that something is wrong, and the picture still blurs.",
  },
  {
    id: "acceptance",
    text: "I know what happened, and I am learning to stop blaming myself for it.",
  },
  {
    id: "analysis",
    text: "I want to understand the cycle, the pressure, and where my boundaries were.",
  },
  {
    id: "exit",
    text: "I need a plan for safety, money, housing, work, or the children.",
  },
  {
    id: "rebuilding",
    text: "I am finding my name, my body, my voice and my time again.",
  },
  {
    id: "creation",
    text: "I am ready to make something of my own from what I lived.",
  },
];

export function Assessment() {
  const nav = useNav();
  const { saveAssessment } = useStore();
  const [step, setStep] = useState(0);
  const [safety, setSafety] = useState<Safety | null>(null);
  const [choiceId, setChoiceId] = useState<string | null>(null);
  const [canNamePattern, setCanNamePattern] = useState<boolean | null>(null);
  const [selfBlame, setSelfBlame] = useState<boolean | null>(null);
  const [alreadyCreating, setAlreadyCreating] = useState<boolean | null>(null);
  const [shoreId, setShoreId] = useState<string | null>(null);

  const finish = (creating: boolean) => {
    if (!safety || !choiceId || canNamePattern === null || selfBlame === null) return;
    const record: AssessmentRecord = {
      completedAt: new Date().toISOString(),
      choiceId,
      safety,
      canNamePattern,
      selfBlame,
      alreadyCreating: creating,
    };
    saveAssessment(record);
    setAlreadyCreating(creating);
    setShoreId(choiceId);
    setStep(5);
  };

  const openShore = () => {
    if (!shoreId) return;
    nav.reset({ name: "stage", stageId: shoreId });
  };

  return (
    <Screen tab={false} back>
      <Text style={styles.kicker}>A place to begin</Text>
      <Text style={styles.title}>Where am I?</Text>
      <Ornament />
      {step < 5 ? (
        <Text style={styles.step}>Question {step + 1} of 5</Text>
      ) : null}

      {step === 0 ? (
        <Question
          prompt="Right now, how safe do you feel? There is no wrong answer."
          options={[
            ["steady", "I am not afraid for my safety today."],
            ["unsure", "I am unsure."],
            ["afraid", "I am afraid for myself, or for a child."],
          ]}
          selected={safety}
          onSelect={(value) => {
            setSafety(value as Safety);
            setStep(1);
          }}
        />
      ) : null}

      {step === 1 ? (
        <Question
          prompt="Which sentence is the truest today? This does not rank you."
          options={sentences.map((item) => [item.id, item.text])}
          selected={choiceId}
          onSelect={(value) => {
            setChoiceId(value);
            setStep(2);
          }}
        />
      ) : null}

      {step === 2 ? (
        <Question
          prompt="Can you name what keeps happening — control, humiliation, sudden kindness, doubt cast on your memory — without explaining it away?"
          options={[
            ["yes", "I can name the pattern."],
            ["no", "Not yet. It still blurs."],
          ]}
          selected={canNamePattern === null ? null : canNamePattern ? "yes" : "no"}
          onSelect={(value) => {
            setCanNamePattern(value === "yes");
            setStep(3);
          }}
        />
      ) : null}

      {step === 3 ? (
        <Question
          prompt="Does it still feel as though what happened was mostly your fault?"
          options={[
            ["no", "The blame has loosened."],
            ["yes", "It still feels mostly my fault."],
          ]}
          selected={selfBlame === null ? null : selfBlame ? "yes" : "no"}
          onSelect={(value) => {
            setSelfBlame(value === "yes");
            setStep(4);
          }}
        />
      ) : null}

      {step === 4 ? (
        <Question
          prompt="Are you already making something that belongs to you — a page, a plan, a skill, a move?"
          options={[
            ["yes", "Yes. Something of mine has started."],
            ["no", "Not yet."],
          ]}
          selected={alreadyCreating === null ? null : alreadyCreating ? "yes" : "no"}
          onSelect={(value) => finish(value === "yes")}
        />
      ) : null}

      {step === 5 && shoreId && safety && canNamePattern !== null && selfBlame !== null && alreadyCreating !== null ? (
        <Result
          shoreId={shoreId}
          safety={safety}
          canNamePattern={canNamePattern}
          selfBlame={selfBlame}
          alreadyCreating={alreadyCreating}
          onChoose={setShoreId}
          onOpen={openShore}
        />
      ) : null}
    </Screen>
  );
}

function Question({
  prompt,
  options,
  selected,
  onSelect,
}: {
  prompt: string;
  options: string[][];
  selected: string | null;
  onSelect: (value: string) => void;
}) {
  return (
    <View>
      <Text style={styles.prompt}>{prompt}</Text>
      <View style={styles.options}>
        {options.map(([id, label]) => {
          const active = selected === id;
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              onPress={() => onSelect(id)}
              style={[styles.option, active && styles.optionOn]}
            >
              <Text style={[styles.optionText, active && styles.optionTextOn]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function Result({
  shoreId,
  safety,
  canNamePattern,
  selfBlame,
  alreadyCreating,
  onChoose,
  onOpen,
}: {
  shoreId: string;
  safety: Safety;
  canNamePattern: boolean;
  selfBlame: boolean;
  alreadyCreating: boolean;
  onChoose: (id: string) => void;
  onOpen: () => void;
}) {
  const nav = useNav();
  const stage = stageById(shoreId);
  if (!stage) return null;

  return (
    <View>
      <Text style={styles.prompt}>
        The sentence you chose opens onto {stage.title}. Nothing behind you is closed,
        and nothing ahead is locked.
      </Text>
      {safety === "afraid" ? (
        <View style={styles.alert}>
          <Text style={styles.alertTitle}>Safety comes before the book.</Text>
          <Text style={styles.alertBody}>
            If you are in immediate danger, contact the emergency number where you are.
            In the European Union that number is 112. This app cannot protect you in the
            moment. The Exit Strategy chapter is for planning, not for a sudden confrontation.
          </Text>
          <Button label="Read the safety note" onPress={() => nav.push({ name: "safety" })} tone="sea" />
        </View>
      ) : null}
      {safety === "unsure" ? (
        <Text style={styles.aside}>
          If you are unsure about safety, read the safety note before you make a plan to leave.
        </Text>
      ) : null}
      {!canNamePattern ? (
        <Text style={styles.aside}>
          Awakening is there whenever the picture blurs. You can open it without leaving the place you chose.
        </Text>
      ) : null}
      {selfBlame ? (
        <Text style={styles.aside}>
          If self-blame is loud, Acceptance is a kind place to sit. It does not replace the place you chose.
        </Text>
      ) : null}
      {alreadyCreating ? (
        <Text style={styles.aside}>
          Creation stays open. Making something of your own can begin before every earlier page is finished.
        </Text>
      ) : null}
      <Text style={styles.choose}>You may choose another place.</Text>
      <View style={styles.shores}>
        {workbook.stages.map((item) => {
          const active = item.id === shoreId;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              onPress={() => onChoose(item.id)}
              style={[styles.shore, active && styles.shoreOn]}
            >
              <Text style={[styles.shoreNum, active && styles.shoreNumOn]}>{item.numeral}</Text>
              <Text style={[styles.shoreName, active && styles.shoreNameOn]}>{item.title}</Text>
            </Pressable>
          );
        })}
      </View>
      <Button label={`Open ${stage.title}`} onPress={onOpen} />
      <View style={{ height: 12 }} />
      <Button label="See the whole map" onPress={() => nav.reset({ name: "map" })} tone="sea" />
    </View>
  );
}

const styles = StyleSheet.create({
  kicker: {
    fontFamily: fonts.bodyItalic,
    color: colors.gold,
    fontSize: 13,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 42,
    color: colors.seaDeep,
    marginTop: 4,
  },
  step: {
    fontFamily: fonts.body,
    color: colors.roseDeep,
    marginBottom: 8,
  },
  prompt: {
    fontFamily: fonts.displayItalic,
    fontSize: 24,
    lineHeight: 32,
    color: colors.ink,
    marginBottom: 16,
  },
  options: { gap: 10 },
  option: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 14,
  },
  optionOn: { borderColor: colors.rose, backgroundColor: colors.roseWash },
  optionText: {
    fontFamily: fonts.body,
    color: colors.ink,
    fontSize: 15,
    lineHeight: 23,
  },
  optionTextOn: { color: colors.roseDeep },
  alert: {
    backgroundColor: colors.foam,
    borderRadius: 16,
    padding: 16,
    gap: 10,
    marginBottom: 14,
  },
  alertTitle: { fontFamily: fonts.display, fontSize: 24, color: colors.seaDeep },
  alertBody: { fontFamily: fonts.body, fontSize: 14, lineHeight: 22, color: colors.ink },
  aside: {
    fontFamily: fonts.bodyItalic,
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 10,
  },
  choose: {
    fontFamily: fonts.body,
    color: colors.inkSoft,
    marginTop: 8,
    marginBottom: 10,
  },
  shores: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 18 },
  shore: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: colors.card,
  },
  shoreOn: { backgroundColor: colors.sea, borderColor: colors.sea },
  shoreNum: { fontFamily: fonts.display, color: colors.gold, fontSize: 14 },
  shoreNumOn: { color: colors.paper },
  shoreName: { fontFamily: fonts.body, color: colors.ink, fontSize: 13 },
  shoreNameOn: { color: colors.paper },
});
