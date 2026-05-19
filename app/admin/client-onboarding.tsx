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
  useWindowDimensions,
} from "react-native";
import React from "react";

import { useRef, useEffect, useCallback, useState } from "react";
import Svg, { Path } from "react-native-svg";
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

import { saveDraft, getDrafts, deleteDraft, updateDraft } from "@/utils/draftstorage";
import { useLocalSearchParams } from "../../src/navigation";
import { DRAFT_KEYS } from "@/constants/draftkeys";
import { getClientById, updateClient, deleteClient } from "@/services/dashboardService";

// ── Inline SVG Icon ───────────────────────────────────────────────────────────

function IconArrowBack({ size = 22, color = "#374151" }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M19 12H5M12 19l-7-7 7-7"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// ── OnboardingScreen ──────────────────────────────────────────────────────────

function OnboardingScreen({ navigation, route }: any) {
  const { user } = useAuth();
  const { form, validate, updateField, errors } = useOnboarding();
  const { width, height } = useWindowDimensions();
  const params = route?.params || {};

  const draftId = params.draftId;
  const mode = params.mode || "create";
  const clientId = params.clientId;

  const isSubmitting = useRef(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [activeSection, setActiveSection] = useState(0);

  // ── Custom Alert State ────────────────────────────────────────────────────
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertType, setAlertType] = useState<"success" | "error" | "warning">("success");
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertOnConfirm, setAlertOnConfirm] = useState<(() => void) | undefined>(undefined);
  const [alertConfirmLabel, setAlertConfirmLabel] = useState("OK");

  const showAlert = (
    type: "success" | "error" | "warning",
    title: string,
    message: string,
    onConfirm?: () => void,
    confirmLabel = "OK"
  ) => {
    setAlertType(type);
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertOnConfirm(() => onConfirm);
    setAlertConfirmLabel(confirmLabel);
    setAlertVisible(true);
  };

  const hideAlert = () => {
    setAlertVisible(false);
    if (alertOnConfirm) {
      alertOnConfirm();
      setAlertOnConfirm(undefined);
    }
  };

  // Breakpoints
  const isSmallPhone = width < 360;
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;

  // Responsive modal card width
  const modalCardWidth = isSmallPhone
    ? width - 32
    : isMobile
    ? Math.min(width - 40, 380)
    : isTablet
    ? Math.min(width * 0.55, 440)
    : 420;

  const sections = [
    {
      title: "Basic Details",
      component: <BasicDetailsBlock />,
      fields: [
        "restaurant_brand_name", "legal_business_name", "business_type",
        "contact_person_name", "mobile_primary", "email_primary",
      ],
    },
    {
      title: "Admin Credentials",
      component: <AdminBlock />,
      fields: [
        "admin_name", "admin_phone", "admin_email",
        "admin_username",
        // FIX: password field only counts as a required section field in create mode
        ...(mode === "create" ? ["admin_password"] : []),
        "date_of_joining",
      ],
    },
    {
      title: "Address Details",
      component: <AddressBlock />,
      fields: ["address_line1", "city", "state", "pin_code", "country", "time_zone"],
    },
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
      ],
    },
    {
      title: "Outlet Config",
      component: <OutletConfigBlock />,
      fields: [
      ],
    },
    {
      title: "Business & Tax",
      component: <BusinessTaxBlock />,
      fields: [
      ],
    },
    {
      title: "Feature Access",
      component: <FeatureAccessBlock />,
      fields: ["enabled_modules"],
    },
    {
      title: "Branding",
      component: <BrandingCustomizationBlock />,
      fields: [
      ],
    },
    {
      title: "Compliance",
      component: <ComplianceAgreementsBlock />,
      fields: [],
    },
    {
      title: "Admin Tracking",
      component: <AdminTrackingBlock />,
      fields: ["onboarding_status", "login_method"],
    },
    {
      title: "Future Enhancements",
      component: <FutureEnhancementsBlock />,
      fields: [
        "franchise_parent_id", "region_cluster", "sales_representative",
        "referral_source", "go_live_date",
      ],
    },
  ];

  const sectionHasError = (section: any) => {
    if (!section.fields) return false;
    return section.fields.some((field: string) => errors[field]);
  };

  const isSectionComplete = (section: any) => {

  if (!section.fields) return true;

  return section.fields.every((field: string) => {

    const value = form[field];

    // field has validation error
    if (errors[field]) {
      return false;
    }

    // arrays
    if (Array.isArray(value)) {
      return value.length > 0;
    }

    // required booleans
    if (
      field === "agreement_accepted" ||
      field === "role_assignment_enabled" ||
      field === "invoice_generation_required" ||
      field === "seating_enabled" ||
      field === "table_management_enabled" ||
      field === "floors_enabled" ||
      field === "kds_required"
    ) {
      return value === "Yes" || value === "No";
    }

    // normal required fields
    return (
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ""
    );
  });
};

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
    const normalizeClientValue = (key: string, value: any) => {
      if (value === null || value === undefined) {
        if (key === "enabled_modules" || key === "roles" || key === "kyc_documents") {
          return [];
        }

        if (key === "agreement_accepted" || key === "role_assignment_enabled") {
          return "No";
        }

        if (
          key === "invoice_generation_required" ||
          key === "seating_enabled" ||
          key === "table_management_enabled" ||
          key === "floors_enabled" ||
          key === "kds_required"
        ) {
          return false;
        }

        return "";
      }

      if (
        [
          "agreement_accepted",
          "role_assignment_enabled",
          "invoice_generation_required",
          "seating_enabled",
          "table_management_enabled",
          "floors_enabled",
          "kds_required",
        ].includes(key)
      ) {
        return value === true ||
          String(value).toLowerCase() === "yes" ||
          String(value).toLowerCase() === "true"
          ? "Yes"
          : "No";
      }

      if (key === "is_main_business_outlet") {
        return (
          value === true ||
          String(value).toLowerCase() === "true" ||
          String(value).toLowerCase() === "yes"
        );
      }

      if (key === "billing_cycle") {
        const normalized = String(value || "").trim().toLowerCase();
        if (!normalized) return "";
        return normalized;
      }

      if (key === "login_method") {
        const normalized = String(value || "").trim().toLowerCase();
        if (normalized === "password") return "PASSWORD";
        if (normalized === "otp") return "OTP";
        if (normalized === "both") return "Both";
        if (normalized === "username & password") return "PASSWORD";
        return value;
      }

      if (key === "seating_type") {
        if (!value) return [];
        if (Array.isArray(value)) return value;

        return String(value)
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean);
      }

      if (key === "outlet_type") {
        if (!value) return [];
        if (Array.isArray(value)) return value;

        return String(value)
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean);
      }

      if (key === "kyc_document_path") {
        try {
          const parsed = JSON.parse(value);
          if (Array.isArray(parsed)) {
            return parsed.map((item: any) =>
              typeof item === "string"
                ? { uri: item, name: item.split("/").pop() || item }
                : item
            );
          }
        } catch {
          return [
            {
              uri: value,
              name: String(value).split("/").pop() || String(value),
            },
          ];
        }
      }

      return value;
    };

    const loadClient = async () => {
      if (!clientId) return;
      try {
        const data = await getClientById(clientId as string);

        console.log("      GET CLIENT DATA:", data);

        if (data?.kyc_document_path) {
          data.kyc_documents = normalizeClientValue("kyc_document_path", data.kyc_document_path);
        }

        Object.keys(data).forEach((key) => {
          const normalized = normalizeClientValue(key, data[key]);

          if (key === "latitude") {
            updateField("google_latitude", normalized);
          } else if (key === "longitude") {
            updateField("google_longitude", normalized);
          } else if (key !== "kyc_document_path") {
            updateField(key, normalized);
          }
        });
      } catch (err) {
        console.log("Load client error:", err);
      }
    };
    loadClient();
  }, [mode, clientId]);

  const handleSaveDraftPress = () => {
    if (draftId) {
      handleConfirmSave(undefined);
    } else {
      setDraftName(form.restaurant_brand_name || "");
      setModalVisible(true);
    }
  };

  const handleConfirmSave = async (nameOverride?: string) => {
    const nameToUse = nameOverride !== undefined ? nameOverride : draftName.trim();
    if (!nameToUse && !draftId) return;

    setIsSaving(true);
    setModalVisible(false);

    try {
      const formWithName = nameToUse
        ? { ...form, draft_label: nameToUse }
        : form;

      if (draftId) {
        await updateDraft(DRAFT_KEYS.ADD_NEW_CLIENT, {
          id: draftId,
          data: formWithName,
          createdAt: new Date().toISOString(),
        });
      } else {
        const saved = await saveDraft(DRAFT_KEYS.ADD_NEW_CLIENT, formWithName);
      }

      navigation.navigate("SavedDrafts");
    } catch (err) {
      showAlert("error", "Save Failed", "There was an error saving your draft. Please try again.");
    } finally {
      setIsSaving(false);
      setDraftName("");
    }
  };

  const cleanNumber = (num: string) => {
    if (!num) return "";
    const digits = num.replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
    return digits;
  };

  const handleSubmit = async () => {
    if (isSubmitting.current) return;
    isSubmitting.current = true;

    try {
      // FIX: pass mode so password validation is skipped in edit/view
      const isValid = validate(mode);
      if (!isValid) return;

      console.log("      seating_type BEFORE SUBMIT:", form.seating_type);
      console.log("      BILLING CYCLE AT SUBMIT:", form.billing_cycle);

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
        // FIX: never send password in edit/view — backend keeps existing hash
        ...(mode === "create" && { admin_password: form.admin_password }),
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
        max_outlets_allowed: form.max_outlets_allowed,
        is_main_business_outlet: form.is_main_business_outlet,
        outlet_type: form.outlet_type,
        seating_type: form.seating_type,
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
        showAlert("warning", "Invalid Plan", "Please select a valid subscription plan before submitting.");
        return;
      }

      if (mode === "create") await createClientOnboarding(payload);
      if (mode === "edit") await updateClient(clientId as string, payload);

      if (draftId) {
        await deleteDraft(DRAFT_KEYS.ADD_NEW_CLIENT, draftId as string);
      }

      if (mode === "edit" && clientId) {
        // Re-fetch fresh data so info/view reflects the latest saved values
        try {
          const freshData = await getClientById(clientId as string);
          if (freshData) {
            Object.keys(freshData).forEach((key) => {
              const normalized = normalizeClientValue(key, freshData[key]);
              if (key === "latitude") {
                updateField("google_latitude", normalized);
              } else if (key === "longitude") {
                updateField("google_longitude", normalized);
              } else if (key !== "kyc_document_path") {
                updateField(key, normalized);
              }
            });
          }
        } catch (e) {
          console.log("Re-fetch after update failed:", e);
        }
      }

      showAlert(
        "success",
        mode === "edit" ? "Client Updated!" : "Client Onboarded!",
        mode === "edit"
          ? "The client details have been updated successfully."
          : "The new client has been onboarded successfully.",
        () => navigation.replace("AdminDashboard", { refresh: true }),
        "Go to Dashboard"
      );
      return;
    } catch (error: any) {
      showAlert("error", "Submission Failed", "Failed to onboard client. Please check your details and try again.");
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
      navigation.replace("AdminDashboard");
    } catch (err: any) {
      showAlert("error", "Delete Failed", err?.message || "Failed to delete client. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancel = () => {
    Object.keys(form).forEach((key) => {
      const value = form[key];
      if (Array.isArray(value)) updateField(key, []);
      else if (typeof value === "boolean") updateField(key, false);
      else updateField(key, "");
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

  // ── Header action buttons (view mode) — responsive wrap
  const renderViewModeActions = () => (
    <View style={[
      styles.headerViewActions,
      isSmallPhone && styles.headerViewActionsSmall,
    ]}>
      <Pressable
        onPress={() => setDeleteModalVisible(true)}
        style={[styles.deleteHeaderBtn, isSmallPhone && styles.headerBtnSmall]}
      >
        <Text style={[styles.deleteHeaderBtnText, isSmallPhone && styles.headerBtnTextSmall]}>
          {isSmallPhone ? "🗑" : "Delete"}
        </Text>
      </Pressable>
      <Pressable
        onPress={() => navigation.replace("ClientOnboarding", { mode: "edit", clientId })}
        style={[styles.editHeaderBtn, isSmallPhone && styles.headerBtnSmall]}
      >
        <Text style={[styles.editHeaderBtnText, isSmallPhone && styles.headerBtnTextSmall]}>
          {isSmallPhone ? "✏️" : "Edit"}
        </Text>
      </Pressable>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#f5f5f5" }}>

      {/* ── STATIC HEADER ── */}
      <View style={[styles.header, isSmallPhone && styles.headerSmall]}>
        <View style={styles.headerLeft}>
          {!(user?.role?.toLowerCase() === "admin" || user?.role?.toLowerCase() === "client") && (
            <Pressable
              style={({ pressed }) => [styles.iconBtn, pressed && { backgroundColor: "#f1f5f9" }]}
              onPress={() => navigation.replace("AdminDashboard")}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <IconArrowBack size={isSmallPhone ? 20 : 22} color="#374151" />
            </Pressable>
          )}

          <Text style={[styles.headerTitle, isSmallPhone && styles.headerTitleSmall]} numberOfLines={1}>
            {user?.role?.toLowerCase() === "client" || user?.role?.toLowerCase() === "admin"
              ? "Manage Outlets"
              : mode === "edit"
              ? "Edit Client"
              : mode === "view"
              ? "Client Details"
              : "Add New Client"}
          </Text>
        </View>

        <View style={[styles.headerRight, isSmallPhone && styles.headerRightSmall]}>
          {mode === "view" && renderViewModeActions()}

          {(mode === "edit" || mode === "create") && (
            <Pressable
              style={({ pressed }) => [
                styles.saveDraftBtn,
                isSmallPhone && styles.saveDraftBtnSmall,
                pressed && { opacity: 0.75 },
              ]}
              onPress={handleSaveDraftPress}
              disabled={isSaving}
            >
              <Text style={[styles.saveDraftBtnText, isSmallPhone && styles.saveDraftBtnTextSmall]}>
                {isSaving ? "Saving…" : isSmallPhone ? "Draft" : "Save Draft"}
              </Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* ── SCROLLABLE FORM ── */}
      <ScrollView
        contentContainerStyle={[
          styles.container,
          isTablet && styles.containerTablet,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {sections.map((sec, index) => (
          <Accordion
            key={index}
            title={`${index + 1}. ${sec.title}`}
            isOpen={activeSection === index}
            hasError={sectionHasError(sec)}
            onToggle={() => {
              if (activeSection === index) setActiveSection(-1);
              else setActiveSection(index);
            }}
          >
            {React.cloneElement(sec.component, { mode })}

            {mode !== "view" &&
              activeSection === index &&
              index < sections.length - 1 &&
              isSectionComplete(sec) && (
              <Pressable
                style={[styles.nextButton, isSmallPhone && styles.nextButtonSmall]}
                onPress={() => setActiveSection(index + 1)}
              >
                <Text style={styles.nextText}>Next →</Text>
              </Pressable>
            )}
          </Accordion>
        ))}

        {mode !== "view" && (
          <View style={[styles.actions, isSmallPhone && styles.actionsSmall]}>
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

      {/* ── SAVE DRAFT MODAL ── */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ width: "100%", alignItems: "center" }}
          >
            <View style={[styles.modalCard, { width: modalCardWidth }]}>
              <View style={styles.modalTitleRow}>
                <Text style={styles.modalTitle}>Save Draft</Text>
                <Pressable
                  onPress={() => { setModalVisible(false); setDraftName(""); }}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Text style={styles.modalClose}>✕</Text>
                </Pressable>
              </View>
              <Text style={styles.modalSubtitle}>Restaurant owner or restaurant name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Spice Garden or Rajan Kumar"
                placeholderTextColor="#aaa"
                value={draftName}
                onChangeText={setDraftName}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={() => { if (draftName.trim().length >= 2) handleConfirmSave(); }}
                maxLength={60}
              />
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

      {/* ── DELETE CONFIRMATION MODAL ── */}
      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, styles.deleteModalCard, { width: modalCardWidth }]}>
            {/* Icon + title */}
            <View style={styles.deleteIconWrap}>
              <View style={styles.deleteIconCircle}>
                <Text style={styles.deleteIconEmoji}>🗑️</Text>
              </View>
              <Text style={styles.deleteModalTitle}>Delete Client?</Text>
            </View>

            <Text style={styles.deleteModalBody}>
              This will permanently remove the client and all their data. This action cannot be undone.
            </Text>

            <View style={[styles.modalFooter, styles.deleteModalFooter]}>
              <Pressable
                style={({ pressed }) => [
                  styles.modalBtnCancel,
                  styles.deleteModalCancelBtn,
                  pressed && { opacity: 0.7 },
                ]}
                onPress={() => setDeleteModalVisible(false)}
                disabled={isDeleting}
              >
                <Text style={styles.modalBtnCancelText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.deleteConfirmBtn,
                  isDeleting && styles.deleteConfirmBtnDisabled,
                  pressed && !isDeleting && { opacity: 0.85 },
                ]}
                onPress={handleDeleteConfirm}
                disabled={isDeleting}
              >
                <Text style={styles.deleteConfirmBtnText}>
                  {isDeleting ? "Deleting…" : "Yes, Delete"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── CUSTOM ALERT MODAL (replaces all browser alert() popups) ── */}
      <Modal
        visible={alertVisible}
        transparent
        animationType="fade"
        onRequestClose={hideAlert}
      >
        <View style={styles.modalOverlay}>
          <View style={[
            styles.modalCard,
            styles.alertCard,
            { width: modalCardWidth },
            alertType === "success" && styles.alertCardSuccess,
            alertType === "error"   && styles.alertCardError,
            alertType === "warning" && styles.alertCardWarning,
          ]}>
            {/* Icon circle */}
            <View style={[
              styles.alertIconCircle,
              alertType === "success" && styles.alertIconCircleSuccess,
              alertType === "error"   && styles.alertIconCircleError,
              alertType === "warning" && styles.alertIconCircleWarning,
            ]}>
              <Text style={styles.alertIconText}>
                {alertType === "success" ? "✓" : alertType === "error" ? "✕" : "!"}
              </Text>
            </View>

            {/* Title */}
            <Text style={[
              styles.alertTitle,
              alertType === "success" && { color: "#15803d" },
              alertType === "error"   && { color: "#b91c1c" },
              alertType === "warning" && { color: "#b45309" },
            ]}>
              {alertTitle}
            </Text>

            {/* Message */}
            <Text style={styles.alertMessage}>{alertMessage}</Text>

            {/* Button */}
            <Pressable
              style={({ pressed }) => [
                styles.alertBtn,
                alertType === "success" && styles.alertBtnSuccess,
                alertType === "error"   && styles.alertBtnError,
                alertType === "warning" && styles.alertBtnWarning,
                pressed && { opacity: 0.85 },
              ]}
              onPress={hideAlert}
            >
              <Text style={styles.alertBtnText}>{alertConfirmLabel}</Text>
            </Pressable>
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

export default function ClientOnboarding(props: any) {
  return (
    <OnboardingProvider>
      <OnboardingScreen {...props} />
    </OnboardingProvider>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // ── Form container ────────────────────────────────────────────────────────────
  container: {
    padding: 14,
    paddingBottom: 32,
  },
  containerTablet: {
    padding: 20,
    paddingBottom: 40,
  },

  // ── Header ────────────────────────────────────────────────────────────────────
  header: {
    minHeight: 56,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: "#eee",
    elevation: 3,
    flexWrap: "nowrap",
  },
  headerSmall: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    minHeight: 50,
  },

  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    minWidth: 0,
    marginRight: 8,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 0,
  },
  headerRightSmall: {
    gap: 6,
  },

  headerTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111",
    flexShrink: 1,
  },
  headerTitleSmall: {
    fontSize: 15,
  },

  iconBtn: {
    padding: 6,
    borderRadius: 8,
    flexShrink: 0,
  },

  // ── View mode header buttons ─────────────────────────────────────────────────
  headerViewActions: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  headerViewActionsSmall: {
    gap: 6,
  },
  deleteHeaderBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: "#fee2e2",
    borderWidth: 1,
    borderColor: "#fca5a5",
  },
  deleteHeaderBtnText: {
    color: "#dc2626",
    fontWeight: "600",
    fontSize: 13,
  },
  editHeaderBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: "#2563eb",
  },
  editHeaderBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 13,
  },
  headerBtnSmall: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 7,
  },
  headerBtnTextSmall: {
    fontSize: 14,
  },

  // ── Save draft button ─────────────────────────────────────────────────────────
  saveDraftBtn: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#C7D2FE",
  },
  saveDraftBtnSmall: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  saveDraftBtnText: {
    color: "#3730A3",
    fontWeight: "600",
    fontSize: 13,
  },
  saveDraftBtnTextSmall: {
    fontSize: 12,
  },

  // ── Form elements ─────────────────────────────────────────────────────────────
  nextButton: {
    marginTop: 14,
    backgroundColor: "#2f6fed",
    padding: 13,
    borderRadius: 9,
    alignItems: "center",
  },
  nextButtonSmall: {
    padding: 11,
    marginTop: 10,
  },
  nextText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },

  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  actionsSmall: {
    gap: 8,
    marginTop: 8,
  },
  cancelButton: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#fff",
  },
  cancelText: {
    color: "#333",
    fontWeight: "600",
  },
  submitButton: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    backgroundColor: "#2f6fed",
  },
  submitText: {
    color: "#fff",
    fontWeight: "600",
  },

  // ── Modal overlay ──────────────────────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.48)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },

  // ── Modal card — base (width set dynamically) ─────────────────────────────────
  modalCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.22,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
  },

  // ── Save draft modal ──────────────────────────────────────────────────────────
  modalTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111",
  },
  modalClose: {
    fontSize: 16,
    color: "#9CA3AF",
    fontWeight: "500",
    padding: 4,
  },
  modalSubtitle: {
    fontSize: 12,
    color: "#9CA3AF",
    marginBottom: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 9,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 14,
    color: "#111",
    backgroundColor: "#F9FAFB",
    marginBottom: 16,
  },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
  },
  modalBtnCancel: {
    paddingVertical: 9,
    paddingHorizontal: 18,
    borderRadius: 9,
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
    paddingVertical: 9,
    paddingHorizontal: 20,
    borderRadius: 9,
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

  // ── Delete modal ──────────────────────────────────────────────────────────────
  deleteModalCard: {
    alignItems: "stretch",
  },
  deleteIconWrap: {
    alignItems: "center",
    marginBottom: 14,
  },
  deleteIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#fee2e2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  deleteIconEmoji: {
    fontSize: 24,
  },
  deleteModalTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111",
    textAlign: "center",
  },
  deleteModalBody: {
    fontSize: 13,
    color: "#6b7280",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 22,
    paddingHorizontal: 4,
  },
  deleteModalFooter: {
    justifyContent: "space-between",
  },
  deleteModalCancelBtn: {
    flex: 1,
    justifyContent: "center",
    marginRight: 8,
  },
  deleteConfirmBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#dc2626",
  },
  deleteConfirmBtnDisabled: {
    backgroundColor: "#fca5a5",
  },
  deleteConfirmBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#fff",
  },

  // ── Section (legacy helper) ───────────────────────────────────────────────────
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    elevation: 2,
  },

  // ── Custom Alert Modal ────────────────────────────────────────────────────────
  alertCard: {
    alignItems: "center",
    paddingVertical: 32,
    paddingHorizontal: 24,
    borderTopWidth: 4,
  },
  alertCardSuccess: { borderTopColor: "#16a34a" },
  alertCardError:   { borderTopColor: "#dc2626" },
  alertCardWarning: { borderTopColor: "#d97706" },

  alertIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  alertIconCircleSuccess: { backgroundColor: "#dcfce7" },
  alertIconCircleError:   { backgroundColor: "#fee2e2" },
  alertIconCircleWarning: { backgroundColor: "#fef3c7" },

  alertIconText: {
    fontSize: 28,
    fontWeight: "700",
  },
  alertTitle: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  alertMessage: {
    fontSize: 13,
    color: "#6b7280",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 24,
    paddingHorizontal: 4,
  },
  alertBtn: {
    paddingVertical: 11,
    paddingHorizontal: 40,
    borderRadius: 10,
    alignItems: "center",
    minWidth: 130,
  },
  alertBtnSuccess: { backgroundColor: "#16a34a" },
  alertBtnError:   { backgroundColor: "#dc2626" },
  alertBtnWarning: { backgroundColor: "#d97706" },
  alertBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#fff",
  },
});