import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { stageById } from "../content";
import { useI18n } from "../i18n";
import { useNav } from "../nav";
import { useStore, type Assessment as AssessmentRecord } from "../store";
import { colors, fonts } from "../theme";
import { Button, Ornament, Screen } from "../ui";

type Safety = AssessmentRecord["safety"];

const sentenceIds = ["awakening", "acceptance", "analysis", "exit", "rebuilding", "creation"];

export function Assessment() {
  const nav = useNav();
  const { t } = useI18n();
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
      <Text style={styles.kicker}>{t.assessment.kicker}</Text>
      <Text style={styles.title}>{t.assessment.title}</Text>
      <Ornament />
      {step < 5 ? <Text style={styles.step}>{t.assessment.step(step + 1)}</Text> : null}

      {step === 0 ? (
        <Question
          prompt={t.assessment.q1}
          options={[
            ["steady", t.assessment.steady],
            ["unsure", t.assessment.unsure],
            ["afraid", t.assessment.afraid],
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
          prompt={t.assessment.q2}
          options={sentenceIds.map((id, index) => [id, t.assessment.sentences[index]])}
          selected={choiceId}
          onSelect={(value) => {
            setChoiceId(value);
            setStep(2);
          }}
        />
      ) : null}

      {step === 2 ? (
        <Question
          prompt={t.assessment.q3}
          options={[
            ["yes", t.assessment.nameYes],
            ["no", t.assessment.nameNo],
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
          prompt={t.assessment.q4}
          options={[
            ["no", t.assessment.blameNo],
            ["yes", t.assessment.blameYes],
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
          prompt={t.assessment.q5}
          options={[
            ["yes", t.assessment.createYes],
            ["no", t.assessment.createNo],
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
  const { t, book } = useI18n();
  const stage = stageById(shoreId, book);
  if (!stage) return null;

  return (
    <View>
      <Text style={styles.prompt}>{t.assessment.result(stage.title)}</Text>
      {safety === "afraid" ? (
        <View style={styles.alert}>
          <Text style={styles.alertTitle}>{t.assessment.alertTitle}</Text>
          <Text style={styles.alertBody}>{t.assessment.alertBody}</Text>
          <Button label={t.assessment.safetyNote} onPress={() => nav.push({ name: "safety" })} tone="sea" />
        </View>
      ) : null}
      {safety === "unsure" ? <Text style={styles.aside}>{t.assessment.unsureNote}</Text> : null}
      {!canNamePattern ? <Text style={styles.aside}>{t.assessment.blur}</Text> : null}
      {selfBlame ? <Text style={styles.aside}>{t.assessment.blame}</Text> : null}
      {alreadyCreating ? <Text style={styles.aside}>{t.assessment.creating}</Text> : null}
      <Text style={styles.choose}>{t.assessment.choose}</Text>
      <View style={styles.shores}>
        {book.stages.map((item) => {
          const active = item.id === shoreId;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              onPress={() => onChoose(item.id)}
              style={[styles.shore, active && styles.shoreOn]}
            >
              <Text style={[styles.shoreNum, active && styles.shoreNumOn]}>{t.numeral(item.numeral)}</Text>
              <Text style={[styles.shoreName, active && styles.shoreNameOn]}>{item.title}</Text>
            </Pressable>
          );
        })}
      </View>
      <Button label={t.assessment.open(stage.title)} onPress={onOpen} />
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
