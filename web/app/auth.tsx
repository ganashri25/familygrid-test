import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Fonts, Palette, Radii, Spacing } from '@/constants/Colors';
import { forgotPasswordApi, resetPasswordApi } from '@/services/auth-api';
import { useAuth } from '@/services/auth-context';

type AuthMode = 'login' | 'signup' | 'forgot' | 'reset';

export default function AuthScreen() {
  const { user, login, signup, logout } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function switchMode(next: AuthMode) {
    setMode(next);
    setError(null);
    setSuccess(null);
  }

  async function handleSubmit() {
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        if (!email.trim() || !password) {
          throw new Error('Please enter both your email and password.');
        }
        const loggedIn = await login(email.trim(), password);
        setSuccess(`Welcome back, ${loggedIn.fullName}!`);
        setPassword('');
      } else if (mode === 'signup') {
        if (!fullName.trim() || !email.trim() || !password) {
          throw new Error('Please fill in your name, email, and password.');
        }
        if (password.length < 8) {
          throw new Error('Password must be at least 8 characters long.');
        }
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }
        const created = await signup(fullName.trim(), email.trim(), password);
        setSuccess(`Account created for ${created.fullName}!`);
        setPassword('');
        setConfirmPassword('');
      } else if (mode === 'forgot') {
        if (!email.trim()) {
          throw new Error('Please enter your account email address.');
        }
        const res = await forgotPasswordApi(email.trim());
        setSuccess(res.message);
        if (res.resetToken) {
          setResetToken(res.resetToken);
          setMode('reset');
        }
      } else if (mode === 'reset') {
        if (!resetToken.trim() || !newPassword) {
          throw new Error('Please enter the reset token and a new password.');
        }
        if (newPassword.length < 8) {
          throw new Error('New password must be at least 8 characters long.');
        }
        const res = await resetPasswordApi(resetToken.trim(), newPassword);
        setSuccess(res.message);
        setResetToken('');
        setNewPassword('');
        setMode('login');
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      const msg = await logout();
      setSuccess(msg);
      setMode('login');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.card}>
        <View style={styles.badge}>
          <SymbolView
            name={{ ios: 'lock.shield.fill', android: 'security', web: 'security' }}
            tintColor={Palette.deepNavy}
            size={14}
          />
          <Text style={styles.badgeText}>JWT AUTHENTICATION</Text>
        </View>

        {user ? (
          <View style={styles.accountBox}>
            <Text style={styles.title}>Signed in as {user.fullName}</Text>
            <Text style={styles.subtitle}>{user.email} · Role: {user.role}</Text>

            {success ? (
              <View style={styles.successBox}>
                <Text style={styles.successText}>{success}</Text>
              </View>
            ) : null}

            <View style={styles.buttonRow}>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.replace('/')}
                style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
                <Text style={styles.primaryButtonLabel}>Go to Home</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={submitting}
                onPress={() => void handleLogout()}
                style={({ pressed }) => [styles.coralButton, pressed && styles.pressed]}>
                <Text style={styles.coralButtonLabel}>
                  {submitting ? 'Logging out…' : 'Logout'}
                </Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <>
            <Text style={styles.title}>
              {mode === 'login'
                ? 'Welcome back'
                : mode === 'signup'
                  ? 'Create your account'
                  : mode === 'forgot'
                    ? 'Forgot password'
                    : 'Reset your password'}
            </Text>
            <Text style={styles.subtitle}>
              {mode === 'login'
                ? 'Sign in with your FamilyGrid account powered by secure JWT authentication.'
                : mode === 'signup'
                  ? 'Register a new account stored securely in PostgreSQL.'
                  : mode === 'forgot'
                    ? 'Enter your email to generate a single-use password reset token.'
                    : 'Paste your reset token and choose a new password.'}
            </Text>

            {/* Mode tabs */}
            <View style={styles.modeTabs}>
              {(
                [
                  { id: 'login', label: 'Login' },
                  { id: 'signup', label: 'Sign Up' },
                  { id: 'forgot', label: 'Forgot' },
                  { id: 'reset', label: 'Reset' },
                ] as const
              ).map((tab) => {
                const active = mode === tab.id;
                return (
                  <Pressable
                    key={tab.id}
                    accessibilityRole="button"
                    onPress={() => switchMode(tab.id)}
                    style={[styles.modeTab, active && styles.modeTabActive]}>
                    <Text style={[styles.modeTabText, active && styles.modeTabTextActive]}>
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {error ? (
              <View style={styles.errorBox}>
                <Text accessibilityRole="alert" style={styles.errorText}>
                  {error}
                </Text>
              </View>
            ) : null}

            {success ? (
              <View style={styles.successBox}>
                <Text style={styles.successText}>{success}</Text>
              </View>
            ) : null}

            {/* Form fields */}
            {mode === 'signup' ? (
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Full name</Text>
                <TextInput
                  placeholder="Alex Johnson"
                  placeholderTextColor={Palette.mutedText}
                  value={fullName}
                  onChangeText={setFullName}
                  style={styles.input}
                />
              </View>
            ) : null}

            {mode === 'login' || mode === 'signup' || mode === 'forgot' ? (
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Email address</Text>
                <TextInput
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholder="you@example.com"
                  placeholderTextColor={Palette.mutedText}
                  value={email}
                  onChangeText={setEmail}
                  style={styles.input}
                />
              </View>
            ) : null}

            {mode === 'login' || mode === 'signup' ? (
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.passwordWrap}>
                  <TextInput
                    secureTextEntry={!showPassword}
                    placeholder="At least 8 characters"
                    placeholderTextColor={Palette.mutedText}
                    value={password}
                    onChangeText={setPassword}
                    style={styles.passwordInput}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                    onPress={() => setShowPassword((v) => !v)}
                    style={styles.eyeButton}>
                    <SymbolView
                      name={{
                        ios: showPassword ? 'eye.slash.fill' : 'eye.fill',
                        android: showPassword ? 'visibility_off' : 'visibility',
                        web: showPassword ? 'visibility_off' : 'visibility',
                      }}
                      tintColor={Palette.deepNavy}
                      size={20}
                    />
                  </Pressable>
                </View>
              </View>
            ) : null}

            {mode === 'signup' ? (
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Confirm password</Text>
                <View style={styles.passwordWrap}>
                  <TextInput
                    secureTextEntry={!showConfirmPassword}
                    placeholder="Re-enter your password"
                    placeholderTextColor={Palette.mutedText}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    style={styles.passwordInput}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    onPress={() => setShowConfirmPassword((v) => !v)}
                    style={styles.eyeButton}>
                    <SymbolView
                      name={{
                        ios: showConfirmPassword ? 'eye.slash.fill' : 'eye.fill',
                        android: showConfirmPassword ? 'visibility_off' : 'visibility',
                        web: showConfirmPassword ? 'visibility_off' : 'visibility',
                      }}
                      tintColor={Palette.deepNavy}
                      size={20}
                    />
                  </Pressable>
                </View>
              </View>
            ) : null}

            {mode === 'reset' ? (
              <>
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Reset token</Text>
                  <TextInput
                    autoCapitalize="none"
                    placeholder="Paste your reset token"
                    placeholderTextColor={Palette.mutedText}
                    value={resetToken}
                    onChangeText={setResetToken}
                    style={styles.input}
                  />
                </View>
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>New password</Text>
                  <View style={styles.passwordWrap}>
                    <TextInput
                      secureTextEntry={!showNewPassword}
                      placeholder="At least 8 characters"
                      placeholderTextColor={Palette.mutedText}
                      value={newPassword}
                      onChangeText={setNewPassword}
                      style={styles.passwordInput}
                    />
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={showNewPassword ? 'Hide new password' : 'Show new password'}
                      onPress={() => setShowNewPassword((v) => !v)}
                      style={styles.eyeButton}>
                      <SymbolView
                        name={{
                          ios: showNewPassword ? 'eye.slash.fill' : 'eye.fill',
                          android: showNewPassword ? 'visibility_off' : 'visibility',
                          web: showNewPassword ? 'visibility_off' : 'visibility',
                        }}
                        tintColor={Palette.deepNavy}
                        size={20}
                      />
                    </Pressable>
                  </View>
                </View>
              </>
            ) : null}

            <Pressable
              accessibilityRole="button"
              disabled={submitting}
              onPress={() => void handleSubmit()}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressed,
                submitting && styles.disabled,
              ]}>
              {submitting ? <ActivityIndicator color={Palette.cream} size="small" /> : null}
              <Text style={styles.primaryButtonLabel}>
                {submitting
                  ? 'Please wait…'
                  : mode === 'login'
                    ? 'Sign In'
                    : mode === 'signup'
                      ? 'Create Account'
                      : mode === 'forgot'
                        ? 'Request Reset Token'
                        : 'Reset Password'}
              </Text>
            </Pressable>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    backgroundColor: Palette.cream,
    padding: Spacing.xl,
    justifyContent: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    backgroundColor: Palette.white,
    borderColor: Palette.border,
    borderWidth: 1.5,
    borderRadius: Radii.xl,
    padding: Spacing.xxl,
    gap: Spacing.md,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: Palette.mint,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  badgeText: {
    color: Palette.deepNavy,
    fontFamily: Fonts.heavy,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  title: {
    color: Palette.deepNavy,
    fontFamily: Fonts.heavy,
    fontSize: 26,
    fontWeight: '800',
    marginTop: 4,
  },
  subtitle: {
    color: Palette.mutedText,
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  modeTabs: {
    flexDirection: 'row',
    backgroundColor: Palette.cream,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 4,
    gap: 4,
    marginTop: 4,
  },
  modeTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: Radii.sm,
  },
  modeTabActive: {
    backgroundColor: Palette.deepNavy,
  },
  modeTabText: {
    color: Palette.deepNavy,
    fontFamily: Fonts.medium,
    fontSize: 13,
    fontWeight: '600',
  },
  modeTabTextActive: {
    color: Palette.cream,
    fontFamily: Fonts.bold,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    color: Palette.deepNavy,
    fontFamily: Fonts.bold,
    fontSize: 14,
    fontWeight: '700',
  },
  input: {
    backgroundColor: Palette.cream,
    borderColor: Palette.teal,
    borderWidth: 1.5,
    borderRadius: Radii.md,
    color: Palette.deepNavy,
    fontFamily: Fonts.regular,
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  passwordWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.cream,
    borderColor: Palette.teal,
    borderWidth: 1.5,
    borderRadius: Radii.md,
  },
  passwordInput: {
    flex: 1,
    color: Palette.deepNavy,
    fontFamily: Fonts.regular,
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  eyeButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorBox: {
    backgroundColor: Palette.coralSoft,
    borderColor: Palette.coral,
    borderWidth: 1,
    borderRadius: Radii.md,
    padding: Spacing.md,
  },
  errorText: {
    color: Palette.coralText,
    fontFamily: Fonts.semibold,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  successBox: {
    backgroundColor: Palette.mintSoft,
    borderColor: Palette.teal,
    borderWidth: 1,
    borderRadius: Radii.md,
    padding: Spacing.md,
  },
  successText: {
    color: Palette.tealDark,
    fontFamily: Fonts.semibold,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  accountBox: {
    gap: Spacing.md,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    flexWrap: 'wrap',
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Palette.teal,
    borderRadius: Radii.md,
    paddingHorizontal: 20,
    paddingVertical: 13,
    marginTop: 4,
  },
  primaryButtonLabel: {
    color: Palette.cream,
    fontFamily: Fonts.bold,
    fontSize: 15,
    fontWeight: '700',
  },
  coralButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.coral,
    borderRadius: Radii.md,
    paddingHorizontal: 20,
    paddingVertical: 13,
    marginTop: 4,
  },
  coralButtonLabel: {
    color: Palette.deepNavy,
    fontFamily: Fonts.bold,
    fontSize: 15,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.6,
  },
});
