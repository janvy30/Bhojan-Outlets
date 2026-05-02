import BASE_URL  from '../../../config/api';

const API = BASE_URL;

export interface OngoingOrder {
  order_id: number;
  daily_order_number?: number;
  order_type: 'dine-in' | 'takeaway' | 'delivery';
  order_sub_type?: string | null;
  table_id: number | null;
  table_number: number | null;
  total_amount: number;
  item_count: number;
  customer_name: string | null;
  customer_mobile: string | null;
  created_at: string;
  status: string;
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
    kot_item_id?: number;
    assigned_to?: number | null;
    order_item_id?: number;
    daily_item_number?: number;
  }>;
}

/**
 * Fetch all ongoing (OPEN) orders from the API.
 *
 * Expected API: GET /api/orders/ongoing
 * Backend query:
 *   SELECT o.order_id, o.order_type, o.table_id, t.table_number,
 *          o.total_amount, o.status, o.created_at,
 *          c.name AS customer_name, c.mobile AS customer_mobile,
 *          COUNT(oi.id) AS item_count
 *   FROM bbs.orders o
 *   LEFT JOIN bbs.tables t ON o.table_id = t.id
 *   LEFT JOIN public.customers c ON o.customer_id = c.customer_id
 *   LEFT JOIN bbs.order_items oi ON o.order_id = oi.order_id
 *   WHERE o.status = 'OPEN'
 *   GROUP BY o.order_id, t.table_number, c.name, c.mobile
 *   ORDER BY o.created_at DESC
 *
 * Each order should also include its items array (nested or via a second query).
 */
export async function fetchOngoingOrders(): Promise<OngoingOrder[]> {
  const res = await fetch(`${API}/orders/ongoing`);
  if (!res.ok) {
    throw new Error(`Failed to fetch ongoing orders: ${res.status}`);
  }
  const data = await res.json();
  // Normalize API types: total_amount comes as string, item_id as number
  return data.map((order: Record<string, unknown>) => ({
    ...order,
    daily_order_number: order.daily_order_no,
    total_amount: typeof order.total_amount === 'string'
      ? Number.parseFloat(order.total_amount)
      : (order.total_amount as number),
    items: Array.isArray(order.items)
      ? (order.items as Record<string, unknown>[]).map((item) => ({
          ...item,
          daily_item_number: item.daily_item_no,
          item_id:
            typeof item.item_id === 'string' || typeof item.item_id === 'number'
              ? String(item.item_id)
              : '',
          kot_item_id: typeof item.kot_item_id === 'number' ? item.kot_item_id : undefined,
        }))
      : [],
  }));
}

/**
 * Mark an order as paid (cash collected).
 *
 * Expected API: PATCH /api/orders/:orderId/payment
 * Backend should:
 *   UPDATE bbs.orders SET payment_status = 'PAID', payment_method = 'cash',
 *          amount_paid = :amount WHERE order_id = :orderId
 *
 * For self-service orders, the backend should also trigger KOT creation
 * (create kitchen items) since items are held until payment.
 */
export async function markOrderAsPaid(orderId: number, amount: number): Promise<void> {
  const res = await fetch(`${API}/orders/${orderId}/payment`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ payment_method: 'cash', amount_paid: amount }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as Record<string, string>).message || `Failed to mark payment (${res.status})`);
  }
}

const CLIENT_ID = '550e8400-e29b-41d4-a716-446655440000';
const OUTLET_ID = '650e8400-e29b-41d4-a716-446655440001';

export interface LastOrderItem {
  item_id: string | number;
  item_name: string;
  price: number;
  quantity: number;
}

export interface LastOrder {
  order_id: number;
  created_at: string;
  total_amount: number;
  items: LastOrderItem[];
}

export interface CustomerLookupResult {
  customer_id?: number | string;
  name: string;
  mobile?: string;
  email?: string;
  last_order?: LastOrder | null;
}

export async function lookupCustomerByMobile(mobile: string): Promise<CustomerLookupResult | null> {
  const params = new URLSearchParams({ client_id: CLIENT_ID, outlet_id: OUTLET_ID });
  const res = await fetch(`${API}/customers/mobile/${encodeURIComponent(mobile)}?${params}`);
  if (!res.ok) return null;
  return res.json();
}

export async function fetchCompletedOrders(): Promise<OngoingOrder[]> {
  const res = await fetch(`${API}/orders/completed`);
  if (!res.ok) {
    throw new Error(`Failed to fetch completed orders: ${res.status}`);
  }
  const data = await res.json();
  return data.map((order: Record<string, unknown>) => ({
    ...order,
    daily_order_number: order.daily_order_no,
    total_amount: typeof order.total_amount === 'string'
      ? Number.parseFloat(order.total_amount)
      : (order.total_amount as number),
    items: Array.isArray(order.items)
      ? (order.items as Record<string, unknown>[]).map((item) => ({
          ...item,
          daily_item_number: item.daily_item_no,
          item_id:
            typeof item.item_id === 'string' || typeof item.item_id === 'number'
              ? String(item.item_id)
              : '',
        }))
      : [],
  }));
}

export async function cancelOrder(
  orderId: number,
  payload: { password?: string; reason?: string; deleted_by?: string | null },
): Promise<void> {
  const res = await fetch(`${API}/orders/${orderId}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as Record<string, string>).message || `Failed to cancel order (${res.status})`);
  }
}

export async function closeOrder(orderId: number): Promise<void> {
  const res = await fetch(`${API}/orders/${orderId}/close`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as Record<string, string>).message || `Failed to close order (${res.status})`);
  }
}
