import React, { createContext, useContext, useState } from "react";

const OnboardingContext = createContext<any>(null);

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
    number_of_outlets: "",
    outlet_type: "",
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

  const [duplicateInfo, setDuplicateInfo] = useState<any>(null);

  // UPDATE FIELD (SMART HANDLING)
  const updateField = (key: string, value: any) => {
    let updatedValue = value;

    // Handle modules and roles 
    if (key === "enabled_modules" || key === "roles") {
      if (typeof value === "string") {
        updatedValue = value
          .split(",")
          .map((v: string) => v.trim())
          .filter(Boolean);
      }
    }

    setForm((prev: any) => ({
      ...prev,
      [key]: updatedValue,
    }));

    // clear error
    setErrors((prev: any) => {
      const updated = { ...prev };
      delete updated[key];
      return updated;
    });
  };

  //   VALIDATION
  const validate = () => {
  const e: any = {};

  const isEmpty = (v: any) => !v || !String(v).trim();

  const isEmail = (v: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  const cleanPhone = (v: string) => (v || "").replace(/\D/g, "");

  const isPhone = (v: string) => {
    const cleaned = (v || "").replace(/\D/g, "");
    return cleaned.length >= 10 && cleaned.length <= 15;
  };

  const isNumber = (v: string) =>
    /^\d+$/.test(v);

  // ===== BASIC =====
  if (isEmpty(form.restaurant_brand_name))
    e.restaurant_brand_name = "Required";

  if (isEmpty(form.legal_business_name))
    e.legal_business_name = "Required";

  if (!form.business_type)
    e.business_type = "Required";

  if (isEmpty(form.contact_person_name))
    e.contact_person_name = "Required";

  if (!isPhone(form.mobile_primary))
    e.mobile_primary = "Enter valid 10-digit number";

  if (!isEmail(form.email_primary))
    e.email_primary = "Invalid email";

  if (form.mobile_secondary && !isPhone(form.mobile_secondary))
    e.mobile_secondary = "Invalid phone";

  if (form.email_secondary && !isEmail(form.email_secondary))
    e.email_secondary = "Invalid email";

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
  if (isEmpty(form.admin_name))
    e.admin_name = "Required";

  if (!isPhone(form.admin_phone))
    e.admin_phone = "Invalid phone";

  if (!isEmail(form.admin_email))
    e.admin_email = "Invalid email";

  if (isEmpty(form.admin_username))
    e.admin_username = "Required";

  if (!form.admin_password || form.admin_password.length < 6)
    e.admin_password = "Min 6 chars";

  if (!form.date_of_joining)
    e.date_of_joining = "Required";

  // ===== OUTLET =====
  if (form.number_of_outlets && !isNumber(form.number_of_outlets))
    e.number_of_outlets = "Numbers only";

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
  if (
    form.support_contact_number &&
    !isPhone(form.support_contact_number)
  ) {
    e.support_contact_number = "Invalid phone";
  }

  // ===== COMPLIANCE =====
  if (form.agreement_accepted === "Yes" && !form.acceptance_date)
    e.acceptance_date = "Required";

  // ===== ADMIN =====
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
        updateField,
        errors,
        validate,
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