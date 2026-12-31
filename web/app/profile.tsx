import { Link, router, type Href } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Fonts, Palette, Radii, Spacing } from '@/constants/Colors';
import { changePasswordApi, deleteAccountApi, updateProfileApi } from '@/services/auth-api';
import { useAuth } from '@/services/auth-context';

export default function ProfileScreen() {
  const { user, token, logout } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleUpdateProfile() {
    if (!user) return;
    if (!fullName.trim()) {
      setError('Full name cannot be blank.');
      return;
    }
    setError(null);
    setSuccess(null);
    setSaving(true);
    try {
      const updated = await updateProfileApi(
        user.id,
        { fullName: fullName.trim(), role: user.role, isActive: user.isActive },
        token,
      );
      setFullName(updated.fullName);
      setSuccess('Profile updated successfully.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword() {
    setError(null);
    setSuccess(null);
    if (!currentPassword || !newPassword) {
      setError('Please enter both your current password and new password.');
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
    setSaving(true);
    try {
      const res = await changePasswordApi(currentPassword, newPassword, token);
      setSuccess(res.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    if (!user) return;
    setError(null);
    setSaving(true);
    try {
      await deleteAccountApi(user.id, token);
      await logout();
      router.replace('/welcome' as Href);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
      setSaving(false);
    }
  }

  if (!user) {
    return (
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.content}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sign in to view your profile</Text>
            <Link href={'/login' as Href} asChild>
              <Pressable style={styles.primaryButton}>
                <Text style={styles.primaryButtonLabel}>Go to Login</Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.content}>
        <View style={styles.headerCard}>
          <Text style={styles.eyebrow}>PROFILE & SETTINGS</Text>
          <Text style={styles.title}>{user.fullName}</Text>
          <Text style={styles.subtitle}>
            {user.email} · Role: {user.role}
          </Text>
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

        {/* Edit Profile */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Account information</Text>
          <Text style={styles.label}>Full name</Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder="Your full name"
            placeholderTextColor={Palette.mutedText}
            style={styles.input}
          />
          <Text style={styles.label}>Email address</Text>
          <Text style={styles.readOnlyText}>{user.email}</Text>
          <Pressable
            disabled={saving}
            onPress={() => void handleUpdateProfile()}
            style={styles.primaryButton}>
            <Text style={styles.primaryButtonLabel}>Save Profile</Text>
          </Pressable>
        </View>

        {/* Change Password */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Change password</Text>

          <Text style={styles.label}>Current password</Text>
          <View style={styles.passwordWrap}>
            <TextInput
              secureTextEntry={!showCurrent}
              value={currentPassword}
              onChangeText={setCurrentPassword}
              placeholder="Enter current password"
              placeholderTextColor={Palette.mutedText}
              style={styles.passwordInput}
            />
            <Pressable
              onPress={() => setShowCurrent((v) => !v)}
              style={styles.eyeButton}>
              <SymbolView
                name={{
                  ios: showCurrent ? 'eye.slash.fill' : 'eye.fill',
                  android: showCurrent ? 'visibility_off' : 'visibility',
                  web: showCurrent ? 'visibility_off' : 'visibility',
                }}
                tintColor={Palette.deepNavy}
                size={20}
              />
            </Pressable>
          </View>

          <Text style={styles.label}>New password</Text>
          <View style={styles.passwordWrap}>
            <TextInput
              secureTextEntry={!showNew}
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="At least 8 characters"
              placeholderTextColor={Palette.mutedText}
              style={styles.passwordInput}
            />
            <Pressable onPress={() => setShowNew((v) => !v)} style={styles.eyeButton}>
              <SymbolView
                name={{
                  ios: showNew ? 'eye.slash.fill' : 'eye.fill',
                  android: showNew ? 'visibility_off' : 'visibility',
                  web: showNew ? 'visibility_off' : 'visibility',
                }}
                tintColor={Palette.deepNavy}
                size={20}
              />
            </Pressable>
          </View>

          <Text style={styles.label}>Confirm new password</Text>
          <View style={styles.passwordWrap}>
            <TextInput
              secureTextEntry={!showConfirm}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Re-enter new password"
              placeholderTextColor={Palette.mutedText}
              style={styles.passwordInput}
            />
            <Pressable onPress={() => setShowConfirm((v) => !v)} style={styles.eyeButton}>
              <SymbolView
                name={{
                  ios: showConfirm ? 'eye.slash.fill' : 'eye.fill',
                  android: showConfirm ? 'visibility_off' : 'visibility',
                  web: showConfirm ? 'visibility_off' : 'visibility',
                }}
                tintColor={Palette.deepNavy}
                size={20}
              />
            </Pressable>
          </View>

          <Pressable
            disabled={saving}
            onPress={() => void handleChangePassword()}
            style={styles.primaryButton}>
            <Text style={styles.primaryButtonLabel}>Update Password</Text>
          </Pressable>
        </View>

        {/* Danger Zone: Delete Account */}
        <View style={[styles.card, styles.dangerCard]}>
          <Text style={styles.dangerTitle}>Delete account</Text>
          <Text style={styles.helperText}>
            Permanently deletes your account and all associated family members, measurements, sizes,
            purchases, and notes. This action cannot be undone.
          </Text>

          {confirmDelete ? (
            <View style={styles.confirmRow}>
              <Text style={styles.confirmText}>Are you sure? This is permanent.</Text>
              <Pressable
                disabled={saving}
                onPress={() => void handleDeleteAccount()}
                style={styles.coralButton}>
                <Text style={styles.coralButtonLabel}>Confirm Permanent Delete</Text>
              </Pressable>
              <Pressable onPress={() => setConfirmDelete(false)} style={styles.outlineButton}>
                <Text style={styles.outlineButtonLabel}>Cancel</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={() => setConfirmDelete(true)}
              style={[styles.coralButton, { alignSelf: 'flex-start' }]}>
              <Text style={styles.coralButtonLabel}>Delete My Account</Text>
            </Pressable>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, backgroundColor: Palette.cream, padding: Spacing.xl },
  content: { width: '100%', maxWidth: 760, alignSelf: 'center', gap: Spacing.lg },
  headerCard: {
    backgroundColor: Palette.deepNavy,
    borderRadius: Radii.xl,
    padding: Spacing.xxl,
    borderWidth: 2,
    borderColor: Palette.teal,
    gap: 6,
  },
  eyebrow: { color: Palette.mint, fontFamily: Fonts.heavy, fontSize: 12, fontWeight: '800', letterSpacing: 1.4 },
  title: { color: Palette.cream, fontFamily: Fonts.heavy, fontSize: 28, fontWeight: '800' },
  subtitle: { color: Palette.creamDeep, fontFamily: Fonts.regular, fontSize: 15 },
  card: {
    backgroundColor: Palette.white,
    borderColor: Palette.border,
    borderWidth: 1.5,
    borderRadius: Radii.lg,
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  dangerCard: {
    borderColor: Palette.coral,
    backgroundColor: Palette.coralSoft,
  },
  cardTitle: { color: Palette.deepNavy, fontFamily: Fonts.bold, fontSize: 20, fontWeight: '700' },
  dangerTitle: { color: Palette.coralText, fontFamily: Fonts.bold, fontSize: 20, fontWeight: '700' },
  label: { color: Palette.deepNavy, fontFamily: Fonts.bold, fontSize: 14, fontWeight: '700', marginTop: 4 },
  helperText: { color: Palette.deepNavy, fontFamily: Fonts.regular, fontSize: 14, lineHeight: 20 },
  readOnlyText: { color: Palette.mutedText, fontFamily: Fonts.medium, fontSize: 15, paddingVertical: 6 },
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
  eyeButton: { paddingHorizontal: 12, paddingVertical: 10 },
  confirmRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, alignItems: 'center', marginTop: 6 },
  confirmText: { color: Palette.coralText, fontFamily: Fonts.bold, fontSize: 14, fontWeight: '700' },
  primaryButton: {
    backgroundColor: Palette.teal,
    borderRadius: Radii.md,
    paddingHorizontal: 18,
    paddingVertical: 12,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  primaryButtonLabel: { color: Palette.cream, fontFamily: Fonts.bold, fontSize: 14, fontWeight: '700' },
  outlineButton: {
    backgroundColor: Palette.white,
    borderColor: Palette.teal,
    borderWidth: 1.5,
    borderRadius: Radii.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  outlineButtonLabel: { color: Palette.deepNavy, fontFamily: Fonts.semibold, fontSize: 14, fontWeight: '600' },
  coralButton: {
    backgroundColor: Palette.coral,
    borderRadius: Radii.md,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  coralButtonLabel: { color: Palette.deepNavy, fontFamily: Fonts.bold, fontSize: 14, fontWeight: '700' },
  errorBox: { backgroundColor: Palette.coralSoft, borderColor: Palette.coral, borderWidth: 1, borderRadius: Radii.md, padding: Spacing.md },
  errorText: { color: Palette.coralText, fontFamily: Fonts.semibold, fontSize: 14 },
  successBox: { backgroundColor: Palette.mintSoft, borderColor: Palette.teal, borderWidth: 1, borderRadius: Radii.md, padding: Spacing.md },
  successText: { color: Palette.tealDark, fontFamily: Fonts.semibold, fontSize: 14 },
});
