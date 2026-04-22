import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { COLORS } from '../../../theme/colors';

interface PaymentModalProps {
  visible: boolean;
  orderId: number;
  dailyOrderNumber?: number;
  totalAmount: number;
  onConfirm: () => Promise<void> | void;
  onClose: () => void;
}

export default function PaymentModal({
  visible,
  orderId,
  dailyOrderNumber,
  totalAmount,
  onConfirm,
  onClose,
}: Readonly<PaymentModalProps>) {
  const [processing, setProcessing] = useState(false);

  const handleConfirm = async () => {
    try {
      setProcessing(true);
      await onConfirm();
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Collect Payment</Text>
          <Text style={styles.orderLabel}>Order #{dailyOrderNumber ?? orderId}</Text>

          <View style={styles.amountBox}>
            <Text style={styles.amountLabel}>Total Amount</Text>
            <Text style={styles.amount}>₹{totalAmount.toFixed(2)}</Text>
          </View>

          <View style={styles.methodRow}>
            <View style={styles.methodBadge}>
              <Text style={styles.methodText}>Cash</Text>
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.confirmBtn}
            onPress={handleConfirm}
            disabled={processing}
          >
            {processing ? (
              <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
            ) : (
              <Text style={styles.confirmText}>Cash Collected</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.cancelBtn}
            onPress={onClose}
            disabled={processing}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: COLORS.overlayDark,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 24,
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  orderLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 20,
  },
  amountBox: {
    backgroundColor: COLORS.primaryDark,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 28,
    alignItems: 'center',
    marginBottom: 16,
    width: '100%',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  amountLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  amount: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  methodRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  methodBadge: {
    backgroundColor: COLORS.successTint,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 8,
  },
  methodText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.success,
  },
  confirmBtn: {
    backgroundColor: '#2E7D32',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 14,
    width: '100%',
    alignItems: 'center',
    marginBottom: 10,
  },
  confirmText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelBtn: {
    paddingVertical: 10,
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
});
