import 'dart:convert';

import 'package:http/http.dart' as http;

import '../models/models.dart';

class ApiException implements Exception {
  final String message;
  final int? statusCode;

  ApiException(this.message, {this.statusCode});

  @override
  String toString() => message;
}

class ApiService {
  /// Use `10.0.2.2` on the Android Emulator to reach localhost:8082 on the host machine.
  /// Override with `--dart-define=API_BASE_URL=https://your-api.example.com` for physical devices.
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:8082',
  );

  final http.Client _client;
  String? _token;

  ApiService({http.Client? client}) : _client = client ?? http.Client();

  void setToken(String? token) => _token = token;

  Map<String, String> _headers() => {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        if (_token != null && _token!.isNotEmpty) 'Authorization': 'Bearer $_token',
      };

  dynamic _handleResponse(http.Response res) {
    final hasBody = res.body.trim().isNotEmpty;
    final dynamic data = hasBody ? jsonDecode(res.body) : null;
    if (res.statusCode >= 200 && res.statusCode < 300) {
      return data;
    }
    String message = 'Request failed (HTTP ${res.statusCode}).';
    if (data is Map<String, dynamic> && data['message'] is String) {
      message = data['message'] as String;
    }
    throw ApiException(message, statusCode: res.statusCode);
  }

  Future<AuthResponse> signup({
    required String fullName,
    required String email,
    required String password,
  }) async {
    final res = await _client.post(
      Uri.parse('$baseUrl/api/auth/signup'),
      headers: _headers(),
      body: jsonEncode({'fullName': fullName, 'email': email, 'password': password}),
    );
    return AuthResponse.fromJson(_handleResponse(res) as Map<String, dynamic>);
  }

  Future<AuthResponse> login({
    required String email,
    required String password,
  }) async {
    final res = await _client.post(
      Uri.parse('$baseUrl/api/auth/login'),
      headers: _headers(),
      body: jsonEncode({'email': email, 'password': password}),
    );
    return AuthResponse.fromJson(_handleResponse(res) as Map<String, dynamic>);
  }

  Future<MessageResponse> logout() async {
    final res = await _client.post(
      Uri.parse('$baseUrl/api/auth/logout'),
      headers: _headers(),
    );
    return MessageResponse.fromJson(_handleResponse(res) as Map<String, dynamic>);
  }

  Future<MessageResponse> forgotPassword(String email) async {
    final res = await _client.post(
      Uri.parse('$baseUrl/api/auth/forgot-password'),
      headers: _headers(),
      body: jsonEncode({'email': email}),
    );
    return MessageResponse.fromJson(_handleResponse(res) as Map<String, dynamic>);
  }

  Future<MessageResponse> resetPassword({
    required String token,
    required String newPassword,
  }) async {
    final res = await _client.post(
      Uri.parse('$baseUrl/api/auth/reset-password'),
      headers: _headers(),
      body: jsonEncode({'token': token, 'newPassword': newPassword}),
    );
    return MessageResponse.fromJson(_handleResponse(res) as Map<String, dynamic>);
  }

  Future<AuthUser> me() async {
    final res = await _client.get(
      Uri.parse('$baseUrl/api/auth/me'),
      headers: _headers(),
    );
    return AuthUser.fromJson(_handleResponse(res) as Map<String, dynamic>);
  }

  Future<List<FamilyMember>> listFamilyMembers(String userId) async {
    final res = await _client.get(
      Uri.parse('$baseUrl/api/family-members?userId=$userId'),
      headers: _headers(),
    );
    final list = _handleResponse(res) as List<dynamic>;
    return list.map((e) => FamilyMember.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<FamilyMember> createFamilyMember({
    required String userId,
    required String fullName,
    required String relationship,
  }) async {
    final res = await _client.post(
      Uri.parse('$baseUrl/api/family-members'),
      headers: _headers(),
      body: jsonEncode({
        'userId': userId,
        'fullName': fullName,
        'relationship': relationship,
      }),
    );
    return FamilyMember.fromJson(_handleResponse(res) as Map<String, dynamic>);
  }

  Future<List<NoteItem>> listNotes(String userId) async {
    final res = await _client.get(
      Uri.parse('$baseUrl/api/notes?userId=$userId'),
      headers: _headers(),
    );
    final list = _handleResponse(res) as List<dynamic>;
    return list.map((e) => NoteItem.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<NoteItem> createNote({
    required String userId,
    required String content,
    String? title,
  }) async {
    final res = await _client.post(
      Uri.parse('$baseUrl/api/notes'),
      headers: _headers(),
      body: jsonEncode({
        'userId': userId,
        'content': content,
        if (title != null && title.isNotEmpty) 'title': title,
      }),
    );
    return NoteItem.fromJson(_handleResponse(res) as Map<String, dynamic>);
  }
}
