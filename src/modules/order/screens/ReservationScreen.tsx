import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Calendar, Check, ChevronDown, Clock, Mail, Phone, User, Users, UtensilsCrossed, X } from 'lucide-react-native';
import { COLORS } from '../../../theme/colors';
import CalendarPicker from '../components/CalendarPicker';
import TimePicker from '../components/TimePicker';
import { emitToast } from '../../../utils/toast';
import BASE_URL from '../../../config/api';

interface ReservationScreenProps {
  onClose: () => void;
}

interface TableOption {
  id: number;
  table_number: number;
  capacity: number;
  section: string | null;
}

type DropdownKey = 'guests' | 'meal' | 'status' | 'diningType' | 'table' | null;

const NUMBERS_1_100 = Array.from({ length: 100 }, (_, i) => String(i + 1));
const STATUS_OPTIONS = ['Reserved', 'Checked in', 'Cancelled', 'No Show', 'Waitlist'];
const MEAL_OPTIONS = ['Lunch', 'Dinner'];

const CLIENT_ID = '550e8400-e29b-41d4-a716-446655440000';
const OUTLET_ID = '650e8400-e29b-41d4-a716-446655440001';

export default function ReservationScreen({ onClose }: Readonly<ReservationScreenProps>) {
  // Guest info
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  // When & how many
  const [date, setDate] = useState('');
  const [guests, setGuests] = useState('1');
  const [fromTime, setFromTime] = useState('');
  const [toTime, setToTime] = useState('');

  // Table
  const [allTables, setAllTables] = useState<TableOption[]>([]);
  const [sectionOptions, setSectionOptions] = useState<string[]>([]);
  const [diningType, setDiningType] = useState('');
  const [selectedTableId, setSelectedTableId] = useState<number | null>(null);

  // Preferences
  const [meal, setMeal] = useState('Lunch');
  const [vegEnabled, setVegEnabled] = useState(false);
  const [vegetarian, setVegetarian] = useState('');
  const [nonVegEnabled, setNonVegEnabled] = useState(false);
  const [nonVegetarian, setNonVegetarian] = useState('');
  const [status, setStatus] = useState('Reserved');

  // Optional
  const [birthday, setBirthday] = useState('');
  const [anniversary, setAnniversary] = useState('');
  const [instructions, setInstructions] = useState('');

  // UI state
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showBirthdayPicker, setShowBirthdayPicker] = useState(false);
  const [showAnniversaryPicker, setShowAnniversaryPicker] = useState(false);
  const [showFromTimePicker, setShowFromTimePicker] = useState(false);
  const [showToTimePicker, setShowToTimePicker] = useState(false);

  useEffect(() => {
    fetch(`${BASE_URL}/tables`)
      .then(r => r.ok ? r.json() : [])
      .then((data: TableOption[]) => {
        setAllTables(data);
        const seen = new Set<string>();
        data.forEach(t => seen.add(t.section?.trim() || 'General'));
        const sections = Array.from(seen);
        setSectionOptions(sections);
        setDiningType(prev => prev || sections[0] || '');
      })
      .catch(() => undefined);
  }, []);

  const tableOptions = allTables.filter(t => (t.section?.trim() || 'General') === diningType);
  const selectedTable = allTables.find(t => t.id === selectedTableId) ?? null;

  const toggleDropdown = (key: DropdownKey) => setOpenDropdown(prev => prev === key ? null : key);

  const handleSectionChange = (section: string) => {
    setDiningType(section);
    setSelectedTableId(null);
    setOpenDropdown(null);
  };

  const handleTableChange = (table: TableOption) => {
    setSelectedTableId(table.id);
    setOpenDropdown(null);
    if (Number(guests) > table.capacity) {
      emitToast(`Table ${table.table_number} seats ${table.capacity} — adjust guest count`, 'warning', 3000, 'Capacity');
    }
  };

  const handlePhoneChange = (value: string) => {
    setPhone(value);
    if (value.length === 10) {
      fetch(`${BASE_URL}/customers/lookup?phone=${encodeURIComponent(value)}`)
        .then(res => res.ok ? res.json() : null)
        .then(data => { if (data?.name) setName(data.name); })
        .catch(() => undefined);
    }
  };

  const handleReset = () => {
    setPhone(''); setName(''); setEmail('');
    setDate(''); setGuests('1'); setFromTime(''); setToTime('');
    setDiningType(sectionOptions[0] || ''); setSelectedTableId(null);
    setMeal('Lunch');
    setVegEnabled(false); setVegetarian('');
    setNonVegEnabled(false); setNonVegetarian('');
    setStatus('Reserved');
    setBirthday(''); setAnniversary(''); setInstructions('');
    setOpenDropdown(null);
  };

  const handleSubmit = async () => {
    if (!phone || !/^\d{10}$/.test(phone)) {
      emitToast('Enter a valid 10-digit phone number', 'warning', 2500, 'Validation'); return;
    }
    if (!name.trim()) {
      emitToast('Name is required', 'warning', 2500, 'Validation'); return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      emitToast('Enter a valid email address', 'warning', 2500, 'Validation'); return;
    }
    if (!selectedTableId) {
      emitToast('Please select a table', 'warning', 2500, 'Validation'); return;
    }
    if (!date) {
      emitToast('Date of reservation is required', 'warning', 2500, 'Validation'); return;
    }
    if (!fromTime) {
      emitToast('From time is required', 'warning', 2500, 'Validation'); return;
    }
    if (!toTime) {
      emitToast('To time is required', 'warning', 2500, 'Validation'); return;
    }
    if (fromTime >= toTime) {
      emitToast('To time must be after From time', 'warning', 2500, 'Validation'); return;
    }

    const totalGuests = Number(guests);

    if (selectedTable && totalGuests > selectedTable.capacity) {
      emitToast(
        `Table ${selectedTable.table_number} seats only ${selectedTable.capacity} guests (you have ${totalGuests})`,
        'warning', 3000, 'Capacity Exceeded'
      );
      return;
    }

    const vegCount = vegEnabled && vegetarian ? Number(vegetarian) : 0;
    const nonVegCount = nonVegEnabled && nonVegetarian ? Number(nonVegetarian) : 0;

    if (vegCount > totalGuests) {
      emitToast(`Vegetarian count cannot exceed no. of guests (${totalGuests})`, 'warning', 3000, 'Validation'); return;
    }
    if (nonVegCount > totalGuests) {
      emitToast(`Non-vegetarian count cannot exceed no. of guests (${totalGuests})`, 'warning', 3000, 'Validation'); return;
    }
    if (vegCount + nonVegCount > totalGuests) {
      emitToast(`Veg + Non-veg total cannot exceed no. of guests (${totalGuests})`, 'warning', 3000, 'Validation'); return;
    }

    const payload = {
      client_id: CLIENT_ID,
      outlet_id: OUTLET_ID,
      phone,
      name: name.trim(),
      email: email || null,
      reservation_date: date,
      no_of_guests: totalGuests,
      meal,
      vegetarian: vegEnabled && vegetarian ? Number(vegetarian) : null,
      non_vegetarian: nonVegEnabled && nonVegetarian ? Number(nonVegetarian) : null,
      status,
      dining_type: diningType,
      table_id: selectedTableId,
      from_time: fromTime,
      to_time: toTime,
      birthday: birthday || null,
      anniversary: anniversary || null,
      special_instructions: instructions || null,
    };

    try {
      const res = await fetch(`${BASE_URL}/reservations/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        emitToast('Reservation created successfully', 'success', 2500, 'Success');
        onClose();
      } else {
        const body = await res.json().catch(() => null);
        emitToast(body?.message || body?.error || 'Failed to create reservation', 'error', 3000, 'Error');
      }
    } catch {
      emitToast('Unable to reach server', 'error', 3000, 'Network Error');
    }
  };

  const renderDropdown = (key: DropdownKey, options: string[], onSelect: (v: string) => void) => {
    if (openDropdown !== key) return null;
    return (
      <ScrollView style={styles.dropdownList} nestedScrollEnabled>
        {options.map(option => (
          <TouchableOpacity
            key={option}
            style={styles.dropdownItem}
            onPress={() => { onSelect(option); setOpenDropdown(null); }}
          >
            <Text style={styles.dropdownItemText}>{option}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  const renderPickerField = (key: DropdownKey, value: string, placeholderText: string, icon?: React.ReactNode) => (
    <TouchableOpacity style={styles.inputRow} onPress={() => toggleDropdown(key)}>
      {icon}
      <Text style={[styles.input, styles.inputFlex, !value && styles.placeholder]}>{value || placeholderText}</Text>
      <ChevronDown size={14} color={COLORS.textSecondary} />
    </TouchableOpacity>
  );

  const renderDietField = (
    label: string,
    enabled: boolean,
    onToggle: () => void,
    value: string,
    onChangeValue: (v: string) => void,
    accentColor: string,
  ) => (
    <View style={styles.dietCard}>
      <TouchableOpacity
        style={[styles.checkbox, enabled && { backgroundColor: accentColor, borderColor: accentColor }]}
        onPress={onToggle}
        activeOpacity={0.7}
      >
        {enabled && <Check size={11} color="#fff" strokeWidth={3} />}
      </TouchableOpacity>
      <Text style={[styles.dietLabel, enabled && { color: COLORS.textPrimary }]}>{label}</Text>
      <TextInput
        style={[styles.dietInput, !enabled && styles.dietInputDisabled]}
        keyboardType="number-pad"
        value={enabled ? value : ''}
        onChangeText={v => onChangeValue(v.replace(/[^0-9]/g, ''))}
        editable={enabled}
        placeholder={enabled ? '0' : '—'}
        placeholderTextColor={COLORS.textSecondary}
        maxLength={3}
      />
    </View>
  );

  const tableLabel = selectedTable ? `Table ${selectedTable.table_number}  (seats ${selectedTable.capacity})` : '';
  const guestsExceedCapacity = !!selectedTable && Number(guests) > selectedTable.capacity;

  return (
    <View style={styles.overlay}>
      <View style={styles.modal}>
        <View style={styles.titleBar}>
          <Text style={styles.title}>New Reservation</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <X size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.body} showsVerticalScrollIndicator={false} nestedScrollEnabled>

          {/* ── Table Selection (first) ── */}
          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Section <Text style={styles.req}>*</Text></Text>
              {renderPickerField('diningType', diningType, 'Select section')}
              {openDropdown === 'diningType' && (
                <ScrollView style={styles.dropdownList} nestedScrollEnabled>
                  {sectionOptions.map(option => (
                    <TouchableOpacity key={option} style={styles.dropdownItem} onPress={() => handleSectionChange(option)}>
                      <Text style={styles.dropdownItemText}>{option}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Table <Text style={styles.req}>*</Text></Text>
              {renderPickerField('table', tableLabel, diningType ? 'Select table' : 'Select section first')}
              {openDropdown === 'table' && (
                <ScrollView style={styles.dropdownList} nestedScrollEnabled>
                  {tableOptions.length === 0 ? (
                    <View style={styles.dropdownItem}>
                      <Text style={[styles.dropdownItemText, styles.placeholder]}>No tables in this section</Text>
                    </View>
                  ) : (
                    tableOptions.map(t => (
                      <TouchableOpacity
                        key={t.id}
                        style={[styles.dropdownItem, t.id === selectedTableId && styles.dropdownItemActive]}
                        onPress={() => handleTableChange(t)}
                      >
                        <Text style={[styles.dropdownItemText, t.id === selectedTableId && styles.dropdownItemTextActive]}>
                          Table {t.table_number}
                        </Text>
                        <Text style={styles.capacityHint}>seats {t.capacity}</Text>
                      </TouchableOpacity>
                    ))
                  )}
                </ScrollView>
              )}
            </View>
          </View>

          {/* ── Date + Guests ── */}
          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Date of Reservation <Text style={styles.req}>*</Text></Text>
              <TouchableOpacity style={styles.inputRow} onPress={() => setShowDatePicker(true)}>
                <Calendar size={16} color={COLORS.textSecondary} style={styles.inputIcon} />
                <Text style={[styles.input, styles.inputFlex, !date && styles.placeholder]}>{date || 'DD-MMM-YYYY'}</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>No. of Guests <Text style={styles.req}>*</Text></Text>
              {renderPickerField('guests', guests, 'Select', <Users size={16} color={COLORS.textSecondary} style={styles.inputIcon} />)}
              {renderDropdown('guests', NUMBERS_1_100, setGuests)}
              {guestsExceedCapacity && (
                <Text style={styles.capacityWarn}>Exceeds table capacity ({selectedTable!.capacity} seats)</Text>
              )}
            </View>
          </View>

          {/* ── From + To Time ── */}
          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>From Time <Text style={styles.req}>*</Text></Text>
              <TouchableOpacity style={styles.inputRow} onPress={() => setShowFromTimePicker(true)}>
                <Clock size={16} color={COLORS.textSecondary} style={styles.inputIcon} />
                <Text style={[styles.input, styles.inputFlex, !fromTime && styles.placeholder]}>{fromTime || 'HH:MM'}</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>To Time <Text style={styles.req}>*</Text></Text>
              <TouchableOpacity style={styles.inputRow} onPress={() => setShowToTimePicker(true)}>
                <Clock size={16} color={COLORS.textSecondary} style={styles.inputIcon} />
                <Text style={[styles.input, styles.inputFlex, !toTime && styles.placeholder]}>{toTime || 'HH:MM'}</Text>
              </TouchableOpacity>
              {fromTime && toTime && fromTime >= toTime && (
                <Text style={styles.capacityWarn}>To time must be after From time</Text>
              )}
            </View>
          </View>

          {/* ── Phone + Name ── */}
          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Phone Number <Text style={styles.req}>*</Text></Text>
              <View style={styles.inputRow}>
                <Phone size={16} color={COLORS.textSecondary} style={styles.inputIcon} />
                <Text style={styles.prefix}>+91</Text>
                <TextInput
                  style={[styles.input, styles.inputFlex]}
                  placeholder="999 600 XXXX"
                  placeholderTextColor={COLORS.textSecondary}
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={phone}
                  onChangeText={handlePhoneChange}
                />
              </View>
            </View>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Name <Text style={styles.req}>*</Text></Text>
              <View style={styles.inputRow}>
                <User size={16} color={COLORS.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, styles.inputFlex]}
                  placeholder="Name"
                  placeholderTextColor={COLORS.textSecondary}
                  value={name}
                  onChangeText={setName}
                  maxLength={50}
                />
              </View>
            </View>
          </View>

          {/* ── Email + Meal ── */}
          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Email Address</Text>
              <View style={styles.inputRow}>
                <Mail size={16} color={COLORS.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, styles.inputFlex]}
                  placeholder="Email Address"
                  placeholderTextColor={COLORS.textSecondary}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                  maxLength={50}
                />
              </View>
            </View>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Lunch / Dinner <Text style={styles.req}>*</Text></Text>
              {renderPickerField('meal', meal, 'Select', <UtensilsCrossed size={16} color={COLORS.textSecondary} style={styles.inputIcon} />)}
              {renderDropdown('meal', MEAL_OPTIONS, setMeal)}
            </View>
          </View>

          {/* ── Dietary Preferences ── */}
          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Vegetarian</Text>
              {renderDietField(
                'Veg', vegEnabled,
                () => { setVegEnabled(p => !p); setVegetarian(''); },
                vegetarian, setVegetarian, '#22c55e',
              )}
            </View>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Non-Vegetarian</Text>
              {renderDietField(
                'Non-Veg', nonVegEnabled,
                () => { setNonVegEnabled(p => !p); setNonVegetarian(''); },
                nonVegetarian, setNonVegetarian, '#ef4444',
              )}
            </View>
          </View>

          {/* ── Status ── */}
          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Status</Text>
              {renderPickerField('status', status, 'Select')}
              {renderDropdown('status', STATUS_OPTIONS, setStatus)}
            </View>
            <View style={styles.fieldHalf} />
          </View>

          {/* ── Birthday + Anniversary ── */}
          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Birthday</Text>
              <TouchableOpacity style={styles.inputRow} onPress={() => setShowBirthdayPicker(true)}>
                <Calendar size={16} color={COLORS.textSecondary} style={styles.inputIcon} />
                <Text style={[styles.input, styles.inputFlex, !birthday && styles.placeholder]}>{birthday || 'DD-MMM-YYYY'}</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Anniversary</Text>
              <TouchableOpacity style={styles.inputRow} onPress={() => setShowAnniversaryPicker(true)}>
                <Calendar size={16} color={COLORS.textSecondary} style={styles.inputIcon} />
                <Text style={[styles.input, styles.inputFlex, !anniversary && styles.placeholder]}>{anniversary || 'DD-MMM-YYYY'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ── Special Instructions ── */}
          <View style={styles.fieldFull}>
            <View style={styles.instructionsHeader}>
              <Text style={styles.label}>Special Instructions</Text>
              <Text style={styles.optionalTag}>Optional</Text>
            </View>
            <TextInput
              style={styles.textArea}
              placeholder="Enter any special requests or instructions (Max 50 characters)"
              placeholderTextColor={COLORS.textSecondary}
              multiline
              maxLength={50}
              value={instructions}
              onChangeText={setInstructions}
            />
          </View>
        </ScrollView>

        <CalendarPicker
          visible={showDatePicker}
          value={date}
          minDate={new Date()}
          onConfirm={d => { setDate(d); setShowDatePicker(false); }}
          onCancel={() => setShowDatePicker(false)}
        />
        <CalendarPicker
          visible={showBirthdayPicker}
          value={birthday}
          onConfirm={d => { setBirthday(d); setShowBirthdayPicker(false); }}
          onCancel={() => setShowBirthdayPicker(false)}
        />
        <CalendarPicker
          visible={showAnniversaryPicker}
          value={anniversary}
          onConfirm={d => { setAnniversary(d); setShowAnniversaryPicker(false); }}
          onCancel={() => setShowAnniversaryPicker(false)}
        />
        <TimePicker
          visible={showFromTimePicker}
          value={fromTime}
          onConfirm={t => { setFromTime(t); setShowFromTimePicker(false); }}
          onCancel={() => setShowFromTimePicker(false)}
        />
        <TimePicker
          visible={showToTimePicker}
          value={toTime}
          onConfirm={t => { setToTime(t); setShowToTimePicker(false); }}
          onCancel={() => setShowToTimePicker(false)}
        />

        <View style={styles.footer}>
          <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
            <Text style={styles.resetBtnText}>Reset</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
            <Text style={styles.submitBtnText}>Submit</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0, right: 0, bottom: 0, left: 0,
    backgroundColor: COLORS.overlayDark,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  modal: {
    width: '92%',
    maxWidth: 720,
    maxHeight: '90%',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    overflow: 'hidden',
  },
  titleBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  closeBtn: { padding: 4 },
  body: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8 },
  row: { flexDirection: 'row', gap: 16, marginBottom: 16 },
  fieldHalf: { flex: 1, zIndex: 1 },
  fieldFull: { marginBottom: 16 },
  label: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6 },
  req: { color: COLORS.danger },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 42,
    backgroundColor: COLORS.card,
  },
  inputIcon: { marginRight: 8 },
  prefix: { fontSize: 14, color: COLORS.textPrimary, marginRight: 6 },
  input: { fontSize: 14, color: COLORS.textPrimary },
  inputFlex: { flex: 1 },
  placeholder: { color: COLORS.textSecondary },
  dropdownList: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    backgroundColor: COLORS.white,
    marginTop: 4,
    maxHeight: 180,
    zIndex: 10,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  dropdownItemActive: { backgroundColor: '#F0F6FF' },
  dropdownItemText: { fontSize: 14, color: COLORS.textPrimary },
  dropdownItemTextActive: { fontWeight: '700', color: COLORS.primary },
  capacityHint: { fontSize: 12, color: COLORS.textSecondary },
  capacityWarn: { fontSize: 11, color: COLORS.danger, marginTop: 4 },

  // Diet toggle fields
  dietCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 42,
    backgroundColor: COLORS.card,
    gap: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  dietLabel: { flex: 1, fontSize: 14, color: COLORS.textSecondary },
  dietInput: {
    width: 42,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    borderLeftWidth: 1,
    borderLeftColor: COLORS.border,
    paddingLeft: 8,
    height: '100%',
  },
  dietInputDisabled: { color: COLORS.textSecondary },

  instructionsHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  optionalTag: {
    fontSize: 11,
    color: COLORS.textSecondary,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  textArea: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.card,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  cancelBtn: {
    paddingVertical: 10, paddingHorizontal: 20,
    borderRadius: 8, borderWidth: 1, borderColor: COLORS.border,
  },
  cancelBtnText: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
  resetBtn: {
    paddingVertical: 10, paddingHorizontal: 20,
    borderRadius: 8, borderWidth: 1, borderColor: COLORS.border,
  },
  resetBtnText: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
  submitBtn: {
    paddingVertical: 10, paddingHorizontal: 24,
    borderRadius: 8, backgroundColor: COLORS.primary,
  },
  submitBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.textOnPrimary },
});
