import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Modal,
  TextInput,
} from 'react-native';
import { ChevronLeft, Clock, Trash2 } from 'lucide-react-native';
import { COLORS } from '../../../theme/colors';
import { fetchOngoingOrders, closeOrder, markOrderAsPaid, cancelOrder, OngoingOrder } from '../services/orderService';
import { getDeletePolicy, softDeleteKotItem } from '../services/kitchenService';
import { getOrderStatusDisplay } from '../../../utils/orderStatus';
import { emitToast } from '../../../utils/toast';
import PaymentModal from '../components/PaymentModal';
import { useAuth } from '../../../context/AuthContext';

type FilterType = 'all' | 'dine-in' | 'takeaway' | 'delivery';

interface OngoingOrdersScreenProps {
  onBack: () => void;
  onEditOrder: (order: OngoingOrder) => void;
  initialFilter?: 'dine-in' | 'takeaway' | 'delivery';
}

export default function OngoingOrdersScreen({
  onBack,
  onEditOrder,
  initialFilter,
}: Readonly<OngoingOrdersScreenProps>) {
  const { user } = useAuth();
  const isManager = (user?.role ?? user?.role_name ?? '').toLowerCase().trim() === 'manager';
  const [orders, setOrders] = useState<OngoingOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>(initialFilter || 'all');
  const [paymentOrder, setPaymentOrder] = useState<OngoingOrder | null>(null);
  const [cancelTarget, setCancelTarget] = useState<OngoingOrder | null>(null);
  const [cancelPassword, setCancelPassword] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [expandedOrders, setExpandedOrders] = useState<number[]>([]);

  const blinkAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(blinkAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
        Animated.timing(blinkAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [blinkAnim]);

  type DeleteItemTarget = { kot_item_id: number; item_name: string; quantity: number; kot_status: string };
  const [deleteItemTarget, setDeleteItemTarget] = useState<DeleteItemTarget | null>(null);
  const [deleteItemPassword, setDeleteItemPassword] = useState('');
  const [deleteItemReason, setDeleteItemReason] = useState('');
  const [deletingItem, setDeletingItem] = useState(false);

  const loadOrders = async () => {
    try {
      const data = await fetchOngoingOrders();
      setOrders(data);
    } catch (e) {
      console.log('Error loading ongoing orders', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 10000);
    return () => clearInterval(interval);
  }, []);

  const openItemDeleteModal = (kotItemId: number, itemName: string, quantity: number, kotStatus: string) => {
    const policy = getDeletePolicy(kotStatus);
    if (!policy.allowed) {
      emitToast(`Items with status "${kotStatus}" cannot be deleted.`, 'warning', 3500, 'Cannot Delete');
      return;
    }
    setDeleteItemTarget({ kot_item_id: kotItemId, item_name: itemName, quantity, kot_status: kotStatus });
    setDeleteItemPassword('');
    setDeleteItemReason('');
  };

  const confirmItemDelete = async () => {
    if (!deleteItemTarget) return;
    const policy = getDeletePolicy(deleteItemTarget.kot_status);

    if (policy.needsPassword && !deleteItemPassword.trim()) {
      emitToast('Enter the authorisation password to delete this item.', 'warning', 3000, 'Password Required');
      return;
    }
    if (policy.needsReason && !deleteItemReason.trim()) {
      emitToast('A reason is mandatory for items that are being prepared or are ready.', 'warning', 3000, 'Reason Required');
      return;
    }

    setDeletingItem(true);
    try {
      await softDeleteKotItem(deleteItemTarget.kot_item_id, {
        password: policy.needsPassword ? deleteItemPassword.trim() : undefined,
        reason: deleteItemReason.trim() || undefined,
        deleted_by: user?.name ?? user?.full_name ?? user?.username ?? 'captain',
      });
      emitToast('Item deleted successfully', 'success', 2500, 'Item Deleted');
      setOrders(prev => prev.map(order => ({
        ...order,
        items: order.items.map(i =>
          i.kot_item_id === deleteItemTarget.kot_item_id
            ? { ...i, kot_status: 'CANCELLED', status: 'CANCELLED' }
            : i
        ),
      })));
      setDeleteItemTarget(null);
    } catch (err: any) {
      emitToast(err?.message || 'Please try again.', 'error', 3000, 'Delete Failed');
    } finally {
      setDeletingItem(false);
    }
  };

  const filtered = orders.filter((o) => {
    if (filter === 'all') return true;
    return o.order_type === filter;
  });

  const dineInCount = orders.filter((o) => o.order_type === 'dine-in').length;
  const takeawayCount = orders.filter((o) => o.order_type === 'takeaway').length;
  const selfServiceCount = orders.filter((o) => o.order_type === 'delivery').length;

  const getTimeAgo = (dateStr: string) => {
    const mins = Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins} min ago`;
    return `${Math.floor(mins / 60)}h ${mins % 60}m ago`;
  };

  const isCancellable = (order: OngoingOrder) => {
    if (!order.items || order.items.length === 0) return false;
    const blocking = ['READY', 'SERVED'];
    return !order.items.some(i =>
      blocking.includes((i.kot_status || i.status || '').toUpperCase())
    );
  };

  const openCancelModal = (order: OngoingOrder) => {
    setCancelTarget(order);
    setCancelPassword('');
    setCancelReason('');
  };

  const handleCancelOrder = async () => {
    if (!cancelTarget) return;
    if (!cancelPassword.trim()) {
      emitToast('Enter the authorisation password to cancel this order.', 'warning', 3000, 'Password Required');
      return;
    }
    if (!cancelReason.trim()) {
      emitToast('A reason is required to cancel an order.', 'warning', 3000, 'Reason Required');
      return;
    }
    setCancelling(true);
    try {
      await cancelOrder(cancelTarget.order_id, {
        password: cancelPassword.trim(),
        reason: cancelReason.trim(),
        deleted_by: user?.name ?? user?.full_name ?? user?.username ?? null,
      });
      emitToast('Order cancelled successfully', 'success', 2500, 'Order Cancelled');
      setOrders(prev => prev.filter(o => o.order_id !== cancelTarget.order_id));
      setCancelTarget(null);
    } catch (err: any) {
      emitToast(err?.message || 'Failed to cancel order', 'error', 3000, 'Error');
    } finally {
      setCancelling(false);
    }
  };

  const isAllItemsDone = (order: OngoingOrder) => {
    if (!order.items || order.items.length === 0) return false;
    return order.items.every(
      (i) => {
        const itemStatus = (i.kot_status || i.status || '').toUpperCase();
        return itemStatus === 'SERVED' || itemStatus === 'CANCELLED';
      }
    );
  };

  const isReadyToClose = (order: OngoingOrder) => {
    const itemsDone = isAllItemsDone(order);
    return itemsDone && order.payment_status === 'PAID';
  };

  const handleCollectPayment = async (order: OngoingOrder) => {
    try {
      await markOrderAsPaid(order.order_id, order.total_amount);
      emitToast('Payment collected successfully', 'success', 2500, 'Payment Done');
      setOrders(prev => prev.map(o =>
        o.order_id === order.order_id ? { ...o, payment_status: 'PAID' } : o
      ));
      setPaymentOrder(null);
    } catch (err: any) {
      emitToast(err?.message || 'Failed to record payment', 'error', 3000, 'Error');
    }
  };

  const handleCloseOrder = async (orderId: number) => {
    try {
      await closeOrder(orderId);
      emitToast('Order closed successfully', 'success', 2500, 'Order Closed');
      setOrders((prev) => prev.filter((o) => o.order_id !== orderId));
    } catch (err: any) {
      emitToast(err?.message || 'Failed to close order', 'error', 3000, 'Error');
    }
  };

  const renderOrder = ({ item }: { item: OngoingOrder }) => {
    const isExpanded = expandedOrders.includes(item.order_id);
    const toggleExpand = (e: any) => {
      e.stopPropagation?.();
      setExpandedOrders(prev =>
        prev.includes(item.order_id)
          ? prev.filter(id => id !== item.order_id)
          : [...prev, item.order_id]
      );
    };
    const readyToClose = isReadyToClose(item);
    const isPaid = item.payment_status === 'PAID';
    const showPaymentBadge = true;
    const showCollectPayment = !isPaid;
    const canCancel = isCancellable(item);
    const hasReadyItem = item.order_type === 'dine-in' && item.items.some(
      i => (i.kot_status || i.status || '').toUpperCase() === 'READY'
    );

    return (
      <TouchableOpacity
        style={[styles.card, hasReadyItem && styles.readyCard]}
        activeOpacity={0.7}
        onPress={() => onEditOrder(item)}
      >
        {hasReadyItem && (
          <Animated.View style={[styles.readyBadge, { opacity: blinkAnim }]} pointerEvents="none">
            <Text style={styles.readyBadgeText}>Ready for captain</Text>
          </Animated.View>
        )}
        <View style={styles.cardHeader}>
          <View style={styles.cardLeft}>
            {item.order_type === 'dine-in' && !!item.table_number && (
              <Text style={styles.tableLabel}>
                Table {item.table_number}{item.order_sub_type ? ` (${item.order_sub_type})` : ''}
              </Text>
            )}
            <Text style={styles.orderId}>#{item.daily_order_number ?? item.order_id}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
            {showPaymentBadge && (
              <View style={[styles.statusTag, isPaid ? styles.statusReady : styles.statusPaymentPending]}>
                <Text style={[styles.statusText, isPaid ? styles.statusTextReady : styles.statusTextPaymentPending]}>
                  {isPaid ? 'Paid' : 'Unpaid'}
                </Text>
              </View>
            )}
            <View style={[styles.statusTag, readyToClose ? styles.statusReady : styles.statusProgress]}>
              <Text style={[styles.statusText, readyToClose ? styles.statusTextReady : styles.statusTextProgress]}>
                {readyToClose ? 'Ready to Close' : 'In Progress'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Clock size={12} color={COLORS.textSecondary} />
            <Text style={styles.metaText}>{getTimeAgo(item.created_at)}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaText}>{item.item_count} item{item.item_count === 1 ? '' : 's'}</Text>
          </View>
        </View>

        {/* Show/Hide Items button centered and styled as in image */}
        <View style={styles.itemsHeaderRow}>
          

          <TouchableOpacity onPress={toggleExpand} activeOpacity={0.7}>
            <Text style={styles.itemsToggleText}>
              {isExpanded ? 'Hide Items ' : 'Show Items '}
            </Text>
          </TouchableOpacity>
        </View> 

        {/* Expanded item list with colored dots and divider */}
        {isExpanded && item.items && item.items.length > 0 && (
          <View style={styles.itemListContainer}>
            <View style={styles.itemListTopBorder} />
            {item.items.map((orderItem, idx) => {
              const itemKotStatus = (orderItem.status || '').toUpperCase();
              const canDeleteItem = !!orderItem.kot_item_id && itemKotStatus !== 'SERVED' && itemKotStatus !== 'CANCELLED';
              const statusDisplay = getOrderStatusDisplay({ kitchenStatus: itemKotStatus });
              const dotColor = statusDisplay.borderColor;
              return (
                <View key={`${orderItem.item_id}_${idx}`} style={styles.itemRowCustom}>
                  <View style={[styles.itemDot, { backgroundColor: dotColor }]} />
                  <Text style={styles.itemNameCustom}>{orderItem.item_name}</Text>
                  <Text style={styles.itemQtyCustom}>×{orderItem.quantity}</Text>
                  <Text style={styles.itemPriceCustom}>₹{orderItem.price}</Text>
                  <View style={[styles.itemStatusBadge, { backgroundColor: statusDisplay.backgroundColor, borderColor: statusDisplay.borderColor }]}>
                    <Text style={[styles.itemStatusText, { color: statusDisplay.textColor }]}>{statusDisplay.label}</Text>
                  </View>
                  {canDeleteItem && (
                    <TouchableOpacity
                      style={styles.itemDeleteBtn}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      onPress={(e) => {
                        e.stopPropagation?.();
                        openItemDeleteModal(orderItem.kot_item_id!, orderItem.item_name, orderItem.quantity, itemKotStatus);
                      }}
                    >
                      <Trash2 size={15} color={COLORS.danger} />
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
          </View>
        )}


        {!!item.customer_name && (
          <Text style={styles.customerName}>{item.customer_name}</Text>
        )}

        <View style={styles.cardFooter}>
          <Text style={styles.totalAmount}>₹{item.total_amount}</Text>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            {showCollectPayment && (
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.collectPaymentBtn}
                onPress={(e) => {
                  e.stopPropagation?.();
                  setPaymentOrder(item);
                }}
              >
                <Text style={styles.collectPaymentText}>Collect Payment</Text>
              </TouchableOpacity>
            )}
            {canCancel && isManager && (
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.cancelOrderBtn}
                onPress={(e) => {
                  e.stopPropagation?.();
                  openCancelModal(item);
                }}
              >
                <Text style={styles.cancelOrderText}>Cancel Order</Text>
              </TouchableOpacity>
            )}
            {readyToClose ? (
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.closeOrderBtn}
                onPress={(e) => {
                  e.stopPropagation?.();
                  handleCloseOrder(item.order_id);
                }}
              >
                <Text style={styles.closeOrderText}>Close</Text>
              </TouchableOpacity>
            ) : (
              !showCollectPayment && !canCancel && <Text style={styles.editHint}>Tap to add items →</Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ChevronLeft size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ongoing Orders</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Filter tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterRow}>
        {([
          { key: 'all' as FilterType, label: 'All', count: orders.length },
          { key: 'dine-in' as FilterType, label: 'Dine-In', count: dineInCount },
          { key: 'takeaway' as FilterType, label: 'Takeaway', count: takeawayCount },
          { key: 'delivery' as FilterType, label: 'Self Service', count: selfServiceCount },
        ]).map((tab) => (
          <TouchableOpacity
            key={tab.key}
            activeOpacity={0.7}
            style={[styles.filterTab, filter === tab.key && styles.filterTabActive]}
            onPress={() => setFilter(tab.key)}
          >
            <Text style={[styles.filterText, filter === tab.key && styles.filterTextActive]}>
              {tab.label} ({tab.count})
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Order list */}
      {filtered.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>No ongoing orders</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.order_id.toString()}
          renderItem={renderOrder}
          contentContainerStyle={{ paddingBottom: 20 }}
          showsVerticalScrollIndicator={false}
        />
      )}

      {paymentOrder && (
        <PaymentModal
          visible={!!paymentOrder}
          orderId={paymentOrder.order_id}
          dailyOrderNumber={paymentOrder.daily_order_number}
          totalAmount={paymentOrder.total_amount}
          onConfirm={() => handleCollectPayment(paymentOrder)}
          onClose={() => setPaymentOrder(null)}
        />
      )}

      {/* ITEM DELETE MODAL */}
      <Modal
        visible={deleteItemTarget != null}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteItemTarget(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Delete Item</Text>
            <Text style={styles.modalSubtitle}>
              {deleteItemTarget?.item_name} × {deleteItemTarget?.quantity}
            </Text>
            <Text style={styles.modalBody}>Status: {deleteItemTarget?.kot_status}</Text>

            {deleteItemTarget && getDeletePolicy(deleteItemTarget.kot_status).needsPassword && (
              <>
                <Text style={styles.modalLabel}>Password *</Text>
                <TextInput
                  style={styles.modalInput}
                  secureTextEntry
                  placeholder="Enter authorisation password"
                  placeholderTextColor={COLORS.textSecondary}
                  value={deleteItemPassword}
                  onChangeText={setDeleteItemPassword}
                />
              </>
            )}

            <Text style={[styles.modalLabel, { marginTop: deleteItemTarget && getDeletePolicy(deleteItemTarget.kot_status).needsPassword ? 0 : 4 }]}>
              {deleteItemTarget && getDeletePolicy(deleteItemTarget.kot_status).needsReason ? 'Reason *' : 'Reason (optional)'}
            </Text>
            <TextInput
              style={[styles.modalInput, { height: 60, textAlignVertical: 'top' }]}
              multiline
              placeholder={deleteItemTarget && getDeletePolicy(deleteItemTarget.kot_status).needsReason ? 'Why is this item being deleted?' : 'Optional reason'}
              placeholderTextColor={COLORS.textSecondary}
              value={deleteItemReason}
              onChangeText={setDeleteItemReason}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalDismissBtn]}
                onPress={() => setDeleteItemTarget(null)}
              >
                <Text style={styles.modalDismissText}>Go Back</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalItemDeleteBtn, deletingItem && { opacity: 0.7 }]}
                disabled={deletingItem}
                onPress={confirmItemDelete}
              >
                {deletingItem
                  ? <ActivityIndicator size="small" color="#fff" />
                  : <Text style={styles.modalItemDeleteText}>Delete</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={!!cancelTarget}
        transparent
        animationType="fade"
        onRequestClose={() => setCancelTarget(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Cancel Order</Text>
            <Text style={styles.modalSubtitle}>
              Order #{cancelTarget?.daily_order_number ?? cancelTarget?.order_id}
            </Text>
            <Text style={styles.modalLabel}>Password *</Text>
            <TextInput
              style={styles.modalInput}
              secureTextEntry
              placeholder="Enter authorisation password"
              placeholderTextColor={COLORS.textSecondary}
              value={cancelPassword}
              onChangeText={setCancelPassword}
            />
            <Text style={styles.modalLabel}>Reason *</Text>
            <TextInput
              style={[styles.modalInput, { height: 60, textAlignVertical: 'top' }]}
              multiline
              placeholder="Why is this order being cancelled?"
              placeholderTextColor={COLORS.textSecondary}
              value={cancelReason}
              onChangeText={setCancelReason}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalDismissBtn]}
                onPress={() => setCancelTarget(null)}
              >
                <Text style={styles.modalDismissText}>Go Back</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalConfirmCancelBtn, cancelling && { opacity: 0.7 }]}
                disabled={cancelling}
                onPress={handleCancelOrder}
              >
                {cancelling
                  ? <ActivityIndicator size="small" color="#fff" />
                  : <Text style={styles.modalConfirmCancelText}>Cancel Order</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  showHideBtn: {
    alignSelf: 'center',
    marginVertical: 4,
    backgroundColor: 'transparent',
    borderWidth: 0,
    paddingVertical: 2,
    paddingHorizontal: 0,
  },
  showHideBtnText: {
    color: '#1976D2',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    letterSpacing: 0.1,
  },
  itemListContainer: {
    marginTop: 2,
    marginBottom: 4,
  },
  itemsHeaderRow: {
   alignItems: 'center',
    marginBottom: 6,
  },

  itemsDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    width: '100%',
    marginBottom: 4,
  },

  itemsToggleText: {
    fontSize: 14,
    color: '#1976D2',
    fontWeight: '400',
  },
  itemListDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: 4,
    marginHorizontal: 0,
  },
  itemRowCustom: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 0,
  },
  itemDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  itemNameCustom: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '500',
  },
  itemQtyCustom: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 8,
    minWidth: 32,
    textAlign: 'right',
  },
  itemPriceCustom: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
    minWidth: 48,
    textAlign: 'right',
  },
  itemDeleteBtn: {
    marginLeft: 6,
    padding: 2,
  },
  itemStatusBadge: {
    marginLeft: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 1,
  },
  itemStatusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.primaryDark,
    padding: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backBtn: {
    padding: 6,
    borderRadius: 12,
  },
  itemListTopBorder: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginBottom: 6,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  filterScroll: {
    flexGrow: 0,
    marginBottom: 16,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingRight: 4,
  },
  filterTab: {
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterTabActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterTextActive: {
    color: COLORS.textOnPrimary,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tableLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
  },
  orderId: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  statusTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusProgress: {
    backgroundColor: '#FFF8E1',
  },
  statusReady: {
    backgroundColor: '#E8F5E9',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statusTextProgress: {
    color: '#F9A825',
  },
  statusTextReady: {
    color: '#2E7D32',
  },
  statusPaymentPending: {
    backgroundColor: '#FDE8E8',
  },
  statusTextPaymentPending: {
    color: '#D45A87',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  customerName: {
    fontSize: 14,
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  closeOrderBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  closeOrderText: {
    color: COLORS.textOnPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  collectPaymentBtn: {
    backgroundColor: '#2E7D32',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  collectPaymentText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  editHint: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  cancelOrderBtn: {
    backgroundColor: '#B71C1C',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  cancelOrderText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 360,
    gap: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  modalSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  modalBody: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalDismissBtn: {
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalDismissText: {
    color: COLORS.textPrimary,
    fontWeight: '600',
    fontSize: 13,
  },
  modalConfirmCancelBtn: {
    backgroundColor: '#B71C1C',
  },
  modalConfirmCancelText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  modalItemDeleteBtn: {
    backgroundColor: COLORS.danger,
  },
  modalItemDeleteText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  modalLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.primaryDark,
  },

  readyCard: { borderWidth: 2, borderColor: '#FF6B35' },
  readyBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FF6B35',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 8,
  },
  readyBadgeText: { fontSize: 10, fontWeight: '800', color: '#fff', textTransform: 'uppercase', letterSpacing: 0.5 },
});
