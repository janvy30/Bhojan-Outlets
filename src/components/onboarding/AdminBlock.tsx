import { View } from "react-native";
import { useOnboarding } from "../../context/OnboardingContext";

import TextField from "../TextField";
import PhoneInput from "../PhoneInput";
import DateField from "../inputs/DateField";
import FormGrid from "../layout/FormGrid";

export default function AdminBlock({ mode }: any) {
  const { form, updateField, errors, setErrors } = useOnboarding();

  // In edit/view mode, always show a fixed masked value so the real
  // password is never exposed. The actual password value in the form
  // is untouched — we just display dots in the field.
  const isPasswordEditable = mode === "create";
  const passwordDisplayValue = isPasswordEditable
    ? form.admin_password          // create → show what user types
    : "••••••••";                  // edit/view → always show masked dots

  return (
    <FormGrid>

      {/* ── Admin Name ── */}
      <TextField
        label="Admin Name"
        required
        value={form.admin_name}
        onChange={(v: string) => {
          const filtered = v.replace(/[^a-zA-Z\s]/g, "").slice(0, 50);
          updateField("admin_name", filtered);

          if (!form.admin_name_manual) {
            updateField("admin_name_manual", true);
          }
        }}

        onBlur={() => {
          if (form.admin_name && !/[A-Za-z]/.test(form.admin_name)) {
            setErrors((prev: any) => ({
              ...prev,
              admin_name: "Name must contain at least one letter",
            }));
          }
        }}

        error={errors.admin_name}
        editable={mode !== "view"}
      />

      {/* ── Admin Phone ── */}
      <PhoneInput
        label="Admin Phone"
        required
        value={form.admin_phone}
        onChange={(v: string) => {
          updateField("admin_phone", v);

          if (!form.admin_phone_manual) {
            updateField("admin_phone_manual", true);
          }
        }}
        error={errors.admin_phone}
        editable={mode !== "view"}
      />

      {/* ── Admin Email ── */}
      <TextField
        label="Admin Email"
        required
        value={form.admin_email}
        onChange={(v: string) => {
          const clean = v.slice(0, 50);
          updateField("admin_email", clean);

          if (!form.admin_email_manual) {
            updateField("admin_email_manual", true);
          }
        }}
        error={errors.admin_email}
        editable={mode !== "view"}
      />

      {/* ── Username ── */}
      <TextField
        label="Username"
        required
        value={form.admin_username}
       onChange={(v: string) => {
          const filtered = v.replace(/[^a-zA-Z0-9]/g, "").toLowerCase().slice(0, 25);
          updateField("admin_username", filtered);
        }}

        onBlur={() => {
          if (form.admin_username && !/[A-Za-z]/.test(form.admin_username)) {
            setErrors((prev: any) => ({
              ...prev,
              admin_username: "Username must contain at least one letter",
            }));
          }
        }}

        error={errors.admin_username}
        editable={mode !== "view"}
      />

      {/* ── Password ── */}
      {/*
        create mode → editable, user sets the password
        edit mode   → readonly, shows "••••••••" (password never sent in update payload)
        view mode   → readonly, shows "••••••••"
      */}
      <TextField
        label="Password"
        required={mode === "create"}
        value={passwordDisplayValue}
        onChange={(v: string) => {
          // Only runs in create mode since editable=false in edit/view
          updateField("admin_password", v);
        }}
        error={isPasswordEditable ? errors.admin_password : undefined}
        editable={isPasswordEditable}
        secureTextEntry={isPasswordEditable} // mask chars while typing in create
        autoComplete="new-password"
      />

      {/* ── Date of Joining ── */}
      <DateField
        label="Date of Joining"
        required
        value={form.date_of_joining}
        onChange={(v: string) =>
          updateField("date_of_joining", v)
        }
        error={errors.date_of_joining}
        disabled={mode === "view"}
      />

    </FormGrid>
  );
}