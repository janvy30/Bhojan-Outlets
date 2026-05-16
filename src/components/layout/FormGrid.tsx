import { View, useWindowDimensions } from "react-native";
import React from "react";
 
export default function FormGrid({
  children,
  columns,
}: any) {
  const { width } = useWindowDimensions();
 
  const items = React.Children.toArray(children);
 
  // STRICT GRID
  const responsiveColumns =
    width < 700
      ? 1
      : width < 1200
      ? 2
      : 3;
 
 const finalColumns = width < 700 ? 1 : width < 1024 ? Math.min(columns || responsiveColumns, 2) : (columns || responsiveColumns);
 
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        marginHorizontal: -8,
        alignItems: "flex-start",
      }}
    >
      {items.map((child: any, i: number) => (
        <View
          key={i}
          style={{
            width: `${100 / finalColumns}%`,
            paddingHorizontal: 8,
            marginBottom: 16,
          }}
        >
          {child}
        </View>
      ))}
    </View>
  );
}