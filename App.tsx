import { useFonts } from "expo-font";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef } from "react";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  CormorantGaramond_500Medium_Italic,
  CormorantGaramond_600SemiBold,
} from "@expo-google-fonts/cormorant-garamond";
import {
  LibreBaskerville_400Regular,
  LibreBaskerville_400Regular_Italic,
  LibreBaskerville_700Bold,
} from "@expo-google-fonts/libre-baskerville";
import { NavProvider, useNav } from "./src/nav";
import { About } from "./src/screens/About";
import { Assessment } from "./src/screens/Assessment";
import { BlockScreen } from "./src/screens/Block";
import { Discreet } from "./src/screens/Discreet";
import { Home } from "./src/screens/Home";
import { Journal } from "./src/screens/Journal";
import { Lock } from "./src/screens/Lock";
import { Map } from "./src/screens/Map";
import { Privacy } from "./src/screens/Privacy";
import { Project } from "./src/screens/Project";
import { Safety } from "./src/screens/Safety";
import { StageScreen } from "./src/screens/Stage";
import { Welcome } from "./src/screens/Welcome";
import { Workbook } from "./src/screens/Workbook";
import { StoreProvider, useStore } from "./src/store";
import { colors } from "./src/theme";

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    CormorantGaramond_600SemiBold,
    CormorantGaramond_500Medium_Italic,
    LibreBaskerville_400Regular,
    LibreBaskerville_400Regular_Italic,
    LibreBaskerville_700Bold,
  });

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: colors.seaDeep, alignItems: "center" }}>
        <View style={{ flex: 1, width: "100%", maxWidth: 460, backgroundColor: colors.ivory }}>
          <StatusBar style="dark" />
          <StoreProvider>
            <NavProvider>
              {fontsLoaded || fontError ? <Gate /> : <View style={{ flex: 1, backgroundColor: colors.ivory }} />}
            </NavProvider>
          </StoreProvider>
        </View>
      </View>
    </SafeAreaProvider>
  );
}

function Gate() {
  const store = useStore();
  const nav = useNav();
  const started = useRef(false);

  useEffect(() => {
    if (!store.ready || started.current) return;
    started.current = true;
    if (store.data.pinHash && !store.unlocked) nav.reset({ name: "lock" });
    else if (!store.data.welcomeSeen && !store.data.assessment) nav.reset({ name: "welcome" });
    else nav.reset({ name: "home" });
  }, [store.ready, store.data.pinHash, store.data.welcomeSeen, store.data.assessment, store.unlocked, nav]);

  if (!store.ready || nav.route.name === "boot") {
    return <View style={{ flex: 1, backgroundColor: colors.ivory }} />;
  }
  return <Router />;
}

function Router() {
  const { route } = useNav();
  switch (route.name) {
    case "welcome":
      return <Welcome />;
    case "assessment":
      return <Assessment />;
    case "home":
      return <Home />;
    case "map":
      return <Map />;
    case "workbook":
      return <Workbook />;
    case "stage":
      return <StageScreen stageId={route.stageId} />;
    case "block":
      return <BlockScreen stageId={route.stageId} blockId={route.blockId} />;
    case "journal":
      return <Journal />;
    case "project":
      return <Project />;
    case "about":
      return <About />;
    case "safety":
      return <Safety />;
    case "privacy":
      return <Privacy />;
    case "discreet":
      return <Discreet />;
    case "lock":
      return <Lock />;
    default:
      return <Home />;
  }
}
