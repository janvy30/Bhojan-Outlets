import { View } from "react-native";
import { useOnboarding } from "../../context/OnboardingContext";

import Dropdown from "../Dropdown";
import DateField from "../inputs/DateField";
import MultiFileUpload from "../inputs/MultiFileUpload";
import FormGrid from "../layout/FormGrid";

export default function ComplianceAgreementsBlock({ mode }: any) {
  const { form, updateField, errors } = useOnboarding();

  const isAccepted = String(form.agreement_accepted) === "Yes";

    // ── Helper: today as "YYYY-MM-DD" (matches DateField value format) ──
  const getTodayString = () => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm   = String(d.getMonth() + 1).padStart(2, "0");
    const dd   = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };
  return (
    <View>

      {/* ===== AGREEMENT SECTION ===== */}
      <FormGrid columns={2}>

        <Dropdown
          label="Agreement Acceptance Status"
          options={["Yes", "No"]}
          value={form.agreement_accepted}
          onChange={(v: string) => {
            if (mode === "view") return;

            updateField("agreement_accepted", v);

            //   Clear date if user switches to "No"
             if (v === "Yes") {
              // Auto-fill today's date only if not already set
              if (!form.acceptance_date) {
                updateField("acceptance_date", getTodayString());
              }
            } else {
              // Clear date when switched back to "No"
              updateField("acceptance_date", "");
            }
          }}
          error={errors.agreement_accepted}
          disabled={mode === "view"}
        
        />

        <DateField
          label="Acceptance Date"
          value={form.acceptance_date}
          onChange={(v: string) =>
            updateField("acceptance_date", v)
          }
          error={errors.acceptance_date}
          disabled={mode === "view" || !isAccepted}
        />

      </FormGrid>

      {/* ===== KYC UPLOAD ===== */}
      <FormGrid>

        <MultiFileUpload
          label="KYC Documents Upload"
          value={form.kyc_documents}
          onChange={(files: any[]) =>
            updateField("kyc_documents", files)
          }
          error={errors.kyc_documents}
          disabled={mode === "view"}
        />

      </FormGrid>

    </View>
  );
}