import { View } from "react-native";
import { useOnboarding } from "../../context/OnboardingContext";

import Dropdown from "../Dropdown";
import TextField from "../TextField";
import FormGrid from "../layout/FormGrid";

/**
 * ======================================================
 * FEATURE ACCESS BLOCK (UPDATED)
 * ======================================================
 * Removed manual module selection
 *  Modules now come from backend (based on plan)
 *  Roles also auto-populated (read-only)
 */

export default function FeatureAccessBlock() {
  const { form, updateField, errors } = useOnboarding();

  return (
    <View>
      <FormGrid>

        {/* ======================================================
           ENABLED MODULES (READ ONLY)
           Comes from selected plan
        ====================================================== */}
        <TextField
          label="Enabled Modules"
          value={form.enabled_modules?.join(", ") || ""}
          editable={false} // ❌ user cannot edit
        />

        {/* ======================================================
           ROLES (READ ONLY)
           Comes from backend based on plan + permissions
        ====================================================== */}
        <TextField
          label="Roles (Auto)"
          value={form.roles?.join(", ") || ""}
          editable={false}
        />

        {/* ======================================================
            EXISTING FIELDS (NO CHANGE)
        ====================================================== */}
        <TextField
          label="Max Users Allowed"
          value={String(form.max_users_allowed ?? "")}
          editable={false}
        />

        <TextField
          label="Max Devices Allowed"
          value={String(form.max_devices_allowed ?? "")}
          editable={false}
        />

      </FormGrid>

      <FormGrid>
        <TextField
          label="POS Integration"
          value={form.pos_integration ? "Yes" : "No"}
          editable={false}
        />

       <TextField
          label="Third-party Integrations"
          value={form.third_party_integrations ? "Yes" : "No"}
          editable={false}
        />

        <View />
      </FormGrid>
    </View>
  );
}