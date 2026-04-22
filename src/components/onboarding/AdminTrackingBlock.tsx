import { View } from "react-native";
import { useOnboarding } from "../../context/OnboardingContext";

import Dropdown from "../Dropdown";
import TextField from "../TextField";
import FormGrid from "../layout/FormGrid";
import ReadOnlyField from "../inputs/ReadOnlyField";

export default function AdminTrackingBlock({ mode }: any) {
  const { form, updateField, errors } = useOnboarding();

  return (
    <View>

      {/* ===== SYSTEM INFO ===== */}
      <FormGrid>

        <ReadOnlyField
          label="Client ID"
          value={form.client_id || "Auto-generated"}
        />

        <ReadOnlyField
          label="Created By"
          value={form.created_by || "Super Admin"}
        />

        <ReadOnlyField
          label="Created Date"
          value={form.created_at || "Auto-generated"}
        />

        <ReadOnlyField
          label="Last Modified Date"
          value={form.updated_at || "Auto-generated"}
        />

      </FormGrid>

      {/* ===== STATUS + NOTES ===== */}
      <FormGrid>

        <Dropdown
          label="Onboarding Status"
          required
          options={["ACTIVE", "INACTIVE"]}
          value={form.onboarding_status}
          onChange={(v: string) =>
            updateField("onboarding_status", (v || "").toUpperCase())
          }
          error={errors.onboarding_status}
          disabled={mode === "view"}
        />

        <TextField
          label="Internal Notes"
          value={form.internal_notes}
          onChange={(v: string) =>
            updateField("internal_notes", v.slice(0, 50))
          }
          error={errors.internal_notes}
          editable={mode !== "view"}
        />

      </FormGrid>

    </View>
  );
}