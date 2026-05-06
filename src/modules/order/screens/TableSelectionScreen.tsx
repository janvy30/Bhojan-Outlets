import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TextInput,
  Modal,
  FlatList,
  Platform,
} from 'react-native';
import { CalendarPlus, ChevronLeft, ChevronDown, Search, Users } from 'lucide-react-native';
import { COLORS } from '../../../theme/colors';
import BASE_URL from '../../../config/api';
import ReservationScreen from './ReservationScreen';
import { fetchOngoingOrders } from '../services/orderService';
import { useAuth } from '../../../context/AuthContext';

interface Table {
  id: number;
  table_number: number;
  status: string;
  capacity: number;
  section: string | null;
  client_id: number | null;
  outlet_id: number | null;
}

type TableFilter = 'all' | 'available' | 'occupied' | 'reserved' | 'needs_cleaning';

const normalizeStatus = (status: string): TableFilter => {
  const normalized = status.toLowerCase().replace(/[\s-]/g, '_');
  if (normalized === 'vacant' || normalized === 'available') return 'available';
  if (normalized === 'occupied') return 'occupied';
  if (normalized === 'reserved') return 'reserved';
  if (normalized === 'needs_cleaning') return 'needs_cleaning';
  return 'available';
};

function getSectionNames(tables: Table[]): string[] {
  const seen = new Set<string>();
  for (const t of tables) seen.add(t.section?.trim() || 'General');
  return Array.from(seen);
}

interface TableSelectionScreenProps {
  onBack?: () => void;
  onSelectTable: (table: Table) => void;
  initialSection?: string;
}

export default function TableSelectionScreen({ onBack = () => {}, onSelectTable, initialSection }: Readonly<TableSelectionScreenProps>) {
  const { user } = useAuth();
  const roleName = String(user?.role_name ?? user?.role?.role_name ?? user?.role ?? '').toUpperCase();
  const canReserve = roleName.includes('ADMIN') || roleName.startsWith('MANAGER');

  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showReservation, setShowReservation] = useState(false);
  const [activeFilter, setActiveFilter] = useState<TableFilter>('all');
  const [selectedSection, setSelectedSection] = useState<string>(initialSection || '');
  const [showSectionPicker, setShowSectionPicker] = useState(false);
  const [showSearchBox, setShowSearchBox] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [readyTableIds, setReadyTableIds] = useState<Set<number>>(new Set());
  const blinkAnim = useRef(new Animated.Value(1)).current;

  // Continuous blink animation — runs as long as the component is mounted.
  // Overlay visibility is controlled via readyTableIds, not by stopping this.
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(blinkAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
        Animated.timing(blinkAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [blinkAnim]);

  const fetchReadyTables = async () => {
    try {
      const orders = await fetchOngoingOrders();
      const ids = new Set<number>();
      for (const order of orders) {
        if (order.order_type === 'dine-in' && order.table_id !== null) {
          if (order.items.some(item => (item.kot_status || item.status || '').toUpperCase() === 'READY')) {
            ids.add(order.table_id);
          }
        }
      }
      setReadyTableIds(ids);
    } catch {
      // non-critical; silently ignore
    }
  };

  useEffect(() => {
    fetchReadyTables();
    const interval = setInterval(fetchReadyTables, 10_000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => { fetchTables(); }, []);

  const fetchTables = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${BASE_URL}/tables`);
      if (!response.ok) throw new Error(`API error: ${response.status}`);
      const data: Table[] = await response.json();
      setTables(data);
      // auto-select first section on initial load
      setSelectedSection(prev => prev || initialSection || getSectionNames(data)[0] || 'General');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch tables');
    } finally {
      setLoading(false);
    }
  };

  const sectionNames = getSectionNames(tables);

  const sectionTables = selectedSection
    ? tables.filter(t => (t.section?.trim() || 'General') === selectedSection)
    : tables;

  const statusCounts = sectionTables.reduce(
    (acc, t) => { const k = normalizeStatus(t.status); acc[k]++; acc.all++; return acc; },
    { all: 0, available: 0, occupied: 0, reserved: 0, needs_cleaning: 0 },
  );

  const filteredTables = tables.filter((t) => {
    const statusKey = normalizeStatus(t.status);
    const tableSection = t.section?.trim() || 'General';
    return (
      (activeFilter === 'all' || statusKey === activeFilter) &&
      (!selectedSection || tableSection === selectedSection) &&
      (searchText.trim() === '' || String(t.table_number).includes(searchText.trim()))
    );
  });

  const renderTableCard = (item: Table) => {
    const statusKey = normalizeStatus(item.status);
    let cardStyle = styles.occupied;
    if (statusKey === 'available') cardStyle = styles.available;
    else if (statusKey === 'reserved') cardStyle = styles.reserved;
    else if (statusKey === 'needs_cleaning') cardStyle = styles.needsCleaning;

    const hasReadyOrder = readyTableIds.has(item.id);

    return (
      <TouchableOpacity key={item.id} onPress={() => onSelectTable(item)} style={[styles.table, cardStyle, hasReadyOrder && styles.readyBorder]}>
        {hasReadyOrder && (
          <Animated.View style={[styles.readyBadge, { opacity: blinkAnim }]} pointerEvents="none">
            <Text style={styles.readyBadgeText}>Ready</Text>
          </Animated.View>
        )}
        <Text style={styles.tableNumber}>{item.table_number}</Text>
        <Text style={styles.tableStatus}>{statusKey.replace('_', ' ')}</Text>
        <View style={styles.capacityBadge}>
          <Users size={12} color={COLORS.textSecondary} />
          <Text style={styles.capacityValue}>{item.capacity}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderSectionPicker = () => {
    if (Platform.OS === 'web') {
      return (
        <View style={styles.sectionBtn}>
          <select
            value={selectedSection}
            onChange={(e: any) => setSelectedSection(e.target.value)}
            style={{
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: 11,
              fontWeight: '600',
              color: COLORS.textPrimary,
              cursor: 'pointer',
              width: '100%',
            }}
          >
            {sectionNames.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </View>
      );
    }

    return (
      <>
        <TouchableOpacity style={styles.sectionBtn} onPress={() => setShowSectionPicker(true)} activeOpacity={0.8}>
          <Text style={styles.sectionBtnText} numberOfLines={1}>{selectedSection || '—'}</Text>
          <ChevronDown size={11} color={COLORS.textSecondary} />
        </TouchableOpacity>

        <Modal visible={showSectionPicker} transparent animationType="fade">
          <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowSectionPicker(false)}>
            <View style={styles.pickerSheet}>
              <Text style={styles.pickerTitle}>Section</Text>
              <FlatList
                data={sectionNames}
                keyExtractor={s => s}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[styles.pickerOption, item === selectedSection && styles.pickerOptionActive]}
                    onPress={() => { setSelectedSection(item); setShowSectionPicker(false); }}
                  >
                    <Text style={[styles.pickerOptionText, item === selectedSection && styles.pickerOptionTextActive]}>
                      {item}
                    </Text>
                    {item === selectedSection && <View style={styles.pickerDot} />}
                  </TouchableOpacity>
                )}
              />
            </View>
          </TouchableOpacity>
        </Modal>
      </>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <ChevronLeft size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.header}>Select Table</Text>
        {canReserve && (
          <TouchableOpacity style={styles.reserveBtn} onPress={() => setShowReservation(true)}>
            <CalendarPlus size={16} color={COLORS.textOnPrimary} />
            <Text style={styles.reserveBtnText}>Reserve Table</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Toolbar: status chips | section | search */}
      <View style={styles.toolbarRow}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipsScroll}
          contentContainerStyle={styles.chipsContainer}
        >
          {([
            { key: 'all', label: `All (${statusCounts.all})`, style: styles.chipAll },
            { key: 'available', label: `Available (${statusCounts.available})`, style: styles.chipAvailable },
            { key: 'occupied', label: `Occupied (${statusCounts.occupied})`, style: styles.chipOccupied },
            { key: 'reserved', label: `Reserved (${statusCounts.reserved})`, style: styles.chipReserved },
            { key: 'needs_cleaning', label: `Cleaning (${statusCounts.needs_cleaning})`, style: styles.chipCleaning },
          ] as { key: TableFilter; label: string; style: object }[]).map(({ key, label, style }) => (
            <TouchableOpacity
              key={key}
              style={[styles.chip, style, activeFilter === key && styles.chipActive]}
              onPress={() => setActiveFilter(key)}
            >
              <Text style={styles.chipText}>{label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {renderSectionPicker()}

        {showSearchBox ? (
          <TextInput
            style={styles.searchInput}
            placeholder="Table #"
            placeholderTextColor={COLORS.textSecondary}
            value={searchText}
            onChangeText={setSearchText}
            keyboardType="number-pad"
            autoFocus
            onBlur={() => { if (!searchText.trim()) setShowSearchBox(false); }}
          />
        ) : (
          <TouchableOpacity style={styles.iconBtn} onPress={() => setShowSearchBox(true)}>
            <Search size={15} color={COLORS.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {loading && (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading tables...</Text>
        </View>
      )}

      {error && !loading && (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>Error: {error}</Text>
          <TouchableOpacity onPress={fetchTables} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {!loading && !error && (
        <ScrollView showsVerticalScrollIndicator={false}>
          {filteredTables.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No tables match this filter</Text>
            </View>
          ) : (
            <View style={styles.tableGrid}>
              {filteredTables.map(renderTableCard)}
            </View>
          )}
        </ScrollView>
      )}

      {showReservation && <ReservationScreen onClose={() => setShowReservation(false)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: COLORS.primaryDark },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
  loadingText: { fontSize: 16, color: COLORS.textPrimary, marginTop: 10 },
  errorText: { fontSize: 16, color: COLORS.danger, textAlign: 'center' },
  retryButton: { backgroundColor: COLORS.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  retryButtonText: { color: COLORS.textOnPrimary, fontSize: 16, fontWeight: '600' },

  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  backButton: { padding: 6, borderRadius: 12 },
  header: { flex: 1, textAlign: 'center', fontSize: 22, fontWeight: 'bold', color: COLORS.textPrimary },
  reserveBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: COLORS.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8,
  },
  reserveBtnText: { fontSize: 13, fontWeight: '600', color: COLORS.textOnPrimary },

  toolbarRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 14 },
  chipsScroll: { flex: 1 },
  chipsContainer: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingRight: 4 },
  chip: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 7, borderWidth: 1 },
  chipActive: { borderColor: COLORS.textPrimary },
  chipAll: { backgroundColor: '#E9F3FF', borderColor: '#C8E2FF' },
  chipAvailable: { backgroundColor: '#E7F8EE', borderColor: '#C7ECD5' },
  chipOccupied: { backgroundColor: '#FCE9E9', borderColor: '#F4C5C5' },
  chipReserved: { backgroundColor: '#FFF4D9', borderColor: '#FFE7A3' },
  chipCleaning: { backgroundColor: '#F0F0F3', borderColor: '#DFDFE5' },
  chipText: { fontSize: 11, fontWeight: '600', color: COLORS.textPrimary },

  sectionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    height: 32, paddingHorizontal: 8, borderRadius: 7,
    borderWidth: 1, borderColor: COLORS.border,
    backgroundColor: COLORS.white, maxWidth: 110,
  },
  sectionBtnText: { fontSize: 11, fontWeight: '600', color: COLORS.textPrimary, flex: 1 },

  iconBtn: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 7,
    height: 32, width: 32, justifyContent: 'center', alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  searchInput: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 7,
    height: 32, width: 90, paddingHorizontal: 8,
    color: COLORS.textPrimary, backgroundColor: COLORS.white, fontSize: 12,
  },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', alignItems: 'center' },
  pickerSheet: {
    backgroundColor: COLORS.card, borderRadius: 12, width: 220,
    maxHeight: 300, paddingVertical: 6, borderWidth: 1, borderColor: COLORS.border,
  },
  pickerTitle: {
    fontSize: 11, fontWeight: '700', color: COLORS.textSecondary,
    paddingHorizontal: 14, paddingBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5,
  },
  pickerOption: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 11, paddingHorizontal: 14,
    borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  pickerOptionActive: { backgroundColor: '#F0F6FF' },
  pickerOptionText: { flex: 1, fontSize: 14, color: COLORS.textPrimary },
  pickerOptionTextActive: { fontWeight: '700', color: COLORS.primary },
  pickerDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.primary },

  tableGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  table: { width: '30%', margin: '1.5%', height: 90, justifyContent: 'center', alignItems: 'center', borderRadius: 10 },
  available: { backgroundColor: COLORS.takeawayTint },
  occupied: { backgroundColor: COLORS.dangerTint },
  reserved: { backgroundColor: '#FFF6DE' },
  needsCleaning: { backgroundColor: '#ECECF2' },
  tableNumber: { fontSize: 20, fontWeight: 'bold', color: COLORS.textPrimary },
  tableStatus: { fontSize: 13, textTransform: 'capitalize', color: COLORS.textPrimary, marginTop: 2 },
  capacityBadge: { position: 'absolute', right: 8, bottom: 6, flexDirection: 'row', alignItems: 'center' },
  capacityValue: { fontSize: 12, color: COLORS.textSecondary, marginLeft: 4 },

  emptyState: { paddingVertical: 30, alignItems: 'center' },
  emptyText: { color: COLORS.textSecondary, fontSize: 14 },

  readyBorder: { borderWidth: 2, borderColor: '#FF6B35' },
  readyBadge: {
    position: 'absolute', top: 6, right: 6,
    backgroundColor: '#FF6B35', borderRadius: 4,
    paddingHorizontal: 5, paddingVertical: 2,
  },
  readyBadgeText: { fontSize: 9, fontWeight: '800', color: '#fff', textTransform: 'uppercase', letterSpacing: 0.5 },
});
