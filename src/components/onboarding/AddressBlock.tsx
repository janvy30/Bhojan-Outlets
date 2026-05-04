import FormGrid from "../layout/FormGrid";
import TextField from "../TextField";
import Dropdown from "../Dropdown";
import AddressAutocomplete from "../inputs/AddressAutocomplete";
import MapPicker from "../inputs/MapPicker";
import { useOnboarding } from "../../context/OnboardingContext";
import { COUNTRIES } from "../../constants/countries";

export default function AddressBlock({ mode, form: propForm, errors: propErrors, updateField: propUpdateField }: any) {
  let onboarding: any = null;
  try {
    onboarding = useOnboarding();
  } catch (err) {
    onboarding = null;
  }

  const form = propForm || onboarding?.form;
  const errors = propErrors || onboarding?.errors;
  const updateField = propUpdateField || onboarding?.updateField;

  if (!form || !updateField) {
    throw new Error("AddressBlock requires either OnboardingContext or explicit form/updateField props");
  }

  return (
    <FormGrid>

      {/*   REGISTERED ADDRESS */}
          <AddressAutocomplete
        label="Registered Address (Line 1, Line 2)"
        required
        value={form.address_line1}
        onChange={(text: string) => updateField("address_line1", text)}
        onSelect={(data: any) => {
          updateField("address_line1", data.address);
          updateField("city", data.city);
          updateField("state", data.state);
          updateField("pin_code", data.pin);
          updateField("google_latitude", data.lat);
          updateField("google_longitude", data.lng);
        }}
        error={errors.address_line1}
        disabled={mode === "view"}
      />

      {/* ADDRESS LINE 2 */}
      <TextField
        label="Address Line 2"
        value={form.address_line2}
        onChange={(v: string) => updateField("address_line2", v)}
        error={errors.address_line2}
        editable={mode !== "view"}
      />

      {/* CITY */}
      <TextField
        label="City"
        required
        value={form.city}
        onChange={(v: string) => updateField("city", v)}
        error={errors.city}
        editable={mode !== "view"}
      />

      {/* STATE */}
      <TextField
        label="State"
        required
        value={form.state}
        onChange={(v: string) => updateField("state", v)}
        error={errors.state}
        editable={mode !== "view"}
      />

      {/* PIN CODE */}
      <TextField
        label="PIN Code"
        required
        value={form.pin_code}
        onChange={(v: string) =>
          updateField("pin_code", v.replace(/[^0-9]/g, ""))
        }
        error={errors.pin_code}
        editable={mode !== "view"}
      />

      {/* COUNTRY */}
      <Dropdown
        label="Country"
        required
        options={COUNTRIES.map((c) => c.name)}
        value={form.country}
        onChange={(v: string) => updateField("country", v)}
        error={errors.country}
        disabled={mode === "view"}
      />

      {/*   GOOGLE MAP LOCATION */}
      <MapPicker
        label="Google Maps Location (Latitude & Longitude)"
        latitude={form.google_latitude}
        longitude={form.google_longitude}
        onSelect={(lat: number, lng: number) => {
          updateField("google_latitude", lat);
          updateField("google_longitude", lng);
        }}
        disabled={mode === "view"}
      />

      {/* TIME ZONE */}
      <Dropdown
        label="Time Zone"
        required
        options={[
          "Asia/Kolkata (IST)",
          "UTC",
          "GMT",
        ]} //   upgrade later to full list
        value={form.time_zone}
        onChange={(v: string) => updateField("time_zone", v)}
        error={errors.time_zone}
        disabled={mode === "view"}
      />

    </FormGrid>
  );
}