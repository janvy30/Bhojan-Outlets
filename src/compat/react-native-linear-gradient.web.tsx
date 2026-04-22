import React from 'react';
import { View } from 'react-native';

type Props = {
  colors?: string[];
  style?: any;
  children?: React.ReactNode;
};

export default function LinearGradient({
  colors = [],
  style,
  children,
}: Props) {
  const backgroundImage =
    colors.length > 0 ? `linear-gradient(135deg, ${colors.join(', ')})` : undefined;

  return (
    <View style={[style, backgroundImage ? ({ backgroundImage } as any) : null]}>
      {children}
    </View>
  );
}
