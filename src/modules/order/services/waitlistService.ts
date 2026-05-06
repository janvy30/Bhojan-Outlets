import BASE_URL from '../../../config/api';

export interface WaitlistEntry {
  id: number;
  name: string;
  phone: string;
  no_of_guests: number;
  entry_time: string;
  status: 'waiting' | 'seated';
  assigned_table_id: number | null;
  customer_id: number | string | null;
}

export async function fetchWaitlist(): Promise<WaitlistEntry[]> {
  const res = await fetch(`${BASE_URL}/waitlist`);
  if (!res.ok) throw new Error(`Failed to fetch waitlist: ${res.status}`);
  const data = await res.json();
  return data.waitlist as WaitlistEntry[];
}

export async function addToWaitlist(entry: {
  name: string;
  phone: string;
  no_of_guests: number;
  customer_id?: number | string | null;
}): Promise<WaitlistEntry> {
  const res = await fetch(`${BASE_URL}/waitlist`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(entry),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as any).error || 'Failed to add to waitlist');
  }
  const data = await res.json();
  return data.entry as WaitlistEntry;
}

export interface AssignResult {
  order_id: number;
  daily_order_number?: number;
  customer_id: number | string | null;
  customer_name: string;
  customer_mobile: string;
}

const CLIENT_ID = '550e8400-e29b-41d4-a716-446655440000';
const OUTLET_ID = '650e8400-e29b-41d4-a716-446655440001';

export async function assignTableToWaitlist(id: number, table_id: number): Promise<AssignResult> {
  const res = await fetch(`${BASE_URL}/waitlist/${id}/assign`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ table_id, client_id: CLIENT_ID, outlet_id: OUTLET_ID }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as any).error || 'Failed to assign table');
  }
  return res.json();
}

export async function removeFromWaitlist(id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/waitlist/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to remove from waitlist');
}
