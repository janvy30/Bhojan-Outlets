import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Platform, ActivityIndicator, Alert,
} from 'react-native';
import EditMenuModal from './EditMenuModal';

const BASE_URL = Platform.OS === 'web' ? 'http://localhost:5000' : 'http://10.0.2.2:5000';


const COLORS = {
  primary: '#1B4F8A',
  primaryLight: '#EAF1FB',
  bg: '#F4F6F9',
  card: '#FFFFFF',
  border: '#DDE3ED',
  text: '#0D1B2E',
  textMuted: '#7A8BA0',
  veg: '#2E7D32',
  vegBg: '#E8F5E9',
  nonveg: '#B71C1C',
  nonvegBg: '#FFEBEE',
  vegan: '#00695C',
  veganBg: '#E0F2F1',
};

type MenuItem = {
  id: number; item_name: string; item_alias?: string; sku?: string; category: string;
  sub_category?: string; description?: string; cuisine_type?: string;
  veg_type: 'Veg' | 'Non-Veg' | 'Vegan'; quantity?: string; sufficient_for?: string;
  spice_level?: string; image_uri?: string;
  pricing: Record<string, { price: number; isActive: boolean }>;
  is_active: boolean; is_deactivated: boolean;
};

const vegConfig = {
  Veg:       { dot: COLORS.veg,    bg: COLORS.vegBg,    label: 'Veg'     },
  'Non-Veg': { dot: COLORS.nonveg, bg: COLORS.nonvegBg, label: 'Non-Veg' },
  Vegan:     { dot: COLORS.vegan,  bg: COLORS.veganBg,  label: 'Vegan'   },
};

export default function DeactivatedItemsScreen({ onBack, onGoHome }: { onBack: () => void; onGoHome: () => void }) {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  const fetchDeactivated = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/api/menu?include_deactivated=true`);
      const json = await res.json();
      if (json.success) {
        setItems(json.data.filter((i: MenuItem) => i.is_deactivated));
      } else {
        Alert.alert('Error', 'Failed to load deactivated items.');
      }
    } catch {
      Alert.alert('Error', 'Cannot connect to server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDeactivated(); }, []);

  const renderItem = ({ item }: { item: MenuItem }) => {
    const vc = vegConfig[item.veg_type];
    return (
      <View style={styles.card}>
        <View style={styles.cardLeft}>
          <View style={[styles.vegDot, { backgroundColor: vc.dot }]} />
          <View style={styles.cardInfo}>
            <Text style={styles.itemName} numberOfLines={1}>{item.item_name}</Text>
            <View style={styles.metaRow}>
              <View style={styles.badge}><Text style={styles.badgeText}>{item.category}</Text></View>
              <View style={[styles.badge, { backgroundColor: vc.bg }]}><Text style={[styles.badgeText, { color: vc.dot }]}>{vc.label}</Text></View>
              {item.sku ? <View style={styles.badge}><Text style={styles.badgeText}>{item.sku}</Text></View> : null}
            </View>
            {item.description ? <Text style={styles.itemDesc} numberOfLines={1}>{item.description}</Text> : null}
          </View>
        </View>
        <TouchableOpacity style={styles.activateBtn} onPress={() => { setSelectedItem(item); setEditModalVisible(true); }} activeOpacity={0.8}>
          <Text style={styles.activateBtnText}>Activate</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.8}>
          <Text style={styles.backBtnText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Deactivated Items</Text>
        <View style={{ width: 36 }} />
      </View>

      <View style={styles.infoBanner}>
        <Text style={styles.infoText}>
          💡 Tap <Text style={{ fontWeight: '700' }}>Activate</Text> to open the item, toggle Status to Active, and save.
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.centerText}>Loading...</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyIcon}>✅</Text>
              <Text style={styles.emptyText}>No deactivated items</Text>
              <Text style={styles.emptySubText}>All your menu items are currently active</Text>
            </View>
          }
        />
      )}

      <EditMenuModal
        visible={editModalVisible}
        item={selectedItem}
        onClose={() => setEditModalVisible(false)}
        onSaved={() => { setEditModalVisible(false); onGoHome(); }}
        onDeleted={() => { setEditModalVisible(false); fetchDeactivated(); }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.primary, paddingTop: Platform.OS === 'ios' ? 54 : 16, paddingBottom: 16, paddingHorizontal: 16, elevation: 4, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  backBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
  infoBanner: { backgroundColor: COLORS.primaryLight, borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingHorizontal: 16, paddingVertical: 10 },
  infoText: { fontSize: 13, color: COLORS.primary, lineHeight: 18 },
  listContent: { padding: 16, paddingBottom: 40 },
  card: { backgroundColor: COLORS.card, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, padding: 14, marginBottom: 12, flexDirection: 'row', alignItems: 'center', elevation: 1, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  cardLeft: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  vegDot: { width: 12, height: 12, borderRadius: 6, marginTop: 4 },
  cardInfo: { flex: 1 },
  itemName: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 5 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginBottom: 4 },
  badge: { backgroundColor: COLORS.primaryLight, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeText: { fontSize: 11, color: COLORS.primary, fontWeight: '600' },
  itemDesc: { fontSize: 12, color: COLORS.textMuted, fontStyle: 'italic' },
  activateBtn: { backgroundColor: COLORS.primaryLight, borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8, marginLeft: 10 },
  activateBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 13 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  centerText: { marginTop: 12, fontSize: 14, color: COLORS.textMuted },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, fontWeight: '600', color: COLORS.text, marginBottom: 6 },
  emptySubText: { fontSize: 13, color: COLORS.textMuted },
});