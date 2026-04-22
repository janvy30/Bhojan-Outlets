import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from "react-native";
import React from "react";
const SCREEN_WIDTH = Dimensions.get("window").width;

import { useRef, useEffect, useCallback, useState } from "react";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useAuth } from "@/context/AuthContext";

import {
  OnboardingProvider,
  useOnboarding,
} from "@/context/OnboardingContext";

import Accordion from "@/components/common/Accordion";

import { createClientOnboarding } from "@/services/onboardingService";

import BasicDetailsBlock from "@/components/onboarding/BasicDetailsBlock";
import AdminBlock from "@/components/onboarding/AdminBlock";
import AddressBlock from "@/components/onboarding/AddressBlock";
import OutletConfigBlock from "@/components/onboarding/OutletConfigBlock";
import BusinessTaxBlock from "@/components/onboarding/BusinessTaxBlock";
import SubscriptionBillingBlock from "@/components/onboarding/SubscriptionBillingBlock";
import FeatureAccessBlock from "@/components/onboarding/FeatureAccessBlock";
import UserRoleSetupBlock from "@/components/onboarding/UserRoleSetupBlock";
import BrandingCustomizationBlock from "@/components/onboarding/BrandingCustomizationBlock";
import ComplianceAgreementsBlock from "@/components/onboarding/ComplianceAgreementsBlock";
import AdminTrackingBlock from "@/components/onboarding/AdminTrackingBlock";
import FutureEnhancementsBlock from "@/components/onboarding/FutureEnhancementsBlock";

// Added updateDraft to imports
import { saveDraft, getDrafts, deleteDraft, updateDraft } from "@/utils/draftstorage";
import { useLocalSearchParams } from "../../src/navigation";
import { DRAFT_KEYS } from "@/constants/draftkeys";
import { getClientById, updateClient, deleteClient } from "@/services/dashboardService";

function OnboardingScreen({ navigation, route }: any) {
  const { user } = useAuth();
  const { form, validate, updateField, errors } = useOnboarding();
  const params = route?.params || {};

  const draftId = params.draftId;
  const mode = params.mode || "create";
  const clientId = params.clientId;

  const isSubmitting = useRef(false);

  // ── Save Draft Modal state ──────────────────────────────────────────────────
  const [modalVisible, setModalVisible] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // ── Delete Confirmation Modal state ────────────────────────────────────────
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  
  const [activeSection, setActiveSection] = useState(0);

  const sections = [
  {
    title: "Basic Details",
    component: <BasicDetailsBlock />,
    fields: [
      "restaurant_brand_name",
      "legal_business_name",
      "business_type",
      "contact_person_name",
      "mobile_primary",
      "email_primary",
    ],
  },
  {
    title: "Admin Credentials",
    component: <AdminBlock />,
    fields: [
      "admin_name",
      "admin_phone",
      "admin_email",
      "admin_username",
      "admin_password",
      "date_of_joining",
    ],
  },
  {
    title: "Address Details",
    component: <AddressBlock />,
    fields: [
      "address_line1",
      "city",
      "state",
      "pin_code",
      "country",
      "time_zone",
    ],
  },

  // 4. Outlet Config
  {
    title: "Outlet Config",
    component: <OutletConfigBlock />,
    fields: [
      "number_of_outlets",
      "outlet_type",
      "seating_enabled",
      "table_management_enabled",
      "number_of_tables",
      "floors_enabled",
      "kds_required",
    ],
  },

  // 5. Business & Tax
  {
    title: "Business & Tax",
    component: <BusinessTaxBlock />,
    fields: [
      "gst_number",
      "pan_number",
      "fssai_license_number",
      "billing_name",
      "gst_percentage",
      "service_charge_percentage",
    ],
  },

  // 6. Subscription
  {
    title: "Subscription",
    component: <SubscriptionBillingBlock />,
    fields: [
      "plan_id",
      "billing_cycle",
      "base_price",
      "final_price",
      "discount_percentage",
      "subscription_start_date",
      "subscription_end_date",
      "payment_status",
      "payment_mode",
      "payment_ref_number",
      "invoice_generation_required",
    ],
  },

  //   7. Feature Access
  {
    title: "Feature Access",
    component: <FeatureAccessBlock />,
    fields: [
      "enabled_modules",
    ],
  },

  //   8. User Roles
  {
    title: "User Roles",
    component: <UserRoleSetupBlock />,
    fields: [
      "admin_name", // (UI shows admin user name again)
      "login_method",
      "role_assignment_enabled",
    ],
  },

  //   9. Branding
  {
    title: "Branding",
    component: <BrandingCustomizationBlock />,
    fields: [
      "restaurant_logo",
      "brand_color",
      "invoice_header_file",
      "invoice_footer_file",
      "terms_conditions_text",
      "support_contact_number",
    ],
  },

  //   10. Compliance
  {
    title: "Compliance",
    component: <ComplianceAgreementsBlock />,
    fields: [
      "agreement_accepted",
      "acceptance_date",
      "kyc_documents",
    ],
  },

  //   11. Admin Tracking
  {
    title: "Admin Tracking",
    component: <AdminTrackingBlock />,
    fields: [
      "onboarding_status",
      "internal_notes",
    ],
  },

  //   12. Future Enhancements
  {
    title: "Future Enhancements",
    component: <FutureEnhancementsBlock />,
    fields: [
      "franchise_parent_id",
      "region_cluster",
      "sales_representative",
      "referral_source",
      "go_live_date",
    ],
  },
];

const sectionHasError = (section: any) => {
  if (!section.fields) return false; // for sections without mapping

  return section.fields.some((field: string) => errors[field]);
};

  // ✅ Load draft data into form when screen opens with a draftId
  useEffect(() => {
    const loadDraft = async () => {
      if (!draftId) return;

      const drafts = await getDrafts(DRAFT_KEYS.ADD_NEW_CLIENT);
      const selected = drafts.find((d: any) => d.id === draftId);

      if (selected) {
        Object.keys(selected.data).forEach((key) => {
          updateField(key, selected.data[key]);
        });
      }
    };

    loadDraft();
  }, [draftId]);

  useEffect(() => {
  const loadClient = async () => {
    if (mode === "create" || !clientId) return;

    try {
      const data = await getClientById(clientId as string);

      console.log("  CLIENT DATA:", data);

      Object.keys(data).forEach((key) => {
        if (key === "latitude") {
          updateField("google_latitude", data[key]);
        } else if (key === "longitude") {
          updateField("google_longitude", data[key]);
        } else {
          updateField(key, data[key]);
        }
      });

    } catch (err) {
      console.log(" Load client error:", err);
    }
  };

  loadClient();
}, [mode, clientId]);

  // ── Opens the modal (or skips it when updating an existing draft) ──────────
  const handleSaveDraftPress = () => {
    if (draftId) {
      // Updating an existing draft — no need to re-enter a name
      handleConfirmSave(undefined);
    } else {
      // Pre-fill with restaurant_brand_name if already typed in the form
      setDraftName(form.restaurant_brand_name || "");
      setModalVisible(true);
    }
  };

  // ── Actual save logic, called after the user confirms the modal ────────────
  const handleConfirmSave = async (nameOverride?: string) => {
    const nameToUse = nameOverride !== undefined ? nameOverride : draftName.trim();

    if (!nameToUse && !draftId) {
      // Name is required for new drafts
      return;
    }

    setIsSaving(true);
    setModalVisible(false);

    try {
      // Merge the chosen name into the form data so it shows up in the drafts list
      const formWithName = nameToUse
        ? { ...form, draft_label: nameToUse }
        : form;

      if (draftId) {
        await updateDraft(DRAFT_KEYS.ADD_NEW_CLIENT, {
          id: draftId,
          data: formWithName,
          createdAt: new Date().toISOString(),
        });
        console.log("Draft UPDATED for id:", draftId);
      } else {
        const saved = await saveDraft(DRAFT_KEYS.ADD_NEW_CLIENT, formWithName);
        console.log("New draft SAVED:", JSON.stringify(saved, null, 2));
      }

      const allDrafts = await getDrafts(DRAFT_KEYS.ADD_NEW_CLIENT);
      console.log("=== DRAFTS IN STORAGE AFTER SAVE ===", allDrafts.length);

      alert(`Draft "${nameToUse || "Untitled"}" saved!`);
      navigation.navigate("SavedDrafts");
    } catch (err) {
      console.error("Save draft error:", err);
      alert("Error saving draft: " + err);
    } finally {
      setIsSaving(false);
      setDraftName("");
    }
  };

  const cleanNumber = (num: string) => {
    if (!num) return "";
    const digits = num.replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91")) {
      return digits.slice(2);
    }
    return digits;
  };

  const handleSubmit = async () => {
    console.log("  FORM DATA:", form);
    if (isSubmitting.current) return;
    isSubmitting.current = true;

    try {
      const isValid = validate();
      if (!isValid) return;

      const payload = {
        restaurant_brand_name: form.restaurant_brand_name,
        legal_business_name: form.legal_business_name,
        business_type: form.business_type,
        contact_person_name: form.contact_person_name,
        contact_person_role: form.contact_person_role,
        mobile_primary: form.mobile_primary,
        email_primary: form.email_primary,
        mobile_secondary: form.mobile_secondary,
        email_secondary: form.email_secondary,

        admin_name: form.admin_name,
        admin_phone: form.admin_phone,
        admin_email: form.admin_email,
        admin_username: form.admin_username,
        admin_password: form.admin_password,
        date_of_joining: form.date_of_joining,

        address_line1: form.address_line1,
        address_line2: form.address_line2,
        city: form.city,
        state: form.state,
        country: form.country,
        pin_code: form.pin_code,
        latitude: form.google_latitude,
        longitude: form.google_longitude,
        time_zone: form.time_zone,

        number_of_outlets: form.number_of_outlets,
        outlet_type: form.outlet_type,
        seating_enabled: form.seating_enabled,
        table_management_enabled: form.table_management_enabled,
        number_of_tables: form.number_of_tables,
        floors_enabled: form.floors_enabled,
        kds_required: form.kds_required,

        gst_number: form.gst_number,
        pan_number: form.pan_number,
        fssai_license_number: form.fssai_license_number,
        billing_name: form.billing_name,
        gst_percentage: form.gst_percentage,
        service_charge_percentage: form.service_charge_percentage,

        plan_id: form.plan_id,
        billing_cycle: form.billing_cycle,
        base_price: form.base_price,
        final_price: form.final_price,
        discount_percentage: form.discount_percentage,
        subscription_start_date: form.subscription_start_date,
        subscription_end_date: form.subscription_end_date,
        payment_status: form.payment_status,
        payment_mode: form.payment_mode,
        payment_ref_number: form.payment_ref_number,
        invoice_generation_required: form.invoice_generation_required,

        
        enabled_modules: form.enabled_modules,

        role_assignment_enabled: form.role_assignment_enabled,
        login_method: form.login_method,

        restaurant_logo: form.restaurant_logo,
        brand_color: form.brand_color,
        invoice_header_file: form.invoice_header_file,
        invoice_footer_file: form.invoice_footer_file,
        terms_conditions_text: form.terms_conditions_text,
        support_contact_number: form.support_contact_number,

        agreement_accepted: form.agreement_accepted,
        acceptance_date: form.acceptance_date,
        kyc_documents: form.kyc_documents,

        onboarding_status: form.onboarding_status,
        internal_notes: form.internal_notes,

        franchise_parent_id: form.franchise_parent_id,
        region_cluster: form.region_cluster,
        sales_representative: form.sales_representative,
        referral_source: form.referral_source,
        go_live_date: form.go_live_date,
      };

      if (!payload.plan_id || payload.plan_id.includes("REPLACE")) {
        alert("Invalid subscription plan selected");
        return;
      }

      console.log("  FULL PAYLOAD:", payload);

      if (mode === "create") {
         await createClientOnboarding(payload);
      }

      if (mode === "edit") {
         await updateClient(clientId as string, payload);
      }

      // ✅ Delete only the current draft after successful submit
      if (draftId) {
        await deleteDraft(DRAFT_KEYS.ADD_NEW_CLIENT, draftId as string);
      }

      alert(
        mode === "edit"
          ? "Client Updated Successfully!"
          : "Client Onboarded Successfully!"
      );
      navigation.replace("AdminDashboard", { refresh: true });
    } catch (error: any) {
      alert("Failed to onboard client");
    } finally {
      isSubmitting.current = false;
    }
  };

  const handleDeleteConfirm = async () => {
    if (!clientId) return;
    setIsDeleting(true);
    try {
      await deleteClient(clientId as string);
      setDeleteModalVisible(false);
      alert("Client deleted successfully");
      navigation.replace("AdminDashboard");
    } catch (err: any) {
      alert(err?.message || "Failed to delete client");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancel = () => {
    Object.keys(form).forEach((key) => {
      const value = form[key];

      if (Array.isArray(value)) {
        updateField(key, []);
      } else if (typeof value === "boolean") {
        updateField(key, false);
      } else {
        updateField(key, "");
      }
    });

    if (
      user?.role?.toLowerCase() === "admin" ||
      user?.role?.toLowerCase() === "client"
    ) {
      navigation.replace("ClientOutlets");
    } else {
      navigation.replace("AdminDashboard");
    }
  };

    return (
    <View style={{ flex: 1, backgroundColor: "#f5f5f5" }}>

      {/* 🔒 STATIC HEADER */}
      <View style={styles.header}>

  {/* LEFT: BACK + TITLE */}
  <View style={styles.headerLeft}>
    {!(user?.role?.toLowerCase() === "admin" || user?.role?.toLowerCase() === "client") && (
  <Pressable
    style={({ pressed }) => [
      styles.iconBtn,
      pressed && { backgroundColor: "#f1f5f9" }
    ]}
    onPress={() => {
      navigation.replace("AdminDashboard");
    }}
  >
    <Ionicons name="arrow-back" size={22} color="#374151" />
  </Pressable>
)}

<Text style={styles.headerTitle}>
  {user?.role?.toLowerCase() === "client" || 
   user?.role?.toLowerCase() === "admin"
    ? "Manage Outlets"
    : mode === "edit"
    ? "Edit Client"
    : mode === "view"
    ? "Client Details"
    : "Add New Client"}
</Text>
    </View>

    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>

  {/* VIEW MODE → EDIT + DELETE */}
  {mode === "view" && (
    <>
      <Pressable
        onPress={() => setDeleteModalVisible(true)}
        style={{
          paddingHorizontal: 14,
          paddingVertical: 7,
          borderRadius: 8,
          backgroundColor: "#fee2e2",
          borderWidth: 1,
          borderColor: "#fca5a5",
        }}
      >
        <Text style={{ color: "#dc2626", fontWeight: "600" }}>
          Delete
        </Text>
      </Pressable>

      <Pressable
        onPress={() =>
          navigation.replace("ClientOnboarding", { mode: "edit", clientId })
        }
        style={{
          paddingHorizontal: 14,
          paddingVertical: 7,
          borderRadius: 8,
          backgroundColor: "#2563eb",
        }}
      >
        <Text style={{ color: "#fff", fontWeight: "600" }}>
          Edit
        </Text>
      </Pressable>
    </>
  )}

  {/* EDIT / CREATE → SAVE DRAFT */}
  {(mode === "edit" || mode === "create") && (
    <Pressable
      style={({ pressed }) => [
        styles.saveDraftBtn,
        pressed && { opacity: 0.75 },
      ]}
      onPress={handleSaveDraftPress}
      disabled={isSaving}
    >
      <Text style={styles.saveDraftBtnText}>
        {isSaving ? "Saving…" : "Save Draft"}
      </Text>
    </Pressable>
  )}
 </View>
</View>

      {/* 🔄 SCROLLABLE FORM */}

      <ScrollView
  contentContainerStyle={styles.container}
  showsVerticalScrollIndicator={false}
>
  {sections.map((sec, index) => (
    <Accordion
      key={index}
      title={`${index + 1}. ${sec.title}`}
      isOpen={activeSection === index}
      hasError={sectionHasError(sec)}
      onToggle={() => {
        // ✅ Proper toggle behavior
        if (activeSection === index) {
          // collapse if already open
          setActiveSection(-1);
        } else {
          // allow next step + previous
          setActiveSection(index);
        }
      }}
    >
      {React.cloneElement(sec.component, { mode })}

      {/* NEXT BUTTON */}
      {mode !== "view" && activeSection === index && index < sections.length - 1 && (
        <Pressable
          style={styles.nextButton}
          onPress={() => setActiveSection(index + 1)}
        >
          <Text style={styles.nextText}>Next</Text>
        </Pressable>
      )}
    </Accordion>
  ))}

  {/* FINAL ACTION BUTTONS */}
{mode !== "view" && (
  <View style={styles.actions}>
    <Pressable style={styles.cancelButton} onPress={handleCancel}>
      <Text style={styles.cancelText}>Cancel</Text>
    </Pressable>

    <Pressable style={styles.submitButton} onPress={handleSubmit}>
      <Text style={styles.submitText}>
        {mode === "edit" ? "Update Client" : "Submit"}
      </Text>
    </Pressable>
  </View>
)}
</ScrollView>

     {/* ── Save Draft Name Modal ──────────────────────────────────────────── */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        {/* Dim backdrop — centres the card */}
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
          >
            <View style={styles.modalCard}>

              {/* Top row: title + close X */}
              <View style={styles.modalTitleRow}>
                <Text style={styles.modalTitle}>Save Draft</Text>
                <Pressable
                  onPress={() => { setModalVisible(false); setDraftName(""); }}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={styles.modalClose}>✕</Text>
                </Pressable>
              </View>

              <Text style={styles.modalSubtitle}>
                Restaurant owner or restaurant name
              </Text>

              {/* Input */}
              <TextInput
                style={styles.input}
                placeholder="e.g. Spice Garden or Rajan Kumar"
                placeholderTextColor="#aaa"
                value={draftName}
                onChangeText={setDraftName}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={() => {
                  if (draftName.trim().length >= 2) handleConfirmSave();
                }}
                maxLength={60}
              />

              {/* Footer buttons */}
              <View style={styles.modalFooter}>
                <Pressable
                  style={({ pressed }) => [styles.modalBtnCancel, pressed && { opacity: 0.7 }]}
                  onPress={() => { setModalVisible(false); setDraftName(""); }}
                >
                  <Text style={styles.modalBtnCancelText}>Cancel</Text>
                </Pressable>

                <Pressable
                  style={({ pressed }) => [
                    styles.modalBtnConfirm,
                    draftName.trim().length < 2 && styles.modalBtnDisabled,
                    pressed && draftName.trim().length >= 2 && { opacity: 0.85 },
                  ]}
                  onPress={() => handleConfirmSave()}
                  disabled={draftName.trim().length < 2}
                >
                  <Text style={styles.modalBtnConfirmText}>Save</Text>
                </Pressable>
              </View>

            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

           {/* ── Delete Confirmation Modal ──────────────────────────────────────── */}
      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { width: SCREEN_WIDTH * 0.82 }]}>

            {/* Icon + Title */}
            <View style={{ alignItems: "center", marginBottom: 12 }}>
              <View style={{
                width: 48, height: 48, borderRadius: 24,
                backgroundColor: "#fee2e2",
                alignItems: "center", justifyContent: "center",
                marginBottom: 10,
              }}>
                <Text style={{ fontSize: 22 }}>🗑️</Text>
              </View>
              <Text style={{ fontSize: 16, fontWeight: "700", color: "#111" }}>
                Delete Client?
              </Text>
            </View>

            <Text style={{ fontSize: 13, color: "#6b7280", textAlign: "center", marginBottom: 20, lineHeight: 20 }}>
              This will permanently remove the client and all their data. This action cannot be undone.
            </Text>

            {/* Buttons */}
            <View style={styles.modalFooter}>
              <Pressable
                style={({ pressed }) => [
                  styles.modalBtnCancel,
                  { flex: 1, justifyContent: "center" },
                  pressed && { opacity: 0.7 }
                ]}
                onPress={() => setDeleteModalVisible(false)}
                disabled={isDeleting}
              >
                <Text style={styles.modalBtnCancelText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  {
                    flex: 1, paddingVertical: 9, borderRadius: 8,
                    alignItems: "center", justifyContent: "center",
                    backgroundColor: isDeleting ? "#fca5a5" : "#dc2626",
                  },
                  pressed && !isDeleting && { opacity: 0.85 },
                ]}
                onPress={handleDeleteConfirm}
                disabled={isDeleting}
              >
                <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>
                  {isDeleting ? "Deleting…" : "Yes, Delete"}
                </Text>
              </Pressable>
            </View>

          </View>
        </View>
      </Modal>
    </View>
  );
}

function Section({ title, children }: any) {
  return (
    <>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </>
  );
}


export default function ClientOnboarding(props:any) {
  return (
    <OnboardingProvider>
      <OnboardingScreen {...props} />
    </OnboardingProvider>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },

  nextButton: {
  marginTop: 12,
  backgroundColor: "#2f6fed",
  padding: 12,
  borderRadius: 8,
  alignItems: "center",
},

nextText: {
  color: "#fff",
  fontWeight: "600",
},

  header: {
    height: 60,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderColor: "#eee",
    elevation: 3,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
  },

  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  saveDraftBtn: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#C7D2FE",
  },
  saveDraftBtnText: {
    color: "#3730A3",
    fontWeight: "600",
    fontSize: 13,
  },

  headerActions: {
  flexDirection: "row",
  alignItems: "center",
  gap: 16,
},

backText: {
  color: "#6b7280",
  fontWeight: "600",
},

iconBtn: {
  padding: 6,
  borderRadius: 8,
},

  sectionTitle: { fontSize: 18, fontWeight: "600", marginBottom: 10 },

  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    elevation: 2,
  },

  actions: { flexDirection: "row", gap: 10, marginTop: 10 },

  cancelButton: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#fff",
  },

  cancelText: { color: "#333", fontWeight: "600" },

  submitButton: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    backgroundColor: "#2f6fed",
  },
  submitText: { color: "#fff", fontWeight: "600" },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalCard: {
    width: SCREEN_WIDTH * 0.78,   // 78% of screen — compact on every device
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },

  // Title row with close X
  modalTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111",
  },
  modalClose: {
    fontSize: 14,
    color: "#9CA3AF",
    fontWeight: "500",
  },
  modalSubtitle: {
    fontSize: 12,
    color: "#9CA3AF",
    marginBottom: 14,
  },

  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: "#111",
    backgroundColor: "#F9FAFB",
    marginBottom: 14,
  },

  modalFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
  },
  modalBtnCancel: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#fff",
  },
  modalBtnCancelText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#555",
  },
  modalBtnConfirm: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 8,
    alignItems: "center",
    backgroundColor: "#2f6fed",
  },
  modalBtnDisabled: {
    backgroundColor: "#93C5FD",
  },
  modalBtnConfirmText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#fff",
  },
});
