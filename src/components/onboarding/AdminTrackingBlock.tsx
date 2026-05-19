import { View, Text, StyleSheet, useWindowDimensions } from "react-native";
import { useOnboarding } from "../../context/OnboardingContext";

import Dropdown from "../Dropdown";
import TextField from "../TextField";
import ReadOnlyField from "../inputs/ReadOnlyField";

export default function AdminTrackingBlock({ mode }: any) {
  const { form, updateField, errors } = useOnboarding();

  const { width } = useWindowDimensions();

  const isMobile = width < 768;

  const isPaymentUnpaid =
    (form.payment_status || "").toUpperCase() === "UNPAID";

  const isStatusLocked = mode !== "view" && isPaymentUnpaid;

  return (
    <View>
      <View style={styles.grid}>

        {/* 1 - Client ID */}
        <View style={[styles.field, isMobile && styles.mobileField]}>
          <ReadOnlyField
            label="Client ID"
            value={form.client_id || "Auto-generated"}
          />
        </View>

        {/* 2 - Created By */}
        <View style={[styles.field, isMobile && styles.mobileField]}>
          <ReadOnlyField
            label="Created By"
            value={form.created_by || "Super Admin"}
          />
        </View>

        {/* 3 - Created Date */}
        <View style={[styles.field, isMobile && styles.mobileField]}>
          <ReadOnlyField
            label="Created Date"
            value={form.created_at || "Auto-generated"}
          />
        </View>

        {/* 4 - Last Modified Date */}
        <View style={[styles.field, isMobile && styles.mobileField]}>
          <ReadOnlyField
            label="Last Modified Date"
            value={form.updated_at || "Auto-generated"}
          />
        </View>

        {/* 5 - Onboarding Status */}
        <View style={[styles.field, isMobile && styles.mobileField]}>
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
        <View style={[styles.field, isMobile && styles.mobileField]}>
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
        </View>

        {/* 7 - Internal Notes */}
        <View style={[styles.field, isMobile && styles.mobileField]}>
          <TextField
            label="Internal Notes"
            value={form.internal_notes}
            onChange={(v: string) =>
              updateField("internal_notes", v.slice(0, 50))
            }
            error={errors.internal_notes}
            editable={mode !== "view"}
          />
        </View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  field: {
    width: "31%",
    marginBottom: 16,
  },

  mobileField: {
    width: "100%",
  },

  lockHint: {
    fontSize: 11,
    color: "#b45309",
    marginTop: 4,
    marginLeft: 2,
  },
});