import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from "react-native";
import { stageById } from "../content";
import { useI18n } from "../i18n";
import { useNav } from "../nav";
import { useShore, useStore } from "../store";
import { colors, fonts } from "../theme";
import { Button, mirrorFrameHeight, QuietLink, Screen, useContentWidth, useFoldHeight, WideMirror } from "../ui";

const practice = require("../../assets/card-practice.jpg");
const journal = require("../../assets/card-journal.jpg");

const stageIds = ["awakening", "acceptance", "analysis", "exit", "rebuilding", "creation"];

export function Home() {
  const nav = useNav();
  const { t, book } = useI18n();
  const { data } = useStore();
  const shore = useShore();
  const suggested = data.assessment ? stageById(data.assessment.choiceId, book) : undefined;
  const fold = useFoldHeight(true);
  const heroH = mirrorFrameHeight(useContentWidth());
  const cardImageH = Math.round(Math.min(120, Math.max(72, (fold - heroH - 80) / 2 - 48)));

  return (
    <Screen>
      <WideMirror height={heroH} style={styles.hero} />
      <Text style={styles.kicker}>{t.home.kicker}</Text>
      <Text style={styles.title}>{t.brand}</Text>

      <PictureCard
        source={practice}
        label={t.home.workbook}
        detail={t.home.workbookDetail}
        imageHeight={cardImageH}
        onPress={() => nav.reset({ name: "workbook" })}
      />
      <PictureCard
        source={journal}
        label={t.home.journal}
        detail={t.home.journalDetail}
        imageHeight={cardImageH}
        onPress={() => nav.reset({ name: "journal" })}
      />

      {suggested ? (
        <View style={styles.card}>
          <Text style={styles.cardKicker}>{t.home.chosen}</Text>
          <Text style={styles.cardTitle}>
            {t.numeral(suggested.numeral)}. {suggested.title}
          </Text>
          <Text style={styles.cardBody}>{suggested.subtitle}</Text>
          <Button label={t.home.continue} onPress={() => nav.push({ name: "stage", stageId: suggested.id })} />
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t.home.where}</Text>
          <Text style={styles.cardBody}>{t.home.five}</Text>
          <Button label={t.home.find} onPress={() => nav.push({ name: "assessment" })} />
        </View>
      )}

      <View style={styles.shoreHead}>
        <Text style={styles.section}>{t.home.marks}</Text>
        <Text style={styles.shoreCount}>{shore.total === 0 ? t.home.none : t.home.kept(shore.total)}</Text>
      </View>
      <View style={styles.lanterns}>
        {stageIds.map((id, index) => {
          const stage = stageById(id, book);
          const lit = stage ? shore.byStage[stage.id] > 0 : false;
          return (
            <View key={id} style={styles.lantern}>
              <View style={[styles.glass, lit && styles.glassLit]} />
              <Text style={styles.lanternNum}>{t.count(index + 1)}</Text>
            </View>
          );
        })}
      </View>
      <Text style={styles.sea}>{t.home.mirror}</Text>

      <View style={styles.links}>
        <QuietLink label={t.home.method} onPress={() => nav.push({ name: "about" })} />
        <QuietLink label={t.home.safety} onPress={() => nav.push({ name: "safety" })} />
        <QuietLink label={t.home.privacy} onPress={() => nav.push({ name: "privacy" })} />
      </View>
    </Screen>
  );
}

function PictureCard({
  source,
  label,
  detail,
  imageHeight,
  onPress,
}: {
  source: ImageSourcePropType;
  label: string;
  detail: string;
  imageHeight: number;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.picture}>
      <Image
        source={source}
        style={[styles.pictureImage, { height: imageHeight }]}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
      <View style={styles.pictureCopy}>
        <Text style={styles.pictureLabel}>{label}</Text>
        <Text style={styles.pictureDetail}>{detail}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: { marginBottom: 16 },
  kicker: { fontFamily: fonts.bodyItalic, color: colors.gold, fontSize: 13 },
  title: { fontFamily: fonts.display, fontSize: 36, lineHeight: 38, color: colors.seaDeep, marginBottom: 10 },
  picture: {
    borderRadius: 22,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    marginBottom: 8,
  },
  pictureImage: { width: "100%", height: 112 },
  pictureCopy: { paddingHorizontal: 12, paddingVertical: 7 },
  pictureLabel: { fontFamily: fonts.display, fontSize: 24, lineHeight: 26, color: colors.seaDeep },
  pictureDetail: { fontFamily: fonts.bodyItalic, fontSize: 13, color: colors.inkSoft, marginTop: 2 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 8,
    marginBottom: 22,
  },
  cardKicker: { fontFamily: fonts.bodyItalic, color: colors.roseDeep, fontSize: 13 },
  cardTitle: { fontFamily: fonts.display, fontSize: 28, color: colors.ink },
  cardBody: { fontFamily: fonts.body, fontSize: 14, lineHeight: 22, color: colors.inkSoft, marginBottom: 6 },
  shoreHead: { gap: 4, marginBottom: 12 },
  section: { fontFamily: fonts.display, fontSize: 26, color: colors.seaDeep },
  shoreCount: { fontFamily: fonts.bodyItalic, color: colors.inkSoft, fontSize: 13 },
  lanterns: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  lantern: { alignItems: "center", gap: 6 },
  glass: {
    width: 14,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: colors.gold,
    backgroundColor: "transparent",
  },
  glassLit: { backgroundColor: colors.gold, borderColor: colors.gold },
  lanternNum: { fontFamily: fonts.display, color: colors.inkSoft, fontSize: 14 },
  sea: { fontFamily: fonts.bodyItalic, color: colors.inkSoft, fontSize: 13, lineHeight: 20, marginBottom: 18 },
  links: { flexDirection: "row", justifyContent: "space-between" },
});
