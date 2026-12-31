import { Link, type Href } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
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
import { checkHealth, type HealthStatus } from '@/services/health-api';

export default function DashboardScreen() {
  const { user, token } = useAuth();
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [sizes, setSizes] = useState<SizeItem[]>([]);
  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [purchases, setPurchases] = useState<PurchaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const healthRes = await checkHealth();
      setHealth(healthRes);
    } catch (cause) {
      setHealth(null);
      setError(cause instanceof Error ? cause.message : String(cause));
    }

    if (user) {
      try {
        const [m, s, b, p] = await Promise.all([
          listFamilyMembersApi(user.id, token),
          listSizesApi(token),
          listBrandsApi(user.id, token),
          listPurchasesApi(token),
        ]);
        setMembers(m);
        setSizes(s);
        setBrands(b);
        setPurchases(p);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : String(cause));
      }
    } else {
      setMembers([]);
      setSizes([]);
      setBrands([]);
      setPurchases([]);
    }
    setLoading(false);
  }, [user, token]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const isHealthy = !loading && !error && Boolean(health);

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.content}>
        {/* Hero Header */}
        <View style={styles.hero}>
          <View style={styles.eyebrowBadge}>
            <SymbolView
              name={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }}
              tintColor={Palette.deepNavy}
              size={14}
            />
            <Text style={styles.eyebrow}>FAMILYGRID DASHBOARD</Text>
          </View>
          <Text style={styles.title}>
            {user ? `Welcome back, ${user.fullName.split(' ')[0]}` : 'Your family, in sync.'}
          </Text>
          <Text style={styles.heroDescription}>
            Live overview of family members, saved sizes, favorite brands, and recent purchases from
            your PostgreSQL database.
          </Text>

          <View style={styles.heroActions}>
            <Pressable
              accessibilityRole="button"
              disabled={loading}
              onPress={() => void loadDashboard()}
              style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
              <Text style={styles.primaryButtonLabel}>
                {loading ? 'Refreshing…' : 'Refresh Dashboard'}
              </Text>
            </Pressable>

            <Link href="/two" asChild>
              <Pressable
                accessibilityRole="button"
                style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
                <Text style={styles.secondaryButtonLabel}>Open Family Hub</Text>
              </Pressable>
            </Link>

            <Link href={(user ? '/auth' : '/login') as Href} asChild>
              <Pressable
                accessibilityRole="button"
                style={({ pressed }) => [styles.coralButton, pressed && styles.pressed]}>
                <Text style={styles.coralButtonLabel}>{user ? 'Account' : 'Login'}</Text>
              </Pressable>
            </Link>
          </View>
        </View>

        {/* Status / Error Banner */}
        {error ? (
          <View style={styles.errorBox}>
            <Text accessibilityRole="alert" style={styles.errorText}>
              {error}
            </Text>
          </View>
        ) : (
          <View style={styles.statusStrip}>
            <Text style={styles.statusStripText}>
              Backend API: {loading ? 'Checking…' : health?.status ?? 'Offline'} · Database:{' '}
              {loading ? 'Checking…' : health?.database ?? 'Unavailable'}
            </Text>
            <View style={[styles.dot, { backgroundColor: isHealthy ? Palette.teal : Palette.coral }]} />
          </View>
        )}

        {/* 4 Summary Metric Cards */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Family Members</Text>
            <Text style={styles.statValue}>{loading ? '—' : members.length}</Text>
            <Link href={'/members' as Href} asChild>
              <Pressable accessibilityRole="button">
                <Text style={styles.statLink}>Manage →</Text>
              </Pressable>
            </Link>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Saved Sizes</Text>
            <Text style={styles.statValue}>{loading ? '—' : sizes.length}</Text>
            <Link href={'/sizes' as Href} asChild>
              <Pressable accessibilityRole="button">
                <Text style={styles.statLink}>View all →</Text>
              </Pressable>
            </Link>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Brands</Text>
            <Text style={styles.statValue}>{loading ? '—' : brands.length}</Text>
            <Link href={'/brands' as Href} asChild>
              <Pressable accessibilityRole="button">
                <Text style={styles.statLink}>Explore →</Text>
              </Pressable>
            </Link>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Recent Purchases</Text>
            <Text style={styles.statValue}>{loading ? '—' : purchases.length}</Text>
            <Link href={'/search' as Href} asChild>
              <Pressable accessibilityRole="button">
                <Text style={styles.statLink}>Search →</Text>
              </Pressable>
            </Link>
          </View>
        </View>

        {/* Sign-in prompt if logged out */}
        {!user ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sign in to load your family records</Text>
            <Text style={styles.helperText}>
              Sign in or create an account to view your real family members, saved sizes, brands,
              and recent purchases stored in PostgreSQL.
            </Text>
            <View style={styles.heroActions}>
              <Link href={'/login' as Href} asChild>
                <Pressable style={styles.primaryButton}>
                  <Text style={styles.primaryButtonLabel}>Login</Text>
                </Pressable>
              </Link>
              <Link href={'/signup' as Href} asChild>
                <Pressable style={styles.coralButton}>
                  <Text style={styles.coralButtonLabel}>Create Account</Text>
                </Pressable>
              </Link>
            </View>
          </View>
        ) : loading ? (
          <View style={styles.card}>
            <ActivityIndicator color={Palette.teal} />
            <Text style={styles.helperText}>Loading records from PostgreSQL…</Text>
          </View>
        ) : (
          <View style={styles.twoColGrid}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Family Members</Text>
              {members.length === 0 ? (
                <Text style={styles.helperText}>No family members yet.</Text>
              ) : (
                members.slice(0, 5).map((m) => (
                  <Text key={m.id} style={styles.listItem}>
                    • {m.fullName} ({m.relationship})
                  </Text>
                ))
              )}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Saved Sizes</Text>
              {sizes.length === 0 ? (
                <Text style={styles.helperText}>No saved sizes yet.</Text>
              ) : (
                sizes.slice(0, 5).map((s) => (
                  <Text key={s.id} style={styles.listItem}>
                    • {s.itemType}: {s.sizeLabel}
                  </Text>
                ))
              )}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Brands</Text>
              {brands.length === 0 ? (
                <Text style={styles.helperText}>No brands saved yet.</Text>
              ) : (
                brands.slice(0, 5).map((b) => (
                  <Text key={b.id} style={styles.listItem}>
                    • {b.name}
                    {b.category ? ` (${b.category})` : ''}
                  </Text>
                ))
              )}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Recent Purchases</Text>
              {purchases.length === 0 ? (
                <Text style={styles.helperText}>No purchases recorded yet.</Text>
              ) : (
                purchases.slice(0, 5).map((p) => (
                  <Text key={p.id} style={styles.listItem}>
                    • {p.itemName}
                    {p.price != null ? ` — ${p.currency} ${p.price}` : ''} ({p.purchasedAt})
                  </Text>
                ))
              )}
            </View>
          </View>
        )}

        {/* Quick Navigation Bar */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Quick Navigation</Text>
          <View style={styles.navRow}>
            <Link href={'/members' as Href} asChild>
              <Pressable accessibilityRole="button" style={styles.navChip}>
                <Text style={styles.navChipText}>Family Members</Text>
              </Pressable>
            </Link>
            <Link href={'/measurements' as Href} asChild>
              <Pressable accessibilityRole="button" style={styles.navChip}>
                <Text style={styles.navChipText}>Measurements</Text>
              </Pressable>
            </Link>
            <Link href={'/sizes' as Href} asChild>
              <Pressable accessibilityRole="button" style={styles.navChip}>
                <Text style={styles.navChipText}>Brand Sizes</Text>
              </Pressable>
            </Link>
            <Link href={'/brands' as Href} asChild>
              <Pressable accessibilityRole="button" style={styles.navChip}>
                <Text style={styles.navChipText}>Brands</Text>
              </Pressable>
            </Link>
            <Link href={'/notes' as Href} asChild>
              <Pressable accessibilityRole="button" style={styles.navChip}>
                <Text style={styles.navChipText}>Notes</Text>
              </Pressable>
            </Link>
            <Link href={'/search' as Href} asChild>
              <Pressable accessibilityRole="button" style={styles.navChip}>
                <Text style={styles.navChipText}>Search</Text>
              </Pressable>
            </Link>
            <Link href={'/profile' as Href} asChild>
              <Pressable accessibilityRole="button" style={styles.navChip}>
                <Text style={styles.navChipText}>Profile & Settings</Text>
              </Pressable>
            </Link>
            <Link href={'/welcome' as Href} asChild>
              <Pressable accessibilityRole="button" style={styles.navChip}>
                <Text style={styles.navChipText}>Welcome</Text>
              </Pressable>
            </Link>
            <Link href="/modal" asChild>
              <Pressable accessibilityRole="button" style={styles.navChip}>
                <Text style={styles.navChipText}>Design Guide</Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    backgroundColor: Palette.cream,
    padding: Spacing.xl,
  },
  content: {
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    gap: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  hero: {
    backgroundColor: Palette.deepNavy,
    borderRadius: Radii.xl,
    padding: Spacing.xxl,
    borderWidth: 2,
    borderColor: Palette.teal,
  },
  eyebrowBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: Palette.mint,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  eyebrow: {
    color: Palette.deepNavy,
    fontFamily: Fonts.heavy,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  title: {
    color: Palette.cream,
    fontFamily: Fonts.heavy,
    fontSize: 32,
    fontWeight: '800',
    marginTop: Spacing.lg,
  },
  heroDescription: {
    color: Palette.creamDeep,
    fontFamily: Fonts.regular,
    fontSize: 16,
    lineHeight: 24,
    marginTop: Spacing.sm,
    maxWidth: 620,
  },
  heroActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  primaryButton: {
    backgroundColor: Palette.teal,
    borderRadius: Radii.md,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Palette.mint,
  },
  primaryButtonLabel: {
    color: Palette.cream,
    fontFamily: Fonts.bold,
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: Palette.navySoft,
    borderRadius: Radii.md,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Palette.mint,
  },
  secondaryButtonLabel: {
    color: Palette.cream,
    fontFamily: Fonts.bold,
    fontSize: 15,
    fontWeight: '700',
  },
  coralButton: {
    backgroundColor: Palette.coral,
    borderRadius: Radii.md,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  coralButtonLabel: {
    color: Palette.deepNavy,
    fontFamily: Fonts.bold,
    fontSize: 15,
    fontWeight: '700',
  },
  statusStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.mintSoft,
    borderColor: Palette.teal,
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  statusStripText: {
    color: Palette.tealDark,
    fontFamily: Fonts.semibold,
    fontSize: 14,
    fontWeight: '600',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: Radii.pill,
  },
  errorBox: {
    backgroundColor: Palette.coralSoft,
    borderColor: Palette.coral,
    borderWidth: 1,
    borderRadius: Radii.md,
    padding: Spacing.md,
  },
  errorText: {
    color: Palette.coralText,
    fontFamily: Fonts.semibold,
    fontSize: 14,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    minWidth: 190,
    backgroundColor: Palette.white,
    borderColor: Palette.border,
    borderWidth: 1.5,
    borderRadius: Radii.lg,
    padding: Spacing.lg,
    gap: 6,
  },
  statLabel: {
    color: Palette.mutedText,
    fontFamily: Fonts.medium,
    fontSize: 13,
    fontWeight: '600',
  },
  statValue: {
    color: Palette.deepNavy,
    fontFamily: Fonts.heavy,
    fontSize: 28,
    fontWeight: '800',
  },
  statLink: {
    color: Palette.teal,
    fontFamily: Fonts.bold,
    fontSize: 14,
    fontWeight: '700',
  },
  twoColGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  card: {
    flex: 1,
    minWidth: 280,
    backgroundColor: Palette.white,
    borderColor: Palette.border,
    borderWidth: 1.5,
    borderRadius: Radii.lg,
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  cardTitle: {
    color: Palette.deepNavy,
    fontFamily: Fonts.bold,
    fontSize: 18,
    fontWeight: '700',
  },
  helperText: {
    color: Palette.mutedText,
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  listItem: {
    color: Palette.deepNavy,
    fontFamily: Fonts.regular,
    fontSize: 15,
    lineHeight: 22,
  },
  navRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: 4,
  },
  navChip: {
    backgroundColor: Palette.cream,
    borderColor: Palette.teal,
    borderWidth: 1.5,
    borderRadius: Radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  navChipText: {
    color: Palette.deepNavy,
    fontFamily: Fonts.semibold,
    fontSize: 14,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.85,
  },
});
