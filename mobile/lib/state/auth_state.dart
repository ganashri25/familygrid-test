import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import '../models/models.dart';
import '../services/api_service.dart';

class AuthState extends ChangeNotifier {
  static const _tokenKey = 'familygrid_jwt_token';

  final ApiService api;
  final FlutterSecureStorage _storage = const FlutterSecureStorage();

  AuthUser? _user;
  String? _token;
  bool _isRestoring = true;

  AuthState({ApiService? apiService}) : api = apiService ?? ApiService() {
    _restoreSession();
  }

  AuthUser? get user => _user;
  String? get token => _token;
  bool get isRestoring => _isRestoring;
  bool get isAuthenticated => _user != null && _token != null;

  Future<void> _restoreSession() async {
    try {
      final saved = await _storage.read(key: _tokenKey);
      if (saved != null && saved.isNotEmpty) {
        api.setToken(saved);
        _user = await api.me();
        _token = saved;
      }
    } catch (_) {
      await _storage.delete(key: _tokenKey);
      api.setToken(null);
      _token = null;
      _user = null;
    } finally {
      _isRestoring = false;
      notifyListeners();
    }
  }

  Future<AuthUser> login(String email, String password) async {
    final res = await api.login(email: email, password: password);
    await _storage.write(key: _tokenKey, value: res.token);
    api.setToken(res.token);
    _token = res.token;
    _user = res.user;
    notifyListeners();
    return res.user;
  }

  Future<AuthUser> signup(String fullName, String email, String password) async {
    final res = await api.signup(fullName: fullName, email: email, password: password);
    await _storage.write(key: _tokenKey, value: res.token);
    api.setToken(res.token);
    _token = res.token;
    _user = res.user;
    notifyListeners();
    return res.user;
  }

  Future<MessageResponse> forgotPassword(String email) => api.forgotPassword(email);

  Future<MessageResponse> resetPassword(String token, String newPassword) =>
      api.resetPassword(token: token, newPassword: newPassword);

  Future<String> logout() async {
    String msg = 'Logged out successfully.';
    try {
      final res = await api.logout();
      msg = res.message;
    } catch (_) {
      // Always clear local credentials even if backend is unreachable
    }
    await _storage.delete(key: _tokenKey);
    api.setToken(null);
    _token = null;
    _user = null;
    notifyListeners();
    return msg;
  }
}
