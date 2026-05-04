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

        {/*
          BUG FIX: Onboarding Status
          - If payment_status = UNPAID → this is auto-set to INACTIVE and
            the dropdown is disabled so admin cannot override it.
          - If payment_status = PAID   → this is auto-set to ACTIVE and
            admin can still adjust if needed.
        */}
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
              Status is locked to INACTIVE because payment is unpaid. Update payment status to PAID to activate.
            </Text>
          )}
        </View>

        <TextField
          label="Internal Notes"
          value={form.internal_notes}
          onChange={(v: string) =>
            updateField("internal_notes", v.slice(0, 50))
          }
          error={errors.internal_notes}
          editable={mode !== "view"}
        />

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