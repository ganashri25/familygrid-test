import { Link, type Href } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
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
import {
  createFamilyMemberApi,
  deleteFamilyMemberApi,
  listFamilyMembersApi,
  updateFamilyMemberApi,
  type FamilyMember,
} from '@/services/familygrid-api';

export default function MembersScreen() {
  const { user, token } = useAuth();
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadMembers = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      setMembers(await listFamilyMembersApi(user.id, token));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

  function resetForm() {
    setEditingId(null);
    setFullName('');
    setRelationship('');
    setDateOfBirth('');
    setGender('');
  }

  function startEdit(member: FamilyMember) {
    setEditingId(member.id);
    setFullName(member.fullName);
    setRelationship(member.relationship);
    setDateOfBirth(member.dateOfBirth ?? '');
    setGender(member.gender ?? '');
    setError(null);
    setSuccess(null);
  }

  async function handleSave() {
    if (!user) return;
    setError(null);
    setSuccess(null);

    if (!fullName.trim() || !relationship.trim()) {
      setError('Full name and relationship are required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        fullName: fullName.trim(),
        relationship: relationship.trim(),
        dateOfBirth: dateOfBirth.trim() || null,
        gender: gender.trim() || null,
      };
      if (editingId) {
        const updated = await updateFamilyMemberApi(editingId, payload, token);
        setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
        setSuccess(`Updated ${updated.fullName}.`);
      } else {
        const created = await createFamilyMemberApi({ userId: user.id, ...payload }, token);
        setMembers((prev) => [created, ...prev]);
        setSuccess(`Added ${created.fullName}.`);
      }
      resetForm();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete(id: string) {
    setError(null);
    setSuccess(null);
    const target = members.find((m) => m.id === id);
    try {
      await deleteFamilyMemberApi(id, token);
      // Remove immediately from UI
      setMembers((prev) => prev.filter((m) => m.id !== id));
      setConfirmDeleteId(null);
      if (editingId === id) resetForm();
      setSuccess(target ? `Deleted ${target.fullName}.` : 'Member deleted.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.content}>
        <View style={styles.headerCard}>
          <Text style={styles.eyebrow}>FAMILY MEMBERS</Text>
          <Text style={styles.title}>Manage your household</Text>
          <Text style={styles.subtitle}>
            Add, view, edit, and delete family members synced directly with PostgreSQL.
          </Text>
        </View>

        {!user ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sign in required</Text>
            <Text style={styles.helperText}>
              Sign in with your FamilyGrid account to manage your family members.
            </Text>
            <Link href={'/login' as Href} asChild>
              <Pressable style={styles.primaryButton}>
                <Text style={styles.primaryButtonLabel}>Go to Login</Text>
              </Pressable>
            </Link>
          </View>
        ) : (
          <>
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

            {/* Add / Edit Form */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>
                {editingId ? 'Edit family member' : 'Add family member'}
              </Text>
              <View style={styles.formGrid}>
                <TextInput
                  placeholder="Full name *"
                  placeholderTextColor={Palette.mutedText}
                  value={fullName}
                  onChangeText={setFullName}
                  style={styles.input}
                />
                <TextInput
                  placeholder="Relationship (e.g., Spouse, Child) *"
                  placeholderTextColor={Palette.mutedText}
                  value={relationship}
                  onChangeText={setRelationship}
                  style={styles.input}
                />
                <TextInput
                  placeholder="Date of birth (YYYY-MM-DD)"
                  placeholderTextColor={Palette.mutedText}
                  value={dateOfBirth}
                  onChangeText={setDateOfBirth}
                  style={styles.input}
                />
                <TextInput
                  placeholder="Gender (optional)"
                  placeholderTextColor={Palette.mutedText}
                  value={gender}
                  onChangeText={setGender}
                  style={styles.input}
                />
              </View>
              <View style={styles.buttonRow}>
                <Pressable
                  accessibilityRole="button"
                  disabled={saving}
                  onPress={() => void handleSave()}
                  style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
                  <Text style={styles.primaryButtonLabel}>
                    {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Add Member'}
                  </Text>
                </Pressable>
                {editingId ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={resetForm}
                    style={styles.outlineButton}>
                    <Text style={styles.outlineButtonLabel}>Cancel Edit</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>

            {/* Member List */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>Members ({members.length})</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void loadMembers()}
                  style={styles.outlineButton}>
                  <Text style={styles.outlineButtonLabel}>Refresh</Text>
                </Pressable>
              </View>

              {loading ? (
                <ActivityIndicator color={Palette.teal} />
              ) : members.length === 0 ? (
                <Text style={styles.helperText}>No family members yet. Add your first member above.</Text>
              ) : (
                members.map((m) => (
                  <View key={m.id} style={styles.memberCard}>
                    <View style={styles.memberInfo}>
                      <Text style={styles.memberName}>{m.fullName}</Text>
                      <Text style={styles.memberMeta}>
                        {m.relationship}
                        {m.dateOfBirth ? ` · DOB: ${m.dateOfBirth}` : ''}
                        {m.gender ? ` · ${m.gender}` : ''}
                      </Text>
                    </View>

                    {confirmDeleteId === m.id ? (
                      <View style={styles.confirmRow}>
                        <Text style={styles.confirmText}>Delete {m.fullName}?</Text>
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => void handleConfirmDelete(m.id)}
                          style={styles.coralButton}>
                          <Text style={styles.coralButtonLabel}>Confirm Delete</Text>
                        </Pressable>
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => setConfirmDeleteId(null)}
                          style={styles.outlineButton}>
                          <Text style={styles.outlineButtonLabel}>Cancel</Text>
                        </Pressable>
                      </View>
                    ) : (
                      <View style={styles.buttonRow}>
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => startEdit(m)}
                          style={styles.outlineButton}>
                          <Text style={styles.outlineButtonLabel}>Edit</Text>
                        </Pressable>
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => setConfirmDeleteId(m.id)}
                          style={styles.coralButton}>
                          <Text style={styles.coralButtonLabel}>Delete</Text>
                        </Pressable>
                      </View>
                    )}
                  </View>
                ))
              )}
            </View>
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
  },
  content: {
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
    gap: Spacing.lg,
  },
  headerCard: {
    backgroundColor: Palette.deepNavy,
    borderRadius: Radii.xl,
    padding: Spacing.xxl,
    borderWidth: 2,
    borderColor: Palette.teal,
    gap: 6,
  },
  eyebrow: {
    color: Palette.mint,
    fontFamily: Fonts.heavy,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  title: {
    color: Palette.cream,
    fontFamily: Fonts.heavy,
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    color: Palette.creamDeep,
    fontFamily: Fonts.regular,
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    backgroundColor: Palette.white,
    borderColor: Palette.border,
    borderWidth: 1.5,
    borderRadius: Radii.lg,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  cardTitle: {
    color: Palette.deepNavy,
    fontFamily: Fonts.bold,
    fontSize: 20,
    fontWeight: '700',
  },
  helperText: {
    color: Palette.mutedText,
    fontFamily: Fonts.regular,
    fontSize: 14,
  },
  formGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  input: {
    flex: 1,
    minWidth: 220,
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
  memberCard: {
    backgroundColor: Palette.cream,
    borderColor: Palette.border,
    borderWidth: 1,
    borderRadius: Radii.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  memberInfo: {
    gap: 2,
  },
  memberName: {
    color: Palette.deepNavy,
    fontFamily: Fonts.bold,
    fontSize: 16,
    fontWeight: '700',
  },
  memberMeta: {
    color: Palette.mutedText,
    fontFamily: Fonts.regular,
    fontSize: 14,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  confirmRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    alignItems: 'center',
    backgroundColor: Palette.coralSoft,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Palette.coral,
  },
  confirmText: {
    color: Palette.coralText,
    fontFamily: Fonts.bold,
    fontSize: 14,
    fontWeight: '700',
  },
  primaryButton: {
    backgroundColor: Palette.teal,
    borderRadius: Radii.md,
    paddingHorizontal: 18,
    paddingVertical: 11,
    alignSelf: 'flex-start',
  },
  primaryButtonLabel: {
    color: Palette.cream,
    fontFamily: Fonts.bold,
    fontSize: 14,
    fontWeight: '700',
  },
  outlineButton: {
    backgroundColor: Palette.white,
    borderColor: Palette.teal,
    borderWidth: 1.5,
    borderRadius: Radii.md,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  outlineButtonLabel: {
    color: Palette.deepNavy,
    fontFamily: Fonts.semibold,
    fontSize: 14,
    fontWeight: '600',
  },
  coralButton: {
    backgroundColor: Palette.coral,
    borderRadius: Radii.md,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  coralButtonLabel: {
    color: Palette.deepNavy,
    fontFamily: Fonts.bold,
    fontSize: 14,
    fontWeight: '700',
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
  },
  pressed: {
    opacity: 0.85,
  },
});
