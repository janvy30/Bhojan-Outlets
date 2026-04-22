import { View, useWindowDimensions } from "react-native";
import React from "react";

export default function FormGrid({ children, columns }: any) {
  const { width } = useWindowDimensions();

  const items = React.Children.toArray(children);

  //   DEFAULT RESPONSIVE (fallback)
  let responsiveColumns =
    width < 600 ? 1 :
    width < 1000 ? 2 : 3;

  //   PRIORITY: use passed columns
  const finalColumns = columns || responsiveColumns;

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: -8 }}>
      {items.map((child: any, i: number) => (
        <View
          key={i}
          style={{
            width: `${100 / finalColumns}%`,
            paddingHorizontal: 8,
            marginBottom: 12,
          }}
        >
          {child}
        </View>
      ))}
    </View>
  );
}