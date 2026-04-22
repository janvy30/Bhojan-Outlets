export const calculatePlanPrice = (
  plan: any,
  selectedCycle: string
) => {

  if (!plan || !plan.billing_options) return null;

  const billing = plan.billing_options.find(
    (b: any) => b.cycle === selectedCycle
  );

  if (!billing) return null;

  const basePrice = Number(plan.base_price);

  //   MULTIPLIER (NO HARDCODING LOGIC IN UI)
  const cycleMap: any = {
    monthly: 1,
    quarterly: 3,
    "half-yearly": 6,
    yearly: 12,
  };

  const multiplier = cycleMap[selectedCycle];

  if (!multiplier) return null;

  const originalPrice = basePrice * multiplier;

  const discount = Number(billing.discount || 0);

  const finalPrice =
    originalPrice - (originalPrice * discount) / 100;

  return {
    originalPrice,
    finalPrice,
    discount,
    duration: billing.duration,
  };
};