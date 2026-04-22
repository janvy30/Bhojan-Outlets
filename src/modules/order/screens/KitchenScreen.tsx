/**
 * Kitchen display screen with live status updates, assignment controls,
 * and guarded delete flow for KOT items.
 */
import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Modal,
  TextInput,
  useWindowDimensions,
} from 'react-native';
import { emitToast } from '../../../utils/toast';
import CrossPlatformPicker from '../components/CrossPlatformPicker';
import { ChevronLeft, UtensilsCrossed, Hash, User, Clock } from 'lucide-react-native';
import { COLORS } from '../../../theme/colors';
import {
  getKitchenRowColor,
  getOrderStatusDisplay,
  KitchenWorkflowStatus,
  normalizeKitchenStatus,
} from '../../../utils/orderStatus';
import { getDeletePolicy, softDeleteKotItem } from '../services/kitchenService';
import BASE_URL  from '../../../config/api';

const API = BASE_URL;

// Type definitions used in this screen.
interface KitchenItem {
  kot_item_id: number;
  kot_number: string;
  daily_item_number?: number;
  daily_order_number?: number;
  item_name: string;
  quantity: number;
  cooking_note?: string;
  assigned_to?: string | null;
  assigned_to_name?: string | null;
  status: 'NEW' | 'PENDING' | 'ASSIGNED' | 'PREPARING' | 'READY' | 'SERVED' | 'CANCELLED';
  wait_time_minutes: number;
  item_in_time: string;
  table_number?: number | null;
  captain_name?: string | null;
  order_type?: 'dine-in' | 'takeaway' | 'delivery' | null;
  order_sub_type?: string | null;
  payment_status?: 'PENDING' | 'PAID' | null;
}

interface Staff {
  id: string;
  name: string;
}

interface KitchenScreenProps {
  onBack: () => void;
}

export default function KitchenScreen({ onBack }: Readonly<KitchenScreenProps>) {
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 768;

  const [items, setItems] = useState<KitchenItem[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(Date.now());

  const [selectedStaff, setSelectedStaff] = useState<Record<number, string | null>>({});

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState<KitchenItem | null>(null);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteReason, setDeleteReason] = useState('');
  const [deleting, setDeleting] = useState(false);

  const staffNameById = useMemo(
    () => Object.fromEntries(staff.map(member => [member.id, member.name])),
    [staff]
  );

  const sortedItems = useMemo(
    () => [...items]
      // Hide self-service items until payment is confirmed
      .filter(item => !(item.order_type === 'delivery' && item.payment_status !== 'PAID'))
      .sort((left, right) => new Date(left.item_in_time).getTime() - new Date(right.item_in_time).getTime()),
    [items]
  );

  // Keep a quick count by workflow state for the chips shown at the top.
  const statusCounts = useMemo(() => {
    return sortedItems.reduce(
      (counts, item) => {
        const statusKey = normalizeKitchenStatus(item.status) ?? 'PENDING';

        counts[statusKey] += 1;
        return counts;
      },
      {
        PENDING: 0,
        ASSIGNED: 0,
        PREPARING: 0,
        READY: 0,
        SERVED: 0,
        CANCELLED: 0,
      } as Record<KitchenWorkflowStatus, number>
    );
  }, [sortedItems, selectedStaff]);

  const fetchData = async () => {
    try {
      const res = await fetch(`${API}/kitchen/items`);
      const data: KitchenItem[] = await res.json();

      const staffRes = await fetch(`${API}/kitchen/staff`);
      const staffData: Staff[] = await staffRes.json();

      setStaff(staffData);
      setItems(data);
      setSelectedStaff(prev => {
        const next = { ...prev };
        data.forEach(item => {
          if (next[item.kot_item_id] == null && item.assigned_to != null) {
            next[item.kot_item_id] = item.assigned_to;
          }
        });
        return next;
      });
      setLoading(false);
    } catch (err) {
      console.log('Error fetching kitchen data', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    // Refresh kitchen rows every few seconds so status changes stay in sync.
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Update the local clock so ageing and wait-start times stay accurate.
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const updateStatus = async (
    id: number,
    status: KitchenItem['status'],
    targetItem?: KitchenItem
  ) => {
    // Optimistic update — change the row immediately so color and status reflect at once
    setItems(prev =>
      prev.map(item =>
        item.kot_item_id === id
          ? { ...item, status, assigned_to: selectedStaff[id] ?? item.assigned_to }
          : item
      )
    );

    try {
      const requestPayload: Record<string, unknown> = {
        status,
        assigned_to: selectedStaff[id] ?? null,
      };

      if (status === 'READY' && targetItem?.order_type === 'takeaway') {
        requestPayload.send_notification = false;
        requestPayload.suppress_notification = true;
      }

      const res = await fetch(`${API}/kitchen/item/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestPayload),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({} as Record<string, unknown>));
        const message = typeof body?.message === 'string' ? body.message : '';
        const isTakeawayReady = status === 'READY' && targetItem?.order_type === 'takeaway';
        const isNotificationOnlyFailure = /notification failed|undefined is not a function/i.test(message);

        if (isTakeawayReady && isNotificationOnlyFailure) {
          return;
        }

        // Roll back on failure and re-fetch the real state from server
        await fetchData();
        emitToast('Status update failed. Please try again.', 'error', 3000, 'Update Failed');
      }
    } catch (err) {
      console.log('Status update error', err);
      // Roll back on network error
      await fetchData();
      emitToast('Network error. Status change reverted.', 'error', 3000, 'Network Error');
    }
  };

  const updateAssignment = async (
    id: number,
    assignedTo: string | null,
    currentStatus: KitchenItem['status']
  ) => {
    const isFinalWorkflowStatus =
      currentStatus === 'PREPARING' ||
      currentStatus === 'READY' ||
      currentStatus === 'SERVED' ||
      currentStatus === 'CANCELLED';

    let nextStatus: KitchenItem['status'];
    if (isFinalWorkflowStatus) {
      nextStatus = currentStatus;
    } else if (assignedTo == null) {
      nextStatus = 'PENDING';
    } else {
      nextStatus = 'ASSIGNED';
    }

    setSelectedStaff(prev => ({
      ...prev,
      [id]: assignedTo,
    }));

    setItems(prev =>
      prev.map(item =>
        item.kot_item_id === id
          ? {
              ...item,
              status: nextStatus,
              assigned_to: assignedTo,
              assigned_to_name: assignedTo == null ? undefined : staffNameById[assignedTo],
            }
          : item
      )
    );

    try {
      const res = await fetch(`${API}/kitchen/item/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: nextStatus,
          assigned_to: assignedTo,
        }),
      });

      if (!res.ok) {
        await fetchData();
        emitToast('Assignment update failed. Please try again.', 'error', 3000, 'Update Failed');
      }
    } catch (err) {
      console.log('Assignment update error', err);
      await fetchData();
      emitToast('Network error. Assignment change reverted.', 'error', 3000, 'Network Error');
    }
  };

  const getColor = (status: KitchenItem['status']) => {
    return getKitchenRowColor(status);
  };

  const openDeleteModal = (item: KitchenItem) => {
    const policy = getDeletePolicy(item.status);
    if (!policy.allowed) {
      emitToast(`Items with status "${item.status}" cannot be deleted. Use VOID flow instead.`, 'warning', 3500, 'Cannot Delete');
      return;
    }
    setDeleteTarget(item);
    setDeletePassword('');
    setDeleteReason('');
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const policy = getDeletePolicy(deleteTarget.status);

    if (policy.needsPassword && !deletePassword.trim()) {
      emitToast('Enter the authorisation password to delete this item.', 'warning', 3000, 'Password Required');
      return;
    }
    if (policy.needsReason && !deleteReason.trim()) {
      emitToast('A reason is mandatory for items that are being prepared or are ready.', 'warning', 3000, 'Reason Required');
      return;
    }

    setDeleting(true);
    try {
      await softDeleteKotItem(deleteTarget.kot_item_id, {
        password: policy.needsPassword ? deletePassword.trim() : undefined,
        reason: deleteReason.trim() || undefined,
        deleted_by: 1, // Temporary value until auth user id is wired.
      });

      // Optimistic remove from list
      setItems(prev => prev.filter(i => i.kot_item_id !== deleteTarget.kot_item_id));
      setDeleteTarget(null);
    } catch (err: any) {
      emitToast(err?.message || 'Please try again.', 'error', 3000, 'Delete Failed');
    } finally {
      setDeleting(false);
    }
  };

  const getAge = (time: string) => {
    const mins = Math.max(0, Math.floor((now - new Date(time).getTime()) / 60000));
    return `${mins} min`;
  };

  const getWaitStart = (item: KitchenItem) => {
    const startTime = new Date(new Date(item.item_in_time).getTime() + item.wait_time_minutes * 60000);
    return startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const isWaitOpen = (item: KitchenItem) => {
    const waitStart = new Date(item.item_in_time).getTime() + item.wait_time_minutes * 60000;
    return now >= waitStart;
  };

  const getAssignedName = (item: KitchenItem) => {
    const selectedId = selectedStaff[item.kot_item_id];
    if (selectedId != null) {
      return staffNameById[selectedId] || item.assigned_to_name || '-';
    }

    if (item.assigned_to != null) {
      return staffNameById[item.assigned_to] || item.assigned_to_name || '-';
    }

    return item.assigned_to_name || '-';
  };

  const renderItem = ({ item, index }: { item: KitchenItem; index: number }) => {
    const assignedName = getAssignedName(item);
    const waitOpen = isWaitOpen(item);
    const assignedTo = selectedStaff[item.kot_item_id] ?? item.assigned_to ?? null;
    const statusDisplay = getOrderStatusDisplay({
      orderState: 'SUBMITTED',
      kitchenStatus: item.status,
    });
    const canStart = item.status === 'NEW' || item.status === 'PENDING' || item.status === 'ASSIGNED';

    let orderTypeLabel = 'Takeaway';
    if (item.order_type === 'dine-in') {
      orderTypeLabel = 'Dine-In';
    } else if (item.order_type === 'delivery') {
      orderTypeLabel = 'Self service';
    }

    const sectionLabel = item.order_sub_type ? ` (${item.order_sub_type})` : '';

    return (
      <View style={[styles.row, { backgroundColor: getColor(item.status) }]}>
        <Text style={styles.cellSmall}>{item.daily_item_number ?? (index + 1)}</Text>
        <Text style={styles.cellKot}>{item.kot_number}</Text>

        <Text style={styles.cellItemName} numberOfLines={2}>
          {item.item_name} x {item.quantity}
        </Text>

        <Text style={styles.cellDescription} numberOfLines={2}>
          {item.cooking_note || '-'}
        </Text>

        <Text style={styles.cellOrderType}>{orderTypeLabel}</Text>

        <Text style={styles.cellTable}>
          {item.table_number == null ? '-' : `T${item.table_number}${sectionLabel}`}
        </Text>

        <Text style={styles.cellCaptain} numberOfLines={1}>
          {item.captain_name || '-'}
        </Text>

        <View style={styles.cellAssigned}>
          <Text style={styles.assignedName} numberOfLines={1}>{assignedName}</Text>
          {canStart && (
            <CrossPlatformPicker
              selectedValue={selectedStaff[item.kot_item_id] ?? item.assigned_to ?? null}
              placeholder="Assign"
              options={staff.map(member => ({ label: member.name, value: member.id }))}
              onValueChange={(value) => {
                void updateAssignment(item.kot_item_id, value, item.status);
              }}
            />
          )}
        </View>

        <Text style={styles.cellTime}>
          {new Date(item.item_in_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>

        <View style={styles.cellStatusWrap}>
          <Text
            style={[
              styles.statusBadge,
              {
                backgroundColor: statusDisplay.backgroundColor,
                borderColor: statusDisplay.borderColor,
                color: statusDisplay.textColor,
              },
            ]}
          >
            {statusDisplay.label}
          </Text>
        </View>
        <Text style={styles.cellAge}>{getAge(item.item_in_time)}</Text>
        <View style={styles.cellWait}>
          <Text style={styles.waitText}>{item.wait_time_minutes} min</Text>
          <Text style={[styles.waitStartText, waitOpen ? styles.waitOpenText : styles.waitPendingText]}>
            Start {getWaitStart(item)}
          </Text>
        </View>

        <View style={styles.cellAction}>
          {canStart && (
            <TouchableOpacity
              style={[styles.btn, waitOpen ? styles.startBtn : styles.waitBtn]}
              onPress={() => {
                if (!assignedTo) {
                  emitToast('Please assign a chef before starting.', 'warning', 2500, 'Chef Not Assigned');
                  return;
                }
                updateStatus(item.kot_item_id, 'PREPARING', item);
              }}
            >
              <Text style={styles.btnText}>Start</Text>
            </TouchableOpacity>
          )}

          {item.status === 'PREPARING' && (
            <TouchableOpacity
              style={[styles.btn, styles.readyBtn]}
              onPress={() => updateStatus(item.kot_item_id, 'READY', item)}
            >
              <Text style={styles.btnText}>Ready</Text>
            </TouchableOpacity>
          )}

          {item.status === 'READY' && (
            <Text style={styles.readyNote}>Ready for captain</Text>
          )}

          {item.status !== 'SERVED' && item.status !== 'CANCELLED' && (
            <TouchableOpacity
              style={[styles.btn, styles.deleteBtn]}
              onPress={() => openDeleteModal(item)}
            >
              <Text style={styles.btnText}>Delete</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  const renderCard = ({ item, index }: { item: KitchenItem; index: number }) => {
    const assignedName = getAssignedName(item);
    const waitOpen = isWaitOpen(item);
    const assignedTo = selectedStaff[item.kot_item_id] ?? item.assigned_to ?? null;
    const statusDisplay = getOrderStatusDisplay({ orderState: 'SUBMITTED', kitchenStatus: item.status });
    const canStart = item.status === 'NEW' || item.status === 'PENDING' || item.status === 'ASSIGNED';

    let orderTypeLabel = 'Takeaway';
    if (item.order_type === 'dine-in') orderTypeLabel = 'Dine-In';
    else if (item.order_type === 'delivery') orderTypeLabel = 'Self Service';
    const sectionLabel = item.order_sub_type ? ` (${item.order_sub_type})` : '';

    const inTime = new Date(item.item_in_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    return (
      <View style={styles.card}>
        {/* Header */}
        <View style={[styles.cardHeader, { backgroundColor: COLORS.primary }]}>
          <View style={styles.cardHeaderLeft}>
            <View style={styles.cardSerialBadge}>
              <Text style={styles.cardSerialText}>{item.daily_item_number ?? (index + 1)}</Text>
            </View>
            <Text style={styles.cardKotNumber}>{item.kot_number}</Text>
          </View>
          <View style={[styles.cardStatusBadge, { backgroundColor: statusDisplay.backgroundColor, borderColor: statusDisplay.borderColor }]}>
            <Text style={[styles.cardStatusText, { color: statusDisplay.textColor }]}>{statusDisplay.label}</Text>
          </View>
        </View>

        {/* Body */}
        <View style={styles.cardBody}>
          {/* Item name + qty */}
          <View style={styles.cardItemRow}>
            <Text style={styles.cardItemName} numberOfLines={2}>{item.item_name}</Text>
            <View style={styles.cardQtyBadge}>
              <Text style={styles.cardQtyText}>x{item.quantity}</Text>
            </View>
          </View>

          {/* Order type + Table */}
          <View style={styles.cardMetaRow}>
            <View style={styles.cardMetaItem}>
              <UtensilsCrossed size={13} color={COLORS.primary} />
              <Text style={styles.cardMetaLabel}>{orderTypeLabel}</Text>
            </View>
            <View style={styles.cardMetaItem}>
              <Hash size={13} color={COLORS.textSecondary} />
              <Text style={styles.cardMetaLabel}>Table: {item.table_number == null ? '-' : `T${item.table_number}${sectionLabel}`}</Text>
            </View>
          </View>

          {/* Captain + Assigned */}
          <View style={styles.cardMetaRow}>
            <View style={styles.cardMetaItem}>
              <User size={13} color={COLORS.textSecondary} />
              <Text style={styles.cardMetaLabel}>{item.captain_name || '-'}</Text>
            </View>
            <View style={styles.cardMetaItem}>
              <User size={13} color={COLORS.textSecondary} />
              <Text style={styles.cardMetaLabel}>{assignedName === '-' ? 'Unassigned' : assignedName}</Text>
            </View>
          </View>

          {/* Cooking note */}
          {!!item.cooking_note && (
            <Text style={styles.cardNote} numberOfLines={2}>{item.cooking_note}</Text>
          )}

          {/* Times */}
          <View style={styles.cardTimeRow}>
            <View style={styles.cardTimeItem}>
              <Clock size={12} color={COLORS.textSecondary} />
              <Text style={styles.cardTimeLabel}>In: </Text>
              <Text style={styles.cardTimeValue}>{inTime}</Text>
            </View>
            <View style={styles.cardTimeItem}>
              <Text style={styles.cardTimeLabel}>Ageing: </Text>
              <Text style={[styles.cardTimeValue, styles.cardAgeText]}>{getAge(item.item_in_time)}</Text>
            </View>
            <View style={styles.cardTimeItem}>
              <Text style={styles.cardTimeLabel}>Wait: </Text>
              <Text style={[styles.cardTimeValue, waitOpen ? styles.waitOpenText : styles.waitPendingText]}>{getWaitStart(item)}</Text>
            </View>
          </View>

          {/* Actions */}
          {canStart && (
            <CrossPlatformPicker
              selectedValue={selectedStaff[item.kot_item_id] ?? item.assigned_to ?? null}
              placeholder="Assign to..."
              options={staff.map(m => ({ label: m.name, value: m.id }))}
              onValueChange={(value) => { void updateAssignment(item.kot_item_id, value, item.status); }}
            />
          )}
          <View style={styles.cardBtnRow}>
            {canStart && (
              <TouchableOpacity
                style={[styles.cardBtn, waitOpen ? styles.startBtn : styles.waitBtn]}
                onPress={() => {
                  if (!assignedTo) { emitToast('Please assign a chef before starting.', 'warning', 2500, 'Chef Not Assigned'); return; }
                  updateStatus(item.kot_item_id, 'PREPARING', item);
                }}
              >
                <Text style={styles.btnText}>Start</Text>
              </TouchableOpacity>
            )}
            {item.status === 'PREPARING' && (
              <TouchableOpacity style={[styles.cardBtn, styles.readyBtn]} onPress={() => updateStatus(item.kot_item_id, 'READY', item)}>
                <Text style={styles.btnText}>Ready</Text>
              </TouchableOpacity>
            )}
            {item.status === 'READY' && (
              <Text style={styles.readyNote}>Ready for captain</Text>
            )}
            {item.status !== 'SERVED' && item.status !== 'CANCELLED' && (
              <TouchableOpacity style={[styles.cardBtn, styles.deleteBtn]} onPress={() => openDeleteModal(item)}>
                <Text style={styles.btnText}>Delete</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        {/* Back Button */}
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <ChevronLeft size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>

        <Text style={styles.header}>Kitchen Display</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.summaryBar}>
        <Text style={styles.summaryText}>Total Items: {sortedItems.length}</Text>
        {([
          'PENDING',
          'ASSIGNED',
          'PREPARING',
          'READY',
          'SERVED',
          'CANCELLED',
        ] as KitchenWorkflowStatus[])
          .filter((statusKey) => statusCounts[statusKey] > 0)
          .map((statusKey) => {
            const statusDisplay = getOrderStatusDisplay({
              orderState: 'SUBMITTED',
              kitchenStatus: statusKey,
            });

            return (
              <Text
                key={statusKey}
                style={[
                  styles.summaryText,
                  {
                    backgroundColor: statusDisplay.backgroundColor,
                    borderColor: statusDisplay.borderColor,
                    color: statusDisplay.textColor,
                  },
                ]}
              >
                {statusDisplay.label}: {statusCounts[statusKey]}
              </Text>
            );
          })}
      </View>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        visible={deleteTarget != null}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteTarget(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Delete KOT Item</Text>
            <Text style={styles.modalSubtitle}>
              {deleteTarget?.item_name} × {deleteTarget?.quantity}
            </Text>
            <Text style={styles.modalStatus}>Status: {deleteTarget?.status}</Text>

            {deleteTarget && getDeletePolicy(deleteTarget.status).needsPassword && (
              <>
                <Text style={styles.modalLabel}>Password *</Text>
                <TextInput
                  style={styles.modalInput}
                  secureTextEntry
                  placeholder="Enter authorisation password"
                  placeholderTextColor={COLORS.textSecondary}
                  value={deletePassword}
                  onChangeText={setDeletePassword}
                />
              </>
            )}

            {deleteTarget && getDeletePolicy(deleteTarget.status).needsReason ? (
              <>
                <Text style={styles.modalLabel}>Reason *</Text>
                <TextInput
                  style={[styles.modalInput, { height: 60, textAlignVertical: 'top' }]}
                  multiline
                  placeholder="Why is this item being deleted?"
                  placeholderTextColor={COLORS.textSecondary}
                  value={deleteReason}
                  onChangeText={setDeleteReason}
                />
              </>
            ) : (
              <>
                <Text style={styles.modalLabel}>Reason (optional)</Text>
                <TextInput
                  style={[styles.modalInput, { height: 60, textAlignVertical: 'top' }]}
                  multiline
                  placeholder="Optional reason"
                  placeholderTextColor={COLORS.textSecondary}
                  value={deleteReason}
                  onChangeText={setDeleteReason}
                />
              </>
            )}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalCancelBtn]}
                onPress={() => setDeleteTarget(null)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalDeleteBtn, deleting && { opacity: 0.7 }]}
                disabled={deleting}
                onPress={confirmDelete}
              >
                {deleting
                  ? <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                  : <Text style={styles.modalDeleteText}>Delete</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {isSmallScreen ? (
        <FlatList
          data={sortedItems}
          keyExtractor={(item) => item.kot_item_id.toString()}
          renderItem={renderCard}
          contentContainerStyle={{ paddingBottom: 20 }}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={true}>
          <ScrollView showsVerticalScrollIndicator={true} nestedScrollEnabled>
            <View style={styles.tableHeaderRow}>
              <Text style={styles.cellSmallHeader}>Sl No.</Text>
              <Text style={styles.cellKotHeader}>KOT No.</Text>
              <Text style={styles.cellItemHeader}>Item Name</Text>
              <Text style={styles.cellDescriptionHeader}>Custom Description</Text>
              <Text style={styles.cellOrderTypeHeader}>Order Type</Text>
              <Text style={styles.cellTableHeader}>Table</Text>
              <Text style={styles.cellCaptainHeader}>Captain</Text>
              <Text style={styles.cellAssignedHeader}>Assigned To</Text>
              <Text style={styles.cellTimeHeader}>Item In Time</Text>
              <Text style={styles.cellStatusHeader}>Status</Text>
              <Text style={styles.cellAgeHeader}>Ageing</Text>
              <Text style={styles.cellWaitHeader}>Wait Start</Text>
              <Text style={styles.cellActionHeader}>Action</Text>
            </View>
            {sortedItems.map((item, index) => (
              <View key={item.kot_item_id}>
                {renderItem({ item, index })}
              </View>
            ))}
          </ScrollView>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: COLORS.primaryDark,
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  backButton: {
    padding: 6,
    borderRadius: 12,
  },
  header: {
    flex: 1,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  headerSpacer: {
    width: 40,
  },

  summaryBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },

  summaryText: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },

  cellSmall: { width: 60, fontSize: 11, color: COLORS.textPrimary },
  cellKot: { width: 110, fontSize: 11, color: COLORS.textPrimary },
  cellItemName: { width: 210, fontSize: 11, color: COLORS.textPrimary, fontWeight: '600' },
  cellDescription: { width: 180, fontSize: 11, color: COLORS.textPrimary },
  cellOrderType: { width: 80, fontSize: 11, color: COLORS.textPrimary, fontWeight: '600' },
  cellTable: { width: 80, fontSize: 11, color: COLORS.textPrimary, fontWeight: '600' },
  cellCaptain: { width: 110, fontSize: 11, color: COLORS.textPrimary },
  cellAssigned: { width: 160, gap: 6 },
  cellTime: { width: 110, fontSize: 11, color: COLORS.textPrimary },
  cellStatusWrap: { width: 130 },
  cellAge: { width: 80, fontSize: 11, color: COLORS.textPrimary },
  cellWait: { width: 120 },
  cellAction: { width: 110, alignItems: 'flex-start' },

  cellSmallHeader: { width: 60, color: COLORS.textOnPrimary, fontSize: 11, fontWeight: '700' },
  cellKotHeader: { width: 110, color: COLORS.textOnPrimary, fontSize: 11, fontWeight: '700' },
  cellItemHeader: { width: 210, color: COLORS.textOnPrimary, fontSize: 11, fontWeight: '700' },
  cellDescriptionHeader: { width: 180, color: COLORS.textOnPrimary, fontSize: 11, fontWeight: '700' },
  cellOrderTypeHeader: { width: 80, color: COLORS.textOnPrimary, fontSize: 11, fontWeight: '700' },
  cellTableHeader: { width: 80, color: COLORS.textOnPrimary, fontSize: 11, fontWeight: '700' },
  cellCaptainHeader: { width: 110, color: COLORS.textOnPrimary, fontSize: 11, fontWeight: '700' },
  cellAssignedHeader: { width: 160, color: COLORS.textOnPrimary, fontSize: 11, fontWeight: '700' },
  cellTimeHeader: { width: 110, color: COLORS.textOnPrimary, fontSize: 11, fontWeight: '700' },
  cellStatusHeader: { width: 130, color: COLORS.textOnPrimary, fontSize: 11, fontWeight: '700' },
  cellAgeHeader: { width: 80, color: COLORS.textOnPrimary, fontSize: 11, fontWeight: '700' },
  cellWaitHeader: { width: 120, color: COLORS.textOnPrimary, fontSize: 11, fontWeight: '700' },
  cellActionHeader: { width: 110, color: COLORS.textOnPrimary, fontSize: 11, fontWeight: '700' },

    tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    padding: 8,
    borderRadius: 8,
    marginBottom: 6,
  },

  row: {
    flexDirection: 'row',
    padding: 8,
    marginBottom: 4,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  btn: {
    minWidth: 78,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignItems: 'center',
  },

  startBtn: {
    backgroundColor: COLORS.primary,
  },

  waitBtn: {
    backgroundColor: COLORS.secondary,
  },

  readyBtn: {
    backgroundColor: COLORS.success,
  },

  btnText: {
    color: COLORS.textOnPrimary,
    fontSize: 10,
    fontWeight: '700',
  },

  assignedName: {
    fontSize: 11,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },

  statusBadge: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },

  waitText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },

  waitStartText: {
    fontSize: 10,
    marginTop: 2,
  },

  waitPendingText: {
    color: COLORS.danger,
  },

  waitOpenText: {
    color: COLORS.success,
  },

  readyNote: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },

  deleteBtn: {
    backgroundColor: COLORS.danger,
    marginTop: 4,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalCard: {
    width: 340,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 20,
  },

  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },

  modalSubtitle: {
    fontSize: 13,
    color: COLORS.textPrimary,
    fontWeight: '600',
    marginBottom: 2,
  },

  modalStatus: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 14,
  },

  modalLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 4,
  },

  modalInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.primaryDark,
    marginBottom: 12,
  },

  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },

  modalBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },

  modalCancelBtn: {
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  modalCancelText: {
    color: COLORS.textPrimary,
    fontWeight: '600',
    fontSize: 13,
  },

  modalDeleteBtn: {
    backgroundColor: COLORS.danger,
  },

  modalDeleteText: {
    color: COLORS.textOnPrimary,
    fontWeight: '700',
    fontSize: 13,
  },

  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // ── Card layout (small screens) ──────────────────────────────────────────
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardSerialBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardSerialText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textOnPrimary,
  },
  cardKotNumber: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textOnPrimary,
  },
  cardStatusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  cardStatusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  cardBody: {
    padding: 14,
    gap: 10,
  },
  cardItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  cardItemName: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  cardQtyBadge: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardQtyText: {
    color: COLORS.textOnPrimary,
    fontWeight: '700',
    fontSize: 13,
  },
  cardMetaRow: {
    flexDirection: 'row',
    gap: 16,
  },
  cardMetaItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  cardMetaLabel: {
    fontSize: 13,
    color: COLORS.textPrimary,
    fontWeight: '500',
    flexShrink: 1,
  },
  cardNote: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
  cardTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  cardTimeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  cardTimeLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  cardTimeValue: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  cardAgeText: {
    color: '#F57C00',
  },
  cardBtnRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  cardBtn: {
    flex: 1,
    minWidth: 80,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});