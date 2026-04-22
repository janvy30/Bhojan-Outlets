import React from "react";
import { Text } from "react-native";

function makeIcon() {
  return function Icon({
    name,
    size = 16,
    color = "#111827",
    style,
  }: {
    name?: string;
    size?: number;
    color?: string;
    style?: any;
  }) {
    const label = typeof name === "string" && name.length > 0 ? name[0] : "*";
    return (
      <Text style={[{ fontSize: size, color, lineHeight: size }, style]}>
        {label}
      </Text>
    );
  };
}

export const Ionicons = makeIcon();
export const MaterialIcons = makeIcon();
export const Feather = makeIcon();
