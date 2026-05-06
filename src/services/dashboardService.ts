import api from "./api";

export const getDashboardStats = async () => {
  console.log("[API_CALL] dashboardService.getDashboardStats:start");

  try {
    const response = await api.get("/api/dashboard/stats");
    const payload = {
      totalClients: response.data.totalClients || 0,
      activeClients: response.data.activeClients || 0,
      overduePayments: response.data.overduePayments || 0,
      totalOutlets: response.data.totalOutlets || 0,
      paidThisMonth: response.data.paidThisMonth || 0,
      dueThisMonth: response.data.dueThisMonth || 0,
    };

    console.log("[API_CALL] dashboardService.getDashboardStats:success", payload);
    return payload;
  } catch (error: any) {
    console.log("[API_CALL] dashboardService.getDashboardStats:error", {
      message: error?.response?.data?.message || error?.message || "Unknown error",
      details: error?.response?.data || null,
    });
    throw error;
  }
};

export const getClients = async (params?: {
  page?: number;
  limit?: number;
  search?: string;
}) => {
  const query = {
    page: params?.page || 1,
    limit: params?.limit || 20,
    search: params?.search || "",
  };

  console.log("[API_CALL] dashboardService.getClients:start", query);

  try {
    const response = await api.get("/api/dashboard/clients", { params: query });

    const payload = {
      clients: response.data?.data || [],
      total:   response.data?.total || 0,
      page:    response.data?.page  || 1,
      limit:   response.data?.limit || query.limit,
    };

    console.log("[API_CALL] dashboardService.getClients:success", {
      count: payload.clients.length,
      total: payload.total,
      page:  payload.page,
      limit: payload.limit,
    });

    return payload;
  } catch (error: any) {
    console.log("[API_CALL] dashboardService.getClients:error", {
      message: error?.response?.data?.message || error?.message || "Unknown error",
      details: error?.response?.data || null,
    });
    throw error;
  }
};

export const getClientById = async (clientId: string) => {
  if (!clientId) {
    throw new Error("Client ID is required");
  }

  console.log("[API_CALL] dashboardService.getClientById:start", { clientId });

  try {
    const response = await api.get(`/api/clients/${clientId}`);
    const data = response?.data?.data;

    if (!data) {
      console.log("[API_CALL] dashboardService.getClientById:empty", { clientId });
      return {};
    }

    console.log("[API_CALL] dashboardService.getClientById:success", { clientId });
    return data;
  } catch (error: any) {
    console.log("[API_CALL] dashboardService.getClientById:error", {
      clientId,
      message: error?.response?.data?.message || error?.message || "Unknown error",
      details: error?.response?.data || null,
    });
    throw error;
  }
};

export const deleteClient = async (clientId: string) => {
  if (!clientId) {
    throw new Error("Client ID is required");
  }

  console.log("[API_CALL] dashboardService.deleteClient:start", { clientId });

  try {
    const response = await api.delete(`/api/clients/${clientId}`);
    console.log("[API_CALL] dashboardService.deleteClient:success", { clientId });
    return response.data;
  } catch (error: any) {
    console.log("[API_CALL] dashboardService.deleteClient:error", {
      clientId,
      message: error?.response?.data?.message || error?.message || "Unknown error",
      details: error?.response?.data || null,
    });
    throw error;
  }
};

export const updateClient = async (
  clientId: string,
  payload: Record<string, any>
) => {
  if (!clientId) {
    throw new Error("Client ID is required");
  }

  console.log("[API_CALL] dashboardService.updateClient:start", { clientId });

  try {
    const response = await api.put(`/api/clients/${clientId}`, payload);
    console.log("[API_CALL] dashboardService.updateClient:success", { clientId });
    return response.data;
  } catch (error: any) {
    console.log("[API_CALL] dashboardService.updateClient:error", {
      clientId,
      message: error?.response?.data?.message || error?.message || "Unknown error",
      details: error?.response?.data || null,
    });
    throw error;
  }
};

export const getRecentActivity = async (outletId: string) => {
  const res = await api.get("/api/dashboard/activity", {
    headers: {
      "x-selected-outlet-id": outletId
    }
  });

  return res.data?.data || [];
};
