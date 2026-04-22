import { View } from "react-native";
import { useOnboarding } from "../../context/OnboardingContext";

import TextField from "../TextField";
import FormGrid from "../layout/FormGrid";

export default function BusinessTaxBlock({ mode }: any) {
  const { form, updateField, errors } = useOnboarding();

  return (
    <View>

      {/* ===== GRID 1 ===== */}
      <FormGrid>

        {/* GST Number */}
        <TextField
          label="GST Number"
          value={form.gst_number}
          onChange={(v: string) =>
            updateField("gst_number", v.slice(0, 50))
          }
          error={errors.gst_number}
          editable={mode !== "view"}
        />

        {/* PAN Number */}
        <TextField
          label="PAN Number"
          value={form.pan_number}
          onChange={(v: string) =>
            updateField("pan_number", v.slice(0, 20))
          }
          error={errors.pan_number}
          editable={mode !== "view"}
        />

        {/* FSSAI */}
        <TextField
          label="FSSAI License Number"
          value={form.fssai_license_number}
          onChange={(v: string) =>
            updateField("fssai_license_number", v.slice(0, 50))
          }
          error={errors.fssai_license_number}
          editable={mode !== "view"}
        />

      </FormGrid>

      {/* ===== GRID 2 ===== */}
      <FormGrid>

        {/* Billing Name */}
        <TextField
          label="Billing Name"
          value={form.billing_name}
          onChange={(v: string) =>
            updateField("billing_name", v)
          }
          error={errors.billing_name}
          editable={mode !== "view"}
        />

        {/* GST % */}
        <TextField
          label="GST Percentage"
          value={form.gst_percentage}
          onChange={(v: string) => {
            const val = v.replace(/[^0-9.]/g, "");
            if (Number(val) <= 100) {
              updateField("gst_percentage", val);
            }
          }}
          error={errors.gst_percentage}
          editable={mode !== "view"}
        />

        {/* Service Charge % */}
        <TextField
          label="Service Charge Percentage"
          value={form.service_charge_percentage}
          onChange={(v: string) => {
            const val = v.replace(/[^0-9.]/g, "");
            if (Number(val) <= 100) {
              updateField("service_charge_percentage", val);
            }
          }}
          error={errors.service_charge_percentage}
          editable={mode !== "view"}
        />

      </FormGrid>

    </View>
  );
}