import React from "react";
import { View, TextInput } from "react-native";
import { Feather } from "../ui/icons";
import { authStyles as styles } from "../constants/authStyles";
export default function AuthInput({
  value,
  onChangeText,
  placeholder,
  secure = false,
  keyboardType = "default",
  icon = "user",
  ...rest 
}: any) {
  return (
    <View style={styles.inputBox}>
      <Feather name={icon} size={18} color="#888" />
      <TextInput
        style={styles.inputField}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        secureTextEntry={secure}
        keyboardType={keyboardType}
        blurOnSubmit={false}
        {...rest} 
      />
    </View>
  );
}