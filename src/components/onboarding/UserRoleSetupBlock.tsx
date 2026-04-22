import { View } from "react-native";
import { useOnboarding } from "../../context/OnboardingContext";

import Dropdown from "../Dropdown";
import TextField from "../TextField";
import FormGrid from "../layout/FormGrid";

export default function UserRoleSetupBlock({ mode }: any) {
  const { form, updateField, errors } = useOnboarding();

  return (
    <View>

      {/* ===== GROUP 1: ADMIN USER ===== */}
      <FormGrid columns={1}>
        <TextField
          label="Admin User Name"
          required
          value={form.admin_username}
          onChange={(v: string) =>
            updateField(
              "admin_username",
              v.replace(/[^a-zA-Z ]/g, "").slice(0, 50)
            )
          }
          error={errors.admin_username}
          editable={mode !== "view"}
        />
      </FormGrid>

      {/* ===== GROUP 2: ROLE SETTINGS ===== */}
      <FormGrid columns={2}>
        <Dropdown
          label="Role Assignment"
          options={["Yes", "No"]}
          value={form.role_assignment_enabled}
          onChange={(v: string) =>
            updateField("role_assignment_enabled", v)
          }
          error={errors.role_assignment_enabled}
          disabled={mode === "view"}
        />

        <Dropdown
          label="Login Method"
          required
          options={["Password", "OTP", "Both"]}
          value={form.login_method}
          onChange={(v: string) =>
            updateField("login_method", v)
          }
          error={errors.login_method}
          disabled={mode === "view"}
        />
      </FormGrid>

    </View>
  );
}