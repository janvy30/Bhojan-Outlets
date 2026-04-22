/* eslint-disable @typescript-eslint/no-explicit-any */
/// <reference lib="dom" />

import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Alert, Image, Platform, ActivityIndicator,
} from 'react-native';

// Only import launchImageLibrary on native — not on web
let launchImageLibrary: any = null;
if (Platform.OS !== 'web') {
  launchImageLibrary = require('react-native-image-picker').launchImageLibrary;
}

const BASE_URL = Platform.OS === 'web' ? 'http://localhost:5000' : 'http://10.0.2.2:5000';

// ─── Web-safe alert helper ─────────────────────────────────────────────────────
const webAlert = (
  title: string,
  msg: string,
  onConfirm: () => void,
  onCancel?: () => void,
) => {
  if (Platform.OS === 'web') {
    if ((window as any).confirm(`${title}\n\n${msg}`)) onConfirm();
    else if (onCancel) onCancel();
  } else {
    Alert.alert(title, msg, [
      { text: 'No', style: 'cancel', onPress: onCancel },
      { text: 'Yes', style: 'destructive', onPress: onConfirm },
    ]);
  }
};

const COLORS = {
  primary: '#1B4F8A',
  primaryLight: '#EAF1FB',
  bg: '#F4F6F9',
  card: '#FFFFFF',
  border: '#DDE3ED',
  text: '#0D1B2E',
  textMuted: '#7A8BA0',
  error: '#D32F2F',
  errorBg: '#FFF5F5',
  active: '#2E7D32',
  inactive: '#9E9E9E',
};

const CATEGORIES = ['Starters', 'Main Course', 'Beverages', 'Desserts', 'Breads', 'Soups'];
const CUISINE_TYPES = ['Indian', 'Tandoor', 'Chinese', 'Continental'];
const QUANTITY_OPTIONS = ['Half', 'Full'];
const SUFFICIENT_FOR = ['1', '2', '3', '4', '5', '6'];
const SPICE_LEVELS = ['None', 'Mild', 'Medium', 'Spicy'];
const VEG_OPTIONS = ['Veg', 'Non-Veg', 'Vegan'];
const ORDER_TYPE_OPTIONS = ['Dine-In', 'Takeaway', 'AC Section', 'Delivery'];

type PriceRow = { id: string; orderType: string; price: string; isActive: boolean; };
type ExistingItem = { item_name: string; is_active: boolean; is_deactivated: boolean; };

// PickedImage carries an optional raw File for web
type PickedImage = { uri: string; fileName?: string; type?: string; file?: File; };

const INITIAL_PRICE_ROWS: PriceRow[] = [{ id: '1', orderType: '', price: '', isActive: true }];
const INITIAL_FORM = {
  itemName: '', itemAlias: '', category: '', subCategory: '', description: '',
  cuisineType: '', vegType: '', quantity: '', sufficientFor: '', spiceLevel: '', isActive: true,
};

const normalize = (str: string) => str.toLowerCase().replace(/[\s\W_]+/g, '');

function validateForm(form: typeof INITIAL_FORM, priceRows: PriceRow[], existingItems: ExistingItem[]) {
  const errors: Record<string, string> = {};
  if (!form.itemName.trim()) {
    errors.itemName = 'Item Name is required';
  } else {
    const match = existingItems.find(i => normalize(i.item_name) === normalize(form.itemName));
    if (match) errors.itemName = match.is_deactivated ? 'DEACTIVATED' : 'Item Name already exists';
  }
  if (!form.category) errors.category = 'Category is required';
  if (!form.vegType) errors.vegType = 'Veg / Non-Veg / Vegan is required';
  const filledRows = priceRows.filter(r => r.orderType && r.price.trim());
  if (filledRows.length === 0) errors.priceRows = 'Add at least one order type with a price';
  priceRows.forEach(row => {
    if (row.orderType && !row.price.trim()) errors[`price_${row.id}`] = `Enter price for ${row.orderType}`;
    if (row.price.trim() && !row.orderType) errors[`type_${row.id}`] = 'Select an order type';
    if (row.price && (isNaN(Number(row.price)) || Number(row.price) <= 0)) errors[`price_${row.id}`] = 'Enter a valid price';
  });
  const selectedTypes = priceRows.map(r => r.orderType).filter(Boolean);
  const duplicates = selectedTypes.filter((t, i) => selectedTypes.indexOf(t) !== i);
  if (duplicates.length > 0) errors.priceRows = `Duplicate order type: ${[...new Set(duplicates)].join(', ')}`;
  return errors;
}

// ─── Sub-components ────────────────────────────────────────────────────────────

const FieldLabel = ({ label, mandatory }: { label: string; mandatory?: boolean }) => (
  <Text style={styles.label}>{label}{mandatory && <Text style={styles.mandatory}> *</Text>}</Text>
);

const FormInput = ({ label, mandatory, value, onChangeText, placeholder, error, keyboardType = 'default', maxLength }: any) => (
  <View style={styles.fieldContainer}>
    <FieldLabel label={label} mandatory={mandatory} />
    <TextInput style={[styles.input, error ? styles.inputError : null]} value={value} onChangeText={onChangeText} placeholder={placeholder || `Enter ${label}`} placeholderTextColor="#aaa" keyboardType={keyboardType} maxLength={maxLength} />
    {error ? <Text style={styles.errorText}>{error}</Text> : null}
  </View>
);

const DropdownSelector = ({ label, mandatory, options, selected, onSelect, error, allowCustom, onAddCustom }: any) => {
  const [showAddInput, setShowAddInput] = useState(false);
  const [customValue, setCustomValue] = useState('');
  const handleAdd = () => {
    if (!customValue.trim()) return;
    if (options.includes(customValue.trim())) {
      Alert.alert('Duplicate Value', `"${customValue.trim()}" already exists in the list.`);
      return;
    }
    if (onAddCustom) {
      onAddCustom(customValue.trim());
      onSelect(customValue.trim());
      setCustomValue('');
      setShowAddInput(false);
    }
  };
  return (
    <View style={styles.fieldContainer}>
      <FieldLabel label={label} mandatory={mandatory} />
      <View style={styles.pillRow}>
        {options.map((opt: string) => (
          <TouchableOpacity key={opt} style={[styles.pill, selected === opt && styles.pillSelected]} onPress={() => onSelect(opt)}>
            <Text style={[styles.pillText, selected === opt && styles.pillTextSelected]}>{opt}</Text>
          </TouchableOpacity>
        ))}
        {allowCustom && (
          <TouchableOpacity style={[styles.pill, styles.pillAdd]} onPress={() => setShowAddInput(!showAddInput)}>
            <Text style={styles.pillAddText}>+ Add</Text>
          </TouchableOpacity>
        )}
      </View>
      {showAddInput && (
        <View style={styles.addCustomRow}>
          <TextInput style={styles.addCustomInput} value={customValue} onChangeText={setCustomValue} placeholder="Enter new value" placeholderTextColor="#aaa" />
          <TouchableOpacity style={styles.addCustomBtn} onPress={handleAdd}><Text style={styles.addCustomBtnText}>Add</Text></TouchableOpacity>
        </View>
      )}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const ToggleSwitch = ({ value, onToggle }: { value: boolean; onToggle: () => void }) => (
  <View style={styles.fieldContainer}>
    <FieldLabel label="Status" mandatory />
    <TouchableOpacity style={styles.toggleRow} onPress={onToggle} activeOpacity={0.8}>
      <View style={[styles.toggleTrack, value && styles.toggleTrackOn]}>
        <View style={[styles.toggleThumb, value && styles.toggleThumbOn]} />
      </View>
      <Text style={[styles.toggleLabel, value && styles.toggleLabelOn]}>{value ? 'Active' : 'Inactive'}</Text>
    </TouchableOpacity>
  </View>
);

const SectionHeader = ({ title, rightAction }: { title: string; rightAction?: React.ReactNode }) => (
  <View style={styles.sectionHeader}>
    <View style={styles.sectionAccent} />
    <Text style={styles.sectionTitle}>{title}</Text>
    {rightAction && <View style={{ marginLeft: 'auto' }}>{rightAction}</View>}
  </View>
);

const InlineDropdown = ({ options, selected, onSelect, error }: any) => {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ flex: 1.2, zIndex: 10 }}>
      <TouchableOpacity style={[styles.inlineDropdownBtn, error && styles.inputError]} onPress={() => setOpen(o => !o)} activeOpacity={0.8}>
        <Text style={[styles.inlineDropdownText, !selected && { color: '#aaa' }]} numberOfLines={1}>{selected || 'Select type'}</Text>
        <Text style={styles.chevron}>{open ? '▲' : '▼'}</Text>
      </TouchableOpacity>
      {open && (
        <View style={styles.dropdownMenu}>
          {options.map((opt: string) => (
            <TouchableOpacity key={opt} style={[styles.dropdownMenuItem, selected === opt && styles.dropdownMenuItemSelected]} onPress={() => { onSelect(opt); setOpen(false); }}>
              <Text style={[styles.dropdownMenuItemText, selected === opt && styles.dropdownMenuItemTextSelected]}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

const PricingSection = ({ priceRows, onChange, errors, onItemActiveChange }: any) => {
  const selectedTypes = priceRows.map((r: PriceRow) => r.orderType).filter(Boolean);
  const updateRow = (id: string, field: keyof PriceRow, value: string | boolean) => {
    const updated = priceRows.map((r: PriceRow) => (r.id === id ? { ...r, [field]: value } : r));
    onChange(updated);
    if (field === 'isActive') {
      const allInactive = updated.every((r: PriceRow) => !r.isActive);
      onItemActiveChange(!allInactive);
    }
  };
  return (
    <View style={styles.fieldContainer}>
      {errors.priceRows ? <Text style={[styles.errorText, { marginBottom: 8 }]}>{errors.priceRows}</Text> : null}
      <View style={styles.priceHeaderRow}>
        <Text style={styles.priceHeaderSection}>Section</Text>
        <Text style={styles.priceHeaderPricing}>Pricing</Text>
        <Text style={styles.priceHeaderActivity}>Status</Text>
      </View>
      {priceRows.map((row: PriceRow) => {
        const availableOptions = ORDER_TYPE_OPTIONS.filter(opt => opt === row.orderType || !selectedTypes.includes(opt));
        return (
          <View key={row.id}>
            <View style={styles.priceRow}>
              <InlineDropdown options={availableOptions} selected={row.orderType} onSelect={(v: string) => updateRow(row.id, 'orderType', v)} error={!!errors[`type_${row.id}`]} />
              <View style={styles.priceInputWrapper}>
                <Text style={styles.rupeeSymbol}>₹</Text>
                <TextInput style={[styles.priceInput, errors[`price_${row.id}`] ? styles.inputError : null]} value={row.price} onChangeText={(v: string) => updateRow(row.id, 'price', v)} placeholder="0" placeholderTextColor="#aaa" keyboardType="numeric" maxLength={6} />
              </View>
              <TouchableOpacity style={[styles.toggleTrackSm, row.isActive ? styles.toggleTrackSmOn : null]} onPress={() => updateRow(row.id, 'isActive', !row.isActive)} activeOpacity={0.8}>
                <View style={[styles.toggleThumbSm, row.isActive ? styles.toggleThumbSmOn : null]} />
              </TouchableOpacity>
            </View>
            {errors[`type_${row.id}`] ? <Text style={styles.errorText}>{errors[`type_${row.id}`]}</Text> : null}
            {errors[`price_${row.id}`] ? <Text style={styles.errorText}>{errors[`price_${row.id}`]}</Text> : null}
          </View>
        );
      })}
    </View>
  );
};

// ─── Image Thumbnail Strip ─────────────────────────────────────────────────────
const ImageThumbnailStrip = ({ images, onAdd, onRemove }: {
  images: PickedImage[];
  onAdd: () => void;
  onRemove: (index: number) => void;
}) => {
  const MAX = 3;
  return (
    <View style={styles.fieldContainer}>
      <FieldLabel label="Upload Images" />
      <TouchableOpacity style={styles.imagePickerBtn} onPress={onAdd} activeOpacity={0.8}>
        <Text style={styles.imagePickerIcon}>📷</Text>
        <Text style={styles.imagePickerText}>Add Images ({images.length}/{MAX} added)</Text>
      </TouchableOpacity>
      {images.length > 0 && (
        <View style={styles.thumbnailRow}>
          {images.map((img, index) => (
            <View key={index} style={styles.thumbnailWrapper}>
              <Image source={{ uri: img.uri }} style={styles.thumbnail} />
              <TouchableOpacity style={styles.thumbnailRemove} onPress={() => onRemove(index)}>
                <Text style={styles.thumbnailRemoveText}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}
          {images.length < MAX && (
            <TouchableOpacity style={styles.thumbnailAddMore} onPress={onAdd}>
              <Text style={styles.thumbnailAddMoreText}>+ Add{'\n'}more</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
      <Text style={styles.imageHint}>JPEG / PNG · Max 3MB each · Up to 3 images</Text>
    </View>
  );
};

// ─── Main Screen ───────────────────────────────────────────────────────────────
export default function MenuFormScreen({
  navigation,
  onBack,
  onDeactivated,
}: {
  navigation?: any;
  onBack?: () => void;
  onDeactivated?: () => void;
}) {
  const goBack = () => (onBack ? onBack() : navigation?.goBack());

  const [form, setForm] = useState(INITIAL_FORM);
  const [priceRows, setPriceRows] = useState<PriceRow[]>(INITIAL_PRICE_ROWS);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [existingItems, setExistingItems] = useState<ExistingItem[]>([]);
  const [categories, setCategories] = useState(CATEGORIES);
  const [cuisineTypes, setCuisineTypes] = useState(CUISINE_TYPES);
  const [images, setImages] = useState<PickedImage[]>([]);

  const fileInputRef = useRef<any>(null);

  React.useEffect(() => {
    fetch(`${BASE_URL}/api/menu/all/items`)
      .then(r => r.json())
      .then(json => {
        if (json.success) {
          setExistingItems(json.data.map((item: any) => ({
            item_name: item.item_name,
            is_active: item.is_active,
            is_deactivated: item.is_deactivated ?? false,
          })));
        }
      })
      .catch(() => { });
  }, []);

  const updateField = (field: keyof typeof INITIAL_FORM, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (field === 'itemName') {
      const match = existingItems.find(i => normalize(i.item_name) === normalize(value));
      if (value.trim() && match) {
        setErrors(prev => ({ ...prev, itemName: match.is_deactivated ? 'DEACTIVATED' : 'Item Name already exists' }));
      } else {
        setErrors(prev => ({ ...prev, itemName: '' }));
      }
    } else if (errors[field as string]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // ── Web file picker ──────────────────────────────────────────────────────────
  const handleWebFilePick = (e: any) => {
    const fileList: File[] = Array.from(e.target.files as FileList).slice(0, 3 - images.length);
    const picked: PickedImage[] = fileList.map((file: File) => ({
      uri: URL.createObjectURL(file),
      fileName: file.name,
      type: file.type,
      file,
    }));
    setImages(prev => [...prev, ...picked].slice(0, 3));
    e.target.value = '';
  };

  const handlePickImage = () => {
    if (images.length >= 3) {
      if (Platform.OS === 'web') (window as any).alert('You can add up to 3 images only.');
      else Alert.alert('Limit reached', 'You can add up to 3 images only.');
      return;
    }
    if (Platform.OS === 'web') {
      fileInputRef.current?.click();
    } else {
      launchImageLibrary({ mediaType: 'photo', quality: 0.8, selectionLimit: 3 - images.length }, (response: any) => {
        if (response.didCancel || response.errorCode) return;
        const picked: PickedImage[] = (response.assets ?? []).map((a: any) => ({
          uri: a.uri!,
          fileName: a.fileName,
          type: a.type,
        }));
        setImages(prev => [...prev, ...picked].slice(0, 3));
      });
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  // ── Save ─────────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    const validationErrors = validateForm(form, priceRows, existingItems);
    if (Object.keys(validationErrors).filter(k => validationErrors[k]).length > 0) {
      setErrors(validationErrors);
      if (Platform.OS === 'web') (window as any).alert('Please fill all required fields correctly.');
      else Alert.alert('Validation Error', 'Please fill all required fields correctly.');
      return;
    }

    const pricing = priceRows
      .filter(r => r.orderType && r.price)
      .reduce((acc, r) => ({ ...acc, [r.orderType]: { price: Number(r.price), isActive: r.isActive } }), {});

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('item_name', form.itemName);
      formData.append('item_alias', form.itemAlias);
      formData.append('category', form.category);
      formData.append('sub_category', form.subCategory);
      formData.append('description', form.description);
      formData.append('cuisine_type', form.cuisineType);
      formData.append('veg_type', form.vegType);
      formData.append('quantity', form.quantity);
      formData.append('sufficient_for', form.sufficientFor);
      formData.append('spice_level', form.spiceLevel);
      formData.append('pricing', JSON.stringify(pricing));
      formData.append('is_active', String(form.isActive));

      images.forEach((img, index) => {
        if (Platform.OS === 'web' && img.file) {
          formData.append('images', img.file, img.fileName || `image_${index}.jpg`);
        } else {
          formData.append('images', {
            uri: img.uri,
            name: img.fileName || `image_${index}.jpg`,
            type: img.type || 'image/jpeg',
          } as any);
        }
      });

      const response = await fetch(`${BASE_URL}/api/menu`, {
        method: 'POST',
        body: formData,
      });
      const json = await response.json();
      if (json.success) {
        // Web: alert then redirect; Android: alert with OK callback
        if (Platform.OS === 'web') {
          (window as any).alert('Menu Item saved successfully!');
          goBack();
        } else {
          Alert.alert('Success', 'Menu Item saved Successfully', [{ text: 'OK', onPress: goBack }]);
        }
      } else {
        if (Platform.OS === 'web') (window as any).alert(json.message || 'Failed to save item.');
        else Alert.alert('Error', json.message || 'Failed to save item.');
      }
    } catch {
      if (Platform.OS === 'web') (window as any).alert('Cannot connect to server. Make sure the server is running.');
      else Alert.alert('Error', 'Cannot connect to server. Make sure the server is running.');
    } finally {
      setSaving(false);
    }
  };

  // ── Cancel ───────────────────────────────────────────────────────────────────
  const handleCancel = () => webAlert(
    'Discard Changes',
    'Are you sure you want to cancel?',
    goBack,
  );

  const allTypesUsed = priceRows.filter(r => r.orderType).length >= ORDER_TYPE_OPTIONS.length;
  const pricingAddButton = !allTypesUsed ? (
    <TouchableOpacity
      style={styles.sectionAddBtn}
      onPress={() => setPriceRows(prev => [...prev, { id: Date.now().toString(), orderType: '', price: '', isActive: true }])}
      activeOpacity={0.8}
    >
      <Text style={styles.sectionAddBtnText}>+ Add</Text>
    </TouchableOpacity>
  ) : null;

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel} style={styles.headerBack}>
          <Text style={styles.headerBackText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Menu Item</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <SectionHeader title="Basic Information" />
        <View style={styles.fieldContainer}>
          <FieldLabel label="Item Name" mandatory />
          <TextInput
            style={[styles.input, errors.itemName ? styles.inputError : null]}
            value={form.itemName}
            onChangeText={(v: string) => updateField('itemName', v)}
            placeholder="Enter Item Name"
            placeholderTextColor="#aaa"
            maxLength={50}
          />
          {errors.itemName === 'DEACTIVATED' ? (
            <View style={styles.deactivatedMsg}>
              <Text style={styles.errorText}>Item already exists but is deactivated.{'  '}</Text>
              <TouchableOpacity onPress={() => onDeactivated ? onDeactivated() : navigation?.navigate('DeactivatedItemsScreen')}>
                <Text style={styles.deactivatedLink}>View deactivated items →</Text>
              </TouchableOpacity>
            </View>
          ) : errors.itemName ? <Text style={styles.errorText}>{errors.itemName}</Text> : null}
        </View>
        <FormInput label="Item Name - Alias" value={form.itemAlias} onChangeText={(v: string) => updateField('itemAlias', v)} placeholder="Short display name (optional)" maxLength={50} />
        <View style={styles.fieldContainer}>
          <FieldLabel label="Item Code / SKU" mandatory />
          <View style={styles.inputReadOnly}>
            <Text style={styles.inputReadOnlyText}>
              {form.vegType === 'Veg' ? 'veg_###' : form.vegType === 'Non-Veg' ? 'nv_###' : form.vegType === 'Vegan' ? 'vgn_###' : 'Auto-assigned after selecting type'}
            </Text>
          </View>
        </View>
        <DropdownSelector label="Category" mandatory options={categories} selected={form.category} onSelect={(v: string) => updateField('category', v)} error={errors.category} allowCustom onAddCustom={(v: string) => setCategories(prev => [...prev, v])} />
        <FormInput label="Sub-Category" value={form.subCategory} onChangeText={(v: string) => updateField('subCategory', v)} placeholder="e.g. North Indian (optional)" maxLength={50} />
        <FormInput label="Description" value={form.description} onChangeText={(v: string) => updateField('description', v)} placeholder="Short description (optional)" maxLength={150} />
        <DropdownSelector label="Cuisine Type" options={cuisineTypes} selected={form.cuisineType} onSelect={(v: string) => updateField('cuisineType', v)} allowCustom onAddCustom={(v: string) => setCuisineTypes(prev => [...prev, v])} />

        <SectionHeader title="Item Type" />
        <DropdownSelector label="Veg / Non-Veg / Vegan" mandatory options={VEG_OPTIONS} selected={form.vegType} onSelect={(v: string) => updateField('vegType', v)} error={errors.vegType} />
        <DropdownSelector label="Quantity" options={QUANTITY_OPTIONS} selected={form.quantity} onSelect={(v: string) => updateField('quantity', v)} />
        <DropdownSelector label="Sufficient For" options={SUFFICIENT_FOR} selected={form.sufficientFor} onSelect={(v: string) => updateField('sufficientFor', v)} />
        <DropdownSelector label="Spice Level" options={SPICE_LEVELS} selected={form.spiceLevel} onSelect={(v: string) => updateField('spiceLevel', v)} />

        <SectionHeader title="Item Images" />
        <ImageThumbnailStrip images={images} onAdd={handlePickImage} onRemove={handleRemoveImage} />

        <SectionHeader title="Section, Pricing & Availability" rightAction={pricingAddButton} />
        <PricingSection
          priceRows={priceRows}
          onChange={(rows: PriceRow[]) => { setPriceRows(rows); if (errors.priceRows) setErrors(prev => ({ ...prev, priceRows: '' })); }}
          errors={errors}
          onItemActiveChange={(active: boolean) => setForm(prev => ({ ...prev, isActive: active }))}
        />

        <SectionHeader title="Status" />
        <ToggleSwitch
          value={form.isActive}
          onToggle={() => {
            const newActive = !form.isActive;
            updateField('isActive', newActive);
            setPriceRows(prev => prev.map(r => ({ ...r, isActive: newActive })));
          }}
        />

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.btnCancel} onPress={handleCancel} activeOpacity={0.8}>
            <Text style={styles.btnCancelText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btnSave, saving && { opacity: 0.7 }]} onPress={handleSave} activeOpacity={0.8} disabled={saving}>
            {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnSaveText}>Save Item</Text>}
          </TouchableOpacity>
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Hidden file input for web image picking */}
      {Platform.OS === 'web' && (
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png"
          multiple
          style={{ display: 'none' }}
          onChange={handleWebFilePick}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F6F9' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.primary, paddingTop: Platform.OS === 'ios' ? 54 : 16, paddingBottom: 16, paddingHorizontal: 16, elevation: 4, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } },
  headerBack: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  headerBackText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: '700', letterSpacing: 0.3 },
  scroll: { flex: 1 },
  scrollContent: { padding: 16 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginTop: 20, marginBottom: 12 },
  sectionAccent: { width: 4, height: 18, backgroundColor: COLORS.primary, borderRadius: 2, marginRight: 8 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text, textTransform: 'uppercase', letterSpacing: 0.8, flex: 1 },
  sectionAddBtn: { backgroundColor: COLORS.primary, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 5 },
  sectionAddBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  fieldContainer: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 6 },
  mandatory: { color: COLORS.error, fontWeight: '700' },
  input: { backgroundColor: COLORS.card, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: COLORS.text },
  inputError: { borderColor: COLORS.error, backgroundColor: COLORS.errorBg },
  errorText: { color: COLORS.error, fontSize: 12, marginTop: 4, marginLeft: 2 },
  deactivatedMsg: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginTop: 4, marginLeft: 2 },
  deactivatedLink: { color: COLORS.primary, fontSize: 12, fontWeight: '700', textDecorationLine: 'underline' },
  inputReadOnly: { backgroundColor: '#EFF2F7', borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12 },
  inputReadOnlyText: { color: COLORS.textMuted, fontSize: 14, fontStyle: 'italic' },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.card, marginRight: 4, marginBottom: 4 },
  pillSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  pillText: { fontSize: 13, color: COLORS.textMuted, fontWeight: '500' },
  pillTextSelected: { color: '#fff', fontWeight: '700' },
  pillAdd: { borderColor: COLORS.primary, borderStyle: 'dashed', backgroundColor: COLORS.primaryLight, marginRight: 4, marginBottom: 4 },
  pillAddText: { color: COLORS.primary, fontWeight: '700', fontSize: 13 },
  addCustomRow: { flexDirection: 'row', marginTop: 10, gap: 8 },
  addCustomInput: { flex: 1, backgroundColor: COLORS.card, borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: COLORS.text },
  addCustomBtn: { backgroundColor: COLORS.primary, borderRadius: 10, paddingHorizontal: 16, justifyContent: 'center' },
  addCustomBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  toggleTrack: { width: 52, height: 28, borderRadius: 14, backgroundColor: COLORS.inactive, justifyContent: 'center', paddingHorizontal: 3 },
  toggleTrackOn: { backgroundColor: COLORS.active },
  toggleThumb: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff', elevation: 2, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 2, shadowOffset: { width: 0, height: 1 } },
  toggleThumbOn: { alignSelf: 'flex-end' },
  toggleLabel: { fontSize: 15, color: COLORS.inactive, fontWeight: '600' },
  toggleLabelOn: { color: COLORS.active },
  imagePickerBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderColor: COLORS.primary, borderStyle: 'dashed', borderRadius: 10, padding: 14, backgroundColor: COLORS.primaryLight },
  imagePickerIcon: { fontSize: 20 },
  imagePickerText: { fontSize: 14, color: COLORS.primary, fontWeight: '600' },
  imageHint: { fontSize: 11, color: COLORS.textMuted, marginTop: 6 },
  thumbnailRow: { flexDirection: 'row', gap: 10, marginTop: 12, flexWrap: 'wrap' },
  thumbnailWrapper: { position: 'relative', width: 80, height: 80 },
  thumbnail: { width: 80, height: 80, borderRadius: 8, resizeMode: 'cover' },
  thumbnailRemove: { position: 'absolute', top: -6, right: -6, backgroundColor: COLORS.error, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', elevation: 3 },
  thumbnailRemoveText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  thumbnailAddMore: { width: 80, height: 80, borderRadius: 8, borderWidth: 1.5, borderColor: COLORS.border, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.card },
  thumbnailAddMoreText: { fontSize: 11, color: COLORS.textMuted, textAlign: 'center', fontWeight: '600' },
  priceHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6, paddingHorizontal: 2 },
  priceHeaderSection: { flex: 1.2, fontSize: 11, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.6 },
  priceHeaderPricing: { flex: 1, fontSize: 11, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.6 },
  priceHeaderActivity: { width: 46, fontSize: 11, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.6, textAlign: 'center' },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  inlineDropdownBtn: { flex: 1.2, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.card, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 13 },
  inlineDropdownText: { fontSize: 14, color: COLORS.text, flex: 1 },
  chevron: { fontSize: 10, color: COLORS.textMuted, marginLeft: 4 },
  dropdownMenu: { position: 'absolute', top: 48, left: 0, right: 0, backgroundColor: COLORS.card, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 10, zIndex: 999, elevation: 8, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, overflow: 'hidden' },
  dropdownMenuItem: { paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: COLORS.border },
  dropdownMenuItemSelected: { backgroundColor: COLORS.primaryLight },
  dropdownMenuItemText: { fontSize: 14, color: COLORS.text },
  dropdownMenuItemTextSelected: { color: COLORS.primary, fontWeight: '700' },
  priceInputWrapper: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 10, paddingHorizontal: 10 },
  rupeeSymbol: { fontSize: 15, color: COLORS.textMuted, marginRight: 4 },
  priceInput: { flex: 1, fontSize: 15, color: COLORS.text, paddingVertical: 13 },
  toggleTrackSm: { width: 36, height: 20, borderRadius: 10, backgroundColor: '#9E9E9E', justifyContent: 'center', paddingHorizontal: 2 },
  toggleTrackSmOn: { backgroundColor: '#2E7D32' },
  toggleThumbSm: { width: 16, height: 16, borderRadius: 8, backgroundColor: '#fff', elevation: 1 },
  toggleThumbSmOn: { alignSelf: 'flex-end' },
  actionRow: { flexDirection: 'row', gap: 12, marginTop: 28 },
  btnCancel: { flex: 1, paddingVertical: 15, borderRadius: 12, borderWidth: 2, borderColor: COLORS.border, backgroundColor: COLORS.card, alignItems: 'center' },
  btnCancelText: { color: COLORS.textMuted, fontWeight: '700', fontSize: 16 },
  btnSave: { flex: 2, paddingVertical: 15, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: 'center', elevation: 3, shadowColor: COLORS.primary, shadowOpacity: 0.4, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } },
  btnSaveText: { color: '#fff', fontWeight: '700', fontSize: 16, letterSpacing: 0.3 },
});