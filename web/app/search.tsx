import { Link, router, type Href } from 'expo-router';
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
  listBrandsApi,
  listFamilyMembersApi,
  listPurchasesApi,
  listSizesApi,
  type BrandItem,
  type FamilyMember,
  type PurchaseItem,
  type SizeItem,
} from '@/services/familygrid-api';

type FilterCategory = 'all' | 'members' | 'brands' | 'sizes' | 'purchases';

interface SearchResult {
  id: string;
  category: Exclude<FilterCategory, 'all'>;
  title: string;
  subtitle: string;
  route: Href;
}

export default function SearchScreen() {
  const { user, token } = useAuth();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterCategory>('all');
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [sizes, setSizes] = useState<SizeItem[]>([]);
  const [purchases, setPurchases] = useState<PurchaseItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [m, b, s, p] = await Promise.all([
        listFamilyMembersApi(user.id, token),
        listBrandsApi(user.id, token),
        listSizesApi(token),
        listPurchasesApi(token),
      ]);
      setMembers(m);
      setBrands(b);
      setSizes(s);
      setPurchases(p);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function clearFilters() {
    setQuery('');
    setFilter('all');
  }

  const allResults: SearchResult[] = [
    ...members.map((m) => ({
      id: `m-${m.id}`,
      category: 'members' as const,
      title: m.fullName,
      subtitle: `Family Member · ${m.relationship}`,
      route: '/members' as Href,
    })),
    ...brands.map((b) => ({
      id: `b-${b.id}`,
      category: 'brands' as const,
      title: b.name,
      subtitle: `Brand · ${b.category ?? 'General'}`,
      route: '/brands' as Href,
    })),
    ...sizes.map((s) => ({
      id: `s-${s.id}`,
      category: 'sizes' as const,
      title: `${s.itemType}: ${s.sizeLabel}`,
      subtitle: `Saved Size${s.fitNotes ? ` · ${s.fitNotes}` : ''}`,
      route: '/sizes' as Href,
    })),
    ...purchases.map((p) => ({
      id: `p-${p.id}`,
      category: 'purchases' as const,
      title: p.itemName,
      subtitle: `Purchase · ${p.purchasedAt}${p.price != null ? ` · ${p.currency} ${p.price}` : ''}`,
      route: '/two' as Href,
    })),
  ];

  const q = query.trim().toLowerCase();
  const filtered = allResults.filter((item) => {
    const matchesCategory = filter === 'all' || item.category === filter;
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.content}>
        <View style={styles.headerCard}>
          <Text style={styles.eyebrow}>SEARCH & FILTER</Text>
          <Text style={styles.title}>Search your FamilyGrid</Text>
          <Text style={styles.subtitle}>
            Search across real PostgreSQL records for family members, brands, sizes, and purchases.
          </Text>
        </View>

        {!user ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sign in to search records</Text>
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

            <View style={styles.card}>
              <View style={styles.searchRow}>
                <TextInput
                  accessibilityLabel="Search FamilyGrid"
                  placeholder="Search members, brands, sizes, or purchases…"
                  placeholderTextColor={Palette.mutedText}
                  value={query}
                  onChangeText={setQuery}
                  style={styles.input}
                />
                <Pressable
                  accessibilityRole="button"
                  onPress={clearFilters}
                  style={styles.coralButton}>
                  <Text style={styles.coralButtonLabel}>Clear Filters</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void loadData()}
                  style={styles.outlineButton}>
                  <Text style={styles.outlineButtonLabel}>Refresh</Text>
                </Pressable>
              </View>

              <View style={styles.chipRow}>
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'members', label: 'Members' },
                    { id: 'brands', label: 'Brands' },
                    { id: 'sizes', label: 'Sizes' },
                    { id: 'purchases', label: 'Purchases' },
                  ] as const
                ).map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <Pressable
                      key={tab.id}
                      accessibilityRole="button"
                      onPress={() => setFilter(tab.id)}
                      style={[styles.chip, active && styles.chipActive]}>
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {tab.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Results ({filtered.length})</Text>
              {loading ? (
                <ActivityIndicator color={Palette.teal} />
              ) : filtered.length === 0 ? (
                <Text style={styles.helperText}>No matching records found.</Text>
              ) : (
                filtered.map((item) => (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    onPress={() => router.push(item.route)}
                    style={({ pressed }) => [styles.resultCard, pressed && styles.pressed]}>
                    <View style={styles.resultText}>
                      <Text style={styles.resultTitle}>{item.title}</Text>
                      <Text style={styles.resultMeta}>{item.subtitle}</Text>
                    </View>
                    <Text style={styles.openLabel}>Open →</Text>
                  </Pressable>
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
  searchRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, alignItems: 'center' },
  input: {
    flex: 1,
    minWidth: 220,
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
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    backgroundColor: Palette.cream,
    borderColor: Palette.border,
    borderWidth: 1,
    borderRadius: Radii.md,
    padding: Spacing.md,
  },
  resultText: { flex: 1, gap: 2 },
  resultTitle: { color: Palette.deepNavy, fontFamily: Fonts.bold, fontSize: 16, fontWeight: '700' },
  resultMeta: { color: Palette.mutedText, fontFamily: Fonts.regular, fontSize: 14 },
  openLabel: { color: Palette.teal, fontFamily: Fonts.bold, fontSize: 14, fontWeight: '700' },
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
    paddingVertical: 10,
  },
  outlineButtonLabel: { color: Palette.deepNavy, fontFamily: Fonts.semibold, fontSize: 14, fontWeight: '600' },
  coralButton: {
    backgroundColor: Palette.coral,
    borderRadius: Radii.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  coralButtonLabel: { color: Palette.deepNavy, fontFamily: Fonts.bold, fontSize: 14, fontWeight: '700' },
  errorBox: { backgroundColor: Palette.coralSoft, borderColor: Palette.coral, borderWidth: 1, borderRadius: Radii.md, padding: Spacing.md },
  errorText: { color: Palette.coralText, fontFamily: Fonts.semibold, fontSize: 14 },
  pressed: { opacity: 0.85 },
});
