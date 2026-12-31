import '../models/api_health.dart';

abstract interface class HealthService {
  Future<ApiHealth> checkHealth();
}
