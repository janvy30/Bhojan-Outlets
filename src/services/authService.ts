import api from "./api";

/**
 * ============================================================
 * TYPES (IMPORTANT - DON'T SKIP)
 * ============================================================
 */

type ApiResponse<T = any> = {
  success: boolean;
  message: string;
  flow?: string;
  data: T;
  meta?: any;
};

/**
 * ============================================================
 *   PHONE NORMALIZATION
 * ============================================================
 */
const normalizePhone = (phone: string) => {
  phone = phone.replace(/\s+/g, ""); //   remove spaces

  if (phone.startsWith("+")) return phone;

  if (phone.length === 10) {
    return `+91${phone}`;
  }

  return phone;
};

/**
 * ============================================================
 *   COMMON ERROR HANDLER (REAL VERSION)
 * ============================================================
 */
const handleError = (error: any, fallback: string): never => {
  const isNetworkError =
    !error?.response &&
    (error?.code === "ERR_NETWORK" || error?.message === "Network Error");

  const message = isNetworkError
    ? "Cannot reach the server. Please keep the backend running and reconnect the Android dev bridge if this is a local build."
    : error?.response?.data?.message ||
      error?.message ||
      fallback;

  console.warn("API ERROR:", message);

  throw new Error(message);
};

/**
 * ============================================================
 *   COMMON REQUEST WRAPPER (CRITICAL)
 * ============================================================
 */
const post = async <T = any>(
  url: string,
  payload: any
): Promise<ApiResponse<T>> => {
  try {
    const res = await api.post(url, payload);
    return res.data;
  } catch (error: any) {
    return handleError(error, "Request failed");
  }
};

/**
 * ============================================================
 * LOGIN (PASSWORD)
 * ============================================================
 */
export const loginWithPassword = async (
  identifier: string,
  password: string
) => {
  return post("/auth/login", {
    identifier,
    password,
  });
};

/**
 * ============================================================
 * LOGIN (OTP)
 * ============================================================
 */
export const sendOtp = async (phone: string) => {
  return post("/auth/send-otp", {
    phone: normalizePhone(phone),
  });
};

export const verifyOtp = async (phone: string, otp: string) => {
  return post("/auth/verify-otp", {
    phone: normalizePhone(phone),
    otp,
  });
};

/**
 * ============================================================
 * RESET PASSWORD FLOW
 * ============================================================
 */

export const forgotPassword = async (identifier: string) => {
  const isPhone = /^\+?\d+$/.test(identifier);

  return post("/auth/forgot-password", {
    identifier: isPhone
      ? normalizePhone(identifier)
      : identifier,
  });
};

export const verifyResetOtp = async (
  identifier: string,
  otp: string
) => {
  return post("/auth/verify-reset-otp", {
    phone: normalizePhone(identifier),
    otp,
  });
};

export const resetPassword = async (
  identifier: string,
  otp: string,
  newPassword: string
) => {
  return post("/auth/reset-password", {
    phone: normalizePhone(identifier),
    otp,
    newPassword,
  });
};

/**
 * ============================================================
 * PHONE VERIFICATION
 * ============================================================
 */

export const sendPhoneOtpVerification =
  async () => {

    return post(
      "/auth/send-phone-otp",
      {}
    );

};

export const verifyPhoneOtp =
  async (otp: string) => {

    return post(
      "/auth/verify-phone",
      { otp }
    );

};

/**
 * ============================================================
 * EMAIL VERIFICATION
 * ============================================================
 */

export const sendEmailOtpVerification =
  async () => {

    return post(
      "/auth/send-email-otp",
      {}
    );

};

export const verifyEmailOtp =
  async (otp: string) => {

    return post(
      "/auth/verify-email",
      { otp }
    );

};