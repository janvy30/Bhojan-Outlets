/**
 * HomeScreen.js - Application Home/Landing Screen
 * 
 * First screen users see. Allows selection between:
 * - Dine-In: Customer ordering at restaurant table
 * - Takeaway: Customer ordering for pickup
 * 
 * Features:
 * - Branded header with logo
 * - Two prominent action buttons
 * - Navigation to table selection or order screens
 */

import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, useWindowDimensions } from "react-native";
import { UtensilsCrossed, ShoppingBag, Plus, CircuitBoard, HandPlatter, Clock } from "lucide-react-native";
import { COLORS } from '../../../theme/colors';
import { fetchOngoingOrders, fetchCompletedOrders } from '../services/orderService';


/**
 * HomeScreen Component
 */
interface HomeScreenProps {
  onSelectOrderType: (type: 'dine-in' | 'takeaway' | 'delivery') => void;
  onQuickOrder: () => void;
  onKitchen: () => void;
  onViewOngoing: (filter?: 'dine-in' | 'takeaway' | 'delivery') => void;
  onViewCompleted: (filter?: 'dine-in' | 'takeaway' | 'delivery') => void;
  onViewWaitlist: () => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onSelectOrderType, onQuickOrder, onKitchen, onViewOngoing, onViewCompleted, onViewWaitlist }) => {
  const { width } = useWindowDimensions();
  const isNarrow = width < 380;

  const [dineInCount, setDineInCount] = useState(0);
  const [takeawayCount, setTakeawayCount] = useState(0);
  const [selfServiceCount, setSelfServiceCount] = useState(0);
  const [dineInDone, setDineInDone] = useState(0);
  const [takeawayDone, setTakeawayDone] = useState(0);
  const [selfServiceDone, setSelfServiceDone] = useState(0);

  useEffect(() => {
    const loadCounts = async () => {
      const [ongoingResult, completedResult] = await Promise.allSettled([
        fetchOngoingOrders(),
        fetchCompletedOrders(),
      ]);
      if (ongoingResult.status === 'fulfilled') {
        const ongoing = ongoingResult.value;
        setDineInCount(ongoing.filter(o => o.order_type === 'dine-in').length);
        setTakeawayCount(ongoing.filter(o => o.order_type === 'takeaway').length);
        setSelfServiceCount(ongoing.filter(o => o.order_type === 'delivery').length);
      } else {
        console.log('Unable to load ongoing counts', ongoingResult.reason);
      }
      if (completedResult.status === 'fulfilled') {
        const completed = completedResult.value;
        setDineInDone(completed.filter(o => o.order_type === 'dine-in').length);
        setTakeawayDone(completed.filter(o => o.order_type === 'takeaway').length);
        setSelfServiceDone(completed.filter(o => o.order_type === 'delivery').length);
      } else {
        console.log('Unable to load completed counts', completedResult.reason);
      }
    };
    loadCounts();
    const interval = setInterval(loadCounts, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <View style={[styles.container, isNarrow && styles.containerNarrow]}>
      {/* HEADER SECTION */}
      <View style={styles.header}>
        {/* App Logo */}
        <View style={styles.logoContainer}>
          <View style={styles.logoCore}>
            <CircuitBoard size={30} color={COLORS.secondary} />
          </View>
        </View>

        {/* App Title */}
        <Text style={styles.title}>Bhojan Billing Dashboard</Text>
      </View>

      {/* DINE-IN BUTTON */}
      <TouchableOpacity style={[styles.button, isNarrow && styles.buttonNarrow]} activeOpacity={0.7} onPress={() => onSelectOrderType("dine-in")}>
        <View style={[styles.buttonContent, styles.buttonContentFlex]}>
          <View style={[styles.iconCircleBlue, isNarrow && styles.iconCircleNarrow]}>
            <UtensilsCrossed size={isNarrow ? 20 : 24} color={COLORS.primary} />
          </View>
          <Text style={[styles.buttonText, isNarrow && styles.buttonTextNarrow]}>Dine-In</Text>
        </View>
        <View style={[styles.buttonRight, isNarrow && styles.buttonRightNarrow]}>
          <TouchableOpacity style={styles.badgeGroup} activeOpacity={0.7} onPress={(e) => { e.stopPropagation?.(); onViewOngoing('dine-in'); }}>
            <View style={[styles.circleBadge, styles.circleBadgeOngoing, isNarrow && styles.circleBadgeNarrow]}>
              <Text style={styles.circleBadgeText}>{dineInCount}</Text>
            </View>
            <Text style={styles.badgeLabel}>ONGOING</Text>
          </TouchableOpacity>
          <View style={[styles.badgeDivider, isNarrow && styles.badgeDividerNarrow]} />
          <TouchableOpacity style={styles.badgeGroup} activeOpacity={0.7} onPress={(e) => { e.stopPropagation?.(); onViewCompleted('dine-in'); }}>
            <View style={[styles.circleBadge, styles.circleBadgeDone, isNarrow && styles.circleBadgeNarrow]}>
              <Text style={styles.circleBadgeTextDone}>{dineInDone}</Text>
            </View>
            <Text style={styles.badgeLabelDone}>COMPLETED</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>

      {/* TAKEAWAY BUTTON */}
      <TouchableOpacity style={[styles.button, isNarrow && styles.buttonNarrow]} activeOpacity={0.7} onPress={() => onSelectOrderType("takeaway")}>
        <View style={[styles.buttonContent, styles.buttonContentFlex]}>
          <View style={[styles.iconCircleOrange, isNarrow && styles.iconCircleNarrow]}>
            <ShoppingBag size={isNarrow ? 20 : 24} color={COLORS.accent} />
          </View>
          <Text style={[styles.buttonText, isNarrow && styles.buttonTextNarrow]}>Takeaway</Text>
        </View>
        <View style={[styles.buttonRight, isNarrow && styles.buttonRightNarrow]}>
          <TouchableOpacity style={styles.badgeGroup} activeOpacity={0.7} onPress={(e) => { e.stopPropagation?.(); onViewOngoing('takeaway'); }}>
            <View style={[styles.circleBadge, takeawayCount > 0 ? styles.circleBadgeOngoing : styles.circleBadgeZero, isNarrow && styles.circleBadgeNarrow]}>
              <Text style={takeawayCount > 0 ? styles.circleBadgeText : styles.circleBadgeTextZero}>{takeawayCount}</Text>
            </View>
            <Text style={styles.badgeLabel}>ONGOING</Text>
          </TouchableOpacity>
          <View style={[styles.badgeDivider, isNarrow && styles.badgeDividerNarrow]} />
          <TouchableOpacity style={styles.badgeGroup} activeOpacity={0.7} onPress={(e) => { e.stopPropagation?.(); onViewCompleted('takeaway'); }}>
            <View style={[styles.circleBadge, styles.circleBadgeDone, isNarrow && styles.circleBadgeNarrow]}>
              <Text style={styles.circleBadgeTextDone}>{takeawayDone}</Text>
            </View>
            <Text style={styles.badgeLabelDone}>COMPLETED</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>

      {/* SELF-SERVICE BUTTON */}
      <TouchableOpacity style={[styles.button, isNarrow && styles.buttonNarrow]} activeOpacity={0.7} onPress={() => onSelectOrderType("delivery")}>
        <View style={[styles.buttonContent, styles.buttonContentFlex]}>
          <View style={[styles.iconCircleOrange, isNarrow && styles.iconCircleNarrow]}>
            <HandPlatter size={isNarrow ? 20 : 24} color={COLORS.secondary} />
          </View>
          <Text style={[styles.buttonText, isNarrow && styles.buttonTextNarrow]}>Self Service</Text>
        </View>
        <View style={[styles.buttonRight, isNarrow && styles.buttonRightNarrow]}>
          <TouchableOpacity style={styles.badgeGroup} activeOpacity={0.7} onPress={(e) => { e.stopPropagation?.(); onViewOngoing('delivery'); }}>
            <View style={[styles.circleBadge, selfServiceCount > 0 ? styles.circleBadgeOngoing : styles.circleBadgeZero, isNarrow && styles.circleBadgeNarrow]}>
              <Text style={selfServiceCount > 0 ? styles.circleBadgeText : styles.circleBadgeTextZero}>{selfServiceCount}</Text>
            </View>
            <Text style={styles.badgeLabel}>ONGOING</Text>
          </TouchableOpacity>
          <View style={[styles.badgeDivider, isNarrow && styles.badgeDividerNarrow]} />
          <TouchableOpacity style={styles.badgeGroup} activeOpacity={0.7} onPress={(e) => { e.stopPropagation?.(); onViewCompleted('delivery'); }}>
            <View style={[styles.circleBadge, styles.circleBadgeDone, isNarrow && styles.circleBadgeNarrow]}>
              <Text style={styles.circleBadgeTextDone}>{selfServiceDone}</Text>
            </View>
            <Text style={styles.badgeLabelDone}>COMPLETED</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>


      {/* FLOATING ACTION BUTTON (Quick Order) */}
      <View style={styles.fabWrapper}>
        <TouchableOpacity
          style={styles.fab}
          activeOpacity={0.7}
          onPress={onQuickOrder}
        >
          <Plus size={28} color={COLORS.textOnPrimary} />
        </TouchableOpacity>
        <Text style={styles.fabLabel}>Create Order</Text>
      </View>

      <View style={styles.bottomRow}>
        <TouchableOpacity style={styles.kitchenButton} onPress={onKitchen}>
          <Text style={styles.kitchenText}>Go to Kitchen</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.waitlistButton} onPress={onViewWaitlist}>
          <Clock size={15} color={COLORS.textOnPrimary} />
          <Text style={styles.waitlistText}>Waitlist</Text>
        </TouchableOpacity>
      </View>

    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  bottomRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  kitchenButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: COLORS.secondary,
    borderRadius: 10,
  },
  kitchenText: {
    color: COLORS.textOnPrimary,
    fontWeight: '600',
  },
  waitlistButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: '#B8860B',
    borderRadius: 10,
  },
  waitlistText: {
    color: COLORS.textOnPrimary,
    fontWeight: '600',
  },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  fabWrapper: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    alignItems: 'center',
  },
  fabLabel: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },

  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: COLORS.primaryDark,
  },

  header: {
    alignItems: "center",
    marginBottom: 32,
  },

  logoContainer: {
    width: 92,
    height: 92,
    backgroundColor: COLORS.logoOuter,
    borderRadius: 46,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    elevation: 4,
    shadowColor: COLORS.logoOuter,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    borderWidth: 2,
    borderColor: COLORS.logoRing,
  },

  logoCore: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.logoInner,
    justifyContent: 'center',
    alignItems: 'center',
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLORS.textPrimary,
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 6,
  },

  button: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderRadius: 16,
    padding: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
    borderColor: COLORS.border,
    shadowColor: COLORS.primary,   
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },

  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
  },

  buttonText: {
    fontSize: 20,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },


  iconCircleBlue: {
    backgroundColor: COLORS.primaryDark,
    padding: 12,
    borderRadius: 999,
    marginRight: 16,
  },

  iconCircleOrange: {
    backgroundColor: COLORS.primaryDark,
    padding: 12,
    borderRadius: 999,
    marginRight: 16,
  },

  buttonRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  arrow: {
    transform: [{ rotate: "180deg" }],
  },

  badgeGroup: {
    alignItems: 'center',
    gap: 4,
  },
  badgeDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.border,
    marginHorizontal: 8,
  },
  circleBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleBadgeOngoing: {
    backgroundColor: COLORS.primary,
  },
  circleBadgeZero: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  circleBadgeDone: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#2E7D32',
  },
  circleBadgeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  circleBadgeTextZero: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '700',
  },
  circleBadgeTextDone: {
    color: '#2E7D32',
    fontSize: 14,
    fontWeight: '700',
  },
  badgeLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.5,
  },
  badgeLabelDone: {
    fontSize: 9,
    fontWeight: '700',
    color: '#2E7D32',
    letterSpacing: 0.5,
  },
  legend: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 4,
    marginBottom: 80,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendDotDone: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#2E7D32',
  },
  legendText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  // Responsive overrides for narrow screens (width < 380)
  containerNarrow: { padding: 16 },
  buttonNarrow: { padding: 14 },
  buttonContentFlex: { flexShrink: 1 },
  iconCircleNarrow: { padding: 9, marginRight: 12 },
  buttonTextNarrow: { fontSize: 16 },
  buttonRightNarrow: { gap: 6 },
  circleBadgeNarrow: { width: 34, height: 34, borderRadius: 17 },
  badgeDividerNarrow: { marginHorizontal: 4 },
});