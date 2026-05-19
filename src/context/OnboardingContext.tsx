import React, { createContext, useContext, useState } from "react";
import { COUNTRIES } from "../constants/countries";

const OnboardingContext = createContext<any>(null);

export const isEmail = (v: string) =>
  /^[^\s@]+@[^\s@]+\.com$/.test(v);


export const validatePhone = (phone: string) => {

  if (!phone) return "Required";

  const country = COUNTRIES.find((c) =>
    phone.startsWith(c.dial)
  );

  if (!country) return "Invalid country code";

  const number = phone.replace(country.dial, "");

  if (
    number.length < country.minLength ||
    number.length > country.maxLength
  ) {
    return `Number must be ${country.minLength}${
      country.minLength !== country.maxLength
        ? "-" + country.maxLength
        : ""
    } digits`;
  }

  return "";
};

export const OnboardingProvider = ({ children }: any) => {
  const [form, setForm] = useState({
    // ===== BASIC =====
    restaurant_brand_name: "",
    legal_business_name: "",
    business_type: "",
    contact_person_name: "",
    contact_person_role: "",
    mobile_primary: "",
    mobile_primary_country_code: "",
    email_primary: "",
    mobile_secondary: "",
    mobile_secondary_country_code: "",
    email_secondary: "",

    // ===== ADDRESS =====
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    pin_code: "",
    country: "",
    google_latitude: "",
    google_longitude: "",
    time_zone: "",

    // ===== ADMIN =====
    admin_name: "",
    admin_phone: "",
    admin_phone_country_code: "",
    admin_email: "",
    admin_username: "",
    admin_password: "",
    date_of_joining: "",

    // ===== OUTLET =====
    max_outlets_allowed: "",
    is_main_business_outlet: false,
    outlet_type: [],
    seating_type: [],
    seating_enabled: "",
    table_management_enabled: "",
    number_of_tables: "",
    floors_enabled: "",
    kds_required: "",

    // ===== BUSINESS & TAX =====
    gst_number: "",
    pan_number: "",
    fssai_license_number: "",
    billing_name: "",
    gst_percentage: "",
    service_charge_percentage: "",

    // ===== SUBSCRIPTION =====
    plan_id: "",
    subscription_start_date: "",
    subscription_end_date: "",
    billing_cycle: "",
    base_price: "",
    final_price: "",
    discount_percentage: "",

    // ===== PAYMENT =====
    payment_status: "",
    payment_mode: "",
    payment_ref_number: "",
    invoice_generation_required: "",

    // ===== FEATURE ACCESS (FIXED) =====
    enabled_modules: [], // MUST BE ARRAY
    roles: [],
    max_users_allowed: "",
    max_devices_allowed: "",
    pos_integration: "",
    third_party_integrations: "",

    // ===== USER & ROLE SETUP =====
    role_assignment_enabled: "",
    login_method: "",

    // ===== BRANDING & APP CUSTOMIZATION =====
    restaurant_logo: "",
    brand_color: "",
    invoice_header_file: "",
    invoice_footer_file: "",
    terms_conditions_text: "",
    support_contact_number: "",
    support_country_code: "",

    // ===== COMPLIANCE =====
    agreement_accepted: "",
    acceptance_date: "",
    kyc_documents: [],

    // ===== ADMIN TRACKING =====
    client_id: "",
    created_by: "",
    created_at: "",
    updated_at: "",
    onboarding_status: "",
    internal_notes: "",

    // ===== FUTURE ENHANCEMENTS =====
    franchise_parent_id: "",
    region_cluster: "",
    sales_representative: "",
    referral_source: "",
    go_live_date: "",
  });

  const [errors, setErrors] = useState<any>({});
  const [selectedCountry, setSelectedCountry] = useState<any>(null);

  const [duplicateInfo, setDuplicateInfo] = useState<any>(null);
  

  // UPDATE FIELD (SMART HANDLING)
  const updateField = (key: string, value: any) => {

    console.log("UPDATE FIELD:", key, value);
    let updatedValue = value;

    if (key === "is_main_business_outlet") {
      updatedValue =
        value === true ||
        value === "true" ||
        value === "Yes";
    }

    const yesNoKeys = [
      "agreement_accepted",
      "role_assignment_enabled",
      "invoice_generation_required",
      "seating_enabled",
      "table_management_enabled",
      "floors_enabled",
      "kds_required",
    ];

    if (updatedValue === null || updatedValue === undefined) {
      if (key === "enabled_modules" || key === "roles" || key === "kyc_documents") {
        updatedValue = [];
      } else if (yesNoKeys.includes(key)) {
        updatedValue = "No";
      } else {
        updatedValue = "";
      }
    }

    if (yesNoKeys.includes(key)) {
      updatedValue =
        updatedValue === true ||
        String(updatedValue).toLowerCase() === "yes" ||
        String(updatedValue).toLowerCase() === "true"
          ? "Yes"
          : "No";
    }

    // Handle modules and roles
    if (
      key === "enabled_modules" ||
      key === "roles" ||
      key === "outlet_type" ||
      key === "seating_type"
    ) {
      if (typeof updatedValue === "string") {
        updatedValue = updatedValue
          .split(",")
          .map((v: string) => v.trim())
          .filter(Boolean);
      }
    }

    if (key === "kyc_documents" && typeof updatedValue === "string") {
      try {
        const parsed = JSON.parse(updatedValue);
        if (Array.isArray(parsed)) {
          updatedValue = parsed.map((item: any) =>
            typeof item === "string"
              ? { uri: item, name: item.split("/").pop() || item }
              : item
          );
        } else {
          updatedValue = [];
        }
      } catch {
        updatedValue = [
          {
            uri: updatedValue,
            name: String(updatedValue).split("/").pop() || String(updatedValue),
          },
        ];
      }
    }

    setForm((prev: any) => ({
      ...prev,
      [key]: updatedValue,
    }));

    setErrors((prev: any) => {
      const updated = { ...prev };
      delete updated[key];
      return updated;
    });
  };



  // ── VALIDATION ────────────────────────────────────────────────────────────────
  // FIX: accepts `mode` so password is only required when creating a new client.
  const validate = (mode: string = "create") => {
    const e: any = {};

    const isEmpty = (v: any) => !v || !String(v).trim();

    const isEmail = (v: string) =>
  /^[^\s@]+@[^\s@]+\.com$/i.test(v.trim());

    
const primaryPhoneError = validatePhone(form.mobile_primary);

    const isNumber = (v: string) => /^\d+$/.test(v);

    const hasLetter = (v: string) => /[A-Za-z]/.test(v);

    // ===== BASIC =====
    if (isEmpty(form.restaurant_brand_name))
      e.restaurant_brand_name = "Required";

    if (isEmpty(form.legal_business_name))
      e.legal_business_name = "Required";

    if (!form.business_type)
      e.business_type = "Required";

    if (isEmpty(form.contact_person_name))
      e.contact_person_name = "Required";

   if (primaryPhoneError) {
  e.mobile_primary = primaryPhoneError;
}

    if (!form.email_primary?.trim()) {
  e.email_primary = "Email is required";
} else if (!isEmail(form.email_primary)) {
  e.email_primary = "Enter valid .com email";
}

      if (form.mobile_secondary) {
        const secError = validatePhone(form.mobile_secondary);
        if (secError) e.mobile_secondary = secError;
      }

    if (
  form.email_secondary &&
  !isEmail(form.email_secondary)
) {
  e.email_secondary = "Enter valid .com email";
}

    // ===== ADDRESS =====
    if (isEmpty(form.address_line1))
      e.address_line1 = "Required";

    if (isEmpty(form.city))
      e.city = "Required";

    if (isEmpty(form.state))
      e.state = "Required";

    if (!/^\d{6}$/.test(form.pin_code))
      e.pin_code = "6-digit PIN required";

    if (!form.country)
      e.country = "Required";

    if (!form.time_zone)
      e.time_zone = "Required";

    // ===== ADMIN =====
    if (isEmpty(form.admin_name)) {
      e.admin_name = "Required";
    } else if (!hasLetter(form.admin_name)) {
      e.admin_name = "Name must contain at least one letter";
    }

    const adminPhoneError = validatePhone(form.admin_phone);
    if (adminPhoneError) e.admin_phone = adminPhoneError;

   if (!form.admin_email?.trim()) {
  e.admin_email = "Email is required";
} else if (!isEmail(form.admin_email)) {
  e.admin_email = "Enter valid .com email";
}

    if (isEmpty(form.admin_username)) {
      e.admin_username = "Required";
    } else if (!hasLetter(form.admin_username)) {
      e.admin_username = "Username must contain at least one letter";
    }

    // FIX: Password is only validated in create mode.
    // In edit/view mode the field is readonly (shows ••••••••) and
    // the real password is never sent in the update payload.
    if (mode === "create") {
      if (!form.admin_password || form.admin_password.length < 6)
        e.admin_password = "Min 6 chars";
    }

    if (!form.date_of_joining)
      e.date_of_joining = "Required";

    // ===== OUTLET =====
    if (form.max_outlets_allowed && !isNumber(form.max_outlets_allowed))
      e.max_outlets_allowed = "Numbers only";

    if (form.number_of_tables && !isNumber(form.number_of_tables))
      e.number_of_tables = "Numbers only";

    // ===== TAX =====
    if (
      form.pan_number &&
      !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(form.pan_number)
    )
      e.pan_number = "Invalid PAN";

    if (form.gst_percentage && Number(form.gst_percentage) > 100)
      e.gst_percentage = "≤ 100 only";

    // ===== SUBSCRIPTION =====
    if (!form.plan_id) e.plan_id = "Required";

    if (!form.subscription_start_date)
      e.subscription_start_date = "Required";

    if (!form.subscription_end_date)
      e.subscription_end_date = "Required";

    if (
      form.subscription_start_date &&
      form.subscription_end_date &&
      new Date(form.subscription_end_date) <
        new Date(form.subscription_start_date)
    ) {
      e.subscription_end_date = "End date must be after start date";
    }

    if (!form.billing_cycle)
      e.billing_cycle = "Required";

    if (!form.base_price || isNaN(Number(form.base_price)))
      e.base_price = "Invalid base price";

    if (!form.final_price || isNaN(Number(form.final_price)))
      e.final_price = "Invalid final price";

    // ===== FEATURE ACCESS =====
    if (form.max_users_allowed && !isNumber(form.max_users_allowed))
      e.max_users_allowed = "Numbers only";

    if (form.max_devices_allowed && !isNumber(form.max_devices_allowed))
      e.max_devices_allowed = "Numbers only";

    // ===== USER ROLE =====
    if (!form.login_method)
      e.login_method = "Required";

    // ===== BRANDING =====
    if (form.support_contact_number) {
    const supportError = validatePhone(form.support_contact_number);
    if (supportError) e.support_contact_number = supportError;
  }

    // ===== COMPLIANCE =====
    if (form.agreement_accepted === "Yes" && !form.acceptance_date)
      e.acceptance_date = "Required";

    // ===== ADMIN TRACKING =====
    if (!form.onboarding_status)
      e.onboarding_status = "Required";

    // ===== FUTURE =====
    if (!form.go_live_date)
      e.go_live_date = "Required";

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  return (
    <OnboardingContext.Provider
      value={{
        form,
        setForm,
        updateField,
        errors,
        setErrors,
        validate,
        selectedCountry,
        setSelectedCountry,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
};

export const useOnboarding = () => {
  const ctx = useContext(OnboardingContext);

  if (!ctx) {
    throw new Error("useOnboarding must be used inside OnboardingProvider");
  }

  return ctx;
};