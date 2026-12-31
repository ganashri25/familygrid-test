import 'package:flutter/material.dart';

import 'screens/activity_screen.dart';
import 'screens/family_screen.dart';
import 'screens/home_screen.dart';
import 'services/health_service.dart';
import 'services/api_client.dart';
import 'theme/app_theme.dart';

class FamilyGridApp extends StatelessWidget {
  FamilyGridApp({
    super.key,
    HealthService? healthService,
  }) : healthService = healthService ?? ApiClient();

  final HealthService healthService;

  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'FamilyGrid',
        debugShowCheckedModeBanner: false,
        theme: AppTheme.light,
        darkTheme: AppTheme.dark,
        themeMode: ThemeMode.system,
        home: FamilyGridShell(healthService: healthService),
      );
}

class FamilyGridShell extends StatefulWidget {
  const FamilyGridShell({required this.healthService, super.key});

  final HealthService healthService;

  @override
  State<FamilyGridShell> createState() => _FamilyGridShellState();
}

class _FamilyGridShellState extends State<FamilyGridShell> {
  int _selectedIndex = 0;

  @override
  Widget build(BuildContext context) {
    final destinations = <Widget>[
      HomeScreen(healthService: widget.healthService),
      const FamilyScreen(),
      const ActivityScreen(),
    ];

    return Scaffold(
      body: IndexedStack(index: _selectedIndex, children: destinations),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _selectedIndex,
        onDestinationSelected: (index) => setState(() => _selectedIndex = index),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home), label: 'Home'),
          NavigationDestination(icon: Icon(Icons.family_restroom_outlined), selectedIcon: Icon(Icons.family_restroom), label: 'Family'),
          NavigationDestination(icon: Icon(Icons.notifications_outlined), selectedIcon: Icon(Icons.notifications), label: 'Activity'),
        ],
      ),
    );
  }
}
