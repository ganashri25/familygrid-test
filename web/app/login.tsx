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
import { useAuth } from '@/services/auth-context';

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleLogin() {
    setError(null);
    setSuccess(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(trimmedEmail, password);
      setSuccess(`Welcome back, ${user.fullName}! Redirecting to dashboard…`);
      setTimeout(() => {
        router.replace('/');
      }, 400);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Invalid email or password.');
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
          <Text style={styles.badgeText}>JWT LOGIN</Text>
        </View>

        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>
          Sign in with your FamilyGrid email and password to access your synced family hub.
        </Text>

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

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordWrap}>
            <TextInput
              accessibilityLabel="Password"
              secureTextEntry={!showPassword}
              placeholder="Enter your password"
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

        <View style={styles.forgotRow}>
          <Link href={'/forgot-password' as Href} asChild>
            <Pressable accessibilityRole="button">
              <Text style={styles.forgotLink}>Forgot password?</Text>
            </Pressable>
          </Link>
        </View>

        <Pressable
          accessibilityRole="button"
          disabled={submitting}
          onPress={() => void handleLogin()}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
            submitting && styles.disabled,
          ]}>
          {submitting ? <ActivityIndicator color={Palette.cream} size="small" /> : null}
          <Text style={styles.primaryButtonLabel}>
            {submitting ? 'Signing in…' : 'Login'}
          </Text>
        </Pressable>

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>New to FamilyGrid?</Text>
          <Link href={'/signup' as Href} asChild>
            <Pressable accessibilityRole="button">
              <Text style={styles.footerLink}>Sign Up</Text>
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
    fontSize: 28,
    fontWeight: '800',
    marginTop: 4,
  },
  subtitle: {
    color: Palette.mutedText,
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 20,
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
  forgotRow: {
    alignItems: 'flex-end',
  },
  forgotLink: {
    color: Palette.teal,
    fontFamily: Fonts.semibold,
    fontSize: 14,
    fontWeight: '600',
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
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.xs,
  },
  footerText: {
    color: Palette.mutedText,
    fontFamily: Fonts.regular,
    fontSize: 14,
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
