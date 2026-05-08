import { View, Text, StyleSheet } from "react-native";
import { useOnboarding } from "../../context/OnboardingContext";

import Dropdown from "../Dropdown";
import TextField from "../TextField";
import FormGrid from "../layout/FormGrid";
import ReadOnlyField from "../inputs/ReadOnlyField";

export default function AdminTrackingBlock({ mode }: any) {
  const { form, updateField, errors } = useOnboarding();

  // BUG FIX: When payment_status is UNPAID, onboarding_status is
  // forced to INACTIVE automatically (set in SubscriptionBillingBlock).
  // Lock the dropdown so the admin cannot manually override it back
  // to ACTIVE while payment is still pending.
  const isPaymentUnpaid =
    (form.payment_status || "").toUpperCase() === "UNPAID";

  const isStatusLocked = mode !== "view" && isPaymentUnpaid;
return (
  <View>

    <FormGrid columns={3}>

      {/* 1 - Client ID */}
      <ReadOnlyField
        label="Client ID"
        value={form.client_id || "Auto-generated"}
      />

      {/* 2 - Created By */}
      <ReadOnlyField
        label="Created By"
        value={form.created_by || "Super Admin"}
      />

      {/* 3 - Created Date */}
      <ReadOnlyField
        label="Created Date"
        value={form.created_at || "Auto-generated"}
      />

      {/* 4 - Last Modified Date */}
      <ReadOnlyField
        label="Last Modified Date"
        value={form.updated_at || "Auto-generated"}
      />

      {/* 5 - Onboarding Status */}
      <View>
        <Dropdown
          label="Onboarding Status"
          required
          options={["ACTIVE", "INACTIVE"]}
          value={form.onboarding_status}
          onChange={(v: string) =>
            updateField("onboarding_status", (v || "").toUpperCase())
          }
          error={errors.onboarding_status}
          disabled={mode === "view" || isStatusLocked}
        />

        {isStatusLocked && (
          <Text style={styles.lockHint}>
            Status is locked to INACTIVE because payment is unpaid.
          </Text>
        )}
      </View>

      
      {/* 6 - Login Method */}
      <Dropdown
        label="Login Method"
        required
        options={[
          { label: "Username & Password", value: "PASSWORD" },
          { label: "OTP", value: "OTP" },
          { label: "Both", value: "Both" },
        ]}
        value={form.login_method}
        onChange={(v: string) => updateField("login_method", v)}
        error={errors.login_method}
        disabled={mode === "view"}
      />

      {/* 7 - Internal Notes */}
      
      <TextField
        label="Internal Notes"
        value={form.internal_notes}
        onChange={(v: string) =>
          updateField("internal_notes", v.slice(0, 50))
        }
        error={errors.internal_notes}
        editable={mode !== "view"}
      />


      {/* 8 - EMPTY */}
      <View />

      {/* 9 - EMPTY */}
      <View />

    </FormGrid>

  </View>
);
  
}

const styles = StyleSheet.create({
  lockHint: {
    fontSize: 11,
    color: "#b45309",
    marginTop: 4,
    marginLeft: 2,
  },
});