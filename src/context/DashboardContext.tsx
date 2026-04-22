import { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { DASHBOARD_COLUMNS } from "../constants/dashboardColumns";

const STORAGE_KEY = "dashboard_columns";

const DashboardContext = createContext<any>(null);

export const DashboardProvider = ({ children }: any) => {
  const [columns, setColumns] = useState<any[]>([]);
  const [initialized, setInitialized] = useState(false);

  //   DEFAULT STATE BUILDER
  const getDefaultColumns = () =>
    DASHBOARD_COLUMNS.map((c) => ({
      ...c,
      selected: true,
    }));

  //   LOAD WITH VALIDATION + MIGRATION
  useEffect(() => {
    const load = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);

        if (!saved) throw new Error("No saved data");

        const parsed = JSON.parse(saved);

        // ✅ VALID STRUCTURE CHECK
        const isValid =
          Array.isArray(parsed) &&
          parsed.length > 0 &&
          parsed.every(
            (c: any) =>
              c &&
              typeof c === "object" &&
              "key" in c &&
              "label" in c &&
              "selected" in c
          );

        if (!isValid) throw new Error("Invalid format");

        //   OPTIONAL: ensure all latest columns exist
        const merged = DASHBOARD_COLUMNS.map((base) => {
          const found = parsed.find((p: any) => p.key === base.key);
          return found
            ? { ...base, selected: found.selected }
            : { ...base, selected: true };
        });

        setColumns(merged);
      } catch (err: any) {
        console.log("⚠️ Resetting dashboard columns:", err?.message);

        //   SAFE RESET
        const defaults = getDefaultColumns();
        setColumns(defaults);

        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
      } finally {
        setInitialized(true);
      }
    };

    load();
  }, []);

  //   SAVE (ONLY AFTER INIT)
  useEffect(() => {
    if (!initialized) return;

    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(columns));
  }, [columns, initialized]);

  return (
    <DashboardContext.Provider value={{ columns, setColumns }}>
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboardContext = () => {
  const context = useContext(DashboardContext);

  if (!context) {
    throw new Error("useDashboardContext must be used within DashboardProvider");
  }

  return context;
};
