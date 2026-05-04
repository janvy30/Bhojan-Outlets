import { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { DASHBOARD_COLUMNS } from "../constants/dashboardColumns";

const DashboardContext = createContext<any>(null);

const STORAGE_KEY = "dashboard_columns";
const VERSION_KEY = "dashboard_columns_version";
const CURRENT_VERSION = "2.0";

const DEFAULT_KEYS = [
  "restaurant_name",
  "client_name",
  "city",
  "phone",
  "email",
  "outlets",
  "status",
  "subscription_plan",
];

export const DashboardProvider = ({ children }: any) => {
  const [columns, setColumns] = useState<any[]>([]);
  const [initialized, setInitialized] = useState(false);

  const getDefaultColumns = () =>
    DASHBOARD_COLUMNS.map((c) => ({
      ...c,
      selected: DEFAULT_KEYS.includes(c.key),
    }));

  useEffect(() => {
    const load = async () => {
      try {
        const savedVersion = await AsyncStorage.getItem(VERSION_KEY);
        const saved = await AsyncStorage.getItem(STORAGE_KEY);

        if (savedVersion !== CURRENT_VERSION || !saved) {
          const defaults = getDefaultColumns();
          setColumns(defaults);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
          await AsyncStorage.setItem(VERSION_KEY, CURRENT_VERSION);
        } else {
          const parsed = JSON.parse(saved);

          const isValid =
            Array.isArray(parsed) &&
            parsed.every(
              (c: any) =>
                c && typeof c === "object" && "key" in c && "selected" in c
            );

          if (isValid) {
            setColumns(parsed);
          } else {
            const defaults = getDefaultColumns();
            setColumns(defaults);
          }
        }
      } catch (err) {
        const defaults = getDefaultColumns();
        setColumns(defaults);
      } finally {
        setInitialized(true);
      }
    };

    load();
  }, []);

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