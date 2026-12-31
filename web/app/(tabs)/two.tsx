import { Link, type Href } from 'expo-router';
import { SymbolView } from 'expo-symbols';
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
  createNoteApi,
  deleteFamilyMemberApi,
  deleteNoteApi,
  listFamilyMembersApi,
  listNotesApi,
  type FamilyMember,
  type NoteItem,
} from '@/services/familygrid-api';

export default function FamilyScreen() {
  const { user, token } = useAuth();
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [memberName, setMemberName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [fetchedMembers, fetchedNotes] = await Promise.all([
        listFamilyMembersApi(user.id, token),
        listNotesApi(user.id, token),
      ]);
      setMembers(fetchedMembers);
      setNotes(fetchedNotes);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleAddMember() {
    if (!user || !memberName.trim() || !relationship.trim()) return;
    setError(null);
    try {
      await createFamilyMemberApi(
        {
          userId: user.id,
          fullName: memberName.trim(),
          relationship: relationship.trim(),
        },
        token,
      );
      setMemberName('');
      setRelationship('');
      await loadData();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }

  async function handleDeleteMember(id: string) {
    setError(null);
    try {
      await deleteFamilyMemberApi(id, token);
      await loadData();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }

  async function handleAddNote() {
    if (!user || !noteContent.trim()) return;
    setError(null);
    try {
      await createNoteApi({ userId: user.id, content: noteContent.trim() }, token);
      setNoteContent('');
      await loadData();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }

  async function handleDeleteNote(id: string) {
    setError(null);
    try {
      await deleteNoteApi(id, token);
      await loadData();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.content}>
        <View style={styles.headerCard}>
          <View style={styles.badge}>
            <SymbolView
              name={{ ios: 'person.2.fill', android: 'people', web: 'people' }}
              tintColor={Palette.deepNavy}
              size={14}
            />
            <Text style={styles.badgeText}>FAMILY SPACE</Text>
          </View>
          <Text style={styles.title}>Your family space</Text>
          <Text style={styles.description}>
            Connected directly to your Kotlin backend and PostgreSQL database.
          </Text>
        </View>

        {!user ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sign in to manage your family</Text>
            <Text style={styles.helperText}>
              Sign in with your FamilyGrid account to view, add, and manage real family members and
              shared notes.
            </Text>
            <Link href={'/auth' as Href} asChild>
              <Pressable
                accessibilityRole="button"
                style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
                <Text style={styles.primaryButtonLabel}>Go to Sign In</Text>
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

            {/* Members Card */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>Household members</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void loadData()}
                  style={({ pressed }) => [styles.refreshChip, pressed && styles.pressed]}>
                  <Text style={styles.refreshChipText}>Refresh</Text>
                </Pressable>
              </View>

              {loading ? (
                <ActivityIndicator color={Palette.teal} />
              ) : members.length === 0 ? (
                <Text style={styles.helperText}>No family members added yet.</Text>
              ) : (
                <View style={styles.chipRow}>
                  {members.map((member) => (
                    <View key={member.id} style={styles.memberChip}>
                      <Text style={styles.memberChipText}>
                        {member.fullName} · {member.relationship}
                      </Text>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Delete ${member.fullName}`}
                        onPress={() => void handleDeleteMember(member.id)}>
                        <Text style={styles.deleteText}>×</Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.responsiveRow}>
                <TextInput
                  placeholder="Full name…"
                  placeholderTextColor={Palette.mutedText}
                  value={memberName}
                  onChangeText={setMemberName}
                  style={styles.input}
                />
                <TextInput
                  placeholder="Relationship (e.g., Spouse, Child)…"
                  placeholderTextColor={Palette.mutedText}
                  value={relationship}
                  onChangeText={setRelationship}
                  style={styles.input}
                />
                <Pressable
                  accessibilityRole="button"
                  disabled={!memberName.trim() || !relationship.trim()}
                  onPress={() => void handleAddMember()}
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && styles.pressed,
                    (!memberName.trim() || !relationship.trim()) && styles.disabled,
                  ]}>
                  <Text style={styles.primaryButtonLabel}>Add Member</Text>
                </Pressable>
              </View>
            </View>

            {/* Notes Card */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Shared notes</Text>
              {notes.length === 0 ? (
                <Text style={styles.helperText}>No notes saved in PostgreSQL yet.</Text>
              ) : (
                <View style={styles.notesList}>
                  {notes.map((n) => (
                    <View key={n.id} style={styles.noteItem}>
                      <Text style={styles.noteItemText}>{n.content}</Text>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Delete note"
                        onPress={() => void handleDeleteNote(n.id)}>
                        <Text style={styles.deleteNoteText}>Delete</Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.responsiveRow}>
                <TextInput
                  placeholder="Write a shared family note…"
                  placeholderTextColor={Palette.mutedText}
                  value={noteContent}
                  onChangeText={setNoteContent}
                  style={styles.input}
                />
                <Pressable
                  accessibilityRole="button"
                  disabled={!noteContent.trim()}
                  onPress={() => void handleAddNote()}
                  style={({ pressed }) => [
                    styles.coralButton,
                    pressed && styles.pressed,
                    !noteContent.trim() && styles.disabled,
                  ]}>
                  <Text style={styles.coralButtonLabel}>Post Note</Text>
                </Pressable>
              </View>
            </View>
          </>
        )}

        <Link href="/" asChild>
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
            <SymbolView
              name={{ ios: 'house.fill', android: 'home', web: 'home' }}
              tintColor={Palette.cream}
              size={18}
            />
            <Text style={styles.backButtonLabel}>Back to Home</Text>
          </Pressable>
        </Link>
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
    maxWidth: 960,
    alignSelf: 'center',
    gap: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  headerCard: {
    backgroundColor: Palette.deepNavy,
    borderRadius: Radii.xl,
    padding: Spacing.xxl,
    borderWidth: 2,
    borderColor: Palette.teal,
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
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  title: {
    color: Palette.cream,
    fontFamily: Fonts.heavy,
    fontSize: 30,
    fontWeight: '800',
    marginTop: Spacing.lg,
  },
  description: {
    color: Palette.creamDeep,
    fontFamily: Fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    marginTop: Spacing.sm,
  },
  card: {
    backgroundColor: Palette.white,
    borderColor: Palette.border,
    borderRadius: Radii.lg,
    borderWidth: 1.5,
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
    lineHeight: 20,
  },
  refreshChip: {
    backgroundColor: Palette.cream,
    borderColor: Palette.teal,
    borderWidth: 1,
    borderRadius: Radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  refreshChipText: {
    color: Palette.tealDark,
    fontFamily: Fonts.semibold,
    fontSize: 13,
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
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  memberChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.mintSoft,
    borderColor: Palette.teal,
    borderWidth: 1,
    borderRadius: Radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  memberChipText: {
    color: Palette.deepNavy,
    fontFamily: Fonts.medium,
    fontSize: 14,
    fontWeight: '600',
  },
  deleteText: {
    color: Palette.coralText,
    fontFamily: Fonts.bold,
    fontSize: 18,
    lineHeight: 18,
  },
  notesList: {
    gap: Spacing.sm,
  },
  noteItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    backgroundColor: Palette.cream,
    borderColor: Palette.border,
    borderWidth: 1,
    borderRadius: Radii.md,
    padding: Spacing.md,
  },
  noteItemText: {
    color: Palette.deepNavy,
    fontFamily: Fonts.regular,
    fontSize: 15,
    flex: 1,
  },
  deleteNoteText: {
    color: Palette.coralText,
    fontFamily: Fonts.semibold,
    fontSize: 13,
    fontWeight: '600',
  },
  responsiveRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    minWidth: 200,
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
  primaryButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: Palette.teal,
    borderRadius: Radii.md,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  primaryButtonLabel: {
    color: Palette.cream,
    fontFamily: Fonts.bold,
    fontSize: 15,
    fontWeight: '700',
  },
  coralButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: Palette.coral,
    borderRadius: Radii.md,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  coralButtonLabel: {
    color: Palette.deepNavy,
    fontFamily: Fonts.bold,
    fontSize: 15,
    fontWeight: '700',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    backgroundColor: Palette.deepNavy,
    borderRadius: Radii.md,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  backButtonLabel: {
    color: Palette.cream,
    fontFamily: Fonts.bold,
    fontSize: 15,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.5,
  },
});
