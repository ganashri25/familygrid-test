import 'dart:convert';
import 'dart:io';

import '../models/api_health.dart';
import 'health_service.dart';

class ApiClient implements HealthService {
  static const _requestTimeout = Duration(seconds: 5);

  ApiClient({
    String baseUrl = const String.fromEnvironment(
      'API_BASE_URL',
      defaultValue: 'http://10.0.2.2:8082',
    ),
  }) : _baseUrl = baseUrl;

  final String _baseUrl;

  @override
  Future<ApiHealth> checkHealth() async {
    final client = HttpClient()..connectionTimeout = _requestTimeout;
    try {
      final request = await client
          .getUrl(Uri.parse('$_baseUrl/api/health'))
          .timeout(_requestTimeout);
      final response = await request.close().timeout(_requestTimeout);
      final body = await response
          .transform(utf8.decoder)
          .join()
          .timeout(_requestTimeout);

      if (response.statusCode != HttpStatus.ok &&
          response.statusCode != HttpStatus.serviceUnavailable) {
        throw HttpException(
          'Health endpoint returned HTTP ${response.statusCode}.',
          uri: request.uri,
        );
      }

      final decoded = jsonDecode(body);
      if (decoded is! Map<String, dynamic> ||
          decoded['status'] is! String ||
          decoded['database'] is! String) {
        throw const FormatException('Health endpoint returned an invalid response.');
      }

      return ApiHealth(
        status: decoded['status'] as String,
        database: decoded['database'] as String,
      );
    } finally {
      client.close(force: true);
    }
  }
}
