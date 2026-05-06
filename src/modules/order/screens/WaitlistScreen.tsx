import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Check, ChevronLeft, Clock, Phone, Plus, User, Users, X } from 'lucide-react-native';
import { COLORS } from '../../../theme/colors';
import BASE_URL from '../../../config/api';
import {
  type AssignResult,
  WaitlistEntry,
  addToWaitlist,
  assignTableToWaitlist,
  fetchWaitlist,
  removeFromWaitlist,
} from '../services/waitlistService';
import { lookupCustomerByMobile, type LastOrder } from '../services/orderService';
import { emitToast } from '../../../utils/toast';

interface Table {
  id: number;
  table_number: number;
  status: string;
  capacity: number;
  section: string | null;
}

interface WaitlistScreenProps {
  onBack: () => void;
  onTableAssigned: (table: Table, order: AssignResult) => void;
}

function formatWaitTime(entryTime: string): string {
  const diffMs = Date.now() - new Date(entryTime).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return '< 1m';
  if (diffMins < 60) return `${diffMins}m`;
  const h = Math.floor(diffMins / 60);
  const m = diffMins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function formatEntryTime(entryTime: string): string {
  return new Date(entryTime).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

const formatLastOrderDate = (dateStr: string): string => {
  try {
    const d = new Date(dateStr);
    return `${d.getDate()} ${d.toLocaleString('default', { month: 'short' })}`;
  } catch {
    return '';
  }
};

export default function WaitlistScreen({ onBack, onTableAssigned }: Readonly<WaitlistScreenProps>) {
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Tick every 60s to refresh live wait timers without a network call
  const [, setTick] = useState(0);

  // ── Add customer modal ──
  const [showAddModal, setShowAddModal] = useState(false);
  const [addPhone, setAddPhone] = useState('');
  const [addName, setAddName] = useState('');
  const [addGuests, setAddGuests] = useState('1');
  const [addLoading, setAddLoading] = useState(false);
  const [addLookingUp, setAddLookingUp] = useState(false);
  const [addCustomerId, setAddCustomerId] = useState<number | string | null>(null);
  const [addCustomerFound, setAddCustomerFound] = useState(false);
  const [addLastOrder, setAddLastOrder] = useState<LastOrder | null>(null);

  // ── Assign table modal ──
  const [selectedEntry, setSelectedEntry] = useState<WaitlistEntry | null>(null);
  const [availableTables, setAvailableTables] = useState<Table[]>([]);
  const [tablesLoading, setTablesLoading] = useState(false);
  const [assigningId, setAssigningId] = useState<number | null>(null);

  // Live timer tick
  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(interval);
  }, []);

  // ── Phone lookup (mirrors OrderScreen behaviour) ──
  useEffect(() => {
    if (!showAddModal) return;
    if (addPhone.length !== 10) {
      setAddCustomerId(null);
      setAddCustomerFound(false);
      setAddLastOrder(null);
      return;
    }
    let cancelled = false;
    setAddLookingUp(true);
    setAddLastOrder(null);
    setAddCustomerFound(false);
    lookupCustomerByMobile(addPhone)
      .then((result) => {
        if (cancelled) return;
        if (result?.name) {
          setAddName(result.name);
          setAddCustomerFound(true);
        }
        setAddCustomerId(result?.customer_id ?? null);
        setAddLastOrder(result?.last_order ?? null);
      })
      .finally(() => { if (!cancelled) setAddLookingUp(false); });
    return () => { cancelled = true; };
  }, [addPhone, showAddModal]);

  const loadWaitlist = async () => {
    try {
      setError(null);
      const data = await fetchWaitlist();
      setWaitlist(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load waitlist');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWaitlist();
    const interval = setInterval(loadWaitlist, 15000);
    return () => clearInterval(interval);
  }, []);

  const closeAddModal = () => {
    setShowAddModal(false);
    setAddPhone('');
    setAddName('');
    setAddGuests('1');
    setAddCustomerId(null);
    setAddCustomerFound(false);
    setAddLastOrder(null);
  };

  const handleAddCustomer = async () => {
    if (!addName.trim() || !addPhone.trim()) return;
    setAddLoading(true);
    try {
      await addToWaitlist({
        name: addName.trim(),
        phone: addPhone.trim(),
        no_of_guests: Math.max(1, Number(addGuests) || 1),
        customer_id: addCustomerId,
      });
      closeAddModal();
      await loadWaitlist();
      emitToast('Customer added to waitlist', 'success');
    } catch (e: any) {
      emitToast(e.message || 'Failed to add customer', 'error');
    } finally {
      setAddLoading(false);
    }
  };

  const handleRowPress = async (entry: WaitlistEntry) => {
    setSelectedEntry(entry);
    setTablesLoading(true);
    setAvailableTables([]);
    try {
      const res = await fetch(`${BASE_URL}/tables`);
      if (!res.ok) throw new Error('Failed to fetch tables');
      const data: Table[] = await res.json();
      const available = data.filter((t) => {
        const s = t.status.toLowerCase().replace(/[\s-]/g, '_');
        return s === 'available' || s === 'vacant';
      });
      setAvailableTables(available);
    } catch {
      setAvailableTables([]);
    } finally {
      setTablesLoading(false);
    }
  };

  const handleAssignTable = async (table: Table) => {
    if (!selectedEntry) return;
    setAssigningId(table.id);
    try {
      const result = await assignTableToWaitlist(selectedEntry.id, table.id);
      const customerName = selectedEntry.name;
      setSelectedEntry(null);
      setAssigningId(null);
      emitToast(`Table ${table.table_number} assigned to ${customerName}`, 'success');
      onTableAssigned(table, result);
    } catch (e: any) {
      emitToast(e.message || 'Failed to assign table', 'error');
      setAssigningId(null);
    }
  };

  const handleRemove = async (entry: WaitlistEntry) => {
    try {
      await removeFromWaitlist(entry.id);
      setWaitlist((prev) => prev.filter((e) => e.id !== entry.id));
      emitToast(`${entry.name} removed from waitlist`, 'info');
    } catch {
      emitToast('Failed to remove customer', 'error');
    }
  };

  return (
    <View style={styles.container}>
      {/* ── Header ── */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <ChevronLeft size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.header}>Waitlist</Text>
          {waitlist.length > 0 && (
            <View style={styles.countPill}>
              <Text style={styles.countPillText}>{waitlist.length} waiting</Text>
            </View>
          )}
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddModal(true)}>
          <Plus size={16} color={COLORS.textOnPrimary} />
          <Text style={styles.addBtnText}>Add Customer</Text>
        </TouchableOpacity>
      </View>

      {/* ── Column headers ── */}
      {!loading && !error && (
        <View style={styles.tableHeader}>
          <Text style={[styles.colHead, styles.colName]}>Customer Name</Text>
          <Text style={[styles.colHead, styles.colPhone]}>Phone</Text>
          <Text style={[styles.colHead, styles.colTime]}>Entry Time</Text>
          <Text style={[styles.colHead, styles.colGuests]}>Guests</Text>
          <Text style={[styles.colHead, styles.colWait]}>Wait</Text>
          <View style={styles.colRemove} />
        </View>
      )}

      {loading && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      )}

      {error && !loading && (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={loadWaitlist} style={styles.retryBtn}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {!loading && !error && waitlist.length === 0 && (
        <View style={styles.center}>
          <Clock size={52} color={COLORS.border} />
          <Text style={styles.emptyTitle}>No customers waiting</Text>
          <Text style={styles.emptySubtitle}>
            Tap "Add Customer" to add a walk-in to the waitlist
          </Text>
        </View>
      )}

      {/* ── Rows ── */}
      {!loading && !error && waitlist.length > 0 && (
        <ScrollView showsVerticalScrollIndicator={false}>
          {waitlist.map((entry) => (
            <TouchableOpacity
              key={entry.id}
              style={styles.row}
              onPress={() => handleRowPress(entry)}
              activeOpacity={0.7}
            >
              <View style={[styles.colName, styles.rowCell]}>
                <Text style={styles.customerName} numberOfLines={1}>
                  {entry.name}
                </Text>
              </View>
              <View style={[styles.colPhone, styles.rowCell]}>
                <Text style={styles.cellText} numberOfLines={1}>
                  {entry.phone}
                </Text>
              </View>
              <View style={[styles.colTime, styles.rowCell]}>
                <Text style={styles.cellText}>{formatEntryTime(entry.entry_time)}</Text>
              </View>
              <View style={[styles.colGuests, styles.rowCell]}>
                <View style={styles.guestsBadge}>
                  <Users size={11} color={COLORS.textSecondary} />
                  <Text style={styles.guestsText}>{entry.no_of_guests}</Text>
                </View>
              </View>
              <View style={[styles.colWait, styles.rowCell]}>
                <View style={styles.waitBadge}>
                  <Text style={styles.waitText}>{formatWaitTime(entry.entry_time)}</Text>
                </View>
              </View>
              <TouchableOpacity
                style={[styles.colRemove, styles.removeBtn]}
                onPress={() => handleRemove(entry)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <X size={14} color={COLORS.danger} />
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* ── Add Customer Modal ── */}
      <Modal visible={showAddModal} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Add to Waitlist</Text>
              <TouchableOpacity onPress={closeAddModal}>
                <X size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Phone first — triggers customer lookup */}
            <View style={[styles.fieldRow, addCustomerFound && styles.fieldRowFound]}>
              <Phone size={15} color={addCustomerFound ? COLORS.success : COLORS.textSecondary} style={styles.fieldIcon} />
              <TextInput
                style={styles.input}
                placeholder="Phone Number *"
                placeholderTextColor={COLORS.textSecondary}
                value={addPhone}
                onChangeText={(t) => {
                  setAddPhone(t);
                  // clear name only if user changes phone after a lookup
                  if (addCustomerFound) {
                    setAddName('');
                    setAddCustomerFound(false);
                  }
                }}
                keyboardType="phone-pad"
                maxLength={10}
              />
              {addLookingUp && <ActivityIndicator size="small" color={COLORS.primary} style={{ marginLeft: 6 }} />}
              {addCustomerFound && !addLookingUp && <Check size={16} color={COLORS.success} style={{ marginLeft: 6 }} />}
            </View>

            {/* Customer found badge */}
            {addCustomerFound && (
              <View style={styles.customerFoundBadge}>
                <Check size={12} color={COLORS.success} />
                <Text style={styles.customerFoundText}>Existing customer found</Text>
              </View>
            )}

            {/* Last order hint */}
            {addLastOrder && (
              <View style={styles.lastOrderHint}>
                <Clock size={11} color={COLORS.textSecondary} />
                <Text style={styles.lastOrderHintText}>
                  Last order on {formatLastOrderDate(addLastOrder.created_at)} · ₹{Number(addLastOrder.total_amount).toFixed(0)} ·{' '}
                  {addLastOrder.items.length} item{addLastOrder.items.length !== 1 ? 's' : ''}
                </Text>
              </View>
            )}

            <View style={styles.fieldRow}>
              <User size={15} color={COLORS.textSecondary} style={styles.fieldIcon} />
              <TextInput
                style={styles.input}
                placeholder="Customer Name *"
                placeholderTextColor={COLORS.textSecondary}
                value={addName}
                onChangeText={setAddName}
              />
            </View>

            <View style={styles.fieldRow}>
              <Users size={15} color={COLORS.textSecondary} style={styles.fieldIcon} />
              <TextInput
                style={styles.input}
                placeholder="No. of Guests"
                placeholderTextColor={COLORS.textSecondary}
                value={addGuests}
                onChangeText={setAddGuests}
                keyboardType="number-pad"
              />
            </View>

            <TouchableOpacity
              style={[
                styles.submitBtn,
                (!addName.trim() || !addPhone.trim()) && styles.submitBtnDisabled,
              ]}
              onPress={handleAddCustomer}
              disabled={addLoading || !addName.trim() || !addPhone.trim()}
            >
              {addLoading ? (
                <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
              ) : (
                <Text style={styles.submitBtnText}>Add to Waitlist</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Assign Table Modal ── */}
      <Modal visible={!!selectedEntry} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <View>
                <Text style={styles.sheetTitle}>Assign Table</Text>
                {selectedEntry && (
                  <Text style={styles.sheetSubtitle}>
                    {selectedEntry.name} · {selectedEntry.no_of_guests}{' '}
                    {selectedEntry.no_of_guests === 1 ? 'guest' : 'guests'} · waiting{' '}
                    {formatWaitTime(selectedEntry.entry_time)}
                  </Text>
                )}
              </View>
              <TouchableOpacity
                onPress={() => {
                  setSelectedEntry(null);
                  setAssigningId(null);
                }}
              >
                <X size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            {tablesLoading && (
              <ActivityIndicator size="large" color={COLORS.primary} style={{ marginVertical: 24 }} />
            )}

            {!tablesLoading && availableTables.length === 0 && (
              <View style={styles.noTablesMsg}>
                <Text style={styles.noTablesText}>No available tables right now.</Text>
              </View>
            )}

            {!tablesLoading && availableTables.length > 0 && (
              <FlatList
                data={availableTables}
                keyExtractor={(t) => String(t.id)}
                style={styles.tableList}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.tableOption}
                    onPress={() => handleAssignTable(item)}
                    disabled={assigningId !== null}
                    activeOpacity={0.7}
                  >
                    {assigningId === item.id ? (
                      <ActivityIndicator size="small" color={COLORS.primary} />
                    ) : (
                      <>
                        <Text style={styles.tableOptionNumber}>Table {item.table_number}</Text>
                        <View style={styles.tableOptionMeta}>
                          <Users size={12} color={COLORS.textSecondary} />
                          <Text style={styles.tableOptionCapacity}>seats {item.capacity}</Text>
                          {item.section ? (
                            <Text style={styles.tableOptionSection}>{item.section}</Text>
                          ) : null}
                        </View>
                      </>
                    )}
                  </TouchableOpacity>
                )}
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: COLORS.primaryDark },

  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 18, gap: 10 },
  backButton: { padding: 6, borderRadius: 12 },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  header: { fontSize: 22, fontWeight: 'bold', color: COLORS.textPrimary },
  countPill: { backgroundColor: COLORS.primary, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3 },
  countPillText: { color: COLORS.textOnPrimary, fontSize: 11, fontWeight: '700' },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: COLORS.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8,
  },
  addBtnText: { fontSize: 13, fontWeight: '600', color: COLORS.textOnPrimary },

  colName:   { flex: 2.5 },
  colPhone:  { flex: 2 },
  colTime:   { flex: 1.5 },
  colGuests: { flex: 1, alignItems: 'center' },
  colWait:   { flex: 1.2, alignItems: 'center' },
  colRemove: { width: 32, alignItems: 'center' },

  tableHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 8,
    backgroundColor: COLORS.card, borderRadius: 8, marginBottom: 6,
    borderWidth: 1, borderColor: COLORS.border,
  },
  colHead: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 0.4 },

  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 14,
    backgroundColor: COLORS.card, borderRadius: 10, marginBottom: 6,
    borderWidth: 1, borderColor: COLORS.border,
  },
  rowCell: { justifyContent: 'center' },
  customerName: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  cellText: { fontSize: 13, color: COLORS.textPrimary },
  guestsBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: COLORS.dineInTint, borderRadius: 6,
    paddingHorizontal: 6, paddingVertical: 3, alignSelf: 'center',
  },
  guestsText: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  waitBadge: { backgroundColor: '#FFF4D9', borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3, alignSelf: 'center' },
  waitText: { fontSize: 12, fontWeight: '700', color: '#B8860B' },
  removeBtn: { justifyContent: 'center', alignItems: 'center', padding: 4 },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  errorText: { fontSize: 15, color: COLORS.danger, textAlign: 'center' },
  retryBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  retryBtnText: { color: COLORS.textOnPrimary, fontWeight: '600' },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: COLORS.textSecondary, marginTop: 8 },
  emptySubtitle: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', maxWidth: 260 },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  sheet: {
    backgroundColor: COLORS.card, borderRadius: 14,
    width: '100%', maxWidth: 400, padding: 20,
    borderWidth: 1, borderColor: COLORS.border,
  },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  sheetSubtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },

  fieldRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 8,
    paddingHorizontal: 12, marginBottom: 12, backgroundColor: COLORS.white,
  },
  fieldRowFound: { borderColor: COLORS.success },
  fieldIcon: { marginRight: 8 },
  input: { flex: 1, height: 44, fontSize: 14, color: COLORS.textPrimary },

  customerFoundBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    marginTop: -8, marginBottom: 10, paddingHorizontal: 4,
  },
  customerFoundText: { fontSize: 12, color: COLORS.success, fontWeight: '600' },

  lastOrderHint: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: COLORS.successTint, borderRadius: 6,
    paddingHorizontal: 10, paddingVertical: 7, marginBottom: 12,
  },
  lastOrderHintText: { fontSize: 12, color: COLORS.textSecondary, flex: 1 },

  submitBtn: { backgroundColor: COLORS.primary, borderRadius: 8, height: 46, justifyContent: 'center', alignItems: 'center', marginTop: 4 },
  submitBtnDisabled: { opacity: 0.45 },
  submitBtnText: { color: COLORS.textOnPrimary, fontWeight: '700', fontSize: 15 },

  tableList: { maxHeight: 300 },
  tableOption: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 13, paddingHorizontal: 4,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  tableOptionNumber: { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary },
  tableOptionMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  tableOptionCapacity: { fontSize: 12, color: COLORS.textSecondary },
  tableOptionSection: {
    fontSize: 11, color: COLORS.textSecondary, backgroundColor: COLORS.dineInTint,
    borderRadius: 4, paddingHorizontal: 5, paddingVertical: 1, marginLeft: 4,
  },
  noTablesMsg: { paddingVertical: 20, alignItems: 'center' },
  noTablesText: { fontSize: 14, color: COLORS.textSecondary },
});
