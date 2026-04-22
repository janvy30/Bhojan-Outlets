import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  FlatList, ScrollView, Image, Animated, Platform,
  useWindowDimensions, ActivityIndicator, RefreshControl,
} from 'react-native';
import EditMenuModal from '../screens/EditMenuModal';

const BASE_URL = Platform.OS === 'web' ? 'http://localhost:5000' : 'http://10.0.2.2:5000';

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────
type MenuItem = {
  id: number; item_name: string; item_alias?: string; sku?: string; category: string;
  sub_category?: string; description?: string; cuisine_type?: string;
  veg_type: 'Veg' | 'Non-Veg' | 'Vegan'; quantity?: string; sufficient_for?: string;
  spice_level?: string; image_uris?: string[];
  pricing: Record<string, { price: number; isActive: boolean }>;
  is_active: boolean; is_deactivated: boolean;
};

// ─────────────────────────────────────────────
// COLORS
// ─────────────────────────────────────────────
const COLORS = {
  primary: '#1B4F8A',
  primaryLight: '#EAF1FB',
  primaryDark: '#0D3361',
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

// ─────────────────────────────────────────────
// VEG SYMBOL
// ─────────────────────────────────────────────
const VegSymbol = ({ type }: { type: 'Veg' | 'Non-Veg' | 'Vegan' }) => {
  const config = {
    Veg: { borderColor: COLORS.veg, dotColor: COLORS.veg },
    'Non-Veg': { borderColor: COLORS.nonveg, dotColor: COLORS.nonveg },
    Vegan: { borderColor: COLORS.vegan, dotColor: COLORS.vegan },
  }[type];
  const isVegan = type === 'Vegan';
  return (
    <View style={[styles.vegBox, { borderColor: config.borderColor }]}>
      {isVegan
        ? <View style={[styles.veganLeaf, { backgroundColor: config.dotColor }]} />
        : <View style={[styles.vegDot, { backgroundColor: config.dotColor }]} />}
    </View>
  );
};

const spiceColors: Record<string, { bg: string; text: string }> = {
  Mild: { bg: '#FFF8E1', text: '#E65100' },
  Medium: { bg: '#FFF3E0', text: '#BF360C' },
  Spicy: { bg: '#FFEBEE', text: '#B71C1C' },
};

// ─────────────────────────────────────────────
// IMAGE CAROUSEL 
// ─────────────────────────────────────────────
const ImageCarousel = ({ uris, width, height, isInactive }: { uris: string[]; width: number; height: number; isInactive: boolean }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!uris || uris.length === 0) {
    return (
      <View style={[styles.cardImagePlaceholder, { height }, isInactive && { backgroundColor: '#E0E0E0' }]}>
        <Text style={styles.cardImageEmoji}>🍽️</Text>
      </View>
    );
  }

  const fullUris = uris.map((u: string) => u.startsWith('http') ? u : `${BASE_URL}${u}`);
  const goPrev = () => setActiveIndex(i => Math.max(0, i - 1));
  const goNext = () => setActiveIndex(i => Math.min(fullUris.length - 1, i + 1));

  return (
    <View style={{ width, height }}>
      <Image
        source={{ uri: fullUris[activeIndex] }}
        style={[{ width, height, resizeMode: 'cover' }, isInactive && { opacity: 0.4 }]}
      />
      {fullUris.length > 1 && (
        <>
          {activeIndex > 0 && (
            <TouchableOpacity style={styles.arrowLeft} onPress={goPrev} activeOpacity={0.8}>
              <Text style={styles.arrowText}>‹</Text>
            </TouchableOpacity>
          )}
          {activeIndex < fullUris.length - 1 && (
            <TouchableOpacity style={styles.arrowRight} onPress={goNext} activeOpacity={0.8}>
              <Text style={styles.arrowText}>›</Text>
            </TouchableOpacity>
          )}
          <View style={styles.dotRow}>
            {fullUris.map((_: string, i: number) => (
              <View key={i} style={[styles.dot, i === activeIndex && styles.dotActive]} />
            ))}
          </View>
        </>
      )}
    </View>
  );
};

// ─────────────────────────────────────────────
// FLIP CARD
// ─────────────────────────────────────────────
const FlipCard = ({ item, cardWidth, onEdit }: { item: MenuItem; cardWidth: number; onEdit: (item: MenuItem) => void }) => {
  const animVal = useRef(new Animated.Value(0)).current;
  const buttonPressed = useRef(false);

  const flipToBack = () => Animated.timing(animVal, { toValue: 1, duration: 380, useNativeDriver: Platform.OS !== 'web' }).start();
  const flipToFront = () => {
    if (buttonPressed.current) { buttonPressed.current = false; return; }
    Animated.timing(animVal, { toValue: 0, duration: 380, useNativeDriver: Platform.OS !== 'web' }).start();
  };

  const frontRotateY = animVal.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['0deg', '90deg', '90deg'] });
  const backRotateY = animVal.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['-90deg', '-90deg', '0deg'] });
  const frontOpacity = animVal.interpolate({ inputRange: [0, 0.49, 0.5], outputRange: [1, 1, 0] });
  const backOpacity = animVal.interpolate({ inputRange: [0.5, 0.51, 1], outputRange: [0, 1, 1] });

  const lowestPrice = item.pricing ? Math.min(...Object.values(item.pricing).map(v => v.price)) : null;
  const activeOrderTypes = item.pricing ? Object.entries(item.pricing).filter(([_, v]) => v.isActive) : [];
  const isInactive = !item.is_active;
  const CARD_HEIGHT = cardWidth * 1.35;
  const IMG_HEIGHT = cardWidth * 0.62;

  // Normalize image_uris — DB may return parsed array or JSON string
  const imageUris: string[] = (() => {
    if (!item.image_uris) return [];
    if (typeof item.image_uris === 'string') {
      try { return JSON.parse(item.image_uris); } catch { return []; }
    }
    return item.image_uris;
  })();

  const orderTypeColors: Record<string, { bg: string; text: string; border: string }> = {
    'Dine-In': { bg: '#E8F5E9', text: '#1B5E20', border: '#A5D6A7' },
    'Takeaway': { bg: '#FFF8E1', text: '#4E2D04', border: '#FFD54F' },
    'AC Section': { bg: '#E3F2FD', text: '#0D47A1', border: '#90CAF9' },
    'Delivery': { bg: '#EDE7F6', text: '#311B92', border: '#B39DDB' },
  };

  return (
    <View style={{ width: cardWidth, height: CARD_HEIGHT, marginBottom: 12 }}>
      {/* FRONT */}
      <Animated.View style={[styles.cardFace, { width: cardWidth, height: CARD_HEIGHT, opacity: frontOpacity, transform: [{ rotateY: frontRotateY }] }]}>
        <TouchableOpacity onPress={flipToBack} style={{ flex: 1 }} activeOpacity={0.97}>
          <View style={[styles.cardImageWrapper, { height: IMG_HEIGHT }]}>
            <ImageCarousel uris={imageUris} width={cardWidth} height={IMG_HEIGHT} isInactive={isInactive} />
            <View style={styles.vegBadgeOnImage}><VegSymbol type={item.veg_type} /></View>
            {isInactive && (
              <View style={styles.inactiveBadge}>
                <Text style={styles.inactiveBadgeText}>Unavailable</Text>
              </View>
            )}
          </View>
          <View style={[styles.cardBody, isInactive && styles.cardBodyInactive]}>
            <Text style={[styles.cardName, isInactive && styles.cardNameInactive]} numberOfLines={2}>{item.item_name}</Text>
            <View style={styles.frontMetaRow}>
              {item.cuisine_type ? <View style={styles.frontChip}><Text style={styles.frontChipText}>{item.cuisine_type}</Text></View> : null}
              {item.spice_level && item.spice_level !== 'None' ? (
                <View style={[styles.frontChip, { backgroundColor: spiceColors[item.spice_level]?.bg ?? '#F5F5F5' }]}>
                  <Text style={[styles.frontChipText, { color: spiceColors[item.spice_level]?.text ?? COLORS.textMuted }]}>{item.spice_level}</Text>
                </View>
              ) : null}
            </View>
            {item.sufficient_for ? <Text style={styles.frontServes}>👥 {item.sufficient_for} pax</Text> : null}
            <View style={styles.cardFooter}>
              {lowestPrice !== null && <Text style={styles.cardPrice}>₹{lowestPrice}</Text>}
              <Text style={styles.flipHint}>tap ›</Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>

      {/* BACK */}
      <Animated.View style={[styles.cardFace, styles.cardBack, { width: cardWidth, height: CARD_HEIGHT, opacity: backOpacity, transform: [{ rotateY: backRotateY }] }]}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={flipToFront}>
          <View style={styles.backHeaderRow}>
            <VegSymbol type={item.veg_type} />
            <Text style={styles.backHeaderName} numberOfLines={1}>{item.item_name}</Text>
            <TouchableOpacity style={styles.backEditBtnTop} onPress={() => { buttonPressed.current = true; onEdit(item); }} activeOpacity={0.8}>
              <Text style={styles.backEditBtnTopText}>✏️</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 10, paddingTop: 6 }} showsVerticalScrollIndicator={false} nestedScrollEnabled>
            {item.description ? <Text style={styles.backDesc}>{item.description}</Text> : null}
            {activeOrderTypes.length > 0 ? (
              <View style={styles.pricingBlock}>
                <Text style={styles.pricingLabel}>Pricing</Text>
                {activeOrderTypes.map(([type, val]) => {
                  const c = orderTypeColors[type] ?? orderTypeColors['Delivery'];
                  return (
                    <View key={type} style={[styles.orderTypeBtn, { backgroundColor: c.bg, borderColor: c.border }]}>
                      <Text style={[styles.orderTypeBtnLabel, { color: c.text }]}>{type}</Text>
                      <Text style={[styles.orderTypeBtnPrice, { color: c.text }]}>₹{val.price}</Text>
                    </View>
                  );
                })}
              </View>
            ) : (
              <View style={styles.allInactiveNotice}>
                <Text style={styles.allInactiveText}>All pricing options inactive</Text>
              </View>
            )}
          </ScrollView>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

// ─────────────────────────────────────────────
// MAIN SCREEN
// ─────────────────────────────────────────────
// CHANGE 1: Replaced `navigation` prop with `onAdd` callback
export default function MenuHomeScreen({ navigation, onAdd, onDeactivated }: { navigation?: any; onAdd?: () => void; onDeactivated?: () => void }) {
  const { width: screenWidth } = useWindowDimensions();
  const isLandscape = screenWidth > 600;
  const numColumns = isLandscape ? 4 : 2;
  const PADDING = 16;
  const GAP = 10;
  const cardWidth = (screenWidth - PADDING * 2 - GAP * (numColumns - 1)) / numColumns;

  const [search, setSearch] = useState('');
  const [vegFilter, setVegFilter] = useState<'All' | 'Veg' | 'Non-Veg' | 'Vegan'>('All');
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  const fetchMenu = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    setError('');
    try {
      const response = await fetch(`${BASE_URL}/api/menu`);
      const json = await response.json();
      if (json.success) setMenuItems(json.data);
      else setError('Failed to load menu.');
    } catch {
      setError('Cannot connect to server. Make sure the server is running.');
    } finally {
      setLoading(false); setRefreshing(false);
    }
  }, []);

  // CHANGE 2: Removed navigation.addListener focus effect — no navigator here
  useEffect(() => { fetchMenu(); }, []);

  const filteredItems = useMemo(() => menuItems.filter(item => {
    if (item.is_deactivated) return false;
    const matchesSearch =
      item.item_name.toLowerCase().includes(search.toLowerCase()) ||
      (item.sku ?? '').toLowerCase().includes(search.toLowerCase());
    const matchesVeg = vegFilter === 'All' || item.veg_type === vegFilter;
    return matchesSearch && matchesVeg;
  }), [search, vegFilter, menuItems]);

  const VEG_FILTERS: Array<'All' | 'Veg' | 'Non-Veg' | 'Vegan'> = ['All', 'Veg', 'Non-Veg', 'Vegan'];
  const filterColors: Record<string, { active: string; bg: string; border: string }> = {
    All: { active: COLORS.primary, bg: COLORS.primaryLight, border: COLORS.primary },
    Veg: { active: COLORS.veg, bg: COLORS.vegBg, border: COLORS.veg },
    'Non-Veg': { active: COLORS.nonveg, bg: COLORS.nonvegBg, border: COLORS.nonveg },
    Vegan: { active: COLORS.vegan, bg: COLORS.veganBg, border: COLORS.vegan },
  };

  const renderItem = ({ item }: { item: MenuItem }) => (
    <FlipCard item={item} cardWidth={cardWidth} onEdit={(i) => { setSelectedItem(i); setEditModalVisible(true); }} />
  );

  const renderHeader = () => (
    <View style={styles.filterBar}>
      {VEG_FILTERS.map(f => {
        const isSelected = vegFilter === f;
        const fc = filterColors[f];
        return (
          <TouchableOpacity key={f} style={[styles.filterPill, isSelected && { backgroundColor: fc.bg, borderColor: fc.border }]} onPress={() => setVegFilter(f)} activeOpacity={0.8}>
            {f !== 'All' && <View style={[styles.filterDot, { backgroundColor: fc.active }]} />}
            <Text style={[styles.filterPillText, isSelected && { color: fc.active, fontWeight: '700' }]}>{f}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  return (
    <View style={styles.screen}>
      <View style={styles.stickyHeader}>
        <View style={styles.topBar}>
          <View style={styles.searchWrapper}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput style={styles.searchInput} placeholder="Search menu..." placeholderTextColor="#aaa" value={search} onChangeText={setSearch} />
            {search.length > 0 && <TouchableOpacity onPress={() => setSearch('')}><Text style={styles.searchClear}>✕</Text></TouchableOpacity>}
          </View>
          {/* CHANGE 3: Replaced navigation.navigate('AddMenuScreen') with onAdd() */}
          <TouchableOpacity style={styles.addBtn} onPress={() => onAdd ? onAdd() : navigation?.navigate('AddMenuScreen')} activeOpacity={0.85}>
            <Text style={styles.addBtnText}>+ Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.centerText}>Loading menu...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerState}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => fetchMenu()}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          key={numColumns}
          data={filteredItems}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          numColumns={numColumns}
          columnWrapperStyle={numColumns > 1 ? { gap: GAP, paddingHorizontal: PADDING } : null}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={renderHeader}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchMenu(true)} colors={[COLORS.primary]} />}
          ListEmptyComponent={
            <View style={styles.centerState}>
              <Text style={styles.emptyIcon}>🍽️</Text>
              <Text style={styles.emptyText}>No menu items found</Text>
              <Text style={styles.emptySubText}>{search ? 'Try a different search term' : 'Add your first item!'}</Text>
            </View>
          }
        />
      )}

      <EditMenuModal
        visible={editModalVisible}
        item={selectedItem}
        onClose={() => setEditModalVisible(false)}
        onSaved={() => fetchMenu()}
        onDeleted={() => fetchMenu()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  stickyHeader: { backgroundColor: COLORS.primary, paddingTop: Platform.OS === 'ios' ? 54 : 16, paddingBottom: 12, paddingHorizontal: 16, elevation: 6, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  searchWrapper: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 10, height: 42 },
  searchIcon: { fontSize: 14, marginRight: 6 },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text, paddingVertical: 0 },
  searchClear: { fontSize: 13, color: COLORS.textMuted, paddingLeft: 6 },
  addBtn: { backgroundColor: '#fff', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10 },
  addBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 14 },
  filterBar: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 12, gap: 8, backgroundColor: COLORS.bg, flexWrap: 'wrap' },
  filterPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.card, gap: 5 },
  filterDot: { width: 8, height: 8, borderRadius: 4 },
  filterPillText: { fontSize: 13, color: COLORS.textMuted, fontWeight: '500' },
  listContent: { paddingBottom: 100, paddingTop: 4 },
  centerState: { alignItems: 'center', paddingTop: 80 },
  centerText: { marginTop: 12, fontSize: 14, color: COLORS.textMuted },
  errorIcon: { fontSize: 40, marginBottom: 10 },
  errorText: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center', paddingHorizontal: 32, marginBottom: 16 },
  retryBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 10 },
  retryBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, fontWeight: '600', color: COLORS.text, marginBottom: 6 },
  emptySubText: { fontSize: 13, color: COLORS.textMuted },
  cardFace: { position: 'absolute', backgroundColor: COLORS.card, borderRadius: 14, borderWidth: 0.5, borderColor: COLORS.border, overflow: 'hidden', elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
  cardBack: { backgroundColor: COLORS.card },
  cardImageWrapper: { width: '100%', backgroundColor: '#EEF2F7', position: 'relative' },
  cardImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  cardImagePlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EEF2F7' },
  cardImageEmoji: { fontSize: 30 },
  vegBadgeOnImage: { position: 'absolute', top: 7, left: 7, zIndex: 10 },
  dotRow: { position: 'absolute', bottom: 5, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 4 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.5)' },
  dotActive: { backgroundColor: '#fff', width: 12 },
  arrowLeft: { position: 'absolute', left: 4, top: '50%', marginTop: -14, backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: 14, width: 24, height: 28, alignItems: 'center', justifyContent: 'center' },
  arrowRight: { position: 'absolute', right: 4, top: '50%', marginTop: -14, backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: 14, width: 24, height: 28, alignItems: 'center', justifyContent: 'center' },
  arrowText: { color: '#fff', fontSize: 20, fontWeight: '700', lineHeight: 26 },
  cardBody: { padding: 9, flex: 1, justifyContent: 'space-between' },
  cardName: { fontSize: 13, fontWeight: '600', color: COLORS.text, lineHeight: 17, marginBottom: 4 },
  frontMetaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 4 },
  frontChip: { backgroundColor: COLORS.primaryLight, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  frontChipText: { fontSize: 12, color: COLORS.primary, fontWeight: '700' },
  frontServes: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600', marginBottom: 3 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  cardPrice: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  flipHint: { fontSize: 10, color: COLORS.textMuted },
  vegBox: { width: 18, height: 18, borderRadius: 3, borderWidth: 2, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  vegDot: { width: 9, height: 9, borderRadius: 5 },
  veganLeaf: { width: 9, height: 9, borderRadius: 9, borderTopRightRadius: 0, borderBottomLeftRadius: 0, transform: [{ rotate: '-45deg' }] },
  backEditBtnTop: { backgroundColor: COLORS.primary, paddingVertical: 8, paddingHorizontal: 12, alignItems: 'center', flexDirection: 'row', justifyContent: 'flex-end', gap: 4 },
  backHeaderRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primary, paddingHorizontal: 10, paddingVertical: 8, gap: 6 },
  backHeaderName: { flex: 1, fontSize: 12, fontWeight: '700', color: '#fff' },
  backEditBtnTopText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  backDesc: { fontSize: 11, color: COLORS.textMuted, lineHeight: 15, marginBottom: 6 },
  pricingBlock: { marginBottom: 6 },
  pricingLabel: { fontSize: 10, color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 5 },
  orderTypeBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 8, borderWidth: 0.5, paddingHorizontal: 10, paddingVertical: 7, marginBottom: 5 },
  orderTypeBtnLabel: { fontSize: 11, fontWeight: '600', flex: 1 },
  orderTypeBtnPrice: { fontSize: 12, fontWeight: '700', marginRight: 6 },
  allInactiveNotice: { backgroundColor: '#F5F5F5', borderRadius: 8, padding: 8, alignItems: 'center', marginTop: 4 },
  allInactiveText: { fontSize: 11, color: COLORS.textMuted, fontStyle: 'italic' },
  cardImageInactive: { opacity: 0.4 },
  cardBodyInactive: { opacity: 0.5 },
  cardNameInactive: { color: '#9E9E9E' },
  inactiveBadge: { position: 'absolute', bottom: 6, left: 0, right: 0, alignItems: 'center', zIndex: 10 },
  inactiveBadgeText: { backgroundColor: 'rgba(0,0,0,0.55)', color: '#fff', fontSize: 10, fontWeight: '700', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10, overflow: 'hidden', letterSpacing: 0.5, textTransform: 'uppercase' },
});