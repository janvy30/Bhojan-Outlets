import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { ChevronLeft, Clock, CheckCircle } from 'lucide-react-native';
import { COLORS } from '../../../theme/colors';
import { fetchCompletedOrders, OngoingOrder } from '../services/orderService';

type FilterType = 'all' | 'dine-in' | 'takeaway' | 'delivery';

interface CompletedOrdersScreenProps {
  onBack: () => void;
  initialFilter?: 'dine-in' | 'takeaway' | 'delivery';
}

export default function CompletedOrdersScreen({
  onBack,
  initialFilter,
}: Readonly<CompletedOrdersScreenProps>) {
  const [orders, setOrders] = useState<OngoingOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>(initialFilter || 'all');
  const [expandedOrders, setExpandedOrders] = useState<number[]>([]);

  const loadOrders = async () => {
    try {
      const data = await fetchCompletedOrders();
      setOrders(data);
    } catch (e) {
      console.log('Error loading completed orders', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 30000);
    return () => clearInterval(interval);
  }, []);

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

  const renderOrder = ({ item }: { item: OngoingOrder }) => {
    const isExpanded = expandedOrders.includes(item.order_id);
    const toggleExpand = () => {
      setExpandedOrders((prev) =>
        prev.includes(item.order_id)
          ? prev.filter((id) => id !== item.order_id)
          : [...prev, item.order_id],
      );
    };
    const showPaymentBadge = true;
    const isPaid = item.payment_status === 'PAID';

    return (
      <View style={styles.card}>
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
              <View style={[styles.statusTag, isPaid ? styles.statusPaid : styles.statusUnpaid]}>
                <Text style={[styles.statusText, isPaid ? styles.statusTextPaid : styles.statusTextUnpaid]}>
                  {isPaid ? 'Paid' : 'Unpaid'}
                </Text>
              </View>
            )}
            <View style={[styles.statusTag, styles.statusClosed]}>
              <Text style={[styles.statusText, styles.statusTextClosed]}>Closed</Text>
            </View>
          </View>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Clock size={12} color={COLORS.textSecondary} />
            <Text style={styles.metaText}>{getTimeAgo(item.created_at)}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaText}>
              {item.item_count} item{item.item_count === 1 ? '' : 's'}
            </Text>
          </View>
        </View>

        <View style={styles.itemsHeaderRow}>
          <TouchableOpacity onPress={toggleExpand} activeOpacity={0.7}>
            <Text style={styles.itemsToggleText}>
              {isExpanded ? 'Hide Items' : 'Show Items'}
            </Text>
          </TouchableOpacity>
        </View>

        {isExpanded && item.items && item.items.length > 0 && (
          <View style={styles.itemListContainer}>
            <View style={styles.itemListTopBorder} />
            {item.items.map((orderItem, idx) => (
              <View key={`${orderItem.item_id}_${idx}`} style={styles.itemRowCustom}>
                <View style={[styles.itemDot, { backgroundColor: '#43A047' }]} />
                <Text style={styles.itemNameCustom}>{orderItem.item_name}</Text>
                <Text style={styles.itemQtyCustom}>×{orderItem.quantity}</Text>
                <Text style={styles.itemPriceCustom}>₹{orderItem.price}</Text>
              </View>
            ))}
          </View>
        )}

        {!!item.customer_name && (
          <Text style={styles.customerName}>{item.customer_name}</Text>
        )}

        <View style={styles.cardFooter}>
          <Text style={styles.totalAmount}>₹{item.total_amount}</Text>
          <View style={styles.closedBadge}>
            <CheckCircle size={14} color='#2E7D32' />
            <Text style={styles.closedBadgeText}>Order Closed</Text>
          </View>
        </View>
      </View>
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
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ChevronLeft size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Completed Orders</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterRow}
      >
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
              {tab.label}
            </Text>
            <View style={[styles.filterCount, filter === tab.key && styles.filterCountActive]}>
              <Text style={[styles.filterCountText, filter === tab.key && styles.filterCountTextActive]}>
                {tab.count}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {filtered.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>No completed orders</Text>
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
    </View>
  );
}

const styles = StyleSheet.create({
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 5,
  },
  filterTabActive: {
    backgroundColor: '#2E7D32',
    borderColor: '#2E7D32',
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  filterCount: {
    backgroundColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  filterCountActive: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  filterCountText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  filterCountTextActive: {
    color: '#FFFFFF',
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
  statusClosed: {
    backgroundColor: '#E8F5E9',
  },
  statusTextClosed: {
    color: '#2E7D32',
    fontSize: 11,
    fontWeight: '700',
  },
  statusPaid: {
    backgroundColor: '#E8F5E9',
  },
  statusTextPaid: {
    color: '#2E7D32',
    fontSize: 11,
    fontWeight: '700',
  },
  statusUnpaid: {
    backgroundColor: '#FDE8E8',
  },
  statusTextUnpaid: {
    color: '#D45A87',
    fontSize: 11,
    fontWeight: '700',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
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
  itemsHeaderRow: {
    alignItems: 'center',
    marginBottom: 6,
  },
  itemsToggleText: {
    fontSize: 14,
    color: '#1976D2',
    fontWeight: '400',
  },
  itemListContainer: {
    marginTop: 2,
    marginBottom: 4,
  },
  itemListTopBorder: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginBottom: 6,
  },
  itemRowCustom: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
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
  closedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  closedBadgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2E7D32',
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
});
