import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class FgColors {
  static const deepNavy = Color(0xFF16213E);
  static const navySoft = Color(0xFF1F2F56);
  static const teal = Color(0xFF0F766E);
  static const tealDark = Color(0xFF0B5A54);
  static const mint = Color(0xFF5EEAD4);
  static const mintSoft = Color(0xFFE6FBF7);
  static const cream = Color(0xFFFFF8ED);
  static const creamDeep = Color(0xFFF5EAD8);
  static const coral = Color(0xFFF97360);
  static const coralSoft = Color(0xFFFFE8E4);
  static const coralText = Color(0xFFB93827);
  static const white = Color(0xFFFFFFFF);
  static const mutedText = Color(0xFF475569);
  static const border = Color(0xFFE2D4C0);
}

ThemeData buildFamilyGridTheme() {
  final baseText = GoogleFonts.interTextTheme();
  return ThemeData(
    useMaterial3: true,
    scaffoldBackgroundColor: FgColors.cream,
    colorScheme: const ColorScheme.light(
      primary: FgColors.teal,
      secondary: FgColors.mint,
      surface: FgColors.white,
      error: FgColors.coral,
      onPrimary: FgColors.cream,
      onSecondary: FgColors.deepNavy,
      onSurface: FgColors.deepNavy,
      onError: FgColors.deepNavy,
    ),
    textTheme: baseText.apply(
      bodyColor: FgColors.deepNavy,
      displayColor: FgColors.deepNavy,
    ),
    appBarTheme: AppBarTheme(
      backgroundColor: FgColors.deepNavy,
      foregroundColor: FgColors.cream,
      elevation: 0,
      titleTextStyle: GoogleFonts.inter(
        color: FgColors.cream,
        fontSize: 18,
        fontWeight: FontWeight.w700,
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: FgColors.cream,
      hintStyle: GoogleFonts.inter(color: FgColors.mutedText, fontSize: 15),
      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: FgColors.teal, width: 1.5),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: FgColors.deepNavy, width: 2),
      ),
    ),
  );
}
