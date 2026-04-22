/**
 * admin.service.ts
 * ─────────────────────────────────────────────────────────────────
 * All API calls for Super Admin management.
 *
 * BASE_URL already includes /api  (e.g. http://localhost:5000/api)
 * So paths here start with /admin/...  (NOT /api/admin/...)
 *
 * DB column mapping (from super_admins table):
 *   super_admin_id  → id  (UUID primary key)
 *   phone           → phone  (NOT mobile)
 *   name, email, username, is_active, created_at, updated_at
 * ─────────────────────────────────────────────────────────────────
 */
import BASE_URL from "../config/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CreateAdminPayload {
  name: string;
  username: string;
  email: string;
  phone: string; // BUG FIX: was `mobile` — DB column is `phone`
}

export interface UpdateAdminPayload {
  name?: string;
  username?: string;
  email?: string;
  phone?: string; // BUG FIX: was `mobile`
}

export interface Admin {
  id: string;           // maps to super_admin_id in DB
  name: string;
  username: string;
  email: string;
  phone: string;        // BUG FIX: was `mobile`
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const authHeaders = (token: string): HeadersInit => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
});

const handleResponse = async (res: Response) => {
  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.message || `Request failed: ${res.status}`);
  }
  return result;
};

// ─── Create Super Admin ───────────────────────────────────────────────────────
// POST /api/admin/super-admin
// BUG FIX: BASE_URL already has /api, so path is /admin/... only
export const createSuperAdminAPI = async (
  data: CreateAdminPayload,
  token: string
): Promise<{ message: string; data: Admin }> => {
  const res = await fetch(`${BASE_URL}/admin/super-admin`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(data),
  });
  return handleResponse(res);
};

// ─── Get All Super Admins ─────────────────────────────────────────────────────
// GET /api/admin/super-admins
export const getSuperAdminsAPI = async (token: string): Promise<Admin[]> => {
  const res = await fetch(`${BASE_URL}/admin/super-admins`, {
    method: "GET",
    headers: authHeaders(token),
  });
  const result = await handleResponse(res);
  return result.data;
};

// ─── Update Super Admin ───────────────────────────────────────────────────────
// PATCH /api/admin/super-admin/:id
export const updateSuperAdminAPI = async (
  id: string,
  data: UpdateAdminPayload,
  token: string
): Promise<{ message: string; data: Admin }> => {
  const res = await fetch(`${BASE_URL}/admin/super-admin/${id}`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify(data),
  });
  return handleResponse(res);
};

// ─── Soft-Delete Super Admin ──────────────────────────────────────────────────
// DELETE /api/admin/super-admin/:id  (sets is_active = false)
export const deleteSuperAdminAPI = async (
  id: string,
  token: string
): Promise<{ message: string }> => {
  const res = await fetch(`${BASE_URL}/admin/super-admin/${id}`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
  return handleResponse(res);
};

export const toggleAdminStatusAPI = async (
  id: string,
  token: string
): Promise<{ message: string }> => {
  const res = await fetch(`${BASE_URL}/admin/super-admin/${id}/toggle-status`, {
    method: "PATCH",
    headers: authHeaders(token),
  });

  return handleResponse(res);
};