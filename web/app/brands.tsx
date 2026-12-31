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
  deleteBrandApi,
  listBrandsApi,
  updateBrandApi,
  type BrandItem,
} from '@/services/familygrid-api';

export default function BrandsScreen() {
  const { user, token } = useAuth();
  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadBrands = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setBrands(await listBrandsApi(user?.id ?? null, token));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    void loadBrands();
  }, [loadBrands]);

  function resetForm() {
    setEditingId(null);
    setName('');
    setCategory('');
    setWebsiteUrl('');
  }

  function startEdit(brand: BrandItem) {
    setEditingId(brand.id);
    setName(brand.name);
    setCategory(brand.category ?? '');
    setWebsiteUrl(brand.websiteUrl ?? '');
    setError(null);
    setSuccess(null);
  }

  async function handleSave() {
    if (!user) {
      setError('Please sign in to add or edit brands.');
      return;
    }
    if (!name.trim()) {
      setError('Brand name is required.');
      return;
    }
    setError(null);
    setSuccess(null);
    try {
      const payload = {
        name: name.trim(),
        category: category.trim() || null,
        websiteUrl: websiteUrl.trim() || null,
      };
      if (editingId) {
        const updated = await updateBrandApi(editingId, payload, token);
        setBrands((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
        setSuccess(`Updated ${updated.name}.`);
      } else {
        const created = await createBrandApi({ userId: user.id, ...payload }, token);
        setBrands((prev) => [...prev, created]);
        setSuccess(`Added ${created.name}.`);
      }
      resetForm();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }

  async function handleConfirmDelete(id: string) {
    setError(null);
    setSuccess(null);
    const target = brands.find((b) => b.id === id);
    try {
      await deleteBrandApi(id, token);
      setBrands((prev) => prev.filter((b) => b.id !== id));
      setConfirmDeleteId(null);
      if (editingId === id) resetForm();
      setSuccess(target ? `Permanently deleted ${target.name}.` : 'Brand deleted.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }

  const query = search.trim().toLowerCase();
  const filteredBrands = query
    ? brands.filter(
        (b) =>
          b.name.toLowerCase().includes(query) ||
          (b.category?.toLowerCase().includes(query) ?? false),
      )
    : brands;

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.content}>
        <View style={styles.headerCard}>
          <Text style={styles.eyebrow}>BRANDS</Text>
          <Text style={styles.title}>Favorite brands</Text>
          <Text style={styles.subtitle}>
            Add, search, edit, and permanently delete brands synced with PostgreSQL.
          </Text>
        </View>

        {!user ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sign in to manage brands</Text>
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
              <Text style={styles.cardTitle}>{editingId ? 'Edit brand' : 'Add brand'}</Text>
              <View style={styles.formRow}>
                <TextInput
                  placeholder="Brand name *"
                  placeholderTextColor={Palette.mutedText}
                  value={name}
                  onChangeText={setName}
                  style={styles.input}
                />
                <TextInput
                  placeholder="Category (e.g., Apparel, Shoes)"
                  placeholderTextColor={Palette.mutedText}
                  value={category}
                  onChangeText={setCategory}
                  style={styles.input}
                />
                <TextInput
                  placeholder="Website URL (optional)"
                  placeholderTextColor={Palette.mutedText}
                  value={websiteUrl}
                  onChangeText={setWebsiteUrl}
                  style={styles.input}
                />
              </View>
              <View style={styles.buttonRow}>
                <Pressable onPress={() => void handleSave()} style={styles.primaryButton}>
                  <Text style={styles.primaryButtonLabel}>
                    {editingId ? 'Save Changes' : 'Add Brand'}
                  </Text>
                </Pressable>
                {editingId ? (
                  <Pressable onPress={resetForm} style={styles.outlineButton}>
                    <Text style={styles.outlineButtonLabel}>Cancel Edit</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>

            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>Brands ({filteredBrands.length})</Text>
                <Pressable onPress={() => void loadBrands()} style={styles.outlineButton}>
                  <Text style={styles.outlineButtonLabel}>Refresh</Text>
                </Pressable>
              </View>

              <TextInput
                placeholder="Search brands by name or category…"
                placeholderTextColor={Palette.mutedText}
                value={search}
                onChangeText={setSearch}
                style={styles.input}
              />

              {loading ? (
                <ActivityIndicator color={Palette.teal} />
              ) : filteredBrands.length === 0 ? (
                <Text style={styles.helperText}>No matching brands found.</Text>
              ) : (
                filteredBrands.map((b) => (
                  <View key={b.id} style={styles.itemCard}>
                    <View>
                      <Text style={styles.itemTitle}>{b.name}</Text>
                      <Text style={styles.itemMeta}>
                        {b.category ?? 'Uncategorized'}
                        {b.websiteUrl ? ` · ${b.websiteUrl}` : ''}
                      </Text>
                    </View>
                    {confirmDeleteId === b.id ? (
                      <View style={styles.confirmRow}>
                        <Text style={styles.confirmText}>
                          Permanently delete {b.name}?
                        </Text>
                        <Pressable
                          onPress={() => void handleConfirmDelete(b.id)}
                          style={styles.coralButton}>
                          <Text style={styles.coralButtonLabel}>Confirm Delete</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => setConfirmDeleteId(null)}
                          style={styles.outlineButton}>
                          <Text style={styles.outlineButtonLabel}>Cancel</Text>
                        </Pressable>
                      </View>
                    ) : (
                      <View style={styles.buttonRow}>
                        <Pressable onPress={() => startEdit(b)} style={styles.outlineButton}>
                          <Text style={styles.outlineButtonLabel}>Edit</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => setConfirmDeleteId(b.id)}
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
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: Spacing.sm },
  cardTitle: { color: Palette.deepNavy, fontFamily: Fonts.bold, fontSize: 20, fontWeight: '700' },
  helperText: { color: Palette.mutedText, fontFamily: Fonts.regular, fontSize: 14 },
  formRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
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
