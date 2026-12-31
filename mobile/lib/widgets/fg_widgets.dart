import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../theme/family_grid_theme.dart';

class FgCard extends StatelessWidget {
  final Widget child;
  final Color color;
  final EdgeInsets padding;

  const FgCard({
    super.key,
    required this.child,
    this.color = FgColors.white,
    this.padding = const EdgeInsets.all(20),
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: padding,
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(
          color: color == FgColors.deepNavy ? FgColors.teal : FgColors.border,
          width: 1.5,
        ),
      ),
      child: child,
    );
  }
}

class FgButton extends StatelessWidget {
  final String label;
  final VoidCallback? onPressed;
  final Color backgroundColor;
  final Color foregroundColor;
  final bool loading;
  final IconData? icon;

  const FgButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.backgroundColor = FgColors.teal,
    this.foregroundColor = FgColors.cream,
    this.loading = false,
    this.icon,
  });

  @override
  Widget build(BuildContext context) {
    return ElevatedButton(
      onPressed: loading ? null : onPressed,
      style: ElevatedButton.styleFrom(
        backgroundColor: backgroundColor,
        foregroundColor: foregroundColor,
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        elevation: 0,
      ),
      child: loading
          ? SizedBox(
              height: 18,
              width: 18,
              child: CircularProgressIndicator(strokeWidth: 2, color: foregroundColor),
            )
          : Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (icon != null) ...[
                  Icon(icon, size: 18),
                  const SizedBox(width: 8),
                ],
                Text(
                  label,
                  style: GoogleFonts.inter(fontSize: 15, fontWeight: FontWeight.w700),
                ),
              ],
            ),
    );
  }
}

class FgBanner extends StatelessWidget {
  final String message;
  final bool isError;

  const FgBanner({super.key, required this.message, this.isError = false});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: isError ? FgColors.coralSoft : FgColors.mintSoft,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: isError ? FgColors.coral : FgColors.teal),
      ),
      child: Text(
        message,
        style: GoogleFonts.inter(
          color: isError ? FgColors.coralText : FgColors.tealDark,
          fontSize: 14,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }
}
