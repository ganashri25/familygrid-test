import 'package:flutter/material.dart';

import '../models/api_health.dart';
import '../services/health_service.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({required this.healthService, super.key});

  final HealthService healthService;

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  late Future<ApiHealth> _health;

  @override
  void initState() {
    super.initState();
    _health = widget.healthService.checkHealth();
  }

  void _refresh() {
    setState(() {
      _health = widget.healthService.checkHealth();
    });
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(
          title: const Text('FamilyGrid'),
          actions: [
            IconButton(
              onPressed: _refresh,
              tooltip: 'Refresh connection',
              icon: const Icon(Icons.refresh),
            ),
          ],
        ),
        body: ListView(
          padding: const EdgeInsets.all(20),
          children: [
            Text('Your family, in sync.', style: Theme.of(context).textTheme.headlineMedium),
            const SizedBox(height: 8),
            Text(
              'This starter connects the mobile app to the FamilyGrid API and database.',
              style: Theme.of(context).textTheme.bodyLarge,
            ),
            const SizedBox(height: 24),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: FutureBuilder<ApiHealth>(
                  future: _health,
                  builder: (context, snapshot) {
                    if (snapshot.hasError) {
                      return Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('Connection unavailable', style: Theme.of(context).textTheme.titleMedium),
                          const SizedBox(height: 8),
                          Text(snapshot.error.toString()),
                        ],
                      );
                    }
                    if (!snapshot.hasData) {
                      return const Center(child: CircularProgressIndicator());
                    }

                    return Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Service status', style: Theme.of(context).textTheme.titleMedium),
                        const SizedBox(height: 12),
                        Text('API: ${snapshot.data!.status}'),
                        Text('Database: ${snapshot.data!.database}'),
                      ],
                    );
                  },
                ),
              ),
            ),
          ],
        ),
      );
}
