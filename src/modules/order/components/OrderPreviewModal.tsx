import React from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Eye, EyeOff, X, UtensilsCrossed } from 'lucide-react-native';
import { COLORS } from '../../../theme/colors';

interface CartItem {
  item: {
    id: string;
    name: string;
    price: number;
  };
  qty: number;
}

interface Props {
  visible: boolean;
  cart: CartItem[];
  total: number;
  showTotal: boolean;
  onToggleTotal: () => void;
  onClose: () => void;
}

export default function OrderPreviewModal({
  visible,
  cart,
  total,
  showTotal,
  onToggleTotal,
  onClose,
}: Readonly<Props>) {
  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          
          {/* HEADER */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <UtensilsCrossed size={20} color={COLORS.primary} />
              <Text style={styles.title}>Order Preview</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              activeOpacity={0.7}
              style={styles.closeIcon}
            >
              <X size={16} color={COLORS.danger} />
            </TouchableOpacity>
          </View>

          {/* ITEM COUNT PILL */}
          <View style={styles.countPill}>
            <Text style={styles.countText}>
              {cart.length} item{cart.length !== 1 ? 's' : ''} in this order
            </Text>
          </View>

          {/* ITEMS LIST */}
          <FlatList
            data={cart}
            keyExtractor={(item, index) => `${item.item.id}_${index}`}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            renderItem={({ item, index }) => {
              const lineTotal = item.qty * item.item.price;
              return (
                <View style={styles.card}>
                  <View style={styles.cardLeft}>
                    <View style={styles.serialBadge}>
                      <Text style={styles.serialText}>{index + 1}</Text>
                    </View>
                    <View style={styles.cardInfo}>
                      <Text style={styles.itemName} numberOfLines={2}>{item.item.name}</Text>
                      <Text style={styles.qtyText}>× {item.qty}</Text>
                    </View>
                  </View>
                  {showTotal && (
                    <Text style={styles.lineTotal}>₹{lineTotal}</Text>
                  )}
                </View>
              );
            }}
          />

          {/* FOOTER */}
          <View style={styles.footer}>
            {showTotal && (
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Grand Total</Text>
                <Text style={styles.totalValue}>₹ {total}</Text>
              </View>
            )}

            {/* Eye toggle - bottom right, subtle */}
            <TouchableOpacity
              onPress={onToggleTotal}
              activeOpacity={0.7}
              style={styles.eyeToggle}
            >
              {showTotal
                ? <EyeOff size={16} color={COLORS.textSecondary} />
                : <Eye size={16} color={COLORS.textSecondary} />
              }
            </TouchableOpacity>
          </View>

        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.primaryDark,
  },

  container: {
    flex: 1,
    backgroundColor: COLORS.primaryDark,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },

  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: 0.3,
  },

  closeIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.dangerTint,
    alignItems: 'center',
    justifyContent: 'center',
  },

  countPill: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.card,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  countText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },

  listContent: {
    paddingBottom: 8,
  },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },

  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },

  serialBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  serialText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.white,
  },

  cardInfo: {
    flex: 1,
  },

  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },

  qtyText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  lineTotal: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    marginLeft: 8,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
  },

  totalRow: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginRight: 10,
  },

  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },

  totalValue: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },

  eyeToggle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});