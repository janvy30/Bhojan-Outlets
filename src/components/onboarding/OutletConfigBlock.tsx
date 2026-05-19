import { View } from "react-native";
import { useOnboarding } from "../../context/OnboardingContext";
 
import TextField from "../TextField";
import Dropdown from "../Dropdown";
import FormGrid from "../layout/FormGrid";
import Checkbox from "../Checkbox";
 
export default function OutletConfigBlock({ mode }: any) {
  const { form, updateField, errors } = useOnboarding();
 
  const isDineIn = (form.outlet_type || []).includes("Dine-in");
 
  return (
    <View>
 
    <Checkbox
      label="Main Business is also an Outlet"
      options={["Yes"]}
      value={
        form.is_main_business_outlet ? ["Yes"] : []
      }
      onChange={(val: string[]) => {
        updateField(
          "is_main_business_outlet",
          val.includes("Yes")
        );
      }}
      disabled={mode === "view"}
    />

    <View style={{ height: 16 }} />

      {/* ===== GRID 1 ===== */}
      <FormGrid columns={3}>
 
      {/* 1 - Max Outlets Allowed */}
      <TextField
        label="Max Outlets Allowed"
        value={form.max_outlets_allowed}
        onChange={(v: string) =>
          updateField(
            "max_outlets_allowed",
            v.replace(/[^0-9]/g, "").slice(0, 4)
          )
        }
        error={errors.max_outlets_allowed}
        editable={false}
      />
 
      {/* 2 - Outlet Type */}
      <Checkbox
        label="Outlet Type"
        options={["Dine-in", "Takeaway", "Delivery"]}
        value={form.outlet_type || []}
        onChange={(val: string[]) => {
          updateField("outlet_type", val);
 
          const isDineInSelected = val.includes("Dine-in");
 
          if (isDineInSelected) {
            updateField("seating_enabled", "Yes");
            updateField("table_management_enabled", "Yes");
          } else {
            updateField("seating_enabled", "No");
            updateField("table_management_enabled", "No");
            updateField("number_of_tables", "");
            updateField("seating_type", []);
          }
        }}
        error={errors.outlet_type}
        disabled={mode === "view"}
      />
 
      {/* 3 - Seating Type */}
      {isDineIn && (
          <Checkbox
            label="Seating Type"
            options={["AC", "NON-AC"]}
            value={form.seating_type || []}
            onChange={(val: string[]) =>
              updateField("seating_type", val)
            }
            error={errors.seating_type}
            disabled={mode === "view"}
          />
        )}
 
      {/* 4 - Seating Enabled */}
      <Dropdown
        label="Seating Enabled"
        options={["Yes", "No"]}
        value={form.seating_enabled}
        onChange={(v: string) =>
          updateField("seating_enabled", v)
        }
        error={errors.seating_enabled}
        disabled={
          mode === "view" ||
          !isDineIn
        }
      />
 
      {/* 5 - Table Management */}
      <Dropdown
        label="Table Management"
        options={["Yes", "No"]}
        value={form.table_management_enabled}
        onChange={(v: string) =>
          updateField("table_management_enabled", v)
        }
        error={errors.table_management_enabled}
        disabled={
          mode === "view" ||
          form.seating_enabled !== "Yes"
        }
      />
 
      {/* 6 - Number of Tables */}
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
        }
      />
 
      {/* 7 - Floors */}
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
 
      {/* 8 - KDS */}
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
 
      {/* 9 - EMPTY PLACEHOLDER */}
      <View />
 
    </FormGrid>
 
    </View>
  );
}