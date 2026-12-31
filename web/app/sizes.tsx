import { Link, type Href } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Fonts, Palette, Radii, Spacing } from '@/constants/Colors';
import { useAuth } from '@/services/auth-context';
import {
  createBrandApi,
  createSizeApi,
  deleteSizeApi,
  listBrandsApi,
  listFamilyMembersApi,
  listSizesApi,
  updateSizeApi,
  type BrandItem,
  type FamilyMember,
  type SizeItem,
} from '@/services/familygrid-api';

export default function SizesScreen() {
  const { user, token } = useAuth();
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [sizes, setSizes] = useState<SizeItem[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [newBrandName, setNewBrandName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [itemType, setItemType] = useState('');
  const [sizeLabel, setSizeLabel] = useState('');
  const [fitNotes, setFitNotes] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [m, b, s] = await Promise.all([
        listFamilyMembersApi(user.id, token),
        listBrandsApi(user.id, token),
        listSizesApi(token),
      ]);
      setMembers(m);
      setBrands(b);
      setSizes(s);
      setSelectedMemberId((prev) => prev ?? (m[0]?.id ?? null));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  function resetForm() {
    setEditingId(null);
    setSelectedBrandId(null);
    setItemType('');
    setSizeLabel('');
    setFitNotes('');
  }

  function startEdit(s: SizeItem) {
    setEditingId(s.id);
    setSelectedBrandId(s.brandId);
    setItemType(s.itemType);
    setSizeLabel(s.sizeLabel);
    setFitNotes(s.fitNotes ?? '');
    setError(null);
    setSuccess(null);
  }

  async function handleAddBrand() {
    if (!user || !newBrandName.trim()) return;
    setError(null);
    try {
      const created = await createBrandApi({ userId: user.id, name: newBrandName.trim() }, token);
      setBrands((prev) => [...prev, created]);
      setSelectedBrandId(created.id);
      setNewBrandName('');
      setSuccess(`Added brand ${created.name}.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }

  async function handleSaveSize() {
    if (!selectedMemberId) {
      setError('Select a family member first.');
      return;
    }
    if (!itemType.trim() || !sizeLabel.trim()) {
      setError('Item type and size label are required.');
      return;
    }
    setError(null);
    setSuccess(null);
    try {
      if (editingId) {
        const updated = await updateSizeApi(
          editingId,
          {
            brandId: selectedBrandId,
            itemType: itemType.trim(),
            sizeLabel: sizeLabel.trim(),
            fitNotes: fitNotes.trim() || null,
          },
          token,
        );
        setSizes((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
        setSuccess(`Updated ${updated.itemType} size.`);
      } else {
        const created = await createSizeApi(
          {
            familyMemberId: selectedMemberId,
            brandId: selectedBrandId,
            itemType: itemType.trim(),
            sizeLabel: sizeLabel.trim(),
            fitNotes: fitNotes.trim() || null,
          },
          token,
        );
        setSizes((prev) => [created, ...prev]);
        setSuccess(`Saved ${created.itemType} size.`);
      }
      resetForm();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }

  async function handleConfirmDelete(id: string) {
    setError(null);
    try {
      await deleteSizeApi(id, token);
      setSizes((prev) => prev.filter((x) => x.id !== id));
      setConfirmDeleteId(null);
      if (editingId === id) resetForm();
      setSuccess('Size deleted.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }

  const brandName = (id: string | null) => brands.find((b) => b.id === id)?.name ?? 'General';
  const memberSizes = sizes.filter((s) => s.familyMemberId === selectedMemberId);

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.content}>
        <View style={styles.headerCard}>
          <Text style={styles.eyebrow}>BRAND SIZES</Text>
          <Text style={styles.title}>Brand-specific size management</Text>
          <Text style={styles.subtitle}>
            Save exact shirt, pants, and shoe sizes per brand for every family member.
          </Text>
        </View>

        {!user ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sign in required</Text>
            <Link href={'/login' as Href} asChild>
              <Pressable style={styles.primaryButton}>
                <Text style={styles.primaryButtonLabel}>Go to Login</Text>
              </Pressable>
            </Link>
          </View>
        ) : (
          <>
            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}
            {success ? (
              <View style={styles.successBox}>
                <Text style={styles.successText}>{success}</Text>
              </View>
            ) : null}

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Family member</Text>
              <View style={styles.chipRow}>
                {members.map((m) => {
                  const active = m.id === selectedMemberId;
                  return (
                    <Pressable
                      key={m.id}
                      onPress={() => {
                        setSelectedMemberId(m.id);
                        resetForm();
                      }}
                      style={[styles.chip, active && styles.chipActive]}>
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {m.fullName}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Brands</Text>
              <View style={styles.chipRow}>
                <Pressable
                  onPress={() => setSelectedBrandId(null)}
                  style={[styles.chip, selectedBrandId === null && styles.chipActive]}>
                  <Text
                    style={[
                      styles.chipText,
                      selectedBrandId === null && styles.chipTextActive,
                    ]}>
                    Any / General
                  </Text>
                </Pressable>
                {brands.map((b) => {
                  const active = b.id === selectedBrandId;
                  return (
                    <Pressable
                      key={b.id}
                      onPress={() => setSelectedBrandId(b.id)}
                      style={[styles.chip, active && styles.chipActive]}>
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {b.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <View style={styles.formRow}>
                <TextInput
                  placeholder="Add new brand (e.g., Nike, Zara)…"
                  placeholderTextColor={Palette.mutedText}
                  value={newBrandName}
                  onChangeText={setNewBrandName}
                  style={styles.input}
                />
                <Pressable onPress={() => void handleAddBrand()} style={styles.outlineButton}>
                  <Text style={styles.outlineButtonLabel}>+ Add Brand</Text>
                </Pressable>
              </View>
            </View>

            {selectedMemberId ? (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>{editingId ? 'Edit size' : 'Add size'}</Text>
                <View style={styles.formRow}>
                  <TextInput
                    placeholder="Item type (e.g., Shirt, Shoes) *"
                    placeholderTextColor={Palette.mutedText}
                    value={itemType}
                    onChangeText={setItemType}
                    style={styles.input}
                  />
                  <TextInput
                    placeholder="Size (e.g., M, 32x30, US 9) *"
                    placeholderTextColor={Palette.mutedText}
                    value={sizeLabel}
                    onChangeText={setSizeLabel}
                    style={styles.input}
                  />
                  <TextInput
                    placeholder="Fit notes (optional)"
                    placeholderTextColor={Palette.mutedText}
                    value={fitNotes}
                    onChangeText={setFitNotes}
                    style={styles.input}
                  />
                </View>
                <View style={styles.buttonRow}>
                  <Pressable onPress={() => void handleSaveSize()} style={styles.primaryButton}>
                    <Text style={styles.primaryButtonLabel}>
                      {editingId ? 'Save Changes' : 'Add Size'}
                    </Text>
                  </Pressable>
                  {editingId ? (
                    <Pressable onPress={resetForm} style={styles.outlineButton}>
                      <Text style={styles.outlineButtonLabel}>Cancel Edit</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            ) : null}

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Saved sizes ({memberSizes.length})</Text>
              {loading ? (
                <ActivityIndicator color={Palette.teal} />
              ) : memberSizes.length === 0 ? (
                <Text style={styles.helperText}>No sizes saved for this member yet.</Text>
              ) : (
                memberSizes.map((s) => (
                  <View key={s.id} style={styles.itemCard}>
                    <View>
                      <Text style={styles.itemTitle}>
                        {s.itemType}: {s.sizeLabel}
                      </Text>
                      <Text style={styles.itemMeta}>
                        Brand: {brandName(s.brandId)}
                        {s.fitNotes ? ` · ${s.fitNotes}` : ''}
                      </Text>
                    </View>
                    {confirmDeleteId === s.id ? (
                      <View style={styles.confirmRow}>
                        <Text style={styles.confirmText}>Delete {s.itemType}?</Text>
                        <Pressable
                          onPress={() => void handleConfirmDelete(s.id)}
                          style={styles.coralButton}>
                          <Text style={styles.coralButtonLabel}>Confirm</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => setConfirmDeleteId(null)}
                          style={styles.outlineButton}>
                          <Text style={styles.outlineButtonLabel}>Cancel</Text>
                        </Pressable>
                      </View>
                    ) : (
                      <View style={styles.buttonRow}>
                        <Pressable onPress={() => startEdit(s)} style={styles.outlineButton}>
                          <Text style={styles.outlineButtonLabel}>Edit</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => setConfirmDeleteId(s.id)}
                          style={styles.coralButton}>
                          <Text style={styles.coralButtonLabel}>Delete</Text>
                        </Pressable>
                      </View>
                    )}
                  </View>
                ))
              )}
            </View>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, backgroundColor: Palette.cream, padding: Spacing.xl },
  content: { width: '100%', maxWidth: 900, alignSelf: 'center', gap: Spacing.lg },
  headerCard: {
    backgroundColor: Palette.deepNavy,
    borderRadius: Radii.xl,
    padding: Spacing.xxl,
    borderWidth: 2,
    borderColor: Palette.teal,
    gap: 6,
  },
  eyebrow: { color: Palette.mint, fontFamily: Fonts.heavy, fontSize: 12, fontWeight: '800', letterSpacing: 1.4 },
  title: { color: Palette.cream, fontFamily: Fonts.heavy, fontSize: 28, fontWeight: '800' },
  subtitle: { color: Palette.creamDeep, fontFamily: Fonts.regular, fontSize: 15, lineHeight: 22 },
  card: {
    backgroundColor: Palette.white,
    borderColor: Palette.border,
    borderWidth: 1.5,
    borderRadius: Radii.lg,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  cardTitle: { color: Palette.deepNavy, fontFamily: Fonts.bold, fontSize: 20, fontWeight: '700' },
  helperText: { color: Palette.mutedText, fontFamily: Fonts.regular, fontSize: 14 },
  formRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, alignItems: 'center' },
  input: {
    flex: 1,
    minWidth: 200,
    backgroundColor: Palette.cream,
    borderColor: Palette.teal,
    borderWidth: 1.5,
    borderRadius: Radii.md,
    color: Palette.deepNavy,
    fontFamily: Fonts.regular,
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: {
    backgroundColor: Palette.cream,
    borderColor: Palette.teal,
    borderWidth: 1,
    borderRadius: Radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  chipActive: { backgroundColor: Palette.deepNavy, borderColor: Palette.deepNavy },
  chipText: { color: Palette.deepNavy, fontFamily: Fonts.semibold, fontSize: 14, fontWeight: '600' },
  chipTextActive: { color: Palette.cream },
  itemCard: {
    backgroundColor: Palette.cream,
    borderColor: Palette.border,
    borderWidth: 1,
    borderRadius: Radii.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  itemTitle: { color: Palette.deepNavy, fontFamily: Fonts.bold, fontSize: 16, fontWeight: '700' },
  itemMeta: { color: Palette.mutedText, fontFamily: Fonts.regular, fontSize: 14 },
  buttonRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, alignItems: 'center' },
  confirmRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    alignItems: 'center',
    backgroundColor: Palette.coralSoft,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Palette.coral,
  },
  confirmText: { color: Palette.coralText, fontFamily: Fonts.bold, fontSize: 14, fontWeight: '700' },
  primaryButton: {
    backgroundColor: Palette.teal,
    borderRadius: Radii.md,
    paddingHorizontal: 18,
    paddingVertical: 11,
    alignSelf: 'flex-start',
  },
  primaryButtonLabel: { color: Palette.cream, fontFamily: Fonts.bold, fontSize: 14, fontWeight: '700' },
  outlineButton: {
    backgroundColor: Palette.white,
    borderColor: Palette.teal,
    borderWidth: 1.5,
    borderRadius: Radii.md,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  outlineButtonLabel: { color: Palette.deepNavy, fontFamily: Fonts.semibold, fontSize: 14, fontWeight: '600' },
  coralButton: {
    backgroundColor: Palette.coral,
    borderRadius: Radii.md,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  coralButtonLabel: { color: Palette.deepNavy, fontFamily: Fonts.bold, fontSize: 14, fontWeight: '700' },
  errorBox: { backgroundColor: Palette.coralSoft, borderColor: Palette.coral, borderWidth: 1, borderRadius: Radii.md, padding: Spacing.md },
  errorText: { color: Palette.coralText, fontFamily: Fonts.semibold, fontSize: 14 },
  successBox: { backgroundColor: Palette.mintSoft, borderColor: Palette.teal, borderWidth: 1, borderRadius: Radii.md, padding: Spacing.md },
  successText: { color: Palette.tealDark, fontFamily: Fonts.semibold, fontSize: 14 },
});
