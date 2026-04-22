import React, { useMemo, useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { COLORS } from '../../../theme/colors';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function formatCalendarDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  return `${day}-${MONTHS[date.getMonth()]}-${date.getFullYear()}`;
}

function parseCalendarDate(value: string): Date | null {
  const [d, m, y] = value.split('-');
  if (!d || !m || !y) return null;
  const month = MONTHS.findIndex((x) => x.toLowerCase() === m.toLowerCase());
  const day = Number.parseInt(d, 10);
  const year = Number.parseInt(y, 10);
  if (month < 0 || Number.isNaN(day) || Number.isNaN(year)) return null;
  return new Date(year, month, day);
}

interface Props {
  visible: boolean;
  value: string;
  onConfirm: (value: string) => void;
  onCancel: () => void;
  minDate?: Date;
}

export default function CalendarPicker({ visible, value, onConfirm, onCancel, minDate }: Readonly<Props>) {
  const selectedDate = parseCalendarDate(value);
  const initial = selectedDate || new Date();
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(selectedDate?.getDate() ?? null);

  const today = new Date();

  const cells = useMemo(() => {
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const result: (number | null)[] = [
      ...new Array<null>(firstDay).fill(null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];
    while (result.length % 7 !== 0) result.push(null);
    return result;
  }, [viewYear, viewMonth]);

  const isDisabled = (day: number) => {
    if (!minDate) return false;
    const d = new Date(viewYear, viewMonth, day);
    d.setHours(0, 0, 0, 0);
    const min = new Date(minDate);
    min.setHours(0, 0, 0, 0);
    return d < min;
  };

  const moveMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
    setSelectedDay(null);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <TouchableOpacity style={styles.overlay} onPress={onCancel} activeOpacity={1}>
        <TouchableOpacity style={styles.card} activeOpacity={1}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => moveMonth(-1)} style={styles.iconBtn}>
              <ChevronLeft size={18} color={COLORS.textOnPrimary} />
            </TouchableOpacity>
            <Text style={styles.headerText}>{MONTHS[viewMonth]} {viewYear}</Text>
            <TouchableOpacity onPress={() => moveMonth(1)} style={styles.iconBtn}>
              <ChevronRight size={18} color={COLORS.textOnPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.weekRow}>
            {DAYS.map((d) => <Text key={d} style={styles.weekLabel}>{d}</Text>)}
          </View>

          <View style={styles.grid}>
            {cells.map((day, idx) => {
              const key = day == null ? `e-${idx}` : `d-${day}`;
              if (day == null) return <View key={key} style={styles.cell} />;
              const selected = day === selectedDay;
              const disabled = isDisabled(day);
              const isToday = day === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();
              return (
                <TouchableOpacity
                  key={key}
                  style={[styles.cell, selected && styles.cellSelected, !selected && isToday && styles.cellToday, disabled && styles.cellDisabled]}
                  disabled={disabled}
                  onPress={() => setSelectedDay(day)}
                >
                  <Text style={[styles.dayText, selected && styles.dayTextSelected]}>{day}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.actionGhost} onPress={onCancel}>
              <Text style={styles.actionGhostText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionPrimary, selectedDay == null && styles.actionDisabled]}
              disabled={selectedDay == null}
              onPress={() => {
                if (selectedDay == null) return;
                onConfirm(formatCalendarDate(new Date(viewYear, viewMonth, selectedDay)));
              }}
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
  card: { width: 320, backgroundColor: COLORS.white, borderRadius: 12, overflow: 'hidden' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.primary, padding: 12 },
  iconBtn: { padding: 4 },
  headerText: { color: COLORS.textOnPrimary, fontWeight: '700', fontSize: 16 },
  weekRow: { flexDirection: 'row', paddingVertical: 8, backgroundColor: COLORS.primaryDark },
  weekLabel: { flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: 8 },
  cell: { width: `${100 / 7}%` as unknown as number, aspectRatio: 1, justifyContent: 'center', alignItems: 'center' },
  cellSelected: { backgroundColor: COLORS.primary, borderRadius: 999 },
  cellToday: { borderWidth: 1, borderColor: COLORS.primary, borderRadius: 999 },
  cellDisabled: { opacity: 0.35 },
  dayText: { color: COLORS.textPrimary, fontSize: 14 },
  dayTextSelected: { color: COLORS.textOnPrimary, fontWeight: '700' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, padding: 12, borderTopWidth: 1, borderTopColor: COLORS.border },
  actionGhost: { paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8 },
  actionGhostText: { color: COLORS.textSecondary, fontWeight: '600' },
  actionPrimary: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: COLORS.primary, borderRadius: 8 },
  actionPrimaryText: { color: COLORS.textOnPrimary, fontWeight: '700' },
  actionDisabled: { opacity: 0.5 },
});
