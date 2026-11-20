import { StyleSheet, Text, View } from "react-native";
import { answerKey, blockById, type Exercise } from "../content";
import { useStore } from "../store";
import { colors, fonts } from "../theme";
import { displayTitle, Field, Ornament, Prose, Screen } from "../ui";

export function BlockScreen({ stageId, blockId }: { stageId: string; blockId: string }) {
  const found = blockById(stageId, blockId);
  if (!found) {
    return (
      <Screen back>
        <Text style={styles.title}>This chapter is missing.</Text>
      </Screen>
    );
  }
  const { stage, block } = found;
  const shown = displayTitle(block.title);
  const exercises: Exercise[] = block.exercises.length
    ? block.exercises
    : [
        {
          id: "notes",
          title: "Notes on this chapter",
          prompt: ["Keep anything you want to remember. Nothing here is required."],
          fields: [{ id: "notes", label: "What I want to keep" }],
        },
      ];

  return (
    <Screen back>
      <Text style={styles.kicker}>
        Stage {stage.numeral} · {stage.title}
      </Text>
      <Text style={styles.title}>{shown.title}</Text>
      {shown.kicker ? <Text style={styles.deck}>{shown.kicker}</Text> : null}
      <Ornament />
      <Prose paragraphs={block.paragraphs} />
      {exercises.map((exercise) => (
        <ExerciseCard
          key={exercise.id}
          stageId={stage.id}
          blockId={block.id}
          exercise={exercise}
        />
      ))}
    </Screen>
  );
}

function ExerciseCard({
  stageId,
  blockId,
  exercise,
}: {
  stageId: string;
  blockId: string;
  exercise: Exercise;
}) {
  const { data, setAnswerField } = useStore();
  const key = answerKey(stageId, blockId, exercise.id);
  const saved = data.answers[key]?.fields ?? {};
  const kept = Object.values(saved).some((value) => value.trim());

  return (
    <View style={styles.card}>
      <Text style={styles.exerciseKicker}>Exercise</Text>
      <Text style={styles.exerciseTitle}>{exercise.title}</Text>
      <Prose paragraphs={exercise.prompt.filter((line) => !line.startsWith("Exercise"))} />
      {exercise.fields.map((field) => (
        <Field
          key={field.id}
          label={field.label}
          value={saved[field.id] ?? ""}
          onChangeText={(value) => setAnswerField(key, field.id, value)}
        />
      ))}
      <Text style={styles.kept}>
        {kept
          ? "A pearl rests on this shore. It stays until you erase it."
          : "These lines stay on this phone as you write. Leaving them blank is allowed."}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  kicker: { fontFamily: fonts.bodyItalic, color: colors.gold, fontSize: 13 },
  title: { fontFamily: fonts.display, fontSize: 36, lineHeight: 40, color: colors.seaDeep },
  deck: { fontFamily: fonts.displayItalic, fontSize: 20, color: colors.roseDeep, marginTop: 4 },
  card: {
    marginTop: 8,
    marginBottom: 18,
    backgroundColor: colors.roseWash,
    borderRadius: 18,
    padding: 14,
  },
  exerciseKicker: { fontFamily: fonts.body, color: colors.roseDeep, fontSize: 12, letterSpacing: 0.4 },
  exerciseTitle: { fontFamily: fonts.display, fontSize: 28, color: colors.ink, marginBottom: 8 },
  kept: { fontFamily: fonts.bodyItalic, color: colors.inkSoft, fontSize: 13, lineHeight: 20 },
});
