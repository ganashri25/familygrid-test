import { Link, router, type Href } from 'expo-router';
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

type Step = 'request' | 'reset';

export default function ForgotPasswordScreen() {
  const [step, setStep] = useState<Step>('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleRequestToken() {
    setError(null);
    setSuccess(null);
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await forgotPasswordApi(trimmedEmail);
      setSuccess(res.message);
      if (res.resetToken) {
        setToken(res.resetToken);
      }
      setStep('reset');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetPassword() {
    setError(null);
    setSuccess(null);

    if (!token.trim()) {
      setError('Please enter your password reset token.');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await resetPasswordApi(token.trim(), newPassword);
      setSuccess(res.message);
      setToken('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        router.replace('/login' as Href);
      }, 900);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.card}>
        <View style={styles.badge}>
          <SymbolView
            name={{ ios: 'key.fill', android: 'vpn_key', web: 'vpn_key' }}
            tintColor={Palette.deepNavy}
            size={14}
          />
          <Text style={styles.badgeText}>PASSWORD RECOVERY</Text>
        </View>

        <Text style={styles.title}>
          {step === 'request' ? 'Forgot password?' : 'Reset your password'}
        </Text>
        <Text style={styles.subtitle}>
          {step === 'request'
            ? 'Enter your FamilyGrid email to generate a secure, single-use reset token (expires in 30 minutes).'
            : 'Paste your reset token and set a new password to regain access to your account.'}
        </Text>

        {/* Step toggle */}
        <View style={styles.stepTabs}>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setStep('request');
              setError(null);
            }}
            style={[styles.stepTab, step === 'request' && styles.stepTabActive]}>
            <Text style={[styles.stepTabText, step === 'request' && styles.stepTabTextActive]}>
              1. Request Token
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setStep('reset');
              setError(null);
            }}
            style={[styles.stepTab, step === 'reset' && styles.stepTabActive]}>
            <Text style={[styles.stepTabText, step === 'reset' && styles.stepTabTextActive]}>
              2. Set New Password
            </Text>
          </Pressable>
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

        {step === 'request' ? (
          <>
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Email address</Text>
              <TextInput
                accessibilityLabel="Email address"
                autoCapitalize="none"
                keyboardType="email-address"
                placeholder="you@example.com"
                placeholderTextColor={Palette.mutedText}
                value={email}
                onChangeText={setEmail}
                style={styles.input}
              />
            </View>

            <Pressable
              accessibilityRole="button"
              disabled={submitting}
              onPress={() => void handleRequestToken()}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressed,
                submitting && styles.disabled,
              ]}>
              {submitting ? <ActivityIndicator color={Palette.cream} size="small" /> : null}
              <Text style={styles.primaryButtonLabel}>
                {submitting ? 'Generating token…' : 'Send Reset Token'}
              </Text>
            </Pressable>
          </>
        ) : (
          <>
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Reset token</Text>
              <TextInput
                accessibilityLabel="Reset token"
                autoCapitalize="none"
                placeholder="Paste your secure reset token"
                placeholderTextColor={Palette.mutedText}
                value={token}
                onChangeText={setToken}
                style={styles.input}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>New password</Text>
              <View style={styles.passwordWrap}>
                <TextInput
                  accessibilityLabel="New password"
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

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Confirm new password</Text>
              <View style={styles.passwordWrap}>
                <TextInput
                  accessibilityLabel="Confirm new password"
                  secureTextEntry={!showConfirmPassword}
                  placeholder="Re-enter your new password"
                  placeholderTextColor={Palette.mutedText}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  style={styles.passwordInput}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    showConfirmPassword ? 'Hide confirm new password' : 'Show confirm new password'
                  }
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

            <Pressable
              accessibilityRole="button"
              disabled={submitting}
              onPress={() => void handleResetPassword()}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressed,
                submitting && styles.disabled,
              ]}>
              {submitting ? <ActivityIndicator color={Palette.cream} size="small" /> : null}
              <Text style={styles.primaryButtonLabel}>
                {submitting ? 'Resetting password…' : 'Reset Password'}
              </Text>
            </Pressable>
          </>
        )}

        <View style={styles.footerRow}>
          <Link href={'/login' as Href} asChild>
            <Pressable accessibilityRole="button">
              <Text style={styles.footerLink}>← Back to Login</Text>
            </Pressable>
          </Link>
        </View>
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
  stepTabs: {
    flexDirection: 'row',
    backgroundColor: Palette.cream,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 4,
    gap: 4,
  },
  stepTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: Radii.sm,
  },
  stepTabActive: {
    backgroundColor: Palette.deepNavy,
  },
  stepTabText: {
    color: Palette.deepNavy,
    fontFamily: Fonts.medium,
    fontSize: 13,
    fontWeight: '600',
  },
  stepTabTextActive: {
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
  footerRow: {
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  footerLink: {
    color: Palette.teal,
    fontFamily: Fonts.bold,
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.6,
  },
});
