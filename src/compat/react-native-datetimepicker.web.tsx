import React from "react";

export default function DateTimePicker({ value, onChange }: any) {
  const normalized =
    value instanceof Date && !Number.isNaN(value.getTime())
      ? value.toISOString().split("T")[0]
      : "";

  return (
    <input
      type="date"
      value={normalized}
      onChange={(e) => {
        const next = e.target.value ? new Date(e.target.value) : value;
        onChange?.({ type: "set" }, next);
      }}
      style={{
        width: "100%",
        padding: "10px 12px",
        borderRadius: "6px",
        border: "1px solid #e5e7eb",
        fontSize: "14px",
        boxSizing: "border-box",
      }}
    />
  );
}
