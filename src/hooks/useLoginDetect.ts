import { useState } from "react";

type LoginType = "email" | "phone" | "username" | "unknown";

export const useLoginDetect = () => {
  const [loginType, setLoginType] = useState<LoginType>("unknown");

  const detectLoginType = (input: string) => {
    if (!input || input.trim() === "") {
      setLoginType("unknown");
      return;
    }

    const value = input.trim();

  // PHONE (allow + and digits)
    if (/^\+?\d+$/.test(value)) {
      setLoginType("phone");
      return;
    }

  // EMAIL
    if (value.includes("@")) {
      setLoginType("email");
      return;
    }

  // USERNAME
    setLoginType("username");
  };

  return {
    loginType,
    detectLoginType,
  };
};