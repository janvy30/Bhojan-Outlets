import { View } from "react-native";
import { useOnboarding } from "../../context/OnboardingContext";

import Dropdown from "../Dropdown";
import TextField from "../TextField";
import FileUpload from "../inputs/FileUpload";
import FormGrid from "../layout/FormGrid";
import PhoneInput from "../PhoneInput";

export default function BrandingCustomizationBlock({ mode }: any) {
  const { form, updateField, errors } = useOnboarding();

  return (
    <View>

      {/* ===== GROUP 1: FILE UPLOADS ===== */}
      <FormGrid>

        <FileUpload
          label="Restaurant Logo"
          value={form.restaurant_logo}
          onChange={(file: any) =>
            updateField("restaurant_logo", file)
          }
          disabled={mode === "view"}
        />

        <FileUpload
          label="Invoice Header"
          value={form.invoice_header_file}
          onChange={(file: any) =>
            updateField("invoice_header_file", file)
          }
          disabled={mode === "view"}
        />

        <FileUpload
          label="Invoice Footer"
          value={form.invoice_footer_file}
          onChange={(file: any) =>
            updateField("invoice_footer_file", file)
          }
          disabled={mode === "view"}
        />

      </FormGrid>

      {/* ===== GROUP 2: BRAND + TEXT ===== */}
      <FormGrid>

        <Dropdown
          label="Brand Color"
          options={[
            "Red", "Blue", "Green", "Black", "White",
            "Orange", "Purple", "Yellow", "Pink", "Gray"
          ]}
          value={form.brand_color}
          onChange={(v: string) =>
            updateField("brand_color", v)
          }
          error={errors.brand_color}
          disabled={mode === "view"}
        />

        <TextField
          label="Terms & Conditions"
          value={form.terms_conditions_text}
          onChange={(v: string) =>
            updateField("terms_conditions_text", v.slice(0, 200))
          }
          error={errors.terms_conditions_text}
          editable={mode !== "view"}
        />

        <PhoneInput
          label="Support Contact Number"
          value={form.support_contact_number}
          onChange={(v: string) => {
            if (mode === "view") return;
            updateField("support_contact_number", v);

            const code = v.match(/^\+\d+/)?.[0] || "";
            updateField("support_country_code", code);
          }}
          error={errors.support_contact_number}
          editable={mode !== "view"}
        />

      </FormGrid>
      
    </View>
  );
}