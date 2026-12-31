import { Link } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Fonts, Palette, Radii, Spacing } from '@/constants/Colors';

const TOKENS = [
  { role: 'Primary Text / Nav Surface', name: 'Deep Navy', hex: Palette.deepNavy },
  { role: 'Primary Actions / Active Borders', name: 'Teal', hex: Palette.teal },
  { role: 'Highlights / Focus Accents', name: 'Mint', hex: Palette.mint },
  { role: 'Page Background / Light Ink', name: 'Cream', hex: Palette.cream },
  { role: 'Callouts / Alerts / Emphasis', name: 'Coral', hex: Palette.coral },
];

export default function ModalScreen() {
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <StatusBar style="light" />
      <View style={styles.card}>
        <View style={styles.titleRow}>
          <SymbolView
            name={{ ios: 'paintpalette.fill', android: 'palette', web: 'palette' }}
            tintColor={Palette.teal}
            size={24}
          />
          <Text style={styles.title}>FamilyGrid Design System</Text>
        </View>
        <Text style={styles.subtitle}>
          Every page, header, tab bar, card, button, icon, and input uses the same five-color
          palette with high contrast.
        </Text>

        <View style={styles.list}>
          {TOKENS.map((item) => (
            <View key={item.name} style={styles.row}>
              <View style={[styles.dot, { backgroundColor: item.hex }]} />
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>
                  {item.name} · {item.hex}
                </Text>
                <Text style={styles.rowRole}>{item.role}</Text>
              </View>
            </View>
          ))}
        </View>

        <Link href="/" asChild>
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
            <Text style={styles.buttonLabel}>Return to Home</Text>
          </Pressable>
        </Link>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    backgroundColor: Palette.cream,
    padding: Spacing.xl,
    justifyContent: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    backgroundColor: Palette.white,
    borderColor: Palette.border,
    borderWidth: 1.5,
    borderRadius: Radii.xl,
    padding: Spacing.xxl,
    gap: Spacing.lg,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  title: {
    color: Palette.deepNavy,
    fontFamily: Fonts.heavy,
    fontSize: 22,
    fontWeight: '800',
  },
  subtitle: {
    color: Palette.mutedText,
    fontFamily: Fonts.regular,
    fontSize: 15,
    lineHeight: 22,
  },
  list: {
    gap: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Palette.cream,
    borderColor: Palette.border,
    borderWidth: 1,
    borderRadius: Radii.md,
    padding: Spacing.md,
  },
  dot: {
    width: 28,
    height: 28,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    color: Palette.deepNavy,
    fontFamily: Fonts.bold,
    fontSize: 15,
    fontWeight: '700',
  },
  rowRole: {
    color: Palette.mutedText,
    fontFamily: Fonts.regular,
    fontSize: 13,
    marginTop: 2,
  },
  button: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: Palette.teal,
    borderRadius: Radii.md,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  buttonLabel: {
    color: Palette.cream,
    fontFamily: Fonts.bold,
    fontSize: 15,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});
