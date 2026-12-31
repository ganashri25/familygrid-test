import 'package:flutter_test/flutter_test.dart';

import 'package:familygrid_mobile/app.dart';
import 'package:familygrid_mobile/models/api_health.dart';
import 'package:familygrid_mobile/services/health_service.dart';

class _FakeHealthService implements HealthService {
  @override
  Future<ApiHealth> checkHealth() async =>
      const ApiHealth(status: 'UP', database: 'UP');
}

void main() {
  testWidgets('app shows API status and switches navigation tabs', (tester) async {
    await tester.pumpWidget(FamilyGridApp(healthService: _FakeHealthService()));
    await tester.pumpAndSettle();

    expect(find.text('FamilyGrid'), findsOneWidget);
    expect(find.text('API: UP'), findsOneWidget);
    expect(find.text('Database: UP'), findsOneWidget);
    expect(find.text('Family'), findsOneWidget);

    await tester.tap(find.text('Family'));
    await tester.pumpAndSettle();

    expect(find.text('Your family space'), findsOneWidget);
  });
}
