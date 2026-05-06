import React, { useEffect, useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../../theme/colors';

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const MINUTES = ['00', '15', '30', '45'];

interface TimePickerProps {
  visible: boolean;
  value: string;
  onConfirm: (value: string) => void;
  onCancel: () => void;
}

export default function TimePicker({ visible, value, onConfirm, onCancel }: Readonly<TimePickerProps>) {
  const [selectedHour, setSelectedHour] = useState('09');
  const [selectedMinute, setSelectedMinute] = useState('00');

  useEffect(() => {
    if (visible) {
      const parts = (value || '09:00').split(':');
      setSelectedHour((parts[0] ?? '09').padStart(2, '0'));
      setSelectedMinute((parts[1] ?? '00').padStart(2, '0'));
    }
  }, [visible, value]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <TouchableOpacity style={styles.overlay} onPress={onCancel} activeOpacity={1}>
        <TouchableOpacity style={styles.card} activeOpacity={1}>
          <View style={styles.header}>
            <Text style={styles.headerText}>Select Time</Text>
            <Text style={styles.preview}>{selectedHour}:{selectedMinute}</Text>
          </View>

          <View style={styles.columns}>
            <View style={styles.col}>
              <Text style={styles.colLabel}>Hour</Text>
              <FlatList
                data={HOURS}
                keyExtractor={h => h}
                style={styles.list}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[styles.item, item === selectedHour && styles.itemSelected]}
                    onPress={() => setSelectedHour(item)}
                  >
                    <Text style={[styles.itemText, item === selectedHour && styles.itemTextSelected]}>{item}</Text>
                  </TouchableOpacity>
                )}
              />
            </View>
            <View style={styles.divider} />
            <View style={styles.col}>
              <Text style={styles.colLabel}>Minute</Text>
              <FlatList
                data={MINUTES}
                keyExtractor={m => m}
                style={styles.list}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[styles.item, item === selectedMinute && styles.itemSelected]}
                    onPress={() => setSelectedMinute(item)}
                  >
                    <Text style={[styles.itemText, item === selectedMinute && styles.itemTextSelected]}>{item}</Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.actionGhost} onPress={onCancel}>
              <Text style={styles.actionGhostText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionPrimary}
              onPress={() => onConfirm(`${selectedHour}:${selectedMinute}`)}
            >
              <Text style={styles.actionPrimaryText}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: COLORS.overlayDark, justifyContent: 'center', alignItems: 'center' },
  card: { width: 280, backgroundColor: COLORS.white, borderRadius: 12, overflow: 'hidden' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerText: { color: COLORS.textOnPrimary, fontWeight: '700', fontSize: 16 },
  preview: { color: COLORS.textOnPrimary, fontWeight: '800', fontSize: 22, letterSpacing: 1 },
  columns: { flexDirection: 'row', height: 200 },
  col: { flex: 1, alignItems: 'center', paddingTop: 8 },
  colLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  list: { width: '100%' },
  item: { paddingVertical: 10, alignItems: 'center' },
  itemSelected: { backgroundColor: COLORS.primary + '20', borderRadius: 6, marginHorizontal: 8 },
  itemText: { fontSize: 18, color: COLORS.textPrimary, fontWeight: '500' },
  itemTextSelected: { color: COLORS.primary, fontWeight: '800' },
  divider: { width: 1, backgroundColor: COLORS.border, marginVertical: 8 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  actionGhost: { paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8 },
  actionGhostText: { color: COLORS.textSecondary, fontWeight: '600' },
  actionPrimary: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: COLORS.primary, borderRadius: 8 },
  actionPrimaryText: { color: COLORS.textOnPrimary, fontWeight: '700' },
});
