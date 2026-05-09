import { View } from "react-native";
import { useOnboarding } from "../../context/OnboardingContext";

import TextField from "../TextField";
import DateField from "../inputs/DateField";
import FormGrid from "../layout/FormGrid";

export default function FutureEnhancementsBlock({ mode }: any) {
  const { form, updateField, errors } = useOnboarding();

  return (
    <View>

      {/* ===== FUTURE ENHANCEMENTS ===== */}
      <FormGrid>

        <TextField
          label="Franchise Parent ID"
          value={form.franchise_parent_id}
          onChange={(v: string) =>
            updateField("franchise_parent_id", v.slice(0, 50))
          }
          error={errors.franchise_parent_id}
          editable={mode !== "view"}
        />

        <TextField
          label="Region / Cluster"
          value={form.region_cluster}
          onChange={(v: string) =>
            updateField("region_cluster", v.replace(/[^a-zA-Z\s]/g, "").slice(0, 50))
          }
          error={errors.region_cluster}
        />

        <TextField
          label="Sales Representative"
          value={form.sales_representative}
          onChange={(v: string) =>
            updateField("sales_representative", v.replace(/[^a-zA-Z\s]/g, "").slice(0, 50))
          }
          error={errors.sales_representative}
        />

        <TextField
          label="Referral Source"
          value={form.referral_source}
          onChange={(v: string) =>
            updateField("referral_source", v.replace(/[^a-zA-Z\s]/g, "").slice(0, 50))
          }
          error={errors.referral_source}
        />

        <DateField
          label="Go Live Date"
          required
          value={form.go_live_date}
          onChange={(v: string) =>
            updateField("go_live_date", v)
          }
          error={errors.go_live_date}
          disabled={mode === "view"}
        />

      </FormGrid>

    </View>
  );
}