/* eslint-disable @typescript-eslint/no-explicit-any */
/// <reference lib="dom" />

import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Alert, Image, Modal, ToastAndroid, Platform, ActivityIndicator,
} from 'react-native';

// ─── Web-safe alert / toast helpers ───────────────────────────────────────────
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

const webToast = (msg: string) => {
  if (Platform.OS === 'web') {
    (window as any).alert(msg);
  } else if (Platform.OS === 'android') {
    ToastAndroid.show(msg, ToastAndroid.SHORT);
  }
};

// Only import launchImageLibrary on native — not on web
let launchImageLibrary: any = null;
if (Platform.OS !== 'web') {
  launchImageLibrary = require('react-native-image-picker').launchImageLibrary;
}

const BASE_URL = Platform.OS === 'web' ? 'http://localhost:5000' : 'http://10.0.2.2:5000';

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
type MenuItem = {
  id: number; item_name: string; item_alias?: string; sku?: string; category: string;
  sub_category?: string; description?: string; cuisine_type?: string;
  veg_type: 'Veg' | 'Non-Veg' | 'Vegan'; quantity?: string; sufficient_for?: string;
  spice_level?: string; image_uris?: string[]; pricing: Record<string, { price: number; isActive: boolean }>;
  is_active: boolean; is_deactivated: boolean;
};

// ImageEntry: existing server path OR newly picked local image
type ImageEntry =
  | { type: 'existing'; uri: string }
  | { type: 'new'; uri: string; fileName?: string; mimeType?: string; file?: File };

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
    <Text style={styles.toggleHint}>Controls day-to-day availability. Inactive items still appear on the menu but show as "Unavailable".</Text>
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
const ImageThumbnailStrip = ({
  images, onAdd, onRemove,
}: {
  images: ImageEntry[];
  onAdd: () => void;
  onRemove: (index: number) => void;
}) => {
  const MAX = 3;
  return (
    <View style={styles.fieldContainer}>
      <FieldLabel label="Images" />
      <TouchableOpacity style={styles.imagePickerBtn} onPress={onAdd} activeOpacity={0.8}>
        <Text style={styles.imagePickerIcon}>📷</Text>
        <Text style={styles.imagePickerText}>Add Images ({images.length}/{MAX} added)</Text>
      </TouchableOpacity>
      {images.length > 0 && (
        <View style={styles.thumbnailRow}>
          {images.map((img, index) => {
            const displayUri = img.type === 'existing'
              ? (img.uri.startsWith('http') ? img.uri : `${BASE_URL}${img.uri}`)
              : img.uri;
            return (
              <View key={index} style={styles.thumbnailWrapper}>
                <Image source={{ uri: displayUri }} style={styles.thumbnail} />
                {img.type === 'existing' && (
                  <View style={styles.existingBadge}>
                    <Text style={styles.existingBadgeText}>saved</Text>
                  </View>
                )}
                <TouchableOpacity style={styles.thumbnailRemove} onPress={() => onRemove(index)}>
                  <Text style={styles.thumbnailRemoveText}>✕</Text>
                </TouchableOpacity>
              </View>
            );
          })}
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

// ─── Main Modal ────────────────────────────────────────────────────────────────
export default function EditMenuModal({ visible, item, onClose, onSaved, onDeleted }: {
  visible: boolean; item: MenuItem | null; onClose: () => void; onSaved: () => void; onDeleted: () => void;
}) {
  const [form, setForm] = useState({
    itemName: '', itemAlias: '', category: '', subCategory: '', description: '',
    cuisineType: '', vegType: '', quantity: '', sufficientFor: '', spiceLevel: '', isActive: true,
  });
  const [priceRows, setPriceRows] = useState<PriceRow[]>([{ id: '1', orderType: '', price: '', isActive: true }]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState(CATEGORIES);
  const [cuisineTypes, setCuisineTypes] = useState(CUISINE_TYPES);
  const [images, setImages] = useState<ImageEntry[]>([]);

  const fileInputRef = useRef<any>(null);

  useEffect(() => {
    if (item) {
      setForm({
        itemName: item.item_name ?? '', itemAlias: item.item_alias ?? '',
        category: item.category ?? '', subCategory: item.sub_category ?? '',
        description: item.description ?? '', cuisineType: item.cuisine_type ?? '',
        vegType: item.veg_type ?? '', quantity: item.quantity ?? '',
        sufficientFor: item.sufficient_for ?? '', spiceLevel: item.spice_level ?? '',
        isActive: item.is_active ?? true,
      });

      const existingUris: string[] = (() => {
        if (!item.image_uris) return [];
        if (typeof item.image_uris === 'string') {
          try { return JSON.parse(item.image_uris); } catch { return []; }
        }
        return item.image_uris;
      })();
      setImages(existingUris.map(uri => ({ type: 'existing', uri })));

      if (item.pricing && Object.keys(item.pricing).length > 0) {
        setPriceRows(Object.entries(item.pricing).map(([orderType, val], i) => ({
          id: String(i + 1), orderType, price: String(val.price), isActive: val.isActive,
        })));
      } else {
        setPriceRows([{ id: '1', orderType: '', price: '', isActive: true }]);
      }
      setErrors({});
    }
  }, [item]);

  const updateField = (field: string, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  // ── Web file picker ──────────────────────────────────────────────────────────
  const handleWebFilePick = (e: any) => {
    const fileList: File[] = Array.from(e.target.files as FileList).slice(0, 3 - images.length);
    const picked: ImageEntry[] = fileList.map((file: File) => ({
      type: 'new' as const,
      uri: URL.createObjectURL(file),
      fileName: file.name,
      mimeType: file.type,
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
        const picked: ImageEntry[] = (response.assets ?? []).map((a: any) => ({
          type: 'new' as const,
          uri: a.uri!,
          fileName: a.fileName,
          mimeType: a.type,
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
    if (!form.itemName.trim()) { setErrors({ itemName: 'Item Name is required' }); return; }
    if (!form.category) { setErrors({ category: 'Category is required' }); return; }
    if (!form.vegType) { setErrors({ vegType: 'Veg / Non-Veg / Vegan is required' }); return; }
    const filledRows = priceRows.filter(r => r.orderType && r.price.trim());
    if (filledRows.length === 0) { setErrors({ priceRows: 'Add at least one order type with a price' }); return; }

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
      formData.append('is_deactivated', 'false');

      const existingPaths = images
        .filter(img => img.type === 'existing')
        .map(img => img.uri);
      formData.append('existing_image_uris', JSON.stringify(existingPaths));

      images
        .filter(img => img.type === 'new')
        .forEach((img, index) => {
          if (Platform.OS === 'web' && (img as any).file) {
            formData.append('images', (img as any).file, (img as any).fileName || `image_${index}.jpg`);
          } else {
            formData.append('images', {
              uri: img.uri,
              name: (img as any).fileName || `image_${index}.jpg`,
              type: (img as any).mimeType || 'image/jpeg',
            } as any);
          }
        });

      const response = await fetch(`${BASE_URL}/api/menu/${item?.id}`, {
        method: 'PUT',
        body: formData,
      });
      const json = await response.json();
      if (json.success) {
        webToast('Menu Item modified successfully');
        onSaved(); // triggers fetchMenu() in MenuHomeScreen
        onClose(); // closes the modal
      } else {
        if (Platform.OS === 'web') (window as any).alert(json.message || 'Failed to update item.');
        else Alert.alert('Error', json.message || 'Failed to update item.');
      }
    } catch {
      if (Platform.OS === 'web') (window as any).alert('Cannot connect to server.');
      else Alert.alert('Error', 'Cannot connect to server.');
    } finally {
      setSaving(false);
    }
  };

  // ── Cancel ───────────────────────────────────────────────────────────────────
  const handleCancel = () => webAlert(
    'Discard Changes',
    'Are you sure you want to cancel? All changes will be lost.',
    onClose,
  );

  // ── Deactivate ───────────────────────────────────────────────────────────────
  const handleDeactivate = () => webAlert(
    'Deactivate Item',
    `Are you sure you want to deactivate "${item?.item_name}"?\n\nThis will permanently remove it from the menu.`,
    async () => {
      try {
        const response = await fetch(`${BASE_URL}/api/menu/${item?.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ is_deactivated: true }),
        });
        const json = await response.json();
        if (json.success) {
          webToast('Menu Item deactivated');
          onDeleted();
          onClose();
        } else {
          if (Platform.OS === 'web') (window as any).alert(json.message || 'Failed to deactivate.');
          else Alert.alert('Error', json.message || 'Failed to deactivate.');
        }
      } catch {
        if (Platform.OS === 'web') (window as any).alert('Cannot connect to server.');
        else Alert.alert('Error', 'Cannot connect to server.');
      }
    },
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

  if (!item) return null;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={handleCancel}>
      <View style={styles.screen}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleCancel} style={styles.headerBack}>
            <Text style={styles.headerBackText}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Menu Item</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <SectionHeader title="Basic Information" />
          <FormInput label="Item Name" mandatory value={form.itemName} onChangeText={(v: string) => updateField('itemName', v)} error={errors.itemName} maxLength={50} />
          <FormInput label="Item Name - Alias" value={form.itemAlias} onChangeText={(v: string) => updateField('itemAlias', v)} placeholder="Short display name (optional)" maxLength={50} />
          <View style={styles.fieldContainer}>
            <FieldLabel label="Item Code / SKU" mandatory />
            <View style={styles.inputReadOnly}>
              <Text style={styles.inputReadOnlyText}>{item.sku ?? `#${item.id} — Auto-assigned`}</Text>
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

          <View style={styles.deactivateSection}>
            <Text style={styles.deactivateSectionTitle}>⚠️ Danger Zone</Text>
            <Text style={styles.deactivateSectionDesc}>Deactivating permanently removes this item from the menu. History is preserved and can be re-activated from the Deactivated Items screen.</Text>
            <TouchableOpacity style={styles.btnDeactivate} onPress={handleDeactivate} activeOpacity={0.8}>
              <Text style={styles.btnDeactivateText}>Deactivate Item</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.btnCancel} onPress={handleCancel} activeOpacity={0.8}>
              <Text style={styles.btnCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btnSave, saving && { opacity: 0.7 }]} onPress={handleSave} activeOpacity={0.8} disabled={saving}>
              {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnSaveText}>Save</Text>}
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
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F6F9' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.primary, paddingTop: Platform.OS === 'ios' ? 54 : 16, paddingBottom: 16, paddingHorizontal: 16, elevation: 4 },
  headerBack: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  headerBackText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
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
  toggleHint: { fontSize: 12, color: COLORS.textMuted, marginBottom: 8, lineHeight: 16 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  toggleTrack: { width: 52, height: 28, borderRadius: 14, backgroundColor: COLORS.inactive, justifyContent: 'center', paddingHorizontal: 3 },
  toggleTrackOn: { backgroundColor: COLORS.active },
  toggleThumb: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff', elevation: 2 },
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
  existingBadge: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.45)', borderBottomLeftRadius: 8, borderBottomRightRadius: 8, alignItems: 'center', paddingVertical: 2 },
  existingBadgeText: { color: '#fff', fontSize: 9, fontWeight: '700' },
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
  dropdownMenu: { position: 'absolute', top: 48, left: 0, right: 0, backgroundColor: COLORS.card, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 10, zIndex: 999, elevation: 8, overflow: 'hidden' },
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
  deactivateSection: { marginTop: 24, padding: 16, borderRadius: 12, backgroundColor: '#FFF8E1', borderWidth: 1.5, borderColor: '#F59E0B' },
  deactivateSectionTitle: { fontSize: 13, fontWeight: '700', color: '#92400E', marginBottom: 6 },
  deactivateSectionDesc: { fontSize: 12, color: '#92400E', lineHeight: 18, marginBottom: 12 },
  btnDeactivate: { backgroundColor: '#FEF3C7', borderWidth: 1.5, borderColor: '#F59E0B', borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  btnDeactivateText: { color: '#92400E', fontWeight: '700', fontSize: 13 },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 20 },
  btnCancel: { flex: 1, paddingVertical: 15, borderRadius: 12, borderWidth: 2, borderColor: COLORS.border, backgroundColor: COLORS.card, alignItems: 'center' },
  btnCancelText: { color: COLORS.textMuted, fontWeight: '700', fontSize: 13 },
  btnSave: { flex: 1.5, paddingVertical: 15, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: 'center', elevation: 3, shadowColor: COLORS.primary, shadowOpacity: 0.4, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } },
  btnSaveText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});