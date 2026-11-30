import { useFonts } from "expo-font";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, type ReactNode } from "react";
import { Platform, useWindowDimensions, View, type ViewStyle } from "react-native";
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
import { Privacy } from "./src/screens/Privacy";
import { Safety } from "./src/screens/Safety";
import { StageScreen } from "./src/screens/Stage";
import { Welcome } from "./src/screens/Welcome";
import { Workbook } from "./src/screens/Workbook";
import { StoreProvider, useStore } from "./src/store";
import { colors } from "./src/theme";
import { IPHONE_HEIGHT, IPHONE_WIDTH } from "./src/ui";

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
      <View style={{ flex: 1, backgroundColor: colors.seaDeep, alignItems: "center", justifyContent: "center" }}>
        <PhoneFrame>
          <StatusBar style="dark" />
          <StoreProvider>
            <NavProvider>
              {fontsLoaded || fontError ? <Gate /> : <View style={{ flex: 1, backgroundColor: colors.ivory }} />}
            </NavProvider>
          </StoreProvider>
        </PhoneFrame>
      </View>
    </SafeAreaProvider>
  );
}

function PhoneFrame({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  const framed = Platform.OS === "web" && width >= 700;
  if (!framed) {
    return <View style={{ flex: 1, width: "100%", backgroundColor: colors.ivory }}>{children}</View>;
  }
  const scale = Math.min((width - 48) / IPHONE_WIDTH, (height - 48) / IPHONE_HEIGHT);
  const frame: ViewStyle = {
    width: IPHONE_WIDTH * scale,
    height: IPHONE_HEIGHT * scale,
    borderRadius: 46 * scale,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: colors.gold,
    backgroundColor: colors.ivory,
  };
  const inner: ViewStyle = {
    width: IPHONE_WIDTH,
    height: IPHONE_HEIGHT,
    backgroundColor: colors.ivory,
    transform: [{ scale }],
    transformOrigin: "top left",
  };
  return (
    <View style={frame}>
      <View style={inner}>{children}</View>
    </View>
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
    else nav.reset({ name: "welcome" });
  }, [store.ready, store.data.pinHash, store.unlocked, nav]);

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
    case "workbook":
      return <Workbook />;
    case "stage":
      return <StageScreen stageId={route.stageId} />;
    case "block":
      return <BlockScreen stageId={route.stageId} blockId={route.blockId} />;
    case "journal":
      return <Journal />;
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
