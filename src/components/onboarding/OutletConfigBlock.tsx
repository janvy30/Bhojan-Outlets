import { View } from "react-native";
import { useOnboarding } from "../../context/OnboardingContext";

import TextField from "../TextField";
import Dropdown from "../Dropdown";
import FormGrid from "../layout/FormGrid";

export default function OutletConfigBlock({ mode }: any) {
  const { form, updateField, errors } = useOnboarding();

  return (
    <View>

      {/* ===== GRID 1 ===== */}
      <FormGrid>

        {/* Number of Outlets (Numeric + Max 4) */}
        <TextField
          label="Number of Outlets"
          value={form.number_of_outlets}
          onChange={(v: string) =>
            updateField(
              "number_of_outlets",
              v.replace(/[^0-9]/g, "").slice(0, 4)
            )
          }
          error={errors.number_of_outlets}
          editable={mode !== "view"}
        />

        {/* Outlet Type */}
        <Dropdown
          label="Outlet Type"
          options={["Dine-in", "Takeaway", "Delivery", "Multi"]}
          value={form.outlet_type}
          onChange={(v: string) =>
            updateField(
              "outlet_type",
              v === "Multi" ? "All" : v
            )
          }
          error={errors.outlet_type}
          disabled={mode === "view"}
        />

        {/* Seating */}
        <Dropdown
          label="Seating Enabled"
          options={["Yes", "No"]}
          value={form.seating_enabled}
          onChange={(v: string) =>
            updateField("seating_enabled", v)
          }
          error={errors.seating_enabled}
          disabled={mode === "view"}
        />

      </FormGrid>

      {/* ===== GRID 2 (DEPENDENT BUT ALWAYS VISIBLE) ===== */}
      <FormGrid>

        {/* Table Management */}
        <Dropdown
          label="Table Management"
          options={["Yes", "No"]}
          value={form.table_management_enabled}
          onChange={(v: string) =>
            updateField("table_management_enabled", v)
          }
          error={errors.table_management_enabled}
          disabled={mode === "view" || form.seating_enabled !== "Yes"} //   KEY FIX
        />

        {/* Number of Tables */}
        <TextField
          label="Number of Tables"
          value={form.number_of_tables}
          onChange={(v: string) => {
            const val = v.replace(/[^0-9]/g, "");
            if (Number(val) <= 1000) {
              updateField("number_of_tables", val);
            }
          }}
          error={errors.number_of_tables}
          editable={
            mode !== "view" &&
            form.table_management_enabled === "Yes"
          }//   KEY FIX
        />

      </FormGrid>

      {/* ===== GRID 3 ===== */}
      <FormGrid>

        {/* Floors */}
        <Dropdown
          label="Floors Enabled"
          options={["Yes", "No"]}
          value={form.floors_enabled}
          onChange={(v: string) =>
            updateField("floors_enabled", v)
          }
          error={errors.floors_enabled}
          disabled={mode === "view"}
        />

        {/* KDS */}
        <Dropdown
          label="KDS Required"
          options={["Yes", "No"]}
          value={form.kds_required}
          onChange={(v: string) =>
            updateField("kds_required", v)
          }
          error={errors.kds_required}
          disabled={mode === "view"}
        />

      </FormGrid>

    </View>
  );
}