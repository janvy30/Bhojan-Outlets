import { View, Text, StyleSheet, Platform } from "react-native";
import { useOnboarding } from "../../context/OnboardingContext";

import Dropdown from "../Dropdown";
import TextField from "../TextField";
import FormGrid from "../layout/FormGrid";
import ReadOnlyField from "../inputs/ReadOnlyField";

export default function AdminTrackingBlock({ mode }: any) {
  const { form, updateField, errors } = useOnboarding();

  const isPaymentUnpaid =
    (form.payment_status || "").toUpperCase() === "UNPAID";

  const isStatusLocked = mode !== "view" && isPaymentUnpaid;

  // On mobile (Android/iOS), FormGrid's CSS grid doesn't work — use a plain column View instead
  const isMobile = Platform.OS === "android" || Platform.OS === "ios";

  const fields = (
    <>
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
          { label: "Username", value: "PASSWORD" },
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
    </>
  );

  return (
    <View>
      {isMobile ? (
        <View style={styles.mobileContainer}>{fields}</View>
      ) : (
        <FormGrid>{fields}</FormGrid>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  mobileContainer: {
    flexDirection: "column",
    gap: 12,
  },
  lockHint: {
    fontSize: 11,
    color: "#b45309",
    marginTop: 4,
    marginLeft: 2,
  },
});