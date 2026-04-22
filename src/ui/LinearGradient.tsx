import React from "react";
import { Platform, View } from "react-native";
import NativeLinearGradient from "react-native-linear-gradient";

type LinearGradientProps = {
  colors: string[];
  style?: any;
  children?: React.ReactNode;
  start?: { x: number; y: number };
  end?: { x: number; y: number };
};

function toWebGradient(colors: string[]) {
  return `linear-gradient(135deg, ${colors.join(", ")})`;
}

export function LinearGradient({
  colors,
  style,
  children,
  ...rest
}: LinearGradientProps) {
  if (Platform.OS === "web") {
    return (
      <View style={[style, { backgroundImage: toWebGradient(colors) } as any]}>
        {children}
      </View>
    );
  }

  return (
    <NativeLinearGradient colors={colors} style={style} {...rest}>
      {children}
    </NativeLinearGradient>
  );
}
