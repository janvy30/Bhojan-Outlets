import { View } from "react-native";
import { useOnboarding } from "../../context/OnboardingContext";

import TextField from "../TextField";
import Dropdown from "../Dropdown";
import PhoneInput from "../PhoneInput";
import FormGrid from "../layout/FormGrid";

export default function BasicDetailsBlock({ mode }: any) {
  const { form, updateField, errors } = useOnboarding();

  return (
    <FormGrid>

      {/* Restaurant Brand Name */}
      <TextField
        label="Restaurant Brand Name"
        required
        value={form.restaurant_brand_name}
        onChange={(v: string) =>
          updateField("restaurant_brand_name", v.replace(/[^a-zA-Z\s]/g, "").slice(0, 50))
        }
        error={errors.restaurant_brand_name}
        editable={mode !== "view"}
      />

      {/* Legal Business Name */}
      <TextField
        label="Legal Business Name"
        required
        value={form.legal_business_name}
       onChange={(v: string) =>
          updateField("legal_business_name", v.replace(/[^a-zA-Z\s]/g, "").slice(0, 50))
        }
        error={errors.legal_business_name}
        editable={mode !== "view"}
      />

      {/* Business Type */}
      <Dropdown
        label="Business Type"
        required
        options={[
          "Individual",
          "Partnership",
          "Pvt Ltd",
          "LLP",
          "Franchise",
        ]}
        value={form.business_type}
        onChange={(v: string) =>
          updateField("business_type", v)
        }
        error={errors.business_type}
        disabled={mode === "view"}
      />

      {/* Contact Person Name */}
      <TextField
        label="Contact Person Name"
        required
        value={form.contact_person_name}
        onChange={(v: string) => {
         const clean = v.replace(/[^A-Za-z\s]/g, "").slice(0, 50);

          updateField("contact_person_name", clean);

          //   LIVE SYNC (UNTIL USER EDITS ADMIN)
          if (!form.admin_name_manual) {
            updateField("admin_name", clean);
          }
        }}
        error={errors.contact_person_name}
        editable={mode !== "view"}
      />

      {/* Contact Person Role */}
      <TextField
        label="Contact Person Role"
        value={form.contact_person_role}
       onChange={(v: string) =>
          updateField("contact_person_role", v.replace(/[^a-zA-Z\s]/g, "").slice(0, 50))
        }
        error={errors.contact_person_role}
        editable={mode !== "view"}
      />

      {/* Mobile Number (Primary) */}
      <PhoneInput
        label="Mobile Number (Primary)"
        required
        value={form.mobile_primary}
        onChange={(v: string) => {
          updateField("mobile_primary", v);

          if (!form.admin_phone_manual) {
            updateField("admin_phone", v);
          }
        }}
        error={errors.mobile_primary}
        editable={mode !== "view"}
      />

      {/* Email ID (Primary) */}
      <TextField
        label="Email ID (Primary)"
        required
        value={form.email_primary}
       onChange={(v: string) => {
          const clean = v.slice(0, 25);
          updateField("email_primary", clean);

          if (!form.admin_email_manual) {
            updateField("admin_email", clean);
          }
        }}
        error={errors.email_primary}
        editable={mode !== "view"}
      />

      {/* Secondary Contact Number */}
      <PhoneInput
        label="Secondary Contact Number"
        value={form.mobile_secondary}
        onChange={(v: string) =>
          updateField("mobile_secondary", v)
        }
        error={errors.mobile_secondary}
        editable={mode !== "view"}
      />

      {/* Secondary Email */}
      <TextField
        label="Secondary Email"
        value={form.email_secondary}
       onChange={(v: string) =>
          updateField("email_secondary", v.slice(0, 25))
        }
        error={errors.email_secondary}
        editable={mode !== "view"}
      />

    </FormGrid>
  );
}