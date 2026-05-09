import React, { useEffect, useState, useRef  } from "react";
import {
  View,
  Text,
  Alert,
  ScrollView,
  Pressable,
  Switch,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Modal,
} from "react-native";
import api from "../../services/api";
import {
  isEmail,
  validatePhone,
} from "../../context/OnboardingContext";
import { useOutlet } from "../../context/OutletContext"; 

import TextField    from "../../components/TextField";
import Checkbox from "../../components/Checkbox";
import Dropdown     from "../../components/Dropdown";
import PhoneInput   from "../../components/PhoneInput";
import DateField    from "../../components/inputs/DateField";
import FormGrid     from "../../components/layout/FormGrid";
import AddressBlock from "../../components/onboarding/AddressBlock";

// ─── Section icon map ───
const SECTION_ICONS: Record<string, string> = {
  "Basic Details":        "",
  "Contact Information":  "",
  "Address":              "",
  "Outlet Configuration": "",
  "Tax & Charges":        "",
  "Branding":             "",
  "System Settings":      "",
  "Admin Credentials":    "",
};

/* ================================================================
   EMPTY FORM — all fields the screen manages
================================================================ */
const emptyForm = () => ({
  // ── Basic ──────────────────────────────────────────────────────────────
  restaurant_brand_name: "",
  legal_business_name:   "",
  business_type:         "",
  contact_person_name:   "",
  contact_person_role:   "",

  // ── Contact ─────────────────────────────────────────────────────────────
  mobile_primary:   "",
  email_primary:    "",
  mobile_secondary: "",
  email_secondary:  "",

  // ── Address ──────────────────────────────────────────────────────────────
  address_line1:    "",
  address_line2:    "",
  city:             "",
  state:            "",
  pin_code:         "",
  country:          "",
  time_zone:        "",
  google_latitude:  "",
  google_longitude: "",

  // ── Outlet Configuration ─────────────────────────────────────────────────
  number_of_outlets:        "",
  max_outlets_allowed:      "",
  outlet_type:              [],
  seating_type: [],
  seating_enabled:          "",
  table_management_enabled: "",
  number_of_tables:         "",
  floors_enabled:           "",
  kds_required:             "",

  // ── Tax & Charges ────────────────────────────────────────────────────────
  gst_number:                "",
  pan_number:                "",
  fssai_license_number:      "",
  billing_name:              "",
  gst_percentage:            "",
  service_charge_percentage: "",

  // ── Branding ─────────────────────────────────────────────────────────────
  restaurant_logo:        "",
  brand_color:            "",
  invoice_header_file:    "",
  invoice_footer_file:    "",
  terms_conditions_text:  "",
  support_contact_number: "",

  // ── System Settings ───────────────────────────────────────────────────────
  agreement_accepted: "Yes",
  acceptance_date:    new Date().toISOString().split("T")[0],
  login_method:       "email",
  onboarding_status:  "IN_PROGRESS",
  go_live_date:       "",

  });


// ─── Custom Popup Alert ──────────────────────────────────────────────────────

type PopupButton = {
  text: string;
  onPress?: () => void;
  style?: "default" | "cancel" | "destructive";
};

type PopupState = {
  visible: boolean;
  icon?: string;
  title: string;
  message: string;
  buttons: PopupButton[];
};

function PopupAlert({
  visible,
  icon,
  title,
  message,
  buttons,
  onDismiss,
}: PopupState & { onDismiss: () => void }) {
  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onDismiss}
    >
      <View style={popupStyles.overlay}>
        <View style={popupStyles.card}>
          {icon ? <Text style={popupStyles.icon}>{icon}</Text> : null}

          <Text style={popupStyles.title}>
            {title}
          </Text>

          <Text style={popupStyles.message}>
            {message}
          </Text>

          <View style={popupStyles.btnRow}>
            {buttons.map((btn, i) => (
              <Pressable
                key={i}
                style={({ pressed }) => [
                  popupStyles.btn,
                  btn.style === "destructive" &&
                    popupStyles.btnDestructive,

                  btn.style === "cancel" &&
                    popupStyles.btnCancel,

                  (!btn.style || btn.style === "default") &&
                    popupStyles.btnPrimary,

                  pressed && popupStyles.btnPressed,
                ]}
                onPress={() => {
                  onDismiss();
                  btn.onPress?.();
                }}
              >
                <Text
                  style={[
                    popupStyles.btnText,

                    btn.style === "cancel" &&
                      popupStyles.btnTextCancel,

                    btn.style === "destructive" &&
                      popupStyles.btnTextDestructive,
                  ]}
                >
                  {btn.text}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const popupStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 28,
    width: "100%",
    maxWidth: 380,
    alignItems: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 20,
  },
  icon:    { fontSize: 44, marginBottom: 12 },
  title:   { fontSize: 18, fontWeight: "800", color: "#0F172A", textAlign: "center", marginBottom: 8, letterSpacing: -0.2 },
  message: { fontSize: 14, color: "#64748B", textAlign: "center", lineHeight: 21, marginBottom: 24 },
  btnRow:  { flexDirection: "row", gap: 10, width: "100%" },
  btn:     { flex: 1, paddingVertical: 13, borderRadius: 12, alignItems: "center" },
  btnPrimary:     { backgroundColor: "#4F46E5" },
  btnCancel:      { backgroundColor: "#F1F5F9", borderWidth: 1, borderColor: "#E2E8F0" },
  btnDestructive: { backgroundColor: "#EF4444" },
  btnPressed:     { opacity: 0.82 },
  btnText:            { fontSize: 14, fontWeight: "700", color: "#FFFFFF", letterSpacing: 0.2 },
  btnTextCancel:      { color: "#475569" },
  btnTextDestructive: { color: "#FFFFFF" },
});

/* ================================================================
   MAIN COMPONENT
================================================================ */
export default function OutletOnboarding({ navigation, route }: any) {
  const client   = route?.params?.client;
  const isEdit   = Boolean(client?.client_id);
  // viewOnly=true → read-only info view (no submit button, all fields disabled)
  const viewOnly =
    route?.params?.viewOnly === true || route?.params?.viewOnly === "true";

  // ── FIX: Pull refreshOutlets so we can trigger a list refresh after save ──
  const { refreshOutlets } = useOutlet();

  // ── State ──────────────────────────────────────────────────────────────────
  const [form,           setForm]           = useState<Record<string, any>>(emptyForm());
  const [errors,         setErrors]         = useState<Record<string, string>>({});
  // Unified inline duplicate-error map  (key → message)
  const [dupErrors, setDupErrors] = useState<Record<string, string>>({});
  const [loadingData,    setLoadingData]    = useState(isEdit);
  const [submitting,     setSubmitting]     = useState(false);
  const [isActive,       setIsActive]       = useState<boolean>(true);
  const [togglingStatus, setTogglingStatus] = useState(false);
  const [planInfo,       setPlanInfo]       = useState<{ outlets_allowed: number } | null>(null);

  // ── Tracks the name that was loaded from DB — used to skip dup-check when
  //    the admin saves without changing the restaurant name ──────────────────
  const originalBrandName = useRef<string>("");
  const originalPhone     = useRef<string>("");
  const originalEmail     = useRef<string>("");

  // ── Popup state ────────────────────────────────────────────────────────────
  const [popup, setPopup] = useState<PopupState>({
    visible: false, title: "", message: "", buttons: [],
  });

  const showPopup = (config: Omit<PopupState, "visible">) =>
    setPopup({ ...config, visible: true });

  const dismissPopup = () =>
    setPopup((prev) => ({ ...prev, visible: false }));

  // ── Fetch plan info to populate max_outlets_allowed (always read-only) ────
  useEffect(() => {
    const fetchPlan = async () => {
      try {
        const res = await api.get("/clients/plans/current", {
          headers: { "X-Skip-Outlet-Header": "true" },
        });
        if (res.data?.success && res.data?.data) {
          const allowed = res.data.data.outlets_allowed;
          setPlanInfo({ outlets_allowed: allowed });
          // Only pre-fill in create mode; edit mode gets it from fetchDetails
          setForm((prev) => ({
  ...prev,
  max_outlets_allowed: prev.max_outlets_allowed || allowed?.toString() || "",
}));
        }
      } catch {
        // silently ignore — field will just stay empty
      }
    };
    fetchPlan();
  }, [isEdit]);

  // ── Fetch full outlet details on edit/view open ───────────────────────────
  useEffect(() => {
    if (!isEdit || !client?.client_id) return;

    const fetchDetails = async () => {
      try {
        setLoadingData(true);

        const res = await api.get(
          `/clients/children/${client.client_id}/details`,
          { headers: { "X-Skip-Outlet-Header": "true" } }
        );

        if (res.data?.success && res.data?.data) {
          const d = res.data.data;

          setForm({
            restaurant_brand_name: d.restaurant_brand_name || "",
            legal_business_name:   d.legal_business_name   || "",
            business_type:         d.business_type          || "",
            contact_person_name:   d.contact_person_name   || "",
            contact_person_role:   d.contact_person_role   || "",

            mobile_primary:   d.mobile_primary   || "",
            email_primary:    d.email_primary    || "",
            mobile_secondary: d.mobile_secondary || "",
            email_secondary:  d.email_secondary  || "",

            address_line1:    d.address_line1    || "",
            address_line2:    d.address_line2    || "",
            city:             d.city             || "",
            state:            d.state            || "",
            pin_code:         d.pin_code         || "",
            country:          d.country          || "",
            time_zone:        d.time_zone        || "",
            google_latitude:  d.google_latitude  || "",
            google_longitude: d.google_longitude || "",

           number_of_outlets:
  d.number_of_outlets?.toString() || "",

max_outlets_allowed:
  d.max_outlets_allowed?.toString() ||
  client?.max_outlets_allowed?.toString() || "",

outlet_type: Array.isArray(d.outlet_type)
  ? d.outlet_type
  : d.outlet_type
  ? [d.outlet_type]
  : [],

seating_enabled:
  d.seating_enabled || "",
            seating_type: d.seating_type || [],
            table_management_enabled: d.table_management_enabled || "",
            number_of_tables:         d.number_of_tables         || "",
            floors_enabled:           d.floors_enabled           || "",
            kds_required:             d.kds_required             || "",

            gst_number:                d.gst_number                || "",
            pan_number:                d.pan_number                || "",
            fssai_license_number:      d.fssai_license_number      || "",
            billing_name:              d.billing_name              || "",
            gst_percentage:            d.gst_percentage            || "",
            service_charge_percentage: d.service_charge_percentage || "",

            restaurant_logo:        d.restaurant_logo        || "",
            brand_color:            d.brand_color            || "",
            invoice_header_file:    d.invoice_header_file    || "",
            invoice_footer_file:    d.invoice_footer_file    || "",
            terms_conditions_text:  d.terms_conditions_text  || "",
            support_contact_number: d.support_contact_number || "",

            agreement_accepted: d.agreement_accepted || "Yes",
            acceptance_date:    d.acceptance_date    || new Date().toISOString().split("T")[0],
            login_method:       d.login_method       || "email",
            onboarding_status:  d.onboarding_status  || "IN_PROGRESS",
            go_live_date:       d.go_live_date        || "",

          });

          setIsActive(d.is_active !== false);
          // ── Capture the DB name so blur/submit dup-check can skip when unchanged ──
          originalBrandName.current = (d.restaurant_brand_name || "").trim().toLowerCase();
          originalPhone.current = (d.mobile_primary || "").trim();
          originalEmail.current = (d.email_primary || "").trim().toLowerCase();
        }
      } catch (err: any) {
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          "Could not load outlet details. Showing basic info.";
        showPopup({
          icon: "⚠️",
          title: "Load Error",
          message: msg,
          buttons: [{ text: "OK", style: "default" }],
        });
        // Fall back to whatever the list passed in route.params
        setForm({
          ...emptyForm(),
          restaurant_brand_name: client?.restaurant_brand_name || "",
          legal_business_name:   client?.legal_business_name   || "",
          business_type:         client?.business_type          || "",
          contact_person_name:   client?.contact_person_name   || "",
          contact_person_role:   client?.contact_person_role   || "",
          mobile_primary:        client?.mobile_primary         || "",
          email_primary:         client?.email_primary          || "",
          mobile_secondary:      client?.mobile_secondary       || "",
          email_secondary:       client?.email_secondary        || "",
          onboarding_status:     client?.onboarding_status      || "IN_PROGRESS",
        });
        setIsActive(client?.is_active !== false);
        originalBrandName.current = (client?.restaurant_brand_name || "").trim().toLowerCase();
      } finally {
        setLoadingData(false);
      }
    };

    fetchDetails();
  }, [isEdit, client?.client_id]);

  // ── Field updater ──────────────────────────────────────────────────────────
// ── Field updater ──────────────────────────────────────────────────────────
const updateField = (key: string, value: any) => {
  if (viewOnly) return;  

  setForm((prev) => ({ ...prev, [key]: value }));
  if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  // Clear inline dup error for this field while re-typing
  if (dupErrors[key]) setDupErrors((prev) => ({ ...prev, [key]: "" }));
};

// ── Brand name duplicate check on blur ────────────────────────────────────
const checkBrandNameOnBlur = async () => {
  const name = form.restaurant_brand_name.trim();
  if (!name) return;
  if (isEdit && name.toLowerCase() === originalBrandName.current) {
    setDupErrors((prev) => ({ ...prev, restaurant_brand_name: "" }));
    return;
  }
  try {
    const dupRes = await api.get("/clients/check-duplicate", {
      params: { name: name.toLowerCase() },
    });
    setDupErrors((prev) => ({
      ...prev,
      restaurant_brand_name: dupRes.data?.isDuplicate === true
        ? `${name} is already taken`
        : "",
    }));
  } catch {
    setDupErrors((prev) => ({ ...prev, restaurant_brand_name: "" }));
  }
};

// ── Phone duplicate check on blur ─────────────────────────────
const checkPhoneOnBlur = async () => {
  const phone = form.mobile_primary.trim();
  if (!phone) return;
  if (isEdit && phone === originalPhone.current) {
    setDupErrors((prev) => ({ ...prev, mobile_primary: "" }));
    return;
  }
  try {
    const res = await api.get("/clients/check-duplicate", {
      params: { phone, ...(isEdit && client?.client_id ? { excludeId: client.client_id } : {}) },
    });
    setDupErrors((prev) => ({
      ...prev,
      mobile_primary: res.data?.isDuplicatePhone
        ? `Phone ${phone} is already registered to another outlet.`
        : "",
    }));
  } catch {
    setDupErrors((prev) => ({ ...prev, mobile_primary: "" }));
  }
};

// ── Email duplicate check on blur ─────────────────────────────
const checkEmailOnBlur = async () => {
  const email = form.email_primary.trim().toLowerCase();
  if (!email) return;
  if (isEdit && email === originalEmail.current) {
    setDupErrors((prev) => ({ ...prev, email_primary: "" }));
    return;
  }
  try {
    const res = await api.get("/clients/check-duplicate", {
      params: { email, ...(isEdit && client?.client_id ? { excludeId: client.client_id } : {}) },
    });
    setDupErrors((prev) => ({
      ...prev,
      email_primary: res.data?.isDuplicateEmail
        ? `Email ${email} is already registered to another outlet.`
        : "",
    }));
  } catch {
    setDupErrors((prev) => ({ ...prev, email_primary: "" }));
  }
};

  // ── Validation ─────────────────────────────────────────────────────────────
  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!form.restaurant_brand_name) newErrors.restaurant_brand_name = "Required";
    if (!form.legal_business_name)   newErrors.legal_business_name   = "Required";
    if (!form.contact_person_name)   newErrors.contact_person_name   = "Required";
    if (!form.mobile_primary)        newErrors.mobile_primary        = "Required";
    if (!form.email_primary)         newErrors.email_primary         = "Required";
    if (!form.address_line1)         newErrors.address_line1         = "Required";
    if (!form.city)                  newErrors.city                  = "Required";
    if (!form.state)                 newErrors.state                 = "Required";
    if (!form.pin_code)              newErrors.pin_code              = "Required";
    if (!form.country)               newErrors.country               = "Required";
    if (!form.time_zone)             newErrors.time_zone             = "Required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ── Active / Inactive Toggle ────────────────────────────────────────────────
  const toggleStatus = async (newValue: boolean) => {
    if (!client?.client_id || !isEdit) return;

    // Prevent toggling the main/parent branch
    if (client?.is_parent) {
      showPopup({
        icon: "",
        title: "Not Allowed",
        message: "The main branch cannot be deactivated.",
        buttons: [{ text: "OK", style: "default" }],
      });
      return;
    }

    showPopup({
      icon: newValue ? "" : "",
      title: newValue ? "Activate Outlet?" : "Deactivate Outlet?",
      message: newValue
        ? "This outlet will be set to Active and accessible to staff."
        : "This outlet will be set to Inactive. Staff logins for this outlet will be disabled.",
      buttons: [
        { text: "Cancel", style: "cancel" },
        {
          text: newValue ? "Activate" : "Deactivate",
          style: newValue ? "default" : "destructive",
          onPress: async () => {
            try {
              setTogglingStatus(true);
              const res = await api.patch(
                `/clients/children/${client.client_id}/toggle-status`,
                {},
                { headers: { "X-Skip-Outlet-Header": "true" } }
              );

              if (res.data?.success) {
                setIsActive(newValue);
                showPopup({
                  icon: newValue ? "" : "",
                  title: "Status Updated",
                  message: `Outlet is now ${newValue ? "Active" : "Inactive"}.`,
                  buttons: [{ text: "OK", style: "default" }],
                });
              } else {
                showPopup({
                  icon: "",
                  title: "Update Failed",
                  message: res.data?.message || "Could not update status.",
                  buttons: [{ text: "OK", style: "default" }],
                });
              }
            } catch (err: any) {
              showPopup({
                icon: "",
                title: "Error",
                message: err?.response?.data?.message || "Failed to update outlet status.",
                buttons: [{ text: "OK", style: "default" }],
              });
            } finally {
              setTogglingStatus(false);
            }
          },
        },
      ],
    });
  };

   // ── Submit ─────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {

  // EMAIL VALIDATION
  if (
    !form.email_primary ||
    !isEmail(form.email_primary)
  ) {

    setDupErrors((prev) => ({
      ...prev,
      email_primary: "Please enter a valid email address",
    }));

    return;
  }



// PHONE VALIDATION
const primaryPhoneError = validatePhone(
  form.mobile_primary
);

if (primaryPhoneError) {
  setErrors((prev) => ({
    ...prev,
    mobile_primary: primaryPhoneError,
  }));

  return;
}

// SECONDARY PHONE VALIDATION
if (form.mobile_secondary) {

  const secondaryPhoneError = validatePhone(
    form.mobile_secondary
  );

  if (secondaryPhoneError) {

    setErrors((prev) => ({
      ...prev,
      mobile_secondary: secondaryPhoneError,
    }));

    return;
  }
}

// SECONDARY EMAIL VALIDATION
if (form.email_secondary && !isEmail(form.email_secondary)) {
  setErrors((prev) => ({
    ...prev,
    email_secondary: "Please enter a valid email address",
  }));
  return;
}

// REQUIRED FIELD VALIDATION
if (!validate()) {

  showPopup({
    icon: "",
    title: "Incomplete Form",
    message: "Please fill all required fields before submitting.",
    buttons: [{ text: "OK", style: "default" }],
  });

  return;
}

// SUPPORT PHONE VALIDATION
if (form.support_contact_number) {

  const supportPhoneError = validatePhone(
    form.support_contact_number
  );

  if (supportPhoneError) {

    setErrors((prev) => ({
      ...prev,
      support_contact_number: supportPhoneError,
    }));

    return;
  }
}





    // ── COMBINED DUPLICATE CHECK (all fields checked in parallel) ─────────────
    // Collect which fields changed and need checking
    const currentName  = form.restaurant_brand_name.trim().toLowerCase();
    const currentPhone = form.mobile_primary.trim();
    const currentEmail = form.email_primary.trim().toLowerCase();

    const nameChanged  = !isEdit || currentName  !== originalBrandName.current;
    const phoneChanged = !isEdit || currentPhone !== originalPhone.current;
    const emailChanged = !isEdit || currentEmail !== originalEmail.current;

    // Build parallel API calls only for changed fields
    const checks: Promise<{ field: string; label: string; isDup: boolean }>[] = [];

    if (form.restaurant_brand_name && nameChanged) {
      checks.push(
        api.get("/clients/check-duplicate", { params: { name: currentName } })
          .then((r) => ({ field: "restaurant_brand_name", label: "Restaurant Name", isDup: r.data?.isDuplicate === true }))
          .catch(() => ({ field: "restaurant_brand_name", label: "Restaurant Name", isDup: false }))
      );
    }
    if (currentPhone && phoneChanged) {
      checks.push(
        api.get("/clients/check-duplicate", {
          params: { phone: currentPhone, ...(isEdit && client?.client_id ? { excludeId: client.client_id } : {}) },
        })
          .then((r) => ({ field: "mobile_primary", label: "Phone Number", isDup: r.data?.isDuplicatePhone === true }))
          .catch(() => ({ field: "mobile_primary", label: "Phone Number", isDup: false }))
      );
    }
    if (currentEmail && emailChanged) {
      checks.push(
        api.get("/clients/check-duplicate", {
          params: { email: currentEmail, ...(isEdit && client?.client_id ? { excludeId: client.client_id } : {}) },
        })
          .then((r) => ({ field: "email_primary", label: "Email", isDup: r.data?.isDuplicateEmail === true }))
          .catch(() => ({ field: "email_primary", label: "Email", isDup: false }))
      );
    }

    if (checks.length > 0) {
      const results = await Promise.all(checks);
      const duplicates = results.filter((r) => r.isDup);

      if (duplicates.length > 0) {
        // Set inline errors on each duplicate field
        const newDupErrors: Record<string, string> = {};
        duplicates.forEach(({ field, label }) => {
          newDupErrors[field] = `${label} is already registered to another outlet.`;
        });
        setDupErrors((prev) => ({ ...prev, ...newDupErrors }));

        // Build ONE combined alert message
        const fieldNames = duplicates.map((d) => d.label);
        let dupMessage = "";
        if (fieldNames.length === 1) {
          dupMessage = `${fieldNames[0]} is already registered to another outlet. Please use a different one.`;
        } else {
          const last = fieldNames.pop();
          dupMessage = `${fieldNames.join(", ")} and ${last} are already registered to another outlet. Please use different values.`;
        }

        showPopup({
          icon: "⚠️",
          title: "Duplicate Entry Found",
          message: dupMessage,
          buttons: [{ text: "OK", style: "default" }],
        });
        return;
      }
    }

    setSubmitting(true);

    try {

  const toNumberOrNull = (val: any) => {
  if (val === "" || val === null || val === undefined) return null;
  return Number(val);
};

const payload = {
  ...form,

  number_of_tables: toNumberOrNull(form.number_of_tables),
  max_outlets_allowed: toNumberOrNull(form.max_outlets_allowed),
  gst_percentage: toNumberOrNull(form.gst_percentage),
  service_charge_percentage: toNumberOrNull(form.service_charge_percentage),

  pin_code: toNumberOrNull(form.pin_code),
  google_latitude: toNumberOrNull(form.google_latitude),
  google_longitude: toNumberOrNull(form.google_longitude),
  number_of_outlets: toNumberOrNull(form.number_of_outlets),

  outlet_type: Array.isArray(form.outlet_type)
    ? form.outlet_type
    : form.outlet_type
    ? [form.outlet_type]
    : [],

  seating_type: Array.isArray(form.seating_type)
    ? form.seating_type
    : form.seating_type
    ? [form.seating_type]
    : [],

  mobile_primary: form.mobile_primary,

  mobile_secondary: form.mobile_secondary || null,
};

  console.log("FINAL PAYLOAD:", payload);

  // ================================
  // 🔥 UPDATE FLOW
  // ================================
  if (isEdit) {

    await api.put(
      `/clients/children/${client.client_id}`,
      payload,
      { headers: { "X-Skip-Outlet-Header": "true" } }
    );

    showPopup({
      icon: "",
      title: "Updated Successfully",
      message: "Outlet details have been updated.",
      buttons: [{
        text: "OK",
        onPress: () => {
          refreshOutlets();
          navigation.goBack();
        },
      }],
    });

  }

  else {

    await api.post("/clients/onboard-child", payload);

    showPopup({
      icon: "",
      title: "Created Successfully",
      message: "Outlet has been created.",
      buttons: [{
        text: "OK",
        onPress: () => {
          refreshOutlets();
          navigation.goBack();
        },
      }],
    });

  }

} catch (error: any) {
      const data   = error?.response?.data;
      const status = error?.response?.status;

      const rawMsg: string =
        (typeof data?.message === "string" && data.message) ||
        (typeof data?.error   === "string" && data.error)   ||
        (Array.isArray(data?.errors) && data.errors.join("\n")) ||
        error?.message ||
        "Something went wrong. Please try again.";

      const lower = rawMsg.toLowerCase();

      if (
        lower.includes("duplicate") ||
        lower.includes("already exists") ||
        lower.includes("already taken") ||
        lower.includes("already registered") ||
        status === 409
      ) {
        showPopup({
          icon: "",
          title: "Duplicate Entry",
          message: `An outlet with this information already exists.\n\n${rawMsg}`,
          buttons: [{ text: "OK", style: "default" }],
        });
      } else if (lower.includes("limit reached") || lower.includes("upgrade")) {
        showPopup({
          icon: "",
          title: "Outlet Limit Reached",
          message: `${rawMsg}\n\nPlease upgrade your plan to add more outlets.`,
          buttons: [{ text: "OK", style: "default" }],
        });
      } else if (lower.includes("unauthorized") || status === 401) {
        showPopup({
          icon: "",
          title: "Unauthorized",
          message: "Your session has expired. Please log in again.",
          buttons: [{ text: "OK", style: "default" }],
        });
      } else if (lower.includes("network") || !error?.response) {
        showPopup({
          icon: "",
          title: "Network Error",
          message: "Could not reach the server. Please check your connection.",
          buttons: [{ text: "OK", style: "default" }],
        });
      } else {
        showPopup({
          icon: "",
          title: "Submission Failed",
          message: rawMsg,
          buttons: [{ text: "OK", style: "default" }],
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  // ── Loading spinner while fetching full details ────────────────────────────
  if (loadingData) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Loading outlet details…</Text>
      </View>
    );
  }

  // ── Render ─────────────────────────────────────────────────────────────────
return (
  <View style={{ flex: 1, backgroundColor: "#F8FAFC" }}>

    {/* Popup */}
    <PopupAlert
      visible={popup.visible}
      icon={popup.icon}
      title={popup.title}
      message={popup.message}
      buttons={popup.buttons}
      onDismiss={dismissPopup}
    />

    {/* ================= FIXED HEADER ================= */}
    <View style={styles.fixedHeader}>

      {/* Back arrow icon */}
      <TouchableOpacity
        style={styles.headerIconBtn}
        onPress={() => {
          if (navigation.canGoBack()) {
            navigation.goBack();
          } else {
            navigation.replace("ClientOutlets");
          }
        }}
        activeOpacity={0.7}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={styles.headerIconArrow}>←</Text>
      </TouchableOpacity>

      {/* Page title — restaurant name or screen name */}
      <Text style={styles.headerTitle} numberOfLines={1}>
        {viewOnly
          ? client?.restaurant_brand_name || "Outlet Details"
          : isEdit
          ? client?.restaurant_brand_name || "Edit Outlet"
          : "Onboard New Outlet"}
      </Text>

      {/* Right side: Main Branch badge or empty spacer for balance */}
      {viewOnly && client?.is_parent ? (
        <View style={styles.mainBranchBadge}>
          <Text style={styles.mainBranchBadgeText}>Main Branch</Text>
        </View>
      ) : (
        <View style={{ width: 36 }} />
      )}

    </View>

  <ScrollView
    style={{ flex: 1 }}
    contentContainerStyle={styles.content}
    showsVerticalScrollIndicator={false}
  >
    

{/* ───────── ACTIVE / INACTIVE TOGGLE ───────── */}
        {isEdit && !viewOnly && (
          <View style={styles.toggleCard}>
            <View style={styles.toggleLeft}>
              <Text style={styles.toggleLabel}>Outlet Status</Text>
              <Text style={[styles.toggleStatus, isActive ? styles.toggleActive : styles.toggleInactive]}>
                {isActive ? "Active" : "Inactive"}
              </Text>
            </View>
            <View style={styles.toggleRight}>
              {client?.is_parent ? (
                <Text style={styles.toggleLocked}>Main branch (always active)</Text>
              ) : togglingStatus ? (
                <ActivityIndicator size="small" color="#4F46E5" />
              ) : (
                <Switch
                  value={isActive}
                  onValueChange={toggleStatus}
                  trackColor={{ false: "#CBD5E1", true: "#818CF8" }}
                  thumbColor={isActive ? "#4F46E5" : "#94A3B8"}
                />
              )}
            </View>
          </View>
        )}

        {/* ══════════════════════════════
            SECTION: BASIC DETAILS
        ══════════════════════════════ */}
        <SectionHeading title="Basic Details" />
        <View style={styles.card}>
          <FormGrid>
            <TextField
              label="Restaurant Brand Name"
              required
              value={form.restaurant_brand_name}
              onChange={(v: string) => {
                updateField("restaurant_brand_name", v.replace(/[^a-zA-Z\s]/g, "").slice(0, 50));
                setDupErrors((prev) => ({ ...prev, restaurant_brand_name: "" }));
              }}
              onBlur={checkBrandNameOnBlur}
              error={errors.restaurant_brand_name || dupErrors.restaurant_brand_name}
              editable={!viewOnly}
            />
            <TextField
              label="Legal Business Name"
              value={form.legal_business_name}
              required
              onChange={(v: string) => updateField("legal_business_name", v.replace(/[^a-zA-Z\s]/g, "").slice(0, 50))}
              error={errors.legal_business_name}
              editable={!viewOnly}
            />
            <Dropdown
              label="Business Type"
              options={["Individual", "Partnership", "Pvt Ltd", "LLP", "Franchise"]}
              value={form.business_type}
              onChange={(v: string) => updateField("business_type", v)}
              error={errors.business_type}
              disabled={viewOnly}
            />
            <TextField
              label="Contact Person Name"
              required
              value={form.contact_person_name}
              onChange={(v: string) => {
                const clean = v.replace(/[^A-Za-z\s]/g, "").slice(0, 50);
                updateField("contact_person_name", clean);
              }}
              error={errors.contact_person_name}
              editable={!viewOnly}
            />
            <TextField
              label="Contact Person Role"
              value={form.contact_person_role}
              onChange={(v: string) => updateField("contact_person_role", v.replace(/[^a-zA-Z\s]/g, "").slice(0, 50))}
              error={errors.contact_person_role}
              editable={!viewOnly}
            />
          </FormGrid>
        </View>

        {/* ══════════════════════════════
            SECTION: CONTACT INFORMATION
        ══════════════════════════════ */}
        <SectionHeading title="Contact Information" />
        <View style={styles.card}>
          <FormGrid>
            <PhoneInput
              label="Mobile Number (Primary)"
              required
              value={form.mobile_primary}
              onChange={(v: string) => {
                updateField("mobile_primary", v);
                setDupErrors((prev) => ({ ...prev, mobile_primary: "" }));
              }}
              onBlur={checkPhoneOnBlur}
              error={errors.mobile_primary || dupErrors.mobile_primary}
              editable={!viewOnly}
            />
            <TextField
              label="Email ID (Primary)"
              required
              value={form.email_primary}
              
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}

              onChange={(v: string) => {
                updateField("email_primary", v.trim().slice(0, 25));

                setDupErrors((prev) => ({
                  ...prev,
                  email_primary: "",
                }));
              }}

              onBlur={() => {

                if (
                  form.email_primary &&
                  !isEmail(form.email_primary)
                ) {
                  setDupErrors((prev) => ({
                    ...prev,
                    email_primary: "Please enter a valid email address",
                  }));

                  return;
                }

                // 🔥 EXISTING DUPLICATE CHECK
                checkEmailOnBlur();
              }}

              error={
                errors.email_primary ||
                dupErrors.email_primary
              }

              editable={!viewOnly}
            />
            <PhoneInput
              label="Secondary Contact Number"
              value={form.mobile_secondary}
              onChange={(v: string) => updateField("mobile_secondary", v)}
              error={errors.mobile_secondary}
              editable={!viewOnly}
            />
            <TextField
  label="Secondary Email ID"
  value={form.email_secondary}
  keyboardType="email-address"
  autoCapitalize="none"
  autoCorrect={false}
  onChange={(v: string) => {
    updateField("email_secondary", v.trim().slice(0, 50));
    if (errors.email_secondary) {
      setErrors((prev) => ({ ...prev, email_secondary: "" }));
    }
  }}
  onBlur={() => {
    if (!form.email_secondary) return;
    if (!isEmail(form.email_secondary)) {
      setErrors((prev) => ({
        ...prev,
        email_secondary: "Please enter a valid email address",
      }));
    } else {
      setErrors((prev) => ({ ...prev, email_secondary: "" }));
    }
  }}
  error={errors.email_secondary}
  editable={!viewOnly}
/>
          </FormGrid>
        </View>

        {/* ══════════════════════════════
            SECTION: ADDRESS
        ══════════════════════════════ */}
        <SectionHeading title="Address" />
        <View style={styles.card}>
          <AddressBlock
            mode={viewOnly ? "view" : "edit"}
            form={form}
            updateField={updateField}
            errors={errors}
          />
        </View>

        {/* ══════════════════════════════
            SECTION: OUTLET CONFIGURATION
        ══════════════════════════════ */}
        <SectionHeading title="Outlet Configuration" />
        <View style={styles.card}>
          <FormGrid>
            {/* Max Outlets Allowed — always read-only, auto-filled from plan */}
            <TextField
              label="Max Outlets Allowed"
              value={form.max_outlets_allowed || ""}
              onChange={() => {}}
              error={errors.max_outlets_allowed}
              editable={false}
            />

            {/* Outlet Type — multi-select checkbox */}
            <Checkbox
              label="Outlet Type"
              options={["Dine-in", "Takeaway", "Delivery"]}
              value={
                Array.isArray(form.outlet_type)
                  ? form.outlet_type
                  : form.outlet_type
                  ? [form.outlet_type]
                  : []
              }
              onChange={(val: string[]) => {
                updateField("outlet_type", val);
                const hasDineIn = val.includes("Dine-in");
                if (hasDineIn) {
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
              disabled={viewOnly}
            />

            {/* Seating Type — only shown when Dine-in is selected */}
            {(Array.isArray(form.outlet_type)
              ? form.outlet_type
              : form.outlet_type
              ? [form.outlet_type]
              : []
            ).includes("Dine-in") && (
              <Checkbox
                label="Seating Type"
                options={["AC", "NON-AC"]}
                value={form.seating_type || []}
                onChange={(val: string[]) => updateField("seating_type", val)}
                error={errors.seating_type}
                disabled={viewOnly}
              />
            )}

            <Dropdown
              label="Seating Enabled"
              options={["Yes", "No"]}
              value={form.seating_enabled}
              onChange={(v: string) => updateField("seating_enabled", v)}
              error={errors.seating_enabled}
              disabled={
                viewOnly ||
                !(Array.isArray(form.outlet_type)
                  ? form.outlet_type
                  : form.outlet_type
                  ? [form.outlet_type]
                  : []
                ).includes("Dine-in")
              }
            />
            <Dropdown
              label="Table Management"
              options={["Yes", "No"]}
              value={form.table_management_enabled}
              onChange={(v: string) => updateField("table_management_enabled", v)}
              error={errors.table_management_enabled}
              disabled={viewOnly || form.seating_enabled !== "Yes"}
            />
            <TextField
              label="Number of Tables"
              value={form.number_of_tables}
              onChange={(v: string) => {
                const val = v.replace(/[^0-9]/g, "");
                if (Number(val) <= 1000) updateField("number_of_tables", val);
              }}
              error={errors.number_of_tables}
              editable={!viewOnly && form.table_management_enabled === "Yes"}
            />
            <Dropdown
              label="Floors Enabled"
              options={["Yes", "No"]}
              value={form.floors_enabled}
              onChange={(v: string) => updateField("floors_enabled", v)}
              error={errors.floors_enabled}
              disabled={viewOnly}
            />
            <Dropdown
              label="KDS Required"
              options={["Yes", "No"]}
              value={form.kds_required}
              onChange={(v: string) => updateField("kds_required", v)}
              error={errors.kds_required}
              disabled={viewOnly}
            />
          </FormGrid>
        </View>

        {/* ══════════════════════════════
            SECTION: TAX & CHARGES
        ══════════════════════════════ */}
        <SectionHeading title="Tax & Charges" />
        <View style={styles.card}>
          <FormGrid>
            <TextField
              label="GST Number"
              value={form.gst_number}
              onChange={(v: string) => updateField("gst_number", v.slice(0, 50))}
              error={errors.gst_number}
              editable={!viewOnly}
            />
            <TextField
              label="PAN Number"
              value={form.pan_number}
              onChange={(v: string) => updateField("pan_number", v.slice(0, 20))}
              error={errors.pan_number}
              editable={!viewOnly}
            />
            <TextField
              label="FSSAI License Number"
              value={form.fssai_license_number}
              onChange={(v: string) => updateField("fssai_license_number", v.slice(0, 50))}
              error={errors.fssai_license_number}
              editable={!viewOnly}
            />
            <TextField
              label="Billing Name"
              value={form.billing_name}
             onChange={(v: string) => updateField("billing_name", v.replace(/[^a-zA-Z\s]/g, "").slice(0, 50))}
              error={errors.billing_name}
              editable={!viewOnly}
            />
            <TextField
              label="GST Percentage (%)"
              value={form.gst_percentage}
              onChange={(v: string) => {
                const val = v.replace(/[^0-9.]/g, "");
                if (Number(val) <= 100) updateField("gst_percentage", val);
              }}
              error={errors.gst_percentage}
              editable={!viewOnly}
            />
            <TextField
              label="Service Charge (%)"
              value={form.service_charge_percentage}
              onChange={(v: string) => {
                const val = v.replace(/[^0-9.]/g, "");
                if (Number(val) <= 100) updateField("service_charge_percentage", val);
              }}
              error={errors.service_charge_percentage}
              editable={!viewOnly}
            />
          </FormGrid>
        </View>

        {/* ══════════════════════════════
            SECTION: BRANDING
        ══════════════════════════════ */}
        <SectionHeading title="Branding" />
        <View style={styles.card}>
          <FormGrid>
            <Dropdown
              label="Brand Color"
              options={["Red","Blue","Green","Black","White","Orange","Purple","Yellow","Pink","Gray"]}
              value={form.brand_color}
              onChange={(v: string) => updateField("brand_color", v)}
              error={errors.brand_color}
              disabled={viewOnly}
            />
            <TextField
              label="Terms & Conditions"
              value={form.terms_conditions_text}
              onChange={(v: string) => updateField("terms_conditions_text", v.slice(0, 200))}
              error={errors.terms_conditions_text}
              editable={!viewOnly}
            />
            <PhoneInput
              label="Support Contact Number"
              value={form.support_contact_number}
              onChange={(v: string) => updateField("support_contact_number", v)}
              error={errors.support_contact_number}
              editable={!viewOnly}
            />
          </FormGrid>
        </View>

        {/* ══════════════════════════════
            SECTION: SYSTEM SETTINGS
        ══════════════════════════════ */}
        <SectionHeading title="System Settings" />
        <View style={styles.card}>
          <FormGrid>
            <DateField
              label="Go Live Date"
              value={form.go_live_date}
              onChange={(v: string) => updateField("go_live_date", v)}
              error={errors.go_live_date}
              disabled={viewOnly}
            />
            <Dropdown
              label="Onboarding Status"
              required
              options={["IN_PROGRESS", "ACTIVE", "INACTIVE"]}
              value={form.onboarding_status}
              onChange={(v: string) =>
                updateField("onboarding_status", (v || "").toUpperCase())
              }
              error={errors.onboarding_status}
              disabled={viewOnly}
            />
            <Dropdown
              label="Agreement Accepted"
              options={["Yes", "No"]}
              value={form.agreement_accepted}
              onChange={(v: string) => updateField("agreement_accepted", v)}
              error={errors.agreement_accepted}
              disabled={viewOnly}
            />
            <DateField
              label="Acceptance Date"
              value={form.acceptance_date}
              onChange={(v: string) => updateField("acceptance_date", v)}
              error={errors.acceptance_date}
              disabled={viewOnly || form.agreement_accepted !== "Yes"}
            />
          </FormGrid>
        </View>

        {/* ── Submit: hidden in viewOnly mode ── */}
        {!viewOnly && (
          <Pressable
            style={({ pressed }) => [
              styles.submitBtn,
              (submitting || loadingData) && styles.submitBtnDisabled,
              pressed && styles.submitBtnPressed,
            ]}
            onPress={handleSubmit}
            disabled={submitting || loadingData}
          >
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitText}>
                {isEdit ? "Save Changes" : "Create Outlet"}
              </Text>
            )}
          </Pressable>
        )}

      </ScrollView>
      </View>
  );
}

// ── Section Heading Component ──
function SectionHeading({ title }: { title: string }) {
  const icon = SECTION_ICONS[title] || "";
  return (
    <View style={styles.sectionHeadingRow}>
      {icon ? <Text style={styles.sectionIcon}>{icon}</Text> : null}
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionLine} />
    </View>
  );
}


const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  content: {
    padding: 16,
    paddingBottom: 48,
  },

  /* ── Loading ── */
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    backgroundColor: "#F8FAFC",
  },
  loadingText: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "500",
  },

  /* ── Active / Inactive Toggle Card ── */
  toggleCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  toggleLeft: {
    gap: 3,
  },
  toggleLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  toggleStatus: {
    fontSize: 13,
    fontWeight: "600",
  },
  toggleActive: {
    color: "#16A34A",
  },
  toggleInactive: {
    color: "#DC2626",
  },
  toggleRight: {
    alignItems: "flex-end",
    justifyContent: "center",
    minWidth: 60,
  },
  toggleLocked: {
    fontSize: 11,
    color: "#94A3B8",
    fontStyle: "italic",
  },

  /* ── Page Header ── */
  pageHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
    gap: 12,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  pageHeaderBadge: {
    backgroundColor: "#4F46E5",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
    marginTop: 2,
  },
  pageHeaderBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
  },
  pageHeaderBadgeInfo: {
    backgroundColor: "#0EA5E9",
  },
  mainBranchBadge: {
    backgroundColor: "#EEF2FF",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: "#C7D2FE",
    alignSelf: "flex-start",
  },
  mainBranchBadgeText: {
    fontSize: 11,
    color: "#4F46E5",
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  backRow: {
    marginBottom: 10,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  backBtnArrow: {
    fontSize: 16,
    color: "#4F46E5",
    lineHeight: 18,
  },
  backBtnText: {
    fontSize: 13,
    color: "#4F46E5",
    fontWeight: "700",
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.3,
  },
  pageSubtitle: {
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 3,
    fontWeight: "500",
  },

  /* ── Section Heading ── */
  sectionHeadingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 24,
    marginBottom: 10,
    gap: 8,
  },
  sectionIcon: {
    fontSize: 15,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E2E8F0",
    marginLeft: 4,
  },

  /* ── Card ── */
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  credentialsCard: {
    borderColor: "#C7D2FE",
    borderWidth: 1.5,
  },
  credentialsBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EEF2FF",
    borderRadius: 8,
    padding: 10,
    marginBottom: 14,
    gap: 8,
  },
  credentialsBannerIcon: {
    fontSize: 16,
  },
  credentialsBannerText: {
    flex: 1,
    fontSize: 12,
    color: "#4338CA",
    fontWeight: "500",
    lineHeight: 16,
  },

  /* ── Submit ── */
  submitBtn: {
    backgroundColor: "#4F46E5",
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 28,
    shadowColor: "#4F46E5",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  submitBtnDisabled: {
    backgroundColor: "#A5B4FC",
  },
  submitBtnPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  submitText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 15,
    letterSpacing: 0.3,
  },
fixedHeader: {
  minHeight: 56,
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  backgroundColor: "#FFFFFF",
  paddingHorizontal: 16,
  paddingVertical: 10,
  borderBottomWidth: 1,
  borderBottomColor: "#EEEEEE",
  elevation: 3,
  zIndex: 10,
},
headerIconBtn: {
  padding: 6,
  borderRadius: 8,
  flexShrink: 0,
},
headerIconArrow: {
  fontSize: 20,
  color: "#374151",
  lineHeight: 24,
},
headerTitle: {
  flex: 1,
  fontSize: 17,
  fontWeight: "700",
  color: "#111111",
  marginLeft: 8,
  flexShrink: 1,
}, 
});