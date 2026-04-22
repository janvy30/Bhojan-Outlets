import api from "./api"

/* =====================================================
   GET USERS (FIXED - SAFE + DEBUGGABLE)
===================================================== */
export const getUsersAPI = async () => {
  try {
    const res = await api.get("/users")

    console.log("USERS API FULL RESPONSE:", res)

    // VALIDATE RESPONSE
    if (!res.data || res.data.success !== true) {
      console.log("INVALID USERS RESPONSE:", res.data)
      return []
    }

    // RETURN ACTUAL ARRAY
    return res.data.data || []

  } catch (error: any) {

    const errData = error?.response?.data

    console.log("USERS API ERROR:", errData || error.message)

    // HANDLE 401 PROPERLY
    if (error?.response?.status === 401) {
      console.log("UNAUTHORIZED - CHECK ROLE / TOKEN")

      // Optional: force logout
      // AsyncStorage.removeItem("accessToken")

      return [] // prevent crash
    }

    // HANDLE NETWORK FAIL
    if (!error.response) {
      console.log("NETWORK ERROR")
      return []
    }

    throw error
  }
}

/* =====================================================
   CREATE USER
===================================================== */
export const createUserAPI = async (data: any, _token?: string | null) => {
  try {
    const res = await api.post("/users", {
      name: data.name,
      username: data.username,
      phone: data.phone,
      email: data.email,
      role_id: data.role_id,
      date_of_joining: data.date_of_joining,
    })

    if (!res.data?.success) {
      throw new Error(res.data?.message || "Create failed")
    }

    return res.data.data

  } catch (error: any) {
    console.log("CREATE USER ERROR:", error?.response?.data || error.message)
    throw error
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
    throw error
  }
}

/* =====================================================
   DELETE USER
===================================================== */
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
===================================================== */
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
    console.log("TOGGLE STATUS ERROR:", error?.response?.data || error.message)
    throw error
  }
}
