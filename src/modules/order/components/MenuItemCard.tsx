/**
 * MenuItemCard.js - Menu Item Display Component
 * 
 * Renders a single menu item card with:
 * - Item image
 * - Item name with veg/non-veg badge
 * - Price and add-ons information
 * - Add button or quantity controls
 * - Selected indicator (checkmark) when in cart
 */

import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { MenuItem } from '../../../../data/mockData';
import { COLORS } from '../../../theme/colors';

interface MenuItemCardProps {
  item: MenuItem;
  qty: number;
  onAdd: () => void;
  onRemove: () => void;
  editable?: boolean;
}

/**
 * MenuItemCard Component
 * @param {Object} item - Menu item object with id, name, price, image, type, addOns
 * @param {Number} qty - Current quantity in cart (0 if not added)
 * @param {Function} onAdd - Callback when add/increment button is pressed
 * @param {Function} onRemove - Callback when remove/decrement button is pressed
 */
const MenuItemCard: React.FC<MenuItemCardProps> = ({ item, qty, onAdd, onRemove, editable = true }) => {
  const isVeg = item.type === 'veg';
  const isVegan = item.type === 'vegan';
  const badgeStyle = isVeg ? styles.veg : isVegan ? styles.vegan : styles.nonVeg;
  const badgeLabel = isVegan ? 'VG' : isVeg ? 'V' : 'N';

  return (
    <View style={styles.card}>
      {/* Item Image */}
      <Image source={{ uri: item.image }} style={styles.image} />

      {/* Item Details (name, price, add-ons) */}
      <View style={styles.details}>
        {/* Title row with veg/non-veg badge, name, and selection indicator */}
        <View style={styles.titleRow}>
          <View style={styles.nameRow}>
            {/* Veg/Non-Veg/Vegan Badge */}
            <View style={[styles.typeBadge, badgeStyle]}>
              <Text style={styles.typeText}>{badgeLabel}</Text>
            </View>
            {/* Item Name */}
            <Text style={styles.name}>{item.name}</Text>
          </View>

          {/* Green checkmark when item is in cart */}
          {qty > 0 && (
            <View style={styles.selectedBadge}>
              <Text style={styles.selectedText}>✓</Text>
            </View>
          )}
        </View>

        {/* Price */}
        <Text style={styles.price}>₹ {item.price}</Text>

        {/* Add-ons info if available */}
        {(() => {
          const addOnCount = item.addOns?.length ?? 0;
          return addOnCount > 0 ? (
            <Text style={styles.addOnText}>+ {addOnCount} add-on(s)</Text>
          ) : null;
        })()}

        
      </View>

      {/* Action buttons — hidden when order is locked/read-only */}
      {editable && (
        qty === 0 ? (
          <TouchableOpacity style={styles.addBtn} onPress={onAdd}>
            <Text style={styles.addText}>+ Add</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.qtyContainer}>
            <TouchableOpacity style={styles.qtyButton} onPress={onRemove}>
              <Text style={styles.qtyButtonText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.qtyText}>{qty}</Text>
            <TouchableOpacity style={styles.qtyButton} onPress={onAdd}>
              <Text style={styles.qtyButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        )
      )}
    </View>
  );
}



const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    padding: 12,
    marginBottom: 16,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  image: {
    width: 72,
    height: 72,
    borderRadius: 12,
    marginRight: 12,
  },
  details: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  name: {
    fontWeight: '700',
    fontSize: 15,
    color: COLORS.textPrimary,
    marginLeft: 8,
    flexShrink: 1,
  },
  price: {
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  addOnText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  typeBadge: {
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  veg: {
    backgroundColor: COLORS.takeawayTint,
  },
  vegan: {
    backgroundColor: '#DFF7E0',
  },
  nonVeg: {
    backgroundColor: COLORS.dangerTint,
  },
  typeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  addBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  addText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  qtyButton: {
    padding: 6,
  },
  qtyButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
  },
  qtyText: {
    minWidth: 24,
    textAlign: 'center',
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  selectedBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedText: {
    color: COLORS.textOnPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
 
});

export default MenuItemCard;

