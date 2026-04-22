import { View, Text } from "react-native";
import { useEffect, useState } from "react";
import { useOnboarding } from "../../context/OnboardingContext";

import Dropdown from "../Dropdown";
import TextField from "../TextField";
import DateField from "../inputs/DateField";
import FormGrid from "../layout/FormGrid";
import api from "../../services/api";

import { getPlans } from "../../services/onboardingService";

export default function SubscriptionBillingBlock() {
  const { form, updateField, errors } = useOnboarding();

  const [plans, setPlans] = useState<any[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [planError, setPlanError] = useState("");

  const [billingOptions, setBillingOptions] = useState<any[]>([]);
  const [basePrice, setBasePrice] = useState(0);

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

        const mapped = data.map((p: any) => ({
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
      updateField("pos_integration", data.pos_integration);
      updateField("third_party_integrations", data.third_party_integrations);

    } catch (err) {
      console.log("PLAN DETAILS ERROR:", err);
    }
  };

  /* ================================
     BILLING CALCULATION (FIXED)
  ================================ */
  const handleBillingChange = (cycle: string) => {
    updateField("billing_cycle", cycle);

    const selected = billingOptions.find(
      (b) => b.cycle === cycle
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

    const start = new Date();
    const end = new Date();
    end.setDate(start.getDate() + durationDays);

    updateField("subscription_start_date", start.toISOString());
    updateField("subscription_end_date", end.toISOString());
  };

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
            updateField("plan_id", v);
            fetchPlanDetails(v);
          }}
          error={errors.plan_id}
        />

        <Dropdown
          label="Billing Cycle"
          required
          options={billingOptions.map((b) => ({
            label: b.cycle,
            value: b.cycle,
          }))}
          value={form.billing_cycle}
          onChange={handleBillingChange}
          error={errors.billing_cycle}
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
          onChange={(v: string) =>
            updateField("subscription_start_date", v)
          }
          error={errors.subscription_start_date}
        />

        <DateField
          label="End Date"
          required
          value={form.subscription_end_date}
          onChange={(v: string) =>
            updateField("subscription_end_date", v)
          }
          error={errors.subscription_end_date}
        />

      </FormGrid>

      {/* ===== GROUP 3 ===== */}
      <FormGrid>

        <Dropdown
          label="Payment Status"
          options={[
            { label: "Paid", value: "PAID" },
            { label: "Unpaid", value: "UNPAID" },
          ]}
          value={form.payment_status}
          onChange={(v: string) =>
            updateField("payment_status", v)
          }
          error={errors.payment_status}
        />

        <Dropdown
          label="Payment Mode"
          options={[
            { label: "Online", value: "ONLINE" },
            { label: "Cash", value: "CASH" },
          ]}
          value={form.payment_mode}
          onChange={(v: string) =>
            updateField("payment_mode", v)
          }
          error={errors.payment_mode}
        />

        <TextField
          label="Payment Ref Number"
          value={form.payment_ref_number}
          onChange={(v: string) =>
            updateField("payment_ref_number", v.slice(0, 50))
          }
          error={errors.payment_ref_number}
        />

        <Dropdown
          label="Invoice Generation"
          options={[
            { label: "Yes", value: true },
            { label: "No", value: false },
          ]}
          value={form.invoice_generation_required}
          onChange={(v: boolean) =>
            updateField("invoice_generation_required", v)
          }
          error={errors.invoice_generation_required}
        />

      </FormGrid>

    </View>
  );
}