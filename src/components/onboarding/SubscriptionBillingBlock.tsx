import { View, Text } from "react-native";
import { useEffect, useRef, useState } from "react";
import { useOnboarding } from "../../context/OnboardingContext";

import Dropdown from "../Dropdown";
import TextField from "../TextField";
import DateField from "../inputs/DateField";
import FormGrid from "../layout/FormGrid";
import api from "../../services/api";

import { getPlans } from "../../services/onboardingService";

export default function SubscriptionBillingBlock({ mode }: any) {
  const { form, updateField, errors } = useOnboarding();

  const [plans, setPlans] = useState<any[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [planError, setPlanError] = useState("");

  const [billingOptions, setBillingOptions] = useState<any[]>([]);
  const [basePrice, setBasePrice] = useState(0);
  const userPickedCycle = useRef(false);
  const lastFetchedPlanId = useRef<string>("");

  /* ================================
     FETCH PLANS
  ================================ */
  useEffect(() => {
    const fetchPlans = async () => {
      try {
        setLoadingPlans(true);
        setPlanError("");

        const data = await getPlans();

        if (!Array.isArray(data) || data.length === 0) {
          setPlanError("No plans available");
          return;
        }

        const mapped = data
        .filter((p: any) => !p.is_deleted && p.is_active !== false)
        .map((p: any) => ({
          label: p.name,
          value: p.id,
        }));

        setPlans(mapped);

      } catch (err) {
        console.error("❌ Failed to fetch plans:", err);
        setPlanError("Failed to load plans. Try again.");
      } finally {
        setLoadingPlans(false);
      }
    };

    fetchPlans();
  }, []);

  /* ================================
     FETCH PLAN DETAILS
  ================================ */
  const fetchPlanDetails = async (planId: string) => {
    if (!planId) return;

    try {
      const res = await api.get(`/plans/${planId}/details`);
      const data = res.data.data;

      updateField(
        "enabled_modules",
        Object.keys(data.actions || {})
      );

      updateField("roles", data.roles);

      // ✅ normalize billing cycles
      setBillingOptions(
        (data.billing_options || []).map((b: any) => ({
          ...b,
          cycle: b.cycle.toLowerCase().trim(),
        }))
      );

      setBasePrice(Number(data.base_price || 0));

      updateField("max_users_allowed", data.max_users_allowed);
      updateField("max_devices_allowed", data.max_devices_allowed);

      // ✅ AUTO-FILL MAX OUTLETS FROM PLAN
      if (data.outlets_allowed !== undefined && data.outlets_allowed !== null) {
        updateField("max_outlets_allowed", String(data.outlets_allowed));
      }
      updateField("pos_integration", data.pos_integration);
      updateField("third_party_integrations", data.third_party_integrations);

    } catch (err) {
      console.log("PLAN DETAILS ERROR:", err);
    }
  };

  useEffect(() => {
    if (!form.plan_id) return;
    if (form.plan_id === lastFetchedPlanId.current) return;

    lastFetchedPlanId.current = form.plan_id;
    userPickedCycle.current = false;
    fetchPlanDetails(form.plan_id);
  }, [form.plan_id]);

  // FIX: When billingOptions loads asynchronously (e.g. in view/edit mode),
  // form.billing_cycle is already set but the dropdown had no options yet.
  // Re-sync billing_cycle into the field once options arrive so the
  // dropdown correctly shows the selected value.
  useEffect(() => {
    if (
      billingOptions.length > 0 &&
      form.billing_cycle &&
      (mode === "view" || mode === "edit")
    ) {
      const normalizedCycle = String(form.billing_cycle).trim().toLowerCase();
      const matched = billingOptions.find((b) => b.cycle === normalizedCycle);
      if (matched) {
        updateField("billing_cycle", matched.cycle);
      }
    }
  }, [billingOptions]);

  /* ================================
     BILLING CALCULATION (FIXED)
  ================================ */
  const handleBillingChange = (cycle: string) => {
    // User made a manual choice — lock it in, prevent any future overwrite
    userPickedCycle.current = true;
    updateField("billing_cycle", cycle);
  };

  /* ================================
     PAYMENT STATUS CHANGE
     BUG FIX: When payment_status is set to UNPAID, automatically
     set onboarding_status to INACTIVE (even if admin manually
     selected ACTIVE). When payment_status is set to PAID,
     automatically set onboarding_status to ACTIVE.
  ================================ */
  const handlePaymentStatusChange = (v: string) => {
    updateField("payment_status", v);

    if (v === "UNPAID") {
      // Force inactive — client has not paid yet
      updateField("onboarding_status", "INACTIVE");
    } else if (v === "PAID") {
      // Payment confirmed → activate the client
      updateField("onboarding_status", "ACTIVE");
    }
  };

  useEffect(() => {
  if (!form.subscription_start_date) {
    updateField("subscription_start_date", new Date().toISOString());
  }
}, []);

  useEffect(() => {
  if (!form.billing_cycle || !form.subscription_start_date) return;

  const selected = billingOptions.find(
    (b) => b.cycle === form.billing_cycle
  );

  if (!selected) return;

  const durationDays = Number(selected.duration || 0);

  const start = new Date(form.subscription_start_date);
  const end = new Date(start);

  end.setDate(start.getDate() + durationDays);

  updateField("subscription_end_date", end.toISOString());

}, [form.billing_cycle, form.subscription_start_date, billingOptions]);

useEffect(() => {
  if (!form.billing_cycle) return;

  const selected = billingOptions.find(
    (b) => b.cycle === form.billing_cycle
  );

  if (!selected) return;

  const durationDays = Number(selected.duration || 0);
  const months = durationDays / 30;

  const originalPrice = basePrice * months;
  const discount = Number(selected.discount || 0);
  const finalPrice = originalPrice * (1 - discount / 100);

  updateField("base_price", String(Math.round(originalPrice)));
  updateField("final_price", String(Math.round(finalPrice)));
  updateField("discount_percentage", String(discount));

}, [form.billing_cycle, billingOptions, basePrice]);

  /* ================================
     UI
  ================================ */
  return (
    <View>

      {planError ? (
        <Text style={{ color: "red", marginBottom: 10 }}>
          {planError}
        </Text>
      ) : null}

      {/* ===== GROUP 1 ===== */}
      <FormGrid>

        <Dropdown
          label="Subscription Plan"
          required
          options={plans}
          loading={loadingPlans}
          value={form.plan_id}
         onChange={(v: string) => {
            userPickedCycle.current = false;
            lastFetchedPlanId.current = v;
            updateField("plan_id", v);
            fetchPlanDetails(v);
          }}
          error={errors.plan_id}
          disabled={mode === "view"}
        />

        <Dropdown
          label="Billing Cycle"
          required
          options={billingOptions.map((b) => ({
            label: b.cycle.charAt(0).toUpperCase() + b.cycle.slice(1),
            value: b.cycle,
          }))}
          value={form.billing_cycle}
          onChange={handleBillingChange}
          error={errors.billing_cycle}
          disabled={mode === "view"}
        />

        <TextField
          label="Original Price"
          value={form.base_price}
          editable={false}
        />

        <TextField
          label="Final Price (After Discount)"
          value={form.final_price}
          editable={false}
        />

        <TextField
          label="Discount Applied (%)"
          value={form.discount_percentage}
          editable={false}
        />

      </FormGrid>

      {/* ===== GROUP 2 ===== */}
      <FormGrid columns={2}>

        <DateField
  label="Start Date"
  required
  value={form.subscription_start_date}
  onChange={() => {}} // ❌ block manual changes
  error={errors.subscription_start_date}
  disabled={true} // 🔒 ALWAYS LOCKED
/>

<DateField
  label="End Date"
  required
  value={form.subscription_end_date}
  onChange={() => {}} // ❌ block manual changes
  error={errors.subscription_end_date}
  disabled={true} // 🔒 ALWAYS LOCKED
/>

      </FormGrid>

      {/* ===== GROUP 3 ===== */}
      <FormGrid>

        {/*
          BUG FIX: Payment Status now uses handlePaymentStatusChange
          which automatically syncs onboarding_status:
            UNPAID  → INACTIVE
            PAID    → ACTIVE
        */}
        <Dropdown
          label="Payment Status"
          options={[
            { label: "Paid", value: "PAID" },
            { label: "Unpaid", value: "UNPAID" },
          ]}
          value={form.payment_status}
          onChange={handlePaymentStatusChange}
          error={errors.payment_status}
          disabled={mode === "view"}
        />

        <Dropdown
          label="Payment Mode"
          options={[
            { label: "Online", value: "ONLINE" },
            { label: "Cash", value: "CASH" },
          ]}
          value={form.payment_mode}
          onChange={(v: string) => updateField("payment_mode", v)}
          error={errors.payment_mode}
          disabled={mode === "view"}
        />

        <TextField
          label="Payment Ref Number"
          value={form.payment_ref_number}
          onChange={(v: string) =>
            updateField("payment_ref_number", v.slice(0, 50))
          }
          error={errors.payment_ref_number}
          editable={mode !== "view"}
        />

        <Dropdown
          label="Invoice Generation"
          options={["Yes", "No"]}
          value={form.invoice_generation_required}
          onChange={(v: string) =>
            updateField("invoice_generation_required", v)
          }
          error={errors.invoice_generation_required}
          disabled={mode === "view"}
        />

      </FormGrid>

    </View>
  );
}