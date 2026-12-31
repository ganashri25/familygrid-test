import { Link, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Fonts, Palette, Radii, Spacing } from '@/constants/Colors';

export default function WelcomeScreen() {
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.container}>
        {/* Custom FamilyGrid 2x2 Logo Mark */}
        <View style={styles.logoWrap}>
          <View style={styles.logoGrid}>
            <View style={[styles.logoTile, { backgroundColor: Palette.teal }]} />
            <View style={[styles.logoTile, { backgroundColor: Palette.mint }]} />
            <View style={[styles.logoTile, { backgroundColor: Palette.coral }]} />
            <View style={[styles.logoTile, { backgroundColor: Palette.cream }]} />
          </View>
          <Text style={styles.brandName}>FamilyGrid</Text>
        </View>

        <Text style={styles.title}>Your family, organized in one calm place.</Text>
        <Text style={styles.description}>
          Keep household members, measurements, favorite brands, sizes, purchases, and shared notes
          synced securely across Android and laptop Chrome.
        </Text>

        <View style={styles.buttonGroup}>
          <Link href={'/signup' as Href} asChild>
            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
              <Text style={styles.primaryButtonLabel}>Get Started</Text>
            </Pressable>
          </Link>

          <Link href={'/login' as Href} asChild>
            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
              <Text style={styles.secondaryButtonLabel}>Login</Text>
            </Pressable>
          </Link>
        </View>

        <Link href="/" asChild>
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}>
            <Text style={styles.linkButtonText}>Continue to Home →</Text>
          </Pressable>
        </Link>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    backgroundColor: Palette.deepNavy,
    padding: Spacing.xl,
    justifyContent: 'center',
  },
  container: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.lg,
  },
  logoWrap: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  logoGrid: {
    width: 72,
    height: 72,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    padding: 8,
    borderRadius: Radii.lg,
    backgroundColor: Palette.navySoft,
    borderWidth: 1.5,
    borderColor: Palette.mint,
  },
  logoTile: {
    width: 22,
    height: 22,
    borderRadius: 6,
  },
  brandName: {
    color: Palette.mint,
    fontFamily: Fonts.heavy,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 1,
  },
  title: {
    color: Palette.cream,
    fontFamily: Fonts.heavy,
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 40,
    textAlign: 'center',
  },
  description: {
    color: Palette.creamDeep,
    fontFamily: Fonts.regular,
    fontSize: 16,
    lineHeight: 25,
    textAlign: 'center',
    maxWidth: 520,
  },
  buttonGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.md,
    marginTop: Spacing.sm,
    width: '100%',
  },
  primaryButton: {
    minWidth: 170,
    alignItems: 'center',
    backgroundColor: Palette.teal,
    borderColor: Palette.mint,
    borderWidth: 1.5,
    borderRadius: Radii.md,
    paddingHorizontal: 28,
    paddingVertical: 14,
  },
  primaryButtonLabel: {
    color: Palette.cream,
    fontFamily: Fonts.bold,
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    minWidth: 170,
    alignItems: 'center',
    backgroundColor: Palette.coral,
    borderRadius: Radii.md,
    paddingHorizontal: 28,
    paddingVertical: 14,
  },
  secondaryButtonLabel: {
    color: Palette.deepNavy,
    fontFamily: Fonts.bold,
    fontSize: 16,
    fontWeight: '700',
  },
  linkButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  linkButtonText: {
    color: Palette.mint,
    fontFamily: Fonts.semibold,
    fontSize: 15,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.85,
  },
});
