import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import 'screens/auth_screen.dart';
import 'screens/home_screen.dart';
import 'state/auth_state.dart';
import 'theme/family_grid_theme.dart';

void main() {
  runApp(
    ChangeNotifierProvider(
      create: (_) => AuthState(),
      child: const FamilyGridApp(),
    ),
  );
}

class FamilyGridApp extends StatelessWidget {
  const FamilyGridApp({super.key});

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthState>();

    return MaterialApp(
      title: 'FamilyGrid',
      theme: buildFamilyGridTheme(),
      debugShowCheckedModeBanner: false,
      routes: {
        '/auth': (_) => const AuthScreen(),
        '/home': (_) => const HomeScreen(),
      },
      home: auth.isRestoring
          ? const Scaffold(
              body: Center(child: CircularProgressIndicator(color: FgColors.teal)),
            )
          : auth.isAuthenticated
              ? const HomeScreen()
              : const AuthScreen(),
    );
  }
}
