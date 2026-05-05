import React, { useEffect, useMemo, useState } from "react";
import { Platform, Text, View } from "react-native";
import { createStackNavigator } from "@react-navigation/stack";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import LoginScreen from "../../app/auth/login";
import ResetPasswordScreen from "../../app/auth/reset";
import AdminDashboardScreen from "../../app/admin/dashboard";
import AdminSubscriptionsScreen from "../../app/admin/subscriptions";
import AdminCreatePlanScreen from "../../app/admin/create-plan";
import AdminClientOnboardingScreen from "../../app/admin/client-onboarding";
import AdminManageAdminsScreen from "../../app/admin/manage-admins";
import AdminSavedDraftsScreen from "../../app/admin/saved-drafts";
import InactivePlansScreen from "../../app/admin/inactive-plans";
import ClientDashboardScreen from "../../app/client/dashboard";
import ClientUsersScreen from "../../app/client/users";
import ClientReportsScreen from "../../app/client/reports";
import ClientQrScreen from "../../app/client/qr";
import ClientRewardsScreen from "../../app/client/rewards";
import ClientAccessScreen from "../../app/client/access";
import CaptainDashboardScreen from "../../app/captain/dashboard";
import ManagerDashboardScreen from "../../app/manager/dashboard";
import CashierDashboardScreen from "../../app/cashier/dashboard";
import ChefDashboardScreen from "../../app/chef/dashboard";
import StorekeeperDashboardScreen from "../../app/storekeeper/dashboard";
import StaffDashboardScreen from "../../app/guest/dashboard";
import ProfileScreen from "../../app/profile";
import SettingsScreen from "../../app/settings";
import AdminLayout from "../components/layout/AdminLayout";
import OrderModule from "../modules/order/OrderModule";
import { useAuth } from "../context/AuthContext";
import ClientShell from "./ClientShell";
import { WebNavigationProvider} from "./router";
import { routeAliasMap } from "./router";
import ClientOutletsScreen from "../screens/client/outlets";
import OutletOnboardingScreen from "../screens/client/OutletOnboarding";

// ─── FIX: Import UsersScreen directly for the manager-specific route ───────
import UsersScreen from "../screens/client/UsersScreen";

// OutletProvider lives here — wraps the entire AppStack
import { OutletProvider } from "../context/OutletContext";

const NativeStack = createNativeStackNavigator();
const WebStack = createStackNavigator();

type WebRouteState = {
  name: string;
  params?: Record<string, unknown>;
};

function getStack() {
  return Platform.OS === "web" ? WebStack : NativeStack;
}

const nativeScreenOptions = {
  headerShown: false,
  animation: "none",
  contentStyle: {
    backgroundColor: "#f5f7fb",
  },
} as const;

class ScreenErrorBoundary extends React.Component<
  { screenName: string; children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { screenName: string; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: any) {
    return {
      hasError: true,
      message: error?.message || String(error),
    };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.log("[COMPONENT_RENDER] Screen crash", {
      screenName: this.props.screenName,
      error: error?.message || error,
      componentStack: errorInfo?.componentStack || "",
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
            backgroundColor: "#fff7ed",
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: "700", color: "#9a3412" }}>
            Screen crashed: {this.props.screenName}
          </Text>
          <Text style={{ marginTop: 8, color: "#7c2d12" }}>
            {this.state.message}
          </Text>
        </View>
      );
    }

    return this.props.children;
  }
}

function withLayout(
  LayoutComponent: React.ComponentType<{ children: React.ReactNode }>,
  ScreenComponent: React.ComponentType<any>,
  screenName: string
) {
  return function WrappedScreen(props: any) {
    useEffect(() => {
      console.log("[COMPONENT_RENDER] screen mount", {
        screenName,
        params: props?.route?.params ?? null,
      });

      return () => {
        console.log("[COMPONENT_RENDER] screen unmount", { screenName });
      };
    }, []);

    useEffect(() => {
      console.log("[RE_RENDER_TRIGGER] screen params changed", {
        screenName,
        params: props?.route?.params ?? null,
      });
    }, [props?.route?.params, screenName]);

    console.log("[COMPONENT_RENDER] screen render", {
      screenName,
      params: props?.route?.params ?? null,
    });

    return (
      <ScreenErrorBoundary screenName={screenName}>
        <LayoutComponent>
          <ScreenComponent {...props} />
        </LayoutComponent>
      </ScreenErrorBoundary>
    );
  };
}

function withScreenBoundary(
  ScreenComponent: React.ComponentType<any>,
  screenName: string
) {
  return function WrappedScreen(props: any) {
    useEffect(() => {
      console.log("[COMPONENT_RENDER] screen mount", {
        screenName,
        params: props?.route?.params ?? null,
      });

      return () => {
        console.log("[COMPONENT_RENDER] screen unmount", { screenName });
      };
    }, []);

    useEffect(() => {
      console.log("[RE_RENDER_TRIGGER] screen params changed", {
        screenName,
        params: props?.route?.params ?? null,
      });
    }, [props?.route?.params, screenName]);

    console.log("[COMPONENT_RENDER] screen render", {
      screenName,
      params: props?.route?.params ?? null,
    });

    return (
      <ScreenErrorBoundary screenName={screenName}>
        <ScreenComponent {...props} />
      </ScreenErrorBoundary>
    );
  };
}

const AdminDashboardRoute = withLayout(
  AdminLayout,
  AdminDashboardScreen,
  "AdminDashboard"
);
const AdminSubscriptionsRoute = withLayout(
  AdminLayout,
  AdminSubscriptionsScreen,
  "AdminSubscriptions"
);
const AdminCreatePlanRoute = withLayout(
  AdminLayout,
  AdminCreatePlanScreen,
  "AdminCreatePlan"
);
const AdminClientOnboardingRoute = withLayout(
  AdminLayout,
  AdminClientOnboardingScreen,
  "ClientOnboarding"
);
const AdminManageAdminsRoute = withLayout(
  AdminLayout,
  AdminManageAdminsScreen,
  "AdminManageAdmins"
);
const AdminSavedDraftsRoute = withLayout(
  AdminLayout,
  AdminSavedDraftsScreen,
  "SavedDrafts"
);

const AdminInactivePlansRoute = withLayout(
  AdminLayout,
  InactivePlansScreen,
  "AdminInactivePlans"
);

const ClientDashboardRoute = withLayout(
  ClientShell,
  ClientDashboardScreen,
  "ClientDashboard"
);
const ClientOutletsRoute    = withLayout(ClientShell, ClientOutletsScreen,    "ClientOutlets");
const OutletOnboardingRoute = withLayout(ClientShell, OutletOnboardingScreen, "OutletOnboarding");

const ClientUsersRoute = withLayout(ClientShell, ClientUsersScreen, "ClientUsers");
const ClientReportsRoute = withLayout(
  ClientShell,
  ClientReportsScreen,
  "ClientReports"
);
const ClientQrRoute = withLayout(ClientShell, ClientQrScreen, "ClientQr");
const ClientRewardsRoute = withLayout(
  ClientShell,
  ClientRewardsScreen,
  "ClientRewards"
);
const ClientAccessRoute = withLayout(
  ClientShell,
  ClientAccessScreen,
  "ClientAccess"
);

const CaptainDashboardRoute = withScreenBoundary(
  CaptainDashboardScreen,
  "CaptainDashboard"
);
const ManagerDashboardRoute = withScreenBoundary(
  ManagerDashboardScreen,
  "ManagerDashboard"
);
const CashierDashboardRoute = withScreenBoundary(
  CashierDashboardScreen,
  "CashierDashboard"
);
const ChefDashboardRoute = withScreenBoundary(ChefDashboardScreen, "ChefDashboard");
const StorekeeperDashboardRouteWrapped = withScreenBoundary(
  StorekeeperDashboardScreen,
  "StoreKeeperDashboard"
);
const StaffDashboardRoute = withScreenBoundary(
  StaffDashboardScreen,
  "StaffDashboard"
);
const ProfileRoute = withScreenBoundary(ProfileScreen, "Profile");
const SettingsRoute = withScreenBoundary(SettingsScreen, "Settings");
const ManagerUsersRoute = withScreenBoundary(UsersScreen, "ManagerUsers");

const webRouteComponents: Record<string, React.ComponentType<any>> = {
  AdminInactivePlans: AdminInactivePlansRoute,
  AdminDashboard: AdminDashboardRoute,
  AdminSubscriptions: AdminSubscriptionsRoute,
  AdminCreatePlan: AdminCreatePlanRoute,
  ClientOnboarding: AdminClientOnboardingRoute,
  AdminManageAdmins: AdminManageAdminsRoute,
  SavedDrafts: AdminSavedDraftsRoute,
  ClientDashboard: ClientDashboardRoute,
  ClientOutlets: ClientOutletsRoute,
  OutletOnboarding:     OutletOnboardingRoute,
  ClientUsers: ClientUsersRoute,
  ClientReports: ClientReportsRoute,
  ClientQr: ClientQrRoute,
  ClientRewards: ClientRewardsRoute,
  ClientAccess: ClientAccessRoute,
  CaptainDashboard: CaptainDashboardRoute,
  ManagerDashboard: ManagerDashboardRoute,
  ManagerUsers:         ManagerUsersRoute,
  CashierDashboard: CashierDashboardRoute,
  ChefDashboard: ChefDashboardRoute,
  StoreKeeperDashboard: StorekeeperDashboardRouteWrapped,
  StaffDashboard: StaffDashboardRoute,
  OrderManagement: OrderModule,
  Profile: ProfileRoute,
  Settings: SettingsRoute,
};

function getInitialAppRoute(user: any) {
  const userType = String(user?.user_type ?? "").toUpperCase();
  const roleName = String(
    user?.role_name ?? user?.role?.role_name ?? user?.role ?? ""
  ).toUpperCase();

  if (userType === "SUPER_ADMIN") {
    return "AdminDashboard";
  }

  if (roleName.includes("ADMIN")) {
    return "ClientDashboard";
  }

  if (roleName.startsWith("CAPTAIN")) {
    return "CaptainDashboard";
  }

  if (roleName.startsWith("MANAGER")) {
    return "ManagerDashboard";
  }

  if (roleName.startsWith("CASHIER")) {
    return "CashierDashboard";
  }

  if (roleName.startsWith("CHEF")) {
    return "ChefDashboard";
  }

  if (roleName.startsWith("STORE")) {
    return "StoreKeeperDashboard";
  }

  return "StaffDashboard";
}

export function AuthStack() {
  console.log("[COMPONENT_RENDER] AuthStack render");

  if (Platform.OS === "web") {
    return <WebAuthFlow />;
  }

  const Stack = getStack();

  return (
    <Stack.Navigator screenOptions={nativeScreenOptions}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
    </Stack.Navigator>
  );
}

function WebAuthFlow() {
  const [screen, setScreen] = useState<"Login" | "ResetPassword">("Login");

  const navigation = useMemo(
    () => ({
      navigate: (name: string) => {
        console.log("[RE_RENDER_TRIGGER] WebAuthFlow navigate", { name });
        setScreen(name === "ResetPassword" ? "ResetPassword" : "Login");
      },
      replace: (name: string) => {
        console.log("[RE_RENDER_TRIGGER] WebAuthFlow replace", { name });
        setScreen(name === "ResetPassword" ? "ResetPassword" : "Login");
      },
      goBack: () => {
        console.log("[RE_RENDER_TRIGGER] WebAuthFlow goBack");
        setScreen("Login");
      },
      canGoBack: () => screen === "ResetPassword",
    }),
    [screen]
  );

  console.log("[COMPONENT_RENDER] WebAuthFlow render", { screen });

  if (screen === "ResetPassword") {
    return <ResetPasswordScreen navigation={navigation} />;
  }

  return <LoginScreen navigation={navigation} />;
}

function WebAppStack({ user }: { user: any }) {
  const initialRoute = getInitialAppRoute(user);
  const [history, setHistory] = useState<WebRouteState[]>([
    { name: initialRoute, params: undefined },
  ]);

    const currentRoute = history[history.length - 1];
    const resolvedName =
      webRouteComponents[currentRoute.name]
        ? currentRoute.name
        : routeAliasMap[currentRoute.name] || currentRoute.name;

    const ScreenComponent =
      webRouteComponents[resolvedName] ?? webRouteComponents[initialRoute];


  const navigation = useMemo(
    () => ({
      navigate: (name: string, params?: Record<string, unknown>) => {
        console.log("[RE_RENDER_TRIGGER] WebAppStack navigate", { name, params });
        setHistory((previous) => [...previous, { name, params }]);
      },
      push: (name: string, params?: Record<string, unknown>) => {
        console.log("[RE_RENDER_TRIGGER] WebAppStack push", { name, params });
        setHistory((previous) => [...previous, { name, params }]);
      },
      replace: (name: string, params?: Record<string, unknown>) => {
        console.log("[RE_RENDER_TRIGGER] WebAppStack replace", { name, params });
        setHistory((previous) => [
          ...previous.slice(0, Math.max(previous.length - 1, 0)),
          { name, params },
        ]);
      },
      dispatch: (action: any) => {
        const nextName = action?.payload?.name;
        const nextParams = action?.payload?.params;

        if (action?.type === "REPLACE" && nextName) {
          console.log("[RE_RENDER_TRIGGER] WebAppStack dispatch replace", {
            nextName,
            nextParams,
          });
          setHistory((previous) => [
            ...previous.slice(0, Math.max(previous.length - 1, 0)),
            { name: nextName, params: nextParams },
          ]);
        }
      },
      goBack: () => {
        console.log("[RE_RENDER_TRIGGER] WebAppStack goBack");
        setHistory((previous) =>
          previous.length > 1 ? previous.slice(0, previous.length - 1) : previous
        );
      },
      canGoBack: () => history.length > 1,
    }),
    [history.length]
  );

  const providerValue = useMemo(
    () => ({
      route: currentRoute,
      push: (target: any) => {
        const name = typeof target === "string" ? target : target.pathname;
        const params = typeof target === "string" ? undefined : target.params;
        navigation.push(name, params);
      },
      replace: (target: any) => {
        const name = typeof target === "string" ? target : target.pathname;
        const params = typeof target === "string" ? undefined : target.params;
        navigation.replace(name, params);
      },
      back: navigation.goBack,
      canGoBack: navigation.canGoBack,
    }),
    [currentRoute, navigation]
  );

  console.log("[COMPONENT_RENDER] WebAppStack render", {
    initialRoute,
    currentRoute: currentRoute.name,
    hasParams: Boolean(currentRoute.params),
    historyDepth: history.length,
  });

  return (
    <WebNavigationProvider value={providerValue}>
      <View style={{ flex: 1, backgroundColor: "#f5f7fb", minHeight: "100%" }}>
        <ScreenComponent
          navigation={navigation}
          route={{ name: currentRoute.name, params: currentRoute.params ?? null }}
        />
      </View>
    </WebNavigationProvider>
  );
}

export function AppStack() {
  const { user } = useAuth();
  const Stack = getStack();
  const initialRoute = getInitialAppRoute(user);

  console.log("[COMPONENT_RENDER] AppStack render", {
    userType: user?.user_type ?? null,
    role: user?.role ?? user?.role_name ?? null,
    initialRoute,
    platform: Platform.OS,
  });

  if (Platform.OS === "web") {
    return (
      // OutletProvider mounts once here — never remounts during navigation
      <OutletProvider>
        <WebAppStack user={user} />
      </OutletProvider>
    );
  }

  return (
    <OutletProvider>
    <Stack.Navigator initialRouteName={initialRoute} screenOptions={nativeScreenOptions}>
      <Stack.Screen name="AdminDashboard" component={AdminDashboardRoute} />

    <Stack.Screen
            name="AdminInactivePlans"
            component={AdminInactivePlansRoute}
          />

      <Stack.Screen
        name="AdminSubscriptions"
        component={AdminSubscriptionsRoute}
      />
      <Stack.Screen name="AdminCreatePlan" component={AdminCreatePlanRoute} />
      <Stack.Screen
        name="ClientOnboarding"
        component={AdminClientOnboardingRoute}
      />
      <Stack.Screen
        name="AdminManageAdmins"
        component={AdminManageAdminsRoute}
      />
      <Stack.Screen name="SavedDrafts" component={AdminSavedDraftsRoute} />
      <Stack.Screen name="ClientDashboard" component={ClientDashboardRoute} />
      <Stack.Screen name="ClientUsers" component={ClientUsersRoute} />
      <Stack.Screen name="ClientReports" component={ClientReportsRoute} />
      <Stack.Screen name="ClientQr" component={ClientQrRoute} />
      <Stack.Screen name="ClientRewards" component={ClientRewardsRoute} />
      <Stack.Screen name="ClientAccess" component={ClientAccessRoute} />
      <Stack.Screen name="CaptainDashboard" component={CaptainDashboardRoute} />
      <Stack.Screen name="ClientOutlets"        component={ClientOutletsRoute} />
      <Stack.Screen name="OutletOnboarding"     component={OutletOnboardingRoute} />
      <Stack.Screen name="ManagerDashboard" component={ManagerDashboardRoute} />
      <Stack.Screen name="CashierDashboard" component={CashierDashboardRoute} />
      <Stack.Screen name="ChefDashboard" component={ChefDashboardRoute} />
      <Stack.Screen name="ManagerUsers"         component={ManagerUsersRoute} />
      <Stack.Screen
        name="StoreKeeperDashboard"
        component={StorekeeperDashboardRouteWrapped}
      />
      <Stack.Screen
        name="OrderManagement"
        component={OrderModule}
      />
      <Stack.Screen name="StaffDashboard" component={StaffDashboardRoute} />
      <Stack.Screen name="Profile" component={ProfileRoute} />
      <Stack.Screen name="Settings" component={SettingsRoute} />
    </Stack.Navigator>
     </OutletProvider>
  );
}
