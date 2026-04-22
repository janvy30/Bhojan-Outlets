import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, Modal, FlatList } from 'react-native';
import { COLORS } from '../../../theme/colors';

interface PickerOption {
  label: string;
  value: string | null;
}

interface CrossPlatformPickerProps {
  selectedValue: string | null;
  options: PickerOption[];
  onValueChange: (value: string | null) => void;
  placeholder?: string;
}

export default function CrossPlatformPicker({
  selectedValue,
  options,
  onValueChange,
  placeholder = 'Select',
}: Readonly<CrossPlatformPickerProps>) {
  const [open, setOpen] = React.useState(false);
  const selectedLabel = options.find(o => o.value === selectedValue)?.label || placeholder;

  if (Platform.OS === 'web') {
    return (
      <View>
        <select
          value={selectedValue != null ? String(selectedValue) : ''}
          onChange={(e: any) => {
            const raw: string = e?.target?.value ?? '';
            onValueChange(raw !== '' ? raw : null);
          }}
          style={{
            height: 32,
            width: 110,
            borderRadius: 6,
            border: `1px solid ${COLORS.border}`,
            fontSize: 11,
            padding: 2,
            backgroundColor: COLORS.card,
            color: COLORS.textPrimary,
          }}
        >
          <option value="">{placeholder}</option>
          {options.map(o => (
            <option key={String(o.value)} value={o.value != null ? String(o.value) : ''}>{o.label}</option>
          ))}
        </select>
      </View>
    );
  }

  return (
    <View>
      <TouchableOpacity onPress={() => setOpen(true)} style={pickerStyles.trigger}>
        <Text style={pickerStyles.triggerText}>{selectedLabel}</Text>
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="fade">
        <TouchableOpacity style={pickerStyles.overlay} onPress={() => setOpen(false)}>
          <View style={pickerStyles.dropdown}>
            <FlatList
              data={[{ label: placeholder, value: null }, ...options]}
              keyExtractor={(item) => String(item.value)}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={pickerStyles.option}
                  onPress={() => {
                    onValueChange(item.value);
                    setOpen(false);
                  }}
                >
                  <Text style={pickerStyles.optionText}>{item.label}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const pickerStyles = StyleSheet.create({
  trigger: {
    height: 32,
    width: 110,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    paddingHorizontal: 6,
    backgroundColor: COLORS.card,
  },
  triggerText: {
    fontSize: 11,
    color: COLORS.textPrimary,
  },
  overlay: {
    flex: 1,
    backgroundColor: COLORS.overlayDark,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dropdown: {
    backgroundColor: COLORS.card,
    borderRadius: 8,
    maxHeight: 200,
    width: 200,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  option: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  optionText: {
    fontSize: 13,
    color: COLORS.textPrimary,
  },
});
