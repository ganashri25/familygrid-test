export const Palette = {
  deepNavy: '#16213E',
  navySoft: '#1F2F56',
  teal: '#0F766E',
  tealDark: '#0B5A54',
  mint: '#5EEAD4',
  mintSoft: '#E6FBF7',
  cream: '#FFF8ED',
  creamDeep: '#F5EAD8',
  coral: '#F97360',
  coralSoft: '#FFE8E4',
  coralText: '#B93827',
  white: '#FFFFFF',
  mutedText: '#475569',
  border: '#E2D4C0',
} as const;

export const Radii = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const Fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  heavy: 'Inter_800ExtraBold',
} as const;

export const FamilyGridTheme = {
  dark: false,
  colors: {
    primary: Palette.teal,
    background: Palette.cream,
    card: Palette.deepNavy,
    text: Palette.deepNavy,
    border: Palette.border,
    notification: Palette.coral,
  },
  fonts: {
    regular: { fontFamily: Fonts.regular, fontWeight: '400' as const },
    medium: { fontFamily: Fonts.medium, fontWeight: '500' as const },
    bold: { fontFamily: Fonts.bold, fontWeight: '700' as const },
    heavy: { fontFamily: Fonts.heavy, fontWeight: '800' as const },
  },
};

export default {
  light: {
    text: Palette.deepNavy,
    background: Palette.cream,
    tint: Palette.teal,
    tabIconDefault: '#94A3B8',
    tabIconSelected: Palette.mint,
    surface: Palette.white,
    border: Palette.border,
  },
  dark: {
    text: Palette.cream,
    background: Palette.deepNavy,
    tint: Palette.mint,
    tabIconDefault: '#94A3B8',
    tabIconSelected: Palette.mint,
    surface: Palette.navySoft,
    border: Palette.navySoft,
  },
};
