/**
 * OrderScreen.js - Order Management Screen
 * 
 * This screen displays:
 * - Customer information form (name and phone)
 * - Search functionality for menu items
 * - Category-based menu filtering
 * - Menu item cards with add/remove functionality
 * - Shopping cart summary with total calculation
 * 
 * Features:
 * - Real-time cart updates
 * - Category-based menu filtering
 * - Search across menu items
 * - Total price calculation
 */

import React, { useState, useMemo, useEffect } from 'react';
import { useWindowDimensions } from 'react-native';
import { View, Text, TextInput, FlatList, StyleSheet, TouchableOpacity, Pressable, ScrollView, Modal, ActivityIndicator } from 'react-native';
import { ChevronLeft, Search, User, Phone, Trash2, Users, Clock, ChevronDown } from 'lucide-react-native';
import { MenuItem } from '../../../../data/mockData';
import { fetchMenuItems, ApiMenuItem } from '../services/menuService';
import MenuItemCard from '../components/MenuItemCard';
import CategoryTabs from '../components/CategoryTabs';
import OrderPreviewModal from '../components/OrderPreviewModal';
import PaymentModal from '../components/PaymentModal';
import { COLORS } from '../../../theme/colors';
import { emitToast } from '../../../utils/toast';
import { getOrderStatusDisplay } from '../../../utils/orderStatus';
import { markOrderAsPaid, lookupCustomerByMobile, cancelOrder } from '../services/orderService';
import type { LastOrder } from '../services/orderService';
import BASE_URL from '../../../config/api';
import { useAuth } from '../../../context/AuthContext';

interface CustomerInfo {
  name: string;
  phone: string;
}

interface CartItem {
  item: MenuItem;
  qty: number;
  cooking_note?: string;
  delay_minutes?: number;
  locked?: boolean;
  kot_status?: string;
  order_item_id?: number;
}

interface OrderScreenProps {
  onSubmit?: (payload: { cart: CartItem[]; customer: CustomerInfo; table: string }) => void;
  onBack?: () => void;
  onGoToTables?: (section?: string) => void;
  onCancelOrder?: () => void;
  tableNumber: number | null;
  tableName?: string;
  tableSection?: string | null;
  orderType?: 'dine-in' | 'takeaway' | 'delivery';
  prefilledCustomer?: { name: string; phone: string; customer_id?: number | string | null } | null;
  existingOrder?: {
    order_id: number;
    daily_order_number?: number;
    order_sub_type?: string | null;
    payment_status?: 'PENDING' | 'PAID';
    items: Array<{
      item_id: string;
      item_name: string;
      price: number;
      quantity: number;
      cooking_note?: string;
      wait_time_minutes?: number;
      status?: string;
      kot_status?: string;
    }>;
    customer_name?: string | null;
    customer_mobile?: string | null;
  } | null;
}

interface TableType {
  id: number;
  table_number: number;
  status: string;
  capacity: number;
  section?: string | null;
  client_id: number | null;
  outlet_id: number | null;
}

const formatLastOrderDate = (dateStr: string): string => {
  try {
    const d = new Date(dateStr);
    return `${d.getDate()} ${d.toLocaleString('default', { month: 'short' })}`;
  } catch {
    return '';
  }
};

const toCartMenuItem = (itemId: string, name: string, price: number, menuItems: MenuItem[] = []): MenuItem => {
  const fromMenu = menuItems.find((m) => m.id === String(itemId));
  if (fromMenu) return fromMenu;

  return {
    id: String(itemId),
    name,
    price,
    category: 'Recommended',
    type: 'veg',
    image: '',
    addOns: [],
  };
};

export default function OrderScreen({ onSubmit, onBack = () => {}, onGoToTables, onCancelOrder, tableNumber, tableName = 'Table 5', tableSection, orderType, prefilledCustomer, existingOrder }: Readonly<OrderScreenProps>) {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const isWide = screenWidth >= 768;
  const { user } = useAuth();

  // State Management:
  //const [cart, setCart] = useState<CartItem[]>([]); // Items added to cart
  const [existingItems, setExistingItems] = useState<CartItem[]>([]);
  const [newItems, setNewItems] = useState<CartItem[]>([]);
  const [existingOrderId, setExistingOrderId] = useState<number | null>(null);
  const [search, setSearch] = useState(''); // Search query
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(''); // Active category tab
  const [customer, setCustomer] = useState<CustomerInfo>({ name: '', phone: '' }); // Customer details
  const [lookingUpCustomer, setLookingUpCustomer] = useState(false);
  const [customerId, setCustomerId] = useState<number | string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [tables, setTables] = useState<TableType[]>([]);
  const [selectedTable, setSelectedTable] = useState<number | null>(tableNumber || null);
  const [showTableList, setShowTableList] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showTotal, setShowTotal] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const isAppend = isLocked && !!existingOrderId;
  const [orderTypeOverride, setOrderTypeOverride] = useState< 'dine-in' | 'takeaway' | 'delivery' | null>(null);
  const [showOrderTypeList, setShowOrderTypeList] = useState(false);

  const [orderSubType, setOrderSubType] = useState<string | null>(null);
  const [showSubTypeList, setShowSubTypeList] = useState(false);

  const [paymentStatus, setPaymentStatus] = useState<'PENDING' | 'PAID'>('PENDING');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [dailyOrderNumber, setDailyOrderNumber] = useState<number | undefined>(undefined);
  const [showCancelOrderModal, setShowCancelOrderModal] = useState(false);
  const [cancellingOrder, setCancellingOrder] = useState(false);
  const [cancelPassword, setCancelPassword] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [lastOrder, setLastOrder] = useState<LastOrder | null>(null);
  const [showLastOrder, setShowLastOrder] = useState(false);

  const effectiveOrderType = orderTypeOverride || orderType || 'takeaway';

  const mergedCart = useMemo(() => {
      return [...existingItems, ...newItems];
    }, [existingItems, newItems]);
 
  // Normalize and apply loaded order data to component state
  const applyLoadedOrder = (data: any) => {
    if (!data) {
      setExistingItems([]);
      setNewItems([]);
      setExistingOrderId(null);
      setIsLocked(false);
      setOrderSubType(null);
      setPaymentStatus('PENDING');
      setDailyOrderNumber(undefined);
      setCustomer({ name: '', phone: '' });
      setCustomerId(null);
      return;
    }

    const items = data.items ?? data.order_items ?? [];
    const formattedCart = items.map((i: any) => ({
      item: {
        ...toCartMenuItem(
          String(i.item_id ?? i.itemId ?? i.id ?? (i.item && i.item.id) ?? ''),
          i.item_name ?? i.name ?? (i.item && i.item.name) ?? '',
          Number(i.price ?? i.item_price ?? (i.item && i.item.price) ?? 0),
          menuItems
        ),
      },
      qty: Number(i.quantity ?? i.qty ?? 0),
      cooking_note: i.cooking_note ?? i.cookingNote ?? '',
      delay_minutes: i.wait_time_minutes ?? i.waitTimeMinutes ?? 0,
      kot_status: i.kot_status ?? i.kotStatus ?? i.status ?? undefined,
      order_item_id: i.order_item_id ?? i.order_itemId ?? i.id ?? undefined,
    }));

    setExistingItems(formattedCart);
    setNewItems([]);
    setExistingOrderId(data.order_id ?? data.id ?? data.orderId ?? null);
    setIsLocked(true);
    if (data.order_sub_type ?? data.orderSubType) setOrderSubType(data.order_sub_type ?? data.orderSubType ?? null);
    setPaymentStatus(data.payment_status ?? data.paymentStatus ?? 'PENDING');
    setDailyOrderNumber(data.daily_order_number ?? data.dailyOrderNumber ?? undefined);

    const custName = data.customer_name ?? data.customer?.name ?? data.customerName ?? null;
    const custMobile = data.customer_mobile ?? data.customer?.mobile ?? data.customerMobile ?? null;
    const custId = data.customer_id ?? data.customer?.customer_id ?? data.customerId ?? null;
    if (custName || custMobile) setCustomer({ name: custName ?? '', phone: custMobile ?? '' });
    setCustomerId(custId ?? null);
  };
 
  // Unified transition handler: handles changes coming from table, section or order-type
  const processTableTransition = async (newTableId: number | null) => {
    const prevTable = tables.find(t => t.id === selectedTable) || null;
    const prevStatus = prevTable?.status || null;
    const newTable = newTableId !== null ? tables.find(t => t.id === newTableId) || null : null;
    const newStatus = newTable?.status || null;

    // Vacant -> Vacant : keep cart
    if (prevStatus !== 'occupied' && newStatus !== 'occupied') {
      setSelectedTable(newTableId);
      if (newTable?.section) setOrderSubType(newTable.section);
      setIsLocked(false);
      setShowTableList(false);
      return;
    }

    // New is occupied -> load order from server
    if (newStatus === 'occupied') {
      setSelectedTable(newTableId);
      if (newTable?.section) setOrderSubType(newTable.section);
      try {
        const data = await fetchOrderByTable(newTableId as number);
        if (data) {
          applyLoadedOrder(data);
        } else {
          setExistingItems([]);
          setNewItems([]);
          setExistingOrderId(null);
          setIsLocked(true);
        }
      } catch (e) {
        console.log('Error fetching order', e);
      } finally {
        setShowTableList(false);
      }
      return;
    }

    // Occupied -> Vacant : clear cart and related order metadata
    if (prevStatus === 'occupied' && newStatus !== 'occupied') {
      setSelectedTable(newTableId);
      if (newTable?.section) setOrderSubType(newTable.section);
      setExistingItems([]);
      setNewItems([]);
      setExistingOrderId(null);
      setIsLocked(false);
      // Clear customer details when vacating an occupied table
      setCustomer({ name: '', phone: '' });
      setCustomerId(null);
      setPaymentStatus('PENDING');
      setDailyOrderNumber(undefined);
      setShowTableList(false);
      return;
    }

    // fallback: just set selection
    setSelectedTable(newTableId);
    if (newTable?.section) setOrderSubType(newTable.section);
    setShowTableList(false);
  };

  const handleTableChange = async (table: TableType) => {
    await processTableTransition(table.id);
  };

  const handleOrderTypeChange = async (newType: 'dine-in' | 'takeaway' | 'delivery' | null) => {
    setOrderTypeOverride(newType as any);
    // if moving away from dine-in, there will be no table selected
    const newTableId = newType === 'dine-in' ? selectedTable : null;
    await processTableTransition(newTableId);
    setShowOrderTypeList(false);
  };

  const handleSubTypeChange = async (newSubType: string) => {
    // keep the table only if it belongs to the same section
    const current = selectedTable ? tables.find(t => t.id === selectedTable) : null;
    const currentSection = (current?.section?.trim() || 'General');
    const normalizedNew = (newSubType?.trim() || 'General');
    const newTableId = current && currentSection === normalizedNew ? selectedTable : null;

    setOrderSubType(newSubType);
    await processTableTransition(newTableId);
    setShowSubTypeList(false);
  };


  useEffect(() => {
    fetchTables();
  }, []);

  useEffect(() => {
    loadMenu();
  }, [effectiveOrderType]);

  const loadMenu = async () => {
    try {
      const data = await fetchMenuItems(effectiveOrderType);
      const normalizeType = (raw?: string) => {
        if (!raw) return 'veg';
        const r = raw.toString().toLowerCase().trim();
        if (r.includes('non')) return 'non-veg';
        if (r.includes('vegan')) return 'vegan';
        if (r.includes('veg')) return 'veg';
        return 'veg';
      };
      const mapped: MenuItem[] = data.map((m: ApiMenuItem) => ({
        id: String(m.id),
        name: m.name,
        price: Number(m.price),
        category: m.category_name,
        type: normalizeType(m.veg_type),
        image: m.image_uris?.[0] || m.image || '',
        addOns: m.add_ons?.map(a => ({ id: String(a.id), name: a.name, price: a.price })) || [],
      }));
      setMenuItems(mapped);
      const cats = [...new Set(mapped.map(m => m.category))];
      setCategories(cats);
      setSelectedCategory(prev => prev || cats[0] || '');
    } catch (err) {
      console.error('Error fetching menu:', err);
    }
  };

  // Pre-load order from OngoingOrdersScreen (re-applies when menuItems are ready)
  useEffect(() => {
    if (existingOrder) applyLoadedOrder(existingOrder);
  }, [existingOrder, menuItems]);

  // Pre-fill customer details when arriving from Waitlist (new order, no existingOrder)
  useEffect(() => {
    if (!prefilledCustomer || existingOrder) return;
    setCustomer({ name: prefilledCustomer.name || '', phone: prefilledCustomer.phone || '' });
    if (prefilledCustomer.customer_id != null) setCustomerId(prefilledCustomer.customer_id);
  }, []);
  
  useEffect(() => {
      const loadExistingOrder = async () => {
        if (orderType !== 'dine-in' || !tableNumber || tables.length === 0) return;

        const table = tables.find(t => t.id === tableNumber);

        if (table?.status === 'occupied') {
          const data = await fetchOrderByTable(tableNumber);
          if (data) applyLoadedOrder(data);
        }
      };

      loadExistingOrder();
    }, [tableNumber, tables, menuItems]);

  const fetchTables = async () => {
    try {
      const response = await fetch(`${BASE_URL}/tables`);
      const data = await response.json();
      setTables(data);
    } catch (err) {
      console.error('Error fetching tables:', err);
    }
  };
  const fetchOrderByTable = async (tableId: number) => {
  try {
    const res = await fetch(`${BASE_URL}/orders/table/${tableId}`);
    return await res.json();
  } catch (e) {
    console.log('Error fetching order', e);
    return null;
  }
};

  const markItemServed = async (orderItemId: number) => {
    if (!existingOrderId) return;
    setExistingItems(prev =>
      prev.map(ci =>
        ci.order_item_id === orderItemId ? { ...ci, kot_status: 'SERVED' } : ci
      )
    );
    try {
      const res = await fetch(
        `${BASE_URL}/orders/${existingOrderId}/items/${orderItemId}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'SERVED' }),
        }
      );
      if (!res.ok) {
        setExistingItems(prev =>
          prev.map(ci =>
            ci.order_item_id === orderItemId ? { ...ci, kot_status: 'READY' } : ci
          )
        );
        emitToast('Failed to mark item as served', 'error', 3000, 'Update Failed');
      } else {
        emitToast('Item marked as served', 'success');
      }
    } catch {
      setExistingItems(prev =>
        prev.map(ci =>
          ci.order_item_id === orderItemId ? { ...ci, kot_status: 'READY' } : ci
        )
      );
      emitToast('Network error. Please try again.', 'error', 3000, 'Network Error');
    }
  };

  useEffect(() => {
    if (orderType !== 'dine-in') {  
      setSelectedTable(null);
      setShowTableList(false);
    }
  }, [orderType]);

  useEffect(() => {
    if (tableNumber) setSelectedTable(tableNumber);
  }, [tableNumber]);

  useEffect(() => {
    if (tableSection) setOrderSubType(tableSection);
  }, [tableSection]);

  // Auto-populate section from the selected table when tables finish loading
  useEffect(() => {
    if (!orderSubType && selectedTable && tables.length > 0) {
      const t = tables.find(t => t.id === selectedTable);
      const section = t?.section?.trim() || (t ? 'General' : null);
      if (section) setOrderSubType(section);
    }
  }, [tables, selectedTable]);

  useEffect(() => {
    if (effectiveOrderType !== 'dine-in') {
      setSelectedTable(null);
      setShowTableList(false);
      setOrderSubType(null);
      setShowSubTypeList(false);
    }
  }, [effectiveOrderType]);

  useEffect(() => {
    if (customer.phone.length !== 10) {
      setCustomerId(null);
      setLastOrder(null);
      setShowLastOrder(false);
      return;
    }
    let cancelled = false;
    setLookingUpCustomer(true);
    setLastOrder(null);
    setShowLastOrder(false);
    lookupCustomerByMobile(customer.phone)
      .then((result) => {
        if (!cancelled) {
          if (result?.name) setCustomer((prev) => ({ ...prev, name: result.name }));
          setCustomerId(result?.customer_id ?? null);
          const lo = result?.last_order ?? null;
          setLastOrder(lo);
          if (lo) setShowLastOrder(true);
        }
      })
      .finally(() => { if (!cancelled) setLookingUpCustomer(false); });
    return () => { cancelled = true; };
  }, [customer.phone]);

 const handleSubmit = async () => {

    const itemsToSend = isAppend ? newItems : mergedCart;

    if (itemsToSend.length === 0) {
      emitToast('Please add items to continue', 'warning', 2500, 'Empty Cart');
      return;
    }
    if (customer.phone && customer.phone.length !== 10) {
      emitToast('Please enter a valid 10-digit mobile number.', 'warning', 3000, 'Invalid Mobile');
      return;
    }
    try {
      setSubmitting(true);

      const url = isAppend
        ? `${BASE_URL}/orders/${existingOrderId}/items`
        : `${BASE_URL}/orders`;

      const payload = isAppend
        ? {
            captain_id: user?.id ?? null,
            captain_name: user?.name ?? user?.full_name ?? user?.username ?? null,
            items: newItems.map(c => ({
              item_id: c.item.id,
              quantity: c.qty,
              price: c.item.price,
              cooking_note: c.cooking_note || null,
              wait_time_minutes: c.delay_minutes || 0
            }))
          }
        : {
            client_id: "550e8400-e29b-41d4-a716-446655440000",
            outlet_id: "650e8400-e29b-41d4-a716-446655440001",
            captain_id: user?.id ?? null,
            captain_name: user?.name ?? user?.full_name ?? user?.username ?? null,
            order_type: effectiveOrderType,
            order_sub_type: effectiveOrderType === 'dine-in' ? (orderSubType || null) : null,
            total_amount: total,
            table_id: effectiveOrderType  === 'dine-in' ? selectedTable : null,
            items: mergedCart.map(c => ({
              item_id: c.item.id,
              quantity: c.qty,
              price: c.item.price,
              cooking_note: c.cooking_note || null,
              wait_time_minutes: c.delay_minutes || 0
            })),
            customer: {
              customer_id: customerId ?? null,
              name: customer.name || null,
              mobile: customer.phone || null,
            }
          };

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      emitToast(
        isAppend ? 'Items added to order' : 'Order placed successfully',
        'success',
        2500,
        isAppend ? 'Order Updated' : 'Order Placed'
      );

      if (isAppend) {
        setExistingItems(prev => [...prev, ...newItems]);
        setNewItems([]);
      } else {
        // Move submitted items to existingItems so the cart stays visible
        const submittedItems = mergedCart.map(c => ({
          ...c,
          kot_status: undefined,
        }));
        setExistingItems(submittedItems);
        setNewItems([]);
        const orderId = data?.order_id ?? data?.id ?? null;
        if (orderId) {
          setExistingOrderId(orderId);
          setIsLocked(true);
        }
        if (data?.daily_order_number) {
          setDailyOrderNumber(data.daily_order_number);
        }
      }

      await fetchTables();

    } catch (error: any) {
      emitToast(error?.message || 'Submission failed', 'error', 3000, 'Error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCollectPayment = async () => {
    if (!existingOrderId) return;
    try {
      await markOrderAsPaid(existingOrderId, total);
      setPaymentStatus('PAID');
      setShowPaymentModal(false);
      emitToast('Payment collected successfully', 'success', 2500, 'Payment Done');
    } catch (err: any) {
      emitToast(err?.message || 'Failed to record payment', 'error', 3000, 'Error');
    }
  };

  const showCollectPaymentBtn = existingOrderId && paymentStatus !== 'PAID';

  const isCancellableOrder = !!existingOrderId && mergedCart.length > 0 &&
    !mergedCart.some(ci => {
      const s = (ci.kot_status || '').toUpperCase();
      return s === 'READY' || s === 'SERVED';
    });
  const isManager = (user?.role ?? user?.role_name ?? '').toLowerCase().trim() === 'manager';

  const openCancelOrderModal = () => {
    setCancelPassword('');
    setCancelReason('');
    setShowCancelOrderModal(true);
  };

  const handleCancelOrder = async () => {
    if (!existingOrderId) return;
    if (!cancelPassword.trim()) {
      emitToast('Enter the authorisation password to cancel this order.', 'warning', 3000, 'Password Required');
      return;
    }
    if (!cancelReason.trim()) {
      emitToast('A reason is required to cancel an order.', 'warning', 3000, 'Reason Required');
      return;
    }
    setCancellingOrder(true);
    try {
      await cancelOrder(existingOrderId, {
        password: cancelPassword.trim(),
        reason: cancelReason.trim(),
        deleted_by: user?.name ?? user?.full_name ?? user?.username ?? null,
      });
      setShowCancelOrderModal(false);
      onCancelOrder?.();
    } catch (err: any) {
      emitToast(err?.message || 'Failed to cancel order', 'error', 3000, 'Error');
    } finally {
      setCancellingOrder(false);
    }
  };

  const handleAddAllFromLastOrder = () => {
    if (!lastOrder) return;
    const toAdd = lastOrder.items.flatMap(lo => {
      const menuItem = menuItems.find(m => m.id === String(lo.item_id));
      if (!menuItem || newItems.some(c => c.item.id === menuItem.id)) return [];
      return [{ item: menuItem, qty: lo.quantity, cooking_note: '' as string, delay_minutes: 0 }];
    });
    if (toAdd.length === 0) return;
    setNewItems(prev => [...prev, ...toAdd]);
    emitToast(`${toAdd.length} item${toAdd.length > 1 ? 's' : ''} added to cart`, 'success', 2000);
  };

  /**
   * Update cart with item quantity changes
   * @param {MenuItem} item - Menu item to add/remove
   * @param {number} delta - Change in quantity (+1 for add, -1 for remove)
   * 
   * Logic:
   * - If item exists in cart: update its quantity
   * - If quantity becomes 0: remove from cart
   * - If item doesn't exist and delta > 0: add new item with qty 1
   */
  const updateCart = (item: MenuItem, delta: number) => {
      setNewItems(prev => {
        const idx = prev.findIndex(p => p.item.id === item.id);

        if (idx >= 0) {
          const updated = [...prev];
          const newQty = updated[idx].qty + delta;

          if (newQty <= 0) return updated.filter((_, i) => i !== idx);

          updated[idx].qty = newQty;
          return updated;
        }

        if (delta > 0) {
          return [...prev, { item, qty: 1, cooking_note: '', delay_minutes: 0 }];
        }

        return prev;
      });
    };

  /**
   * Filter menu items by:
   * 1. Selected category
   * 2. Search query (case-insensitive name match)
   */
  const filteredMenu = menuItems.filter(i =>
    i.category === selectedCategory &&
    i.name.toLowerCase().includes(search.toLowerCase())
  );

  /**
   * Calculate total order amount
   * Memoized to prevent recalculation on every render
   */
  const total = useMemo(() => {
    return mergedCart.reduce((sum, c) => sum + c.qty * c.item.price, 0);
  }, [mergedCart]);

  const updateNewItemNote = (itemId: string, text: string) => {
    setNewItems(prev => prev.map(item => (
      item.item.id === itemId ? { ...item, cooking_note: text } : item
    )));
  };

  const updateNewItemDelay = (itemId: string, text: string) => {
    const value = Number.parseInt(text, 10) || 0;
    setNewItems(prev => prev.map(item => (
      item.item.id === itemId ? { ...item, delay_minutes: value } : item
    )));
  };

  const ORDER_TYPE_LABELS: Record<string, string> = { 'dine-in': 'Dine-In', 'delivery': 'Self Service', 'takeaway': 'Takeaway' };
  const orderTypeLabel = ORDER_TYPE_LABELS[effectiveOrderType] || 'Takeaway';
  const subTypeLabel = orderSubType || 'Section';
  const sectionOptions = [...new Set(tables.map(t => (t as any).section?.trim() || 'General'))] as string[];
  const selectedTableObj = tables.find(t => t.id === selectedTable);

  return (
    <Pressable
        style={{ flex: 1 }}
        onPress={() => {
          setShowOrderTypeList(false);
          setShowTableList(false);
          setShowSubTypeList(false);
        }}
      >
    <View style={styles.container}>

      {/* ── Full-page scrollable list: header scrolls away, menu items below ── */}
      <FlatList
        data={filteredMenu}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={true}
        style={styles.menuList}
        contentContainerStyle={{ paddingBottom: 8 }}
        ListHeaderComponent={
          <View>
            {/* HEADER */}
            <View style={styles.header}>
              <TouchableOpacity style={styles.backButton} onPress={onBack}>
                <ChevronLeft size={24} color={COLORS.textPrimary} />
              </TouchableOpacity>

              <Text style={styles.headerTitle}>Order</Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="always"
                style={{ flexShrink: 1 }}
                contentContainerStyle={{ flexDirection: 'row', alignItems: 'center' }}
              >
                {/* Order Type */}
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={[styles.tablePill, { marginRight: 8 }]}
                  onPress={() => {
                    setShowOrderTypeList(prev => !prev);
                    setShowTableList(false);
                    setShowSubTypeList(false);
                  }}
                >
                  <Text style={styles.tableText}>{orderTypeLabel}</Text>
                </TouchableOpacity>

                {/* Section sub-type for Dine-In */}
                {effectiveOrderType === 'dine-in' && (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    style={[styles.tablePill, { marginRight: 8 }]}
                    onPress={() => {
                      setShowSubTypeList(prev => !prev);
                      setShowOrderTypeList(false);
                      setShowTableList(false);
                    }}
                  >
                    <Text style={styles.tableText}>{subTypeLabel}</Text>
                  </TouchableOpacity>
                )}

                {/* Table */}
                {effectiveOrderType === 'dine-in' && (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    style={styles.tablePill}
                    onPress={() => {
                      setShowTableList(prev => !prev);
                      setShowOrderTypeList(false);
                      setShowSubTypeList(false);
                    }}
                  >
                    <Text style={styles.tableText}>
                      {selectedTableObj ? `Table ${selectedTableObj.table_number}` : 'Select'}
                    </Text>
                  </TouchableOpacity>
                )}
              </ScrollView>
            </View>

            {/* CUSTOMER INFORMATION */}
            <View style={styles.customerContainer}>
              <Text style={styles.fieldLabel}>Customer Name</Text>
              <View style={styles.inputRow}>
                <User size={18} color={COLORS.textSecondary} style={styles.inputIcon} />
                <TextInput
                  placeholder="Ravi Kumar"
                  placeholderTextColor={COLORS.textSecondary}
                  style={styles.customerInput}
                  value={customer.name}
                  onChangeText={(text) => setCustomer({ ...customer, name: text })}
                />
              </View>

              <Text style={styles.fieldLabel}>Mobile Number</Text>
              <View style={styles.inputRow}>
                <Phone size={18} color={COLORS.textSecondary} style={styles.inputIcon} />
                <TextInput
                  placeholder="Enter 10-digit mobile number"
                  placeholderTextColor={COLORS.textSecondary}
                  keyboardType="numeric"
                  maxLength={10}
                  style={styles.customerInput}
                  value={customer.phone}
                  onChangeText={(text) => {
                    const cleaned = text.replace(/\D/g, '');
                    setCustomer({ ...customer, phone: cleaned });
                  }}
                />
                {lookingUpCustomer && (
                  <Text style={{ fontSize: 11, color: COLORS.textSecondary, paddingRight: 8 }}>
                    Looking up...
                  </Text>
                )}
              </View>
            </View>

            {/* LAST ORDER RECOMMENDATION */}
            {lastOrder && (
              <View style={styles.lastOrderCard}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={styles.lastOrderHeader}
                  onPress={() => setShowLastOrder(prev => !prev)}
                >
                  <Clock size={13} color={COLORS.primary} />
                  <Text style={styles.lastOrderTitle}>Last Order</Text>
                  <Text style={styles.lastOrderMeta}>
                    {formatLastOrderDate(lastOrder.created_at)}  ·  ₹ {lastOrder.total_amount}
                  </Text>
                  <ChevronDown
                    size={15}
                    color={COLORS.textSecondary}
                    style={{ transform: [{ rotate: showLastOrder ? '180deg' : '0deg' }] }}
                  />
                </TouchableOpacity>

                {showLastOrder && (
                  <>
                    {lastOrder.items.map((lo) => {
                      const menuItem = menuItems.find(m => m.id === String(lo.item_id));
                      const available = !!menuItem;
                      return (
                        <TouchableOpacity
                          key={String(lo.item_id)}
                          activeOpacity={available ? 0.7 : 1}
                          disabled={!available}
                          onPress={() => available && updateCart(menuItem!, 1)}
                          style={[styles.lastOrderItemRow, !available && { opacity: 0.4 }]}
                        >
                          <Text style={[styles.lastOrderItemName, !available && { textDecorationLine: 'line-through' }]}>
                            {lo.item_name}
                          </Text>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Text style={styles.lastOrderItemDetail}>×{lo.quantity}  ₹{lo.price}</Text>
                            {!available ? (
                              <Text style={styles.unavailableChip}>unavailable</Text>
                            ) : (
                              <Text style={styles.lastOrderAddHint}>+ Add</Text>
                            )}
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                    {lastOrder.items.some(lo => menuItems.some(m => m.id === String(lo.item_id))) && (
                      <TouchableOpacity
                        activeOpacity={0.7}
                        style={styles.addAllBtn}
                        onPress={handleAddAllFromLastOrder}
                      >
                        <Text style={styles.addAllBtnText}>+ Add All to Cart</Text>
                      </TouchableOpacity>
                    )}
                  </>
                )}
              </View>
            )}

            {/* SEARCH BAR */}
            <View style={styles.searchContainer}>
              <Search size={18} color={COLORS.textSecondary} style={styles.searchIcon} />
              <TextInput
                placeholder="Search menu..."
                placeholderTextColor={COLORS.textSecondary}
                value={search}
                onChangeText={setSearch}
                style={styles.search}
              />
            </View>

            {/* CATEGORY TABS */}
            <CategoryTabs
              categories={categories}
              selected={selectedCategory}
              onSelect={setSelectedCategory}
            />
          </View>
        }
        renderItem={({ item }) => {
          const cartItem = isLocked
            ? newItems.find(c => c.item.id === item.id)
            : mergedCart.find(c => c.item.id === item.id);
          const qty = cartItem ? cartItem.qty : 0;
          return (
            <MenuItemCard
              item={item}
              qty={qty}
              onAdd={() => updateCart(item, 1)}
              onRemove={() => updateCart(item, -1)}
              editable={true}
            />
          );
        }}
      />
      {showOrderTypeList && (
          <View style={[styles.tableDropdown, { right: 110 }]}>

            <TouchableOpacity activeOpacity={0.7}
              style={styles.dropdownItem}
              onPress={() => { handleOrderTypeChange('dine-in'); }}
            >
              <Text style={styles.dropdownText}>Dine-In</Text>
            </TouchableOpacity>

            <TouchableOpacity activeOpacity={0.7}
              style={styles.dropdownItem}
              onPress={() => { handleOrderTypeChange('takeaway'); }}
            >
              <Text style={styles.dropdownText}>Takeaway</Text>
            </TouchableOpacity>

            <TouchableOpacity activeOpacity={0.7}
              style={styles.dropdownItem}
              onPress={() => { handleOrderTypeChange('delivery'); }}
            >
              <Text style={styles.dropdownText}>Self Service</Text>
            </TouchableOpacity>

          </View>
        )}

      {/* Section sub-type dropdown */}
      {effectiveOrderType === 'dine-in' && showSubTypeList && (
        <View style={[styles.tableDropdown, { right: 180 }]}>
          {sectionOptions.map(section => (
            <TouchableOpacity
              key={section}
              activeOpacity={0.7}
              style={styles.dropdownItem}
              onPress={() => { handleSubTypeChange(section); }}
            >
              <Text style={styles.dropdownText}>{section}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {effectiveOrderType  === 'dine-in' && showTableList && (
              <View style={styles.tableDropdown}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => { setShowTableList(false); (onGoToTables ?? onBack)(orderSubType ?? undefined); }}
                  style={[styles.dropdownItem, { borderBottomWidth: 1, borderBottomColor: COLORS.border }]}
                >
                  <Text style={[styles.dropdownText, { color: COLORS.primary, fontWeight: '600' }]}>
                    ← Go to Table Screen
                  </Text>
                </TouchableOpacity>
                <FlatList
                  data={orderSubType ? tables.filter(t => (t.section?.trim() || 'General') === orderSubType) : tables}
                  showsVerticalScrollIndicator={false}
                  nestedScrollEnabled={true}
                  keyExtractor={(item) => item.id.toString()}
                  renderItem={({ item }) => (
                    <TouchableOpacity activeOpacity={0.7}
                      onPress={() => handleTableChange(item)} 
                      style={[
                        styles.dropdownItem,
                        item.status !== 'occupied' ? styles.vacant : styles.occupied,
                        item.status === 'occupied' && { opacity: 0.6 }
                      ]}
                    >
                      <Text style={styles.dropdownText}>
                        Table {item.table_number}
                      </Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Users size={12} color={COLORS.textSecondary} />
                        <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>{item.capacity}</Text>
                      </View>
                    </TouchableOpacity>
                  )}
                />
              </View>
            )} 
      {/* CART SUMMARY FOOTER - Shows only when cart has items */}
      {mergedCart.length > 0 && (
        <View
          style={[styles.cartSummary, { maxHeight: isWide ? screenHeight * 0.55 : screenHeight * 0.48 }]}
        >
          {isLocked && (
            <Text style={{ color: COLORS.textSecondary, textAlign: 'center', marginBottom: 6 }}>
              Submitted items are locked. You can add new items below.
            </Text>
          )}
          {/* Header with item count and total */}
          <View style={styles.summaryHeader}>
            <Text style={styles.summaryTitle}>{mergedCart.length} items</Text>
            <Text style={styles.summaryTitle}>Total ₹ {total}</Text>
          </View>

          
          <ScrollView style={{ maxHeight: 240 }} nestedScrollEnabled={true}>
            <FlatList
                    scrollEnabled={false}
                    data={[ 
                        ...existingItems.map(i => ({ ...i, type: 'existing' })),
                        ...newItems.map(i => ({ ...i, type: 'new' }))
                      ]}
                    keyExtractor={(item, index) => `${item.item.id}_${index}`}
                    renderItem={({ item: c, index }) => {
                      const isExisting = c.type === 'existing';
                      const kotDisplay = isExisting
                        ? getOrderStatusDisplay({
                            orderState: 'SUBMITTED',
                            kitchenStatus: c.kot_status,
                          })
                        : null;
                      return (
                        <>
                        {index === 0 && existingItems.length > 0 && (
                          <Text style={{ 
                            fontWeight: '700', 
                            marginBottom: 4,
                            color: COLORS.textPrimary 
                          }}>
                            Earlier Order
                          </Text>
                        )}
                        {index === existingItems.length && newItems.length > 0 && (
                          <Text style={{ 
                              fontWeight: '700', 
                              marginBottom: 4,
                              color: COLORS.textPrimary 
                            }}>
                            Added Now
                          </Text>
                        )}  
                        <View style={{ marginBottom: 10 }}>
                          
                          <View style={styles.cartItemRow}>
                            <Text style={styles.cartItemName}>{c.item.name}</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                              <Text style={styles.cartItemPrice}>
                                ₹ {c.item.price} × {c.qty}
                              </Text>
                              {!isExisting && (
                                <TouchableOpacity
                                  activeOpacity={0.7}
                                  onPress={() => setNewItems(prev => prev.filter(ni => ni.item.id !== c.item.id))}
                                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                >
                                  <Trash2 size={14} color={COLORS.danger} />
                                </TouchableOpacity>
                              )}
                            </View>
                          </View>

                          {isExisting && kotDisplay && (
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2, gap: 8 }}>
                              <Text style={{
                                backgroundColor: kotDisplay.backgroundColor,
                                borderWidth: 1,
                                borderColor: kotDisplay.borderColor,
                                color: kotDisplay.textColor,
                                fontSize: 10,
                                paddingHorizontal: 6,
                                paddingVertical: 2,
                                borderRadius: 6,
                                fontWeight: '600',
                              }}>
                                {effectiveOrderType !== 'dine-in' && kotDisplay.label === 'Served'
                                  ? 'Completed'
                                  : kotDisplay.label}
                              </Text>
                              {c.order_item_id && c.kot_status?.toUpperCase() === 'READY' && (
                                <TouchableOpacity
                                  activeOpacity={0.7}
                                  onPress={() => markItemServed(c.order_item_id!)}
                                  style={{
                                    backgroundColor: COLORS.primary,
                                    paddingHorizontal: 8,
                                    paddingVertical: 3,
                                    borderRadius: 6,
                                  }}
                                >
                                  <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>
                                    {effectiveOrderType === 'dine-in' ? 'Mark as Served' : 'Mark as Completed'}
                                  </Text>
                                </TouchableOpacity>
                              )}
                            </View>
                          )}

                          {!isExisting && (
                            <Text style={{
                              alignSelf: 'flex-start',
                              backgroundColor: COLORS.successTint,
                              color: COLORS.success,
                              fontSize: 10,
                              paddingHorizontal: 6,
                              paddingVertical: 2,
                              borderRadius: 6,
                              marginTop: 2
                            }}>
                              New
                            </Text>
                          )}

                          {/* Cooking Note */}
                          <TextInput
                            placeholder="Add cooking note"
                            value={c.cooking_note || ''}
                            editable={!isExisting}
                            onChangeText={(text) => updateNewItemNote(c.item.id, text)}
                            style={styles.noteInput}
                          />

                          {/* Delay */}
                          <View style={styles.delayRow}>
                            <Text style={styles.delayLabel}>Serve after</Text>

                            <TextInput
                              keyboardType="numeric"
                              placeholder="0"
                              editable={!isExisting}
                              value={c.delay_minutes?.toString() || ''}
                              onChangeText={(text) => updateNewItemDelay(c.item.id, text)}
                              style={styles.delayInput}
                            />

                            <Text style={styles.delayLabel}>mins</Text>
                          </View>

                        </View>
                        </>
                      );
                    }}
                  />
          </ScrollView>

          {/* Action buttons — single row on wide, two-row grid on mobile */}
          {isWide ? (
            /* ── Wide / Web: everything in one row ── */
            <View style={styles.actionsRowWide}>
              {isLocked ? (
                <>
                  <TouchableOpacity activeOpacity={0.7} style={[styles.actionBtnBase, styles.previewBtnStyle, { flex: 1 }]} onPress={() => setShowPreview(true)}>
                    <Text style={styles.previewBtnText}>Preview</Text>
                  </TouchableOpacity>
                  <TouchableOpacity activeOpacity={0.7} disabled={submitting || newItems.length === 0} style={[styles.actionBtnBase, styles.submitBtnStyle, { flex: 2 }, newItems.length === 0 && { opacity: 0.45 }]} onPress={handleSubmit}>
                    <Text style={styles.submitBtnText}>{submitting ? 'Submitting…' : 'Submit'}</Text>
                  </TouchableOpacity>
                  {newItems.length > 0 && (
                    <TouchableOpacity activeOpacity={0.7} style={[styles.actionBtnBase, styles.clearAddedBtn, { flex: 1 }]} onPress={() => setNewItems([])}>
                      <Text style={styles.clearAddedText}>Clear Added</Text>
                    </TouchableOpacity>
                  )}
                  {existingOrderId && paymentStatus === 'PAID' ? (
                    <View style={[styles.paidBadgeFull, { flex: 1 }]}><Text style={styles.paidBadgeFullText}>✓ Paid</Text></View>
                  ) : showCollectPaymentBtn ? (
                    <TouchableOpacity activeOpacity={0.7} style={[styles.collectPaymentBtnFull, { flex: 2 }]} onPress={() => setShowPaymentModal(true)}>
                      <Text style={styles.collectPaymentBtnText}>Collect Payment</Text>
                    </TouchableOpacity>
                  ) : null}
                  {isCancellableOrder && isManager && (
                    <TouchableOpacity activeOpacity={0.7} style={[styles.cancelOrderBtnFull, { flex: 1 }]} onPress={openCancelOrderModal}>
                      <Text style={styles.cancelOrderBtnText}>Cancel Order</Text>
                    </TouchableOpacity>
                  )}
                </>
              ) : (
                <>
                  <TouchableOpacity activeOpacity={0.7} style={[styles.actionBtnBase, styles.cancelBtnStyle, { flex: 1 }]} onPress={() => { setExistingItems([]); setNewItems([]); }}>
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity activeOpacity={0.7} style={[styles.actionBtnBase, styles.previewBtnStyle, { flex: 1 }]} onPress={() => setShowPreview(true)}>
                    <Text style={styles.previewBtnText}>Preview</Text>
                  </TouchableOpacity>
                  <TouchableOpacity activeOpacity={0.7} disabled={submitting || mergedCart.length === 0} style={[styles.actionBtnBase, styles.submitBtnStyle, { flex: 2 }, mergedCart.length === 0 && { opacity: 0.45 }]} onPress={handleSubmit}>
                    <Text style={styles.submitBtnText}>{submitting ? 'Submitting…' : 'Submit Order'}</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          ) : (
            /* ── Mobile: two explicit rows ── */
            <View style={styles.actionsContainer}>
              {isLocked ? (
                <>
                  {/* Row 1: Preview + Submit */}
                  <View style={styles.btnRow}>
                    <TouchableOpacity activeOpacity={0.7} style={[styles.actionBtnBase, styles.previewBtnStyle]} onPress={() => setShowPreview(true)}>
                      <Text style={styles.previewBtnText}>Preview</Text>
                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.7} disabled={submitting || newItems.length === 0} style={[styles.actionBtnBase, styles.submitBtnStyle, { flex: 2 }, newItems.length === 0 && { opacity: 0.45 }]} onPress={handleSubmit}>
                      <Text style={styles.submitBtnText}>{submitting ? 'Submitting…' : 'Submit'}</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Row 2: Collect Payment + Cancel Order (each flex:1, full-width when alone) */}
                  {(showCollectPaymentBtn || (existingOrderId && paymentStatus === 'PAID') || (isCancellableOrder && isManager)) && (
                    <View style={styles.btnRow}>
                      {existingOrderId && paymentStatus === 'PAID' ? (
                        <View style={[styles.paidBadgeFull, { flex: 1 }]}><Text style={styles.paidBadgeFullText}>✓ Paid</Text></View>
                      ) : showCollectPaymentBtn ? (
                        <TouchableOpacity activeOpacity={0.7} style={[styles.collectPaymentBtnFull, { flex: 1 }]} onPress={() => setShowPaymentModal(true)}>
                          <Text style={styles.collectPaymentBtnText}>Collect Payment</Text>
                        </TouchableOpacity>
                      ) : null}
                      {isCancellableOrder && isManager && (
                        <TouchableOpacity activeOpacity={0.7} style={[styles.cancelOrderBtnFull, { flex: 1 }]} onPress={openCancelOrderModal}>
                          <Text style={styles.cancelOrderBtnText}>Cancel Order</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}

                  {/* Clear Added: compact link-style below rows */}
                  {newItems.length > 0 && (
                    <TouchableOpacity activeOpacity={0.7} style={styles.clearAddedLink} onPress={() => setNewItems([])}>
                      <Text style={styles.clearAddedLinkText}>Clear added items</Text>
                    </TouchableOpacity>
                  )}
                </>
              ) : (
                <>
                  {/* Row 1: Submit full-width */}
                  <TouchableOpacity activeOpacity={0.7} disabled={submitting || mergedCart.length === 0} style={[styles.submitFullBtn, styles.submitBtnStyle, mergedCart.length === 0 && { opacity: 0.45 }]} onPress={handleSubmit}>
                    <Text style={styles.submitBtnText}>{submitting ? 'Submitting…' : 'Submit Order'}</Text>
                  </TouchableOpacity>
                  {/* Row 2: Cancel + Preview */}
                  <View style={styles.btnRow}>
                    <TouchableOpacity activeOpacity={0.7} style={[styles.actionBtnBase, styles.cancelBtnStyle]} onPress={() => { setExistingItems([]); setNewItems([]); }}>
                      <Text style={styles.cancelBtnText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.7} style={[styles.actionBtnBase, styles.previewBtnStyle]} onPress={() => setShowPreview(true)}>
                      <Text style={styles.previewBtnText}>Preview</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </View>
          )}
          
        </View>
        
      )}
      {/**<OrderPreviewModal
            visible={showPreview}
            cart={cart}
            total={total}
            showTotal={showTotal}
            onToggleTotal={() => setShowTotal(prev => !prev)}
            onClose={() => {
              setShowPreview(false);
              setShowTotal(false);
            }}
          />*/}

        <OrderPreviewModal
          visible={showPreview}
          cart={mergedCart}
          total={total}
          showTotal={showTotal}
          onToggleTotal={() => setShowTotal(!showTotal)}
          onClose={() => setShowPreview(false)}
        />

        {existingOrderId && showPaymentModal && (
          <PaymentModal
            visible={showPaymentModal}
            orderId={existingOrderId}
            dailyOrderNumber={dailyOrderNumber}
            totalAmount={total}
            onConfirm={handleCollectPayment}
            onClose={() => setShowPaymentModal(false)}
          />
        )}

        <Modal
          visible={showCancelOrderModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowCancelOrderModal(false)}
        >
          <View style={styles.cancelModalOverlay}>
            <View style={styles.cancelModalCard}>
              <Text style={styles.cancelModalTitle}>Cancel Order</Text>
              <Text style={styles.cancelModalSubtitle}>
                Order #{dailyOrderNumber ?? existingOrderId}
              </Text>
              <Text style={styles.cancelModalLabel}>Password *</Text>
              <TextInput
                style={styles.cancelModalInput}
                secureTextEntry
                placeholder="Enter authorisation password"
                placeholderTextColor={COLORS.textSecondary}
                value={cancelPassword}
                onChangeText={setCancelPassword}
              />
              <Text style={styles.cancelModalLabel}>Reason *</Text>
              <TextInput
                style={[styles.cancelModalInput, { height: 60, textAlignVertical: 'top' }]}
                multiline
                placeholder="Why is this order being cancelled?"
                placeholderTextColor={COLORS.textSecondary}
                value={cancelReason}
                onChangeText={setCancelReason}
              />
              <View style={styles.cancelModalActions}>
                <TouchableOpacity
                  style={[styles.cancelModalBtn, styles.cancelModalDismiss]}
                  onPress={() => setShowCancelOrderModal(false)}
                >
                  <Text style={styles.cancelModalDismissText}>Go Back</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.cancelModalBtn, styles.cancelModalConfirm, cancellingOrder && { opacity: 0.7 }]}
                  disabled={cancellingOrder}
                  onPress={handleCancelOrder}
                >
                  {cancellingOrder
                    ? <ActivityIndicator size="small" color="#fff" />
                    : <Text style={styles.cancelModalConfirmText}>Cancel Order</Text>
                  }
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
    </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({

  toast: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    backgroundColor: COLORS.card,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.success,
    alignItems: 'center',
    zIndex: 9999, // 👈 important
  },

  toastText: {
    color: COLORS.success,
    fontWeight: '600',
  },

  loaderOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.overlayScreen,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },

  tableDropdown: {
  position: 'absolute',
  top: 80,
  right: 15,
  width: 180,
  maxHeight: 180,
  backgroundColor: COLORS.card,
  borderWidth: 1,
  borderColor: COLORS.border,
  borderRadius: 12,
  padding: 10,
  shadowColor: COLORS.shadow,
  shadowOpacity: 0.1,
  shadowRadius: 10,
  elevation: 10,
  zIndex: 9999,
},

dropdownItem: {
  paddingVertical: 6,
  borderBottomWidth: 1,
  borderBottomColor: COLORS.border,
  paddingHorizontal: 10,
  borderRadius: 8,
  marginBottom: 6,
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
},
  delayRow: {
  flexDirection: 'row',
  alignItems: 'center',
  marginTop: 6,
  },

  delayLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  delayInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 12,
    marginHorizontal: 6,
    width: 50,
    textAlign: 'center',
    backgroundColor: COLORS.card,
    color: COLORS.textSecondary
  },
  noteInput: {
  borderWidth: 1,
  borderColor: COLORS.border,
  borderRadius: 8,
  paddingHorizontal: 10,
  paddingVertical: 6,
  fontSize: 12,
  marginTop: 4,
  backgroundColor: COLORS.card,
  color: COLORS.textSecondary
},
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: COLORS.primaryDark,
  },
  menuList: {
    flex: 1,
  },
  search: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 15,
    backgroundColor: COLORS.card,
  },
  searchIcon: {
    marginRight: 10,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  inputIcon: {
    marginRight: 10,
  },
  customerInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  cartSummary: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginTop: 8,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryTitle: {
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  cartItems: {
    marginBottom: 14,
  },
  cartItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  cartItemName: {
    color: COLORS.textPrimary,
  },
  cartItemPrice: {
    color: COLORS.textSecondary,
  },
  actionsContainer: {
    gap: 8,
  },
  actionsRowWide: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'stretch',
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  primaryActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  clearAddedLink: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  clearAddedLinkText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    textDecorationLine: 'underline',
  },
  actionBtnBase: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewBtnStyle: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    backgroundColor: 'transparent',
  },
  previewBtnText: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  submitBtnStyle: {
    backgroundColor: COLORS.primary,
  },
  submitBtnText: {
    color: COLORS.textOnPrimary,
    fontWeight: '700',
    fontSize: 14,
  },
  submitFullBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnStyle: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: 'transparent',
  },
  cancelBtnText: {
    color: COLORS.textPrimary,
    fontWeight: '600',
    fontSize: 14,
  },
  clearAddedBtn: {
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
  },
  clearAddedText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
    fontSize: 13,
  },
  collectPaymentBtnFull: {
    backgroundColor: '#2E7D32',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  collectPaymentBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  cancelOrderBtnFull: {
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#C62828',
    backgroundColor: '#FFF5F5',
  },
  cancelOrderBtnText: {
    color: '#C62828',
    fontWeight: '600',
    fontSize: 14,
  },
  paidBadgeFull: {
    backgroundColor: '#E8F5E9',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  paidBadgeFullText: {
    color: '#2E7D32',
    fontWeight: '700',
    fontSize: 14,
  },
  // legacy aliases kept for any remaining references
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
  },
  cancelText: {
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  submitText: {
    color: COLORS.textOnPrimary,
    fontWeight: '600',
  },
  collectPaymentButton: {
    backgroundColor: '#2E7D32',
    marginLeft: 8,
  },
  collectPaymentText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  paidBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginLeft: 8,
  },
  paidBadgeText: {
    color: '#2E7D32',
    fontWeight: '700',
    fontSize: 13,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderColor: COLORS.border
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    marginBottom: 12,
    zIndex: 10, 
  },
  backButton: {
    padding: 6,
    borderRadius: 12,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  tablePill: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  tableText: {
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  tableIcon: {
    marginRight: 6,
  },
  customerContainer: {
    marginTop: 12,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  

vacant: {
  backgroundColor: COLORS.successTint,
  borderColor: COLORS.success,
  borderWidth: 1,
},

occupied: {
  backgroundColor: COLORS.dangerTint,
  borderColor: COLORS.danger,
  borderWidth: 1,
},

dropdownText: {
  fontWeight: '600',
  fontSize: 12,
  color: COLORS.textPrimary,
},

statusText: {
  fontSize: 10,
  color: COLORS.textSecondary,
},
cancelOrderButton: {
  backgroundColor: '#B71C1C',
},
cancelOrderButtonText: {
  color: '#FFFFFF',
  fontWeight: '700',
  fontSize: 14,
},
cancelModalOverlay: {
  flex: 1,
  backgroundColor: 'rgba(0,0,0,0.55)',
  justifyContent: 'center',
  alignItems: 'center',
  padding: 24,
},
cancelModalCard: {
  backgroundColor: COLORS.card,
  borderRadius: 16,
  padding: 24,
  width: '100%',
  maxWidth: 360,
  gap: 10,
},
cancelModalTitle: {
  fontSize: 18,
  fontWeight: '700',
  color: COLORS.textPrimary,
},
cancelModalSubtitle: {
  fontSize: 14,
  fontWeight: '600',
  color: COLORS.textSecondary,
},
cancelModalBody: {
  fontSize: 14,
  color: COLORS.textSecondary,
  lineHeight: 20,
},
cancelModalActions: {
  flexDirection: 'row',
  gap: 10,
  marginTop: 8,
},
cancelModalBtn: {
  flex: 1,
  paddingVertical: 10,
  borderRadius: 10,
  alignItems: 'center',
  justifyContent: 'center',
},
cancelModalDismiss: {
  borderWidth: 1,
  borderColor: COLORS.border,
},
cancelModalDismissText: {
  color: COLORS.textPrimary,
  fontWeight: '600',
  fontSize: 13,
},
cancelModalConfirm: {
  backgroundColor: '#B71C1C',
},
cancelModalConfirmText: {
  color: '#FFFFFF',
  fontWeight: '700',
  fontSize: 13,
},
cancelModalLabel: {
  fontSize: 13,
  fontWeight: '600',
  color: COLORS.textSecondary,
  marginTop: 4,
},
cancelModalInput: {
  borderWidth: 1,
  borderColor: COLORS.border,
  borderRadius: 8,
  padding: 10,
  fontSize: 14,
  color: COLORS.textPrimary,
  backgroundColor: COLORS.primaryDark,
},
lastOrderCard: {
  backgroundColor: COLORS.dineInTint,
  borderWidth: 1,
  borderColor: COLORS.border,
  borderRadius: 12,
  marginBottom: 14,
},
lastOrderHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 6,
  paddingHorizontal: 12,
  paddingVertical: 10,
},
lastOrderTitle: {
  fontSize: 12,
  fontWeight: '700',
  color: COLORS.primary,
  flex: 1,
  marginLeft: 2,
},
lastOrderMeta: {
  fontSize: 11,
  color: COLORS.textSecondary,
  marginRight: 4,
},
lastOrderItemRow: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingHorizontal: 12,
  paddingVertical: 7,
  borderTopWidth: 1,
  borderTopColor: COLORS.border,
},
lastOrderItemName: {
  fontSize: 13,
  color: COLORS.textPrimary,
  flex: 1,
},
lastOrderItemDetail: {
  fontSize: 12,
  color: COLORS.textSecondary,
},
unavailableChip: {
  fontSize: 10,
  color: COLORS.danger,
  backgroundColor: COLORS.dangerTint,
  paddingHorizontal: 5,
  paddingVertical: 2,
  borderRadius: 4,
},
lastOrderAddHint: {
  fontSize: 11,
  color: COLORS.primary,
  fontWeight: '600',
},
addAllBtn: {
  margin: 10,
  marginTop: 6,
  backgroundColor: COLORS.primary,
  borderRadius: 8,
  paddingVertical: 9,
  alignItems: 'center',
},
addAllBtnText: {
  color: COLORS.textOnPrimary,
  fontWeight: '700',
  fontSize: 13,
},
});

