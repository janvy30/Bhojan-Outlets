import { COLORS } from '../theme/colors';

export type KitchenWorkflowStatus =
  | 'PENDING'
  | 'ASSIGNED'
  | 'PREPARING'
  | 'READY'
  | 'SERVED'
  | 'CANCELLED';

export function normalizeKitchenStatus(
  rawStatus: string | null | undefined
): KitchenWorkflowStatus | null {
  const status = (rawStatus || '').toUpperCase();

  if (status === 'NEW' || status === 'PENDING') return 'PENDING';
  if (status === 'ASSIGNED') return 'ASSIGNED';
  if (status === 'PREPARING') return 'PREPARING';
  if (status === 'READY') return 'READY';
  if (status === 'SERVED') return 'SERVED';
  if (status === 'CANCELLED') return 'CANCELLED';

  return null;
}

export function getOrderStatusDisplay(params: {
  orderState?: string | null;
  kitchenStatus?: string | null;
}) {
  const status = normalizeKitchenStatus(params.kitchenStatus) ?? 'PENDING';

  if (status === 'ASSIGNED') {
    return {
      label: 'Chef Assigned',
      backgroundColor: '#E6F4FF',
      borderColor: '#BBDFFF',
      textColor: COLORS.textPrimary,
    };
  }

  if (status === 'PREPARING') {
    return {
      label: 'Preparing',
      backgroundColor: '#E7FBFF',
      borderColor: '#B7EEF8',
      textColor: COLORS.textPrimary,
    };
  }

  if (status === 'READY') {
    return {
      label: 'Ready',
      backgroundColor: '#DBF7FF',
      borderColor: '#A9E8F8',
      textColor: COLORS.textPrimary,
    };
  }

  if (status === 'SERVED') {
    return {
      label: 'Served',
      backgroundColor: '#E9FCEB',
      borderColor: '#BDECC3',
      textColor: COLORS.textPrimary,
    };
  }

  if (status === 'CANCELLED') {
    return {
      label: 'Cancelled',
      backgroundColor: '#FFE9EF',
      borderColor: '#F6C8D8',
      textColor: COLORS.textPrimary,
    };
  }

  return {
    label: 'Waiting for Assignment',
    backgroundColor: '#FFF4D9',
    borderColor: '#FFE7A3',
    textColor: COLORS.textPrimary,
  };
}

export function getKitchenRowColor(status: string | null | undefined) {
  const normalized = normalizeKitchenStatus(status);

  if (normalized === 'PREPARING') return COLORS.kitchenPreparing;
  if (normalized === 'READY') return COLORS.kitchenReady;
  if (normalized === 'SERVED') return '#EAF7EE';
  if (normalized === 'CANCELLED') return COLORS.dangerTint;
  if (normalized === 'ASSIGNED') return '#E9F4FF';

  return COLORS.kitchenNew;
}
