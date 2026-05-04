import api from "./api"

/* =====================================================
   TYPED ERRORS
   These mirror the `code` values returned by the backend
   so callers can show inline alerts rather than generic toasts.
===================================================== */

/** Thrown when a username / phone / email is already in use. */
export class DuplicateFieldError extends Error {
  code  = "DUPLICATE_FIELD"
  field: string | null = null          // "username" | "phone" | "email" | null
  constructor(message: string, field?: string | null) {
    super(message)
    this.name  = "DuplicateFieldError"
    this.field = field ?? null
  }
}

/** Thrown when the outlet has reached its plan user limit. */
export class UserLimitError extends Error {
  code = "USER_LIMIT_REACHED"
  constructor(message: string) {
    super(message)
    this.name = "UserLimitError"
  }
}

/** Thrown when the selected role is not allowed under the current plan. */
export class RoleNotAllowedError extends Error {
  code = "ROLE_NOT_ALLOWED"
  constructor(message: string) {
    super(message)
    this.name = "RoleNotAllowedError"
  }
}

/**
 * Central helper — maps a backend error response to one of the typed errors
 * above so every API function can call this instead of duplicating logic.
 */
function mapBackendError(error: any): never {
  const responseData = error?.response?.data
  const message      = responseData?.message || error.message || "Something went wrong"
  const code         = responseData?.code
  const field        = responseData?.field ?? null

  if (code === "DUPLICATE_FIELD")    throw new DuplicateFieldError(message, field)
  if (code === "USER_LIMIT_REACHED") throw new UserLimitError(message)
  if (code === "ROLE_NOT_ALLOWED")   throw new RoleNotAllowedError(message)

  throw error   // re-throw unknown errors unchanged
}

/* =====================================================
   GET USERS
===================================================== */
export const getUsersAPI = async () => {
  try {
    const res = await api.get("/users")

    console.log("USERS API FULL RESPONSE:", res)

    if (!res.data || res.data.success !== true) {
      console.log("INVALID USERS RESPONSE:", res.data)
      return []
    }

    return res.data.data || []

  } catch (error: any) {

    const errData = error?.response?.data
    console.log("USERS API ERROR:", errData || error.message)

    if (error?.response?.status === 401) {
      console.log("UNAUTHORIZED - CHECK ROLE / TOKEN")
      return []
    }

    if (!error.response) {
      console.log("NETWORK ERROR")
      return []
    }

    throw error
  }
}

/* =====================================================
   CREATE USER
   Accepts normal user fields plus optional guest fields:
     is_guest        : boolean
     guest_role_label: string
     guest_start_at  : ISO string
     guest_duration  : number
     guest_unit      : "hours" | "days"
===================================================== */
export const createUserAPI = async (data: any, _token?: string | null) => {
  try {
    const payload: any = {
      name:            data.name,
      username:        data.username,
      phone:           data.phone,
      email:           data.email,
      role_id:         data.role_id,
      date_of_joining: data.date_of_joining,
    }

    // Pass guest fields only when present
    if (data.is_guest) {
      payload.is_guest         = true
      payload.guest_role_label = data.guest_role_label
      payload.guest_start_at   = data.guest_start_at
      payload.guest_duration   = data.guest_duration
      payload.guest_unit       = data.guest_unit
    }

    const res = await api.post("/users", payload)

    if (!res.data?.success) {
      throw new Error(res.data?.message || "Create failed")
    }

    return res.data.data

  } catch (error: any) {
    console.log("CREATE USER ERROR:", error?.response?.data || error.message)
    mapBackendError(error)
  }
}

/* =====================================================
   UPDATE USER
===================================================== */
export const updateUserAPI = async (
  id: string,
  data: any,
  _token?: string | null
) => {
  try {
    const res = await api.put(`/users/${id}`, data)

    if (!res.data?.success) {
      throw new Error(res.data?.message || "Update failed")
    }

    return res.data.data

  } catch (error: any) {
    console.log("UPDATE USER ERROR:", error?.response?.data || error.message)
    mapBackendError(error)
  }
}

export const deleteUserAPI = async (id: string, _token?: string | null) => {
  try {
    const res = await api.delete(`/users/${id}`)

    if (!res.data?.success) {
      throw new Error(res.data?.message || "Delete failed")
    }

    return true

  } catch (error: any) {
    console.log("DELETE USER ERROR:", error?.response?.data || error.message)
    throw error
  }
}

/* =====================================================
   TOGGLE USER STATUS

   Returns normally on success.

   When the user is an expired guest account the backend
   responds with HTTP 422 and:
     { success: false, code: "GUEST_EXPIRED_UPDATE_REQUIRED", message: "..." }

   In that case this function throws a typed error so the
   caller (UsersRow toggle handler) can detect it and open
   the Edit modal instead of activating the user.
===================================================== */

export class GuestExpiredError extends Error {
  code = "GUEST_EXPIRED_UPDATE_REQUIRED"
  constructor(message: string) {
    super(message)
    this.name = "GuestExpiredError"
  }
}

export const toggleUserStatusAPI = async (
  id: string,
  _token?: string | null
) => {
  try {
    const res = await api.patch(`/users/${id}/toggle-status`)

    if (!res.data?.success) {
      throw new Error(res.data?.message || "Toggle failed")
    }

    return res.data

  } catch (error: any) {
      const responseData = error?.response?.data

      // ── Handle expired guest case ─────────────────────────
      if (
        error?.response?.status === 422 &&
        responseData?.code === "GUEST_EXPIRED_UPDATE_REQUIRED"
      ) {
        throw new GuestExpiredError(
          responseData?.message ||
          "Cannot activate an expired guest. Please update the validity dates in Edit first."
        )
      }

      console.log("TOGGLE STATUS ERROR:", responseData || error.message)

      // return backend message instead of generic error
      const message =
        responseData?.message ||
        error?.message ||
        "Something went wrong"

      throw new Error(message)
    }
}