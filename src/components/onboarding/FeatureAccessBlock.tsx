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
    <FormGrid columns={3}>

  {/* 1 - Enabled Modules */}
  <TextField
    label="Enabled Modules"
    value={form.enabled_modules?.join(", ") || ""}
    editable={false}
  />

  {/* 2 - Roles */}
  <TextField
    label="Roles (Auto)"
    value={form.roles?.join(", ") || ""}
    editable={false}
  />

  {/* 3 - Max Users */}
  <TextField
    label="Max Users Allowed"
    value={String(form.max_users_allowed ?? "")}
    editable={false}
  />

  {/* 4 - Max Devices */}
  <TextField
    label="Max Devices Allowed"
    value={String(form.max_devices_allowed ?? "")}
    editable={false}
  />

  {/* 5 - POS Integration */}
  <TextField
    label="POS Integration"
    value={form.pos_integration ? "Yes" : "No"}
    editable={false}
  />

  {/* 6 - Third-party Integrations */}
  <TextField
    label="Third-party Integrations"
    value={form.third_party_integrations ? "Yes" : "No"}
    editable={false}
  />

</FormGrid> 
    </View>
  );
}