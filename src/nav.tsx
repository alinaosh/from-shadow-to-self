import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

export type Route =
  | { name: "boot" }
  | { name: "welcome" }
  | { name: "assessment" }
  | { name: "home" }
  | { name: "map" }
  | { name: "workbook" }
  | { name: "stage"; stageId: string }
  | { name: "block"; stageId: string; blockId: string }
  | { name: "journal" }
  | { name: "project" }
  | { name: "about" }
  | { name: "safety" }
  | { name: "privacy" }
  | { name: "discreet" }
  | { name: "lock" };

export type TabName = "home" | "map" | "workbook" | "journal" | "project";

type NavValue = {
  route: Route;
  stack: Route[];
  push: (route: Route) => void;
  replace: (route: Route) => void;
  reset: (route: Route) => void;
  back: () => void;
};

const NavContext = createContext<NavValue | null>(null);

export function NavProvider({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<Route[]>([{ name: "boot" }]);
  const value = useMemo<NavValue>(() => {
    const route = stack[stack.length - 1] ?? { name: "boot" };
    return {
      route,
      stack,
      push: (next) => setStack((prev) => [...prev, next]),
      replace: (next) => setStack((prev) => [...prev.slice(0, -1), next]),
      reset: (next) => setStack([next]),
      back: () => setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev)),
    };
  }, [stack]);
  return <NavContext.Provider value={value}>{children}</NavContext.Provider>;
}

export function useNav() {
  const value = useContext(NavContext);
  if (!value) throw new Error("Nav missing");
  return value;
}

export function tabFor(route: Route): TabName {
  if (route.name === "map") return "map";
  if (route.name === "journal") return "journal";
  if (route.name === "project") return "project";
  if (route.name === "workbook" || route.name === "stage" || route.name === "block") {
    return "workbook";
  }
  return "home";
}
