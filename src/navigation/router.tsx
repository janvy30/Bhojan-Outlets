import React, { createContext, useContext, useEffect } from "react";
import {
  StackActions,
  createNavigationContainerRef,
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native";

type RouteTarget =
  | string
  | {
      pathname: string;
      params?: Record<string, unknown>;
    };

type WebRouteState = {
  name: string;
  params?: Record<string, unknown>;
};

type WebNavigationValue = {
  route: WebRouteState;
  push: (target: RouteTarget) => void;
  replace: (target: RouteTarget) => void;
  back: () => void;
  canGoBack: () => boolean;
};

export const routeAliasMap: Record<string, string> = {
  "/": "Index",
  Index: "Index",
  "/auth": "AuthIndex",
  AuthIndex: "AuthIndex",
  "/auth/login": "Login",
  Login: "Login",
  "/auth/reset": "ResetPassword",
  ResetPassword: "ResetPassword",
  "/admin/dashboard": "AdminDashboard",
  AdminDashboard: "AdminDashboard",
  "/admin/subscriptions": "AdminSubscriptions",
  AdminSubscriptions: "AdminSubscriptions",
  "/admin/create-plan": "AdminCreatePlan",
  AdminCreatePlan: "AdminCreatePlan",
  "/admin/client-onboarding": "ClientOnboarding",
  ClientOnboarding: "ClientOnboarding",
  "/admin/manage-admins": "AdminManageAdmins",
  AdminManageAdmins: "AdminManageAdmins",
  "/admin/saved-drafts": "SavedDrafts",
  SavedDrafts: "SavedDrafts",
  "/client/dashboard": "ClientDashboard",
  ClientDashboard: "ClientDashboard",
  "/client/outlets": "ClientOutlets",
  ClientOutlets: "ClientOutlets",
  "/client/outlet-onboarding": "OutletOnboarding",
  OutletOnboarding: "OutletOnboarding",
  "/client/users": "ClientUsers",
  ClientUsers: "ClientUsers",
  "/client/reports": "ClientReports",
  ClientReports: "ClientReports",
  "/client/qr": "ClientQr",
  ClientQr: "ClientQr",
  "/client/rewards": "ClientRewards",
  ClientRewards: "ClientRewards",
  "/client/access": "ClientAccess",
  ClientAccess: "ClientAccess",
  "/captain/dashboard": "CaptainDashboard",
  CaptainDashboard: "CaptainDashboard",
  "/manager/dashboard": "ManagerDashboard",
  ManagerDashboard: "ManagerDashboard",
  "/cashier/dashboard": "CashierDashboard",
  CashierDashboard: "CashierDashboard",
  "/chef/dashboard": "ChefDashboard",
  ChefDashboard: "ChefDashboard",
  "/storekeeper/dashboard": "StoreKeeperDashboard",
  StoreKeeperDashboard: "StoreKeeperDashboard",
  StorekeeperDashboard: "StoreKeeperDashboard",
  "/staff/dashboard": "StaffDashboard",
  StaffDashboard: "StaffDashboard",
  "/profile": "Profile",
  Profile: "Profile",
  "/settings": "Settings",
  Settings: "Settings",
  "/admin/inactive-plans": "AdminInactivePlans",
  AdminInactivePlans: "AdminInactivePlans",
};

const routePathMap: Record<string, string> = {
  Index: "/",
  AuthIndex: "/auth",
  Login: "/auth/login",
  ResetPassword: "/auth/reset",
  AdminDashboard: "/admin/dashboard",
  AdminSubscriptions: "/admin/subscriptions",
  AdminCreatePlan: "/admin/create-plan",
  ClientOnboarding: "/admin/client-onboarding",
  AdminManageAdmins: "/admin/manage-admins",
  SavedDrafts: "/admin/saved-drafts",
  ClientDashboard: "/client/dashboard",
  ClientOutlets: "/client/outlets",
  OutletOnboarding: "/client/outlet-onboarding",
  ClientUsers: "/client/users",
  ClientReports: "/client/reports",
  ClientQr: "/client/qr",
  ClientRewards: "/client/rewards",
  ClientAccess: "/client/access",
  CaptainDashboard: "/captain/dashboard",
  ManagerDashboard: "/manager/dashboard",
  CashierDashboard: "/cashier/dashboard",
  ChefDashboard: "/chef/dashboard",
  StoreKeeperDashboard: "/storekeeper/dashboard",
  StaffDashboard: "/staff/dashboard",
  Profile: "/profile",
  Settings: "/settings",
};

function normalizeTarget(target: RouteTarget) {
  if (typeof target === "string") {
    return {
      pathname: routeAliasMap[target] ?? target,
      params: undefined,
    };
  }

  return {
    pathname:
      routeAliasMap[target.pathname] ||
      routeAliasMap[target.pathname.toLowerCase()] ||
      target.pathname,
    params: target.params,
  };
}

const WebNavigationContext = createContext<WebNavigationValue | null>(null);

let webNavigatorRef: WebNavigationValue | null = null;

export function WebNavigationProvider({
  value,
  children,
}: {
  value: WebNavigationValue;
  children: React.ReactNode;
}) {
  useEffect(() => {
    webNavigatorRef = value;
    return () => {
      if (webNavigatorRef === value) {
        webNavigatorRef = null;
      }
    };
  }, [value]);

  return (
    <WebNavigationContext.Provider value={value}>
      {children}
    </WebNavigationContext.Provider>
  );
}

export const navigationRef = createNavigationContainerRef();

export function useRouter() {
  const webNavigation = useContext(WebNavigationContext);

  if (webNavigation) {
    return {
      push: webNavigation.push,
      replace: webNavigation.replace,
      back: webNavigation.back,
      canGoBack: webNavigation.canGoBack,
    };
  }

  const navigation = useNavigation<any>();

  return {
    push(target: RouteTarget) {
      const { pathname, params } = normalizeTarget(target);
      navigation.navigate(pathname, params);
    },
    replace(target: RouteTarget) {
      const { pathname, params } = normalizeTarget(target);
      navigation.dispatch(StackActions.replace(pathname, params));
    },
    back() {
      navigation.goBack();
    },
    canGoBack() {
      return navigation.canGoBack();
    },
  };
}

export const router = {
  push(target: RouteTarget) {
    const { pathname, params } = normalizeTarget(target);

    if (webNavigatorRef) {
      webNavigatorRef.push({ pathname, params });
      return;
    }

    if (navigationRef.isReady()) {
      (navigationRef as any).navigate(pathname, params);
    }
  },
  replace(target: RouteTarget) {
    const { pathname, params } = normalizeTarget(target);

    if (webNavigatorRef) {
      webNavigatorRef.replace({ pathname, params });
      return;
    }

    if (navigationRef.isReady()) {
      navigationRef.dispatch(StackActions.replace(pathname, params));
    }
  },
  back() {
    if (webNavigatorRef) {
      webNavigatorRef.back();
      return;
    }

    if (navigationRef.isReady() && navigationRef.canGoBack()) {
      navigationRef.goBack();
    }
  },
  canGoBack() {
    if (webNavigatorRef) {
      return webNavigatorRef.canGoBack();
    }

    return navigationRef.isReady() && navigationRef.canGoBack();
  },
};

export function usePathname() {
  const webNavigation = useContext(WebNavigationContext);

  if (webNavigation) {
    return routePathMap[webNavigation.route.name] ?? webNavigation.route.name;
  }

  const route = useRoute();
  return routePathMap[route.name] ?? route.name;
}

export function useLocalSearchParams<T extends Record<string, unknown>>() {
  const webNavigation = useContext(WebNavigationContext);

  if (webNavigation) {
    return (webNavigation.route.params ?? {}) as T;
  }

  const route = useRoute<any>();
  return (route.params ?? {}) as T;
}

export function Redirect({ href }: { href: string }) {
  useEffect(() => {
    router.replace(href);
  }, [href]);

  return null;
}

export function Slot() {
  return null;
}

export { useFocusEffect };