import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';

import '../state/auth_state.dart';
import '../theme/family_grid_theme.dart';
import '../widgets/fg_widgets.dart';

enum _AuthMode { login, signup, forgot, reset }

class AuthScreen extends StatefulWidget {
  const AuthScreen({super.key});

  @override
  State<AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends State<AuthScreen> {
  _AuthMode _mode = _AuthMode.login;
  final _nameCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  final _confirmPassCtrl = TextEditingController();
  final _tokenCtrl = TextEditingController();
  final _newPassCtrl = TextEditingController();

  bool _obscurePassword = true;
  bool _obscureConfirmPassword = true;
  bool _obscureNewPassword = true;

  bool _loading = false;
  String? _error;
  String? _success;

  @override
  void dispose() {
    _nameCtrl.dispose();
    _emailCtrl.dispose();
    _passCtrl.dispose();
    _confirmPassCtrl.dispose();
    _tokenCtrl.dispose();
    _newPassCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final auth = context.read<AuthState>();
    setState(() {
      _loading = true;
      _error = null;
      _success = null;
    });

    try {
      switch (_mode) {
        case _AuthMode.login:
          await auth.login(_emailCtrl.text.trim(), _passCtrl.text);
          if (mounted) Navigator.of(context).pushReplacementNamed('/home');
          break;
        case _AuthMode.signup:
          if (_passCtrl.text != _confirmPassCtrl.text) {
            throw Exception('Passwords do not match.');
          }
          await auth.signup(_nameCtrl.text.trim(), _emailCtrl.text.trim(), _passCtrl.text);
          if (mounted) Navigator.of(context).pushReplacementNamed('/home');
          break;
        case _AuthMode.forgot:
          final res = await auth.forgotPassword(_emailCtrl.text.trim());
          setState(() {
            _success = res.message;
            if (res.resetToken != null) {
              _tokenCtrl.text = res.resetToken!;
              _mode = _AuthMode.reset;
            }
          });
          break;
        case _AuthMode.reset:
          final res = await auth.resetPassword(_tokenCtrl.text.trim(), _newPassCtrl.text);
          setState(() {
            _success = res.message;
            _mode = _AuthMode.login;
          });
          break;
      }
    } catch (e) {
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('FamilyGrid')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: FgCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                _mode == _AuthMode.login
                    ? 'Welcome back'
                    : _mode == _AuthMode.signup
                        ? 'Create account'
                        : _mode == _AuthMode.forgot
                            ? 'Forgot password'
                            : 'Reset password',
                style: GoogleFonts.inter(fontSize: 24, fontWeight: FontWeight.w800),
              ),
              const SizedBox(height: 16),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  for (final m in _AuthMode.values)
                    ChoiceChip(
                      label: Text(m.name.toUpperCase()),
                      selected: _mode == m,
                      selectedColor: FgColors.deepNavy,
                      labelStyle: GoogleFonts.inter(
                        color: _mode == m ? FgColors.cream : FgColors.deepNavy,
                        fontWeight: FontWeight.w600,
                      ),
                      onSelected: (_) => setState(() {
                        _mode = m;
                        _error = null;
                        _success = null;
                      }),
                    ),
                ],
              ),
              const SizedBox(height: 16),
              if (_error != null) ...[
                FgBanner(message: _error!, isError: true),
                const SizedBox(height: 12),
              ],
              if (_success != null) ...[
                FgBanner(message: _success!),
                const SizedBox(height: 12),
              ],
              if (_mode == _AuthMode.signup) ...[
                TextField(controller: _nameCtrl, decoration: const InputDecoration(labelText: 'Full name')),
                const SizedBox(height: 12),
              ],
              if (_mode != _AuthMode.reset) ...[
                TextField(
                  controller: _emailCtrl,
                  keyboardType: TextInputType.emailAddress,
                  decoration: const InputDecoration(labelText: 'Email address'),
                ),
                const SizedBox(height: 12),
              ],
              if (_mode == _AuthMode.login || _mode == _AuthMode.signup) ...[
                TextField(
                  controller: _passCtrl,
                  obscureText: _obscurePassword,
                  decoration: InputDecoration(
                    labelText: 'Password',
                    suffixIcon: IconButton(
                      tooltip: _obscurePassword ? 'Show password' : 'Hide password',
                      icon: Icon(
                        _obscurePassword ? Icons.visibility : Icons.visibility_off,
                        color: FgColors.deepNavy,
                      ),
                      onPressed: () => setState(() => _obscurePassword = !_obscurePassword),
                    ),
                  ),
                ),
                const SizedBox(height: 12),
              ],
              if (_mode == _AuthMode.signup) ...[
                TextField(
                  controller: _confirmPassCtrl,
                  obscureText: _obscureConfirmPassword,
                  decoration: InputDecoration(
                    labelText: 'Confirm password',
                    suffixIcon: IconButton(
                      tooltip: _obscureConfirmPassword ? 'Show confirm password' : 'Hide confirm password',
                      icon: Icon(
                        _obscureConfirmPassword ? Icons.visibility : Icons.visibility_off,
                        color: FgColors.deepNavy,
                      ),
                      onPressed: () => setState(() => _obscureConfirmPassword = !_obscureConfirmPassword),
                    ),
                  ),
                ),
                const SizedBox(height: 16),
              ],
              if (_mode == _AuthMode.reset) ...[
                TextField(controller: _tokenCtrl, decoration: const InputDecoration(labelText: 'Reset token')),
                const SizedBox(height: 12),
                TextField(
                  controller: _newPassCtrl,
                  obscureText: _obscureNewPassword,
                  decoration: InputDecoration(
                    labelText: 'New password',
                    suffixIcon: IconButton(
                      tooltip: _obscureNewPassword ? 'Show new password' : 'Hide new password',
                      icon: Icon(
                        _obscureNewPassword ? Icons.visibility : Icons.visibility_off,
                        color: FgColors.deepNavy,
                      ),
                      onPressed: () => setState(() => _obscureNewPassword = !_obscureNewPassword),
                    ),
                  ),
                ),
                const SizedBox(height: 16),
              ],
              FgButton(
                label: _mode == _AuthMode.login
                    ? 'Sign In'
                    : _mode == _AuthMode.signup
                        ? 'Create Account'
                        : _mode == _AuthMode.forgot
                            ? 'Request Reset Token'
                            : 'Reset Password',
                loading: _loading,
                onPressed: _submit,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
