import BASE_URL from '../../../config/api';

const API = BASE_URL;

export type DeletePolicy = {
  allowed: boolean;
  needsPassword: boolean;
  needsReason: boolean;
};

const DELETE_POLICY: Record<string, DeletePolicy> = {
  NEW: { allowed: true, needsPassword: false, needsReason: false },
  PENDING: { allowed: true, needsPassword: true, needsReason: false },
  ASSIGNED: { allowed: true, needsPassword: true, needsReason: false },
  PREPARING: { allowed: true, needsPassword: true, needsReason: true },
  READY: { allowed: true, needsPassword: true, needsReason: true },
  SERVED: { allowed: false, needsPassword: false, needsReason: false },
  CANCELLED: { allowed: false, needsPassword: false, needsReason: false },
};

export function getDeletePolicy(status: string | null | undefined): DeletePolicy {
  const key = (status || '').toUpperCase();
  return DELETE_POLICY[key] ?? { allowed: false, needsPassword: false, needsReason: false };
}

export interface SoftDeletePayload {
  password?: string;
  reason?: string;
  deleted_by?: string | number;
}

export async function softDeleteKotItem(kotItemId: number, payload: SoftDeletePayload): Promise<void> {
  const res = await fetch(`${API}/kitchen/item/${kotItemId}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const message =
      typeof (body as Record<string, unknown>).message === 'string'
        ? ((body as Record<string, unknown>).message as string)
        : `Delete failed (${res.status})`;
    throw new Error(message);
  }
}
