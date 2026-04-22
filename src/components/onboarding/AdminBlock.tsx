import { View } from "react-native";
import { useOnboarding } from "../../context/OnboardingContext";

import TextField from "../TextField";
import PhoneInput from "../PhoneInput";
import DateField from "../inputs/DateField";
import FormGrid from "../layout/FormGrid";

export default function AdminBlock({ mode }: any) {
  const { form, updateField, errors } = useOnboarding();

  return (
    <FormGrid>

      {/* Admin Name */}
      <TextField
        label="Admin Name"
        required
        value={form.admin_name}
        onChange={(v: string) => {
          updateField("admin_name", v);
          
          //   BREAK SYNC
          if (!form.admin_name_manual) {
            updateField("admin_name_manual", true);
          }
        }}
        error={errors.admin_name}
        editable={mode !== "view"}
      />

      {/* Admin Phone */}
      <PhoneInput
        label="Admin Phone"
        required
        value={form.admin_phone}
        onChange={(v: string) => {
          updateField("admin_phone", v);

          if (!form.admin_phone_manual) {
            updateField("admin_phone_manual", true);
          }
        }}
        error={errors.admin_phone}
        editable={mode !== "view"}
      />

      {/* Admin Email */}
      <TextField
        label="Admin Email"
        required
        value={form.admin_email}
        onChange={(v: string) => {
          updateField("admin_email", v);

          if (!form.admin_email_manual) {
            updateField("admin_email_manual", true);
          }
        }}
        error={errors.admin_email}
        editable={mode !== "view"}
      />

      {/* Username */}
      <TextField
        label="Username"
        required
        value={form.admin_username}
        onChange={(v: string) =>
          updateField("admin_username", v)
        }
        error={errors.admin_username}
        editable={mode !== "view"}
      />

      {/* Password */}
      <TextField
        label="Password"
        required
        value={form.admin_password}
        onChange={(v: string) =>
          updateField("admin_password", v)
        }
        error={errors.admin_password}
        editable={mode !== "view"}
      />

      {/* Date of Joining */}
      <DateField
        label="Date of Joining"
        required
        value={form.date_of_joining}
        onChange={(v: string) =>
          updateField("date_of_joining", v)
        }
        error={errors.date_of_joining}
        disabled={mode === "view"}
      />

    </FormGrid>
  );
}