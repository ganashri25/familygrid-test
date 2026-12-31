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
  createNoteApi,
  deleteNoteApi,
  listFamilyMembersApi,
  listNotesApi,
  updateNoteApi,
  type FamilyMember,
  type NoteItem,
} from '@/services/familygrid-api';

export default function NotesScreen() {
  const { user, token } = useAuth();
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [m, n] = await Promise.all([
        listFamilyMembersApi(user.id, token),
        listNotesApi(user.id, token),
      ]);
      setMembers(m);
      setNotes(n);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setContent('');
  }

  function startEdit(note: NoteItem) {
    setEditingId(note.id);
    setSelectedMemberId(note.familyMemberId);
    setTitle(note.title ?? '');
    setContent(note.content);
    setError(null);
    setSuccess(null);
  }

  async function handleSave() {
    if (!user) return;
    if (!content.trim()) {
      setError('Note content is required.');
      return;
    }
    setError(null);
    setSuccess(null);
    try {
      if (editingId) {
        await updateNoteApi(
          editingId,
          {
            familyMemberId: selectedMemberId,
            title: title.trim() || null,
            content: content.trim(),
          },
          token,
        );
        setSuccess('Note updated.');
      } else {
        await createNoteApi(
          {
            userId: user.id,
            familyMemberId: selectedMemberId,
            title: title.trim() || undefined,
            content: content.trim(),
          },
          token,
        );
        setSuccess('Note saved.');
      }
      resetForm();
      await loadAll();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }

  async function handleConfirmDelete(id: string) {
    setError(null);
    setSuccess(null);
    try {
      await deleteNoteApi(id, token);
      setConfirmDeleteId(null);
      if (editingId === id) resetForm();
      setSuccess('Note deleted.');
      await loadAll();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }

  const memberName = (id: string | null) =>
    id ? members.find((m) => m.id === id)?.fullName ?? 'Member' : 'General Family';

  const visibleNotes = selectedMemberId
    ? notes.filter((n) => n.familyMemberId === selectedMemberId)
    : notes;

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.content}>
        <View style={styles.headerCard}>
          <Text style={styles.eyebrow}>NOTES</Text>
          <Text style={styles.title}>Family member notes</Text>
          <Text style={styles.subtitle}>
            Save reminders, fit notes, and preferences securely in PostgreSQL.
          </Text>
        </View>

        {!user ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sign in required</Text>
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
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}
            {success ? (
              <View style={styles.successBox}>
                <Text style={styles.successText}>{success}</Text>
              </View>
            ) : null}

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Filter / assign to member</Text>
              <View style={styles.chipRow}>
                <Pressable
                  onPress={() => setSelectedMemberId(null)}
                  style={[styles.chip, selectedMemberId === null && styles.chipActive]}>
                  <Text
                    style={[
                      styles.chipText,
                      selectedMemberId === null && styles.chipTextActive,
                    ]}>
                    All Notes
                  </Text>
                </Pressable>
                {members.map((m) => {
                  const active = m.id === selectedMemberId;
                  return (
                    <Pressable
                      key={m.id}
                      onPress={() => setSelectedMemberId(m.id)}
                      style={[styles.chip, active && styles.chipActive]}>
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {m.fullName}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>{editingId ? 'Edit note' : 'Add note'}</Text>
              <TextInput
                placeholder="Title (optional)"
                placeholderTextColor={Palette.mutedText}
                value={title}
                onChangeText={setTitle}
                style={styles.input}
              />
              <TextInput
                multiline
                numberOfLines={3}
                placeholder="Write your note *"
                placeholderTextColor={Palette.mutedText}
                value={content}
                onChangeText={setContent}
                style={[styles.input, styles.textArea]}
              />
              <View style={styles.buttonRow}>
                <Pressable onPress={() => void handleSave()} style={styles.primaryButton}>
                  <Text style={styles.primaryButtonLabel}>
                    {editingId ? 'Save Changes' : 'Add Note'}
                  </Text>
                </Pressable>
                {editingId ? (
                  <Pressable onPress={resetForm} style={styles.outlineButton}>
                    <Text style={styles.outlineButtonLabel}>Cancel Edit</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>

            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>Notes ({visibleNotes.length})</Text>
                <Pressable onPress={() => void loadAll()} style={styles.outlineButton}>
                  <Text style={styles.outlineButtonLabel}>Refresh</Text>
                </Pressable>
              </View>
              {loading ? (
                <ActivityIndicator color={Palette.teal} />
              ) : visibleNotes.length === 0 ? (
                <Text style={styles.helperText}>No notes saved yet.</Text>
              ) : (
                visibleNotes.map((n) => (
                  <View key={n.id} style={styles.itemCard}>
                    <Text style={styles.itemMeta}>{memberName(n.familyMemberId)}</Text>
                    {n.title ? <Text style={styles.itemTitle}>{n.title}</Text> : null}
                    <Text style={styles.itemContent}>{n.content}</Text>

                    {confirmDeleteId === n.id ? (
                      <View style={styles.confirmRow}>
                        <Text style={styles.confirmText}>Delete this note?</Text>
                        <Pressable
                          onPress={() => void handleConfirmDelete(n.id)}
                          style={styles.coralButton}>
                          <Text style={styles.coralButtonLabel}>Confirm Delete</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => setConfirmDeleteId(null)}
                          style={styles.outlineButton}>
                          <Text style={styles.outlineButtonLabel}>Cancel</Text>
                        </Pressable>
                      </View>
                    ) : (
                      <View style={styles.buttonRow}>
                        <Pressable onPress={() => startEdit(n)} style={styles.outlineButton}>
                          <Text style={styles.outlineButtonLabel}>Edit</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => setConfirmDeleteId(n.id)}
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
  page: { flexGrow: 1, backgroundColor: Palette.cream, padding: Spacing.xl },
  content: { width: '100%', maxWidth: 900, alignSelf: 'center', gap: Spacing.lg },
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
  subtitle: { color: Palette.creamDeep, fontFamily: Fonts.regular, fontSize: 15, lineHeight: 22 },
  card: {
    backgroundColor: Palette.white,
    borderColor: Palette.border,
    borderWidth: 1.5,
    borderRadius: Radii.lg,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: Spacing.sm },
  cardTitle: { color: Palette.deepNavy, fontFamily: Fonts.bold, fontSize: 20, fontWeight: '700' },
  helperText: { color: Palette.mutedText, fontFamily: Fonts.regular, fontSize: 14 },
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
  textArea: { minHeight: 88, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: {
    backgroundColor: Palette.cream,
    borderColor: Palette.teal,
    borderWidth: 1,
    borderRadius: Radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  chipActive: { backgroundColor: Palette.deepNavy, borderColor: Palette.deepNavy },
  chipText: { color: Palette.deepNavy, fontFamily: Fonts.semibold, fontSize: 14, fontWeight: '600' },
  chipTextActive: { color: Palette.cream },
  itemCard: {
    backgroundColor: Palette.cream,
    borderColor: Palette.border,
    borderWidth: 1,
    borderRadius: Radii.md,
    padding: Spacing.md,
    gap: 6,
  },
  itemMeta: { color: Palette.tealDark, fontFamily: Fonts.semibold, fontSize: 12, fontWeight: '600', textTransform: 'uppercase' },
  itemTitle: { color: Palette.deepNavy, fontFamily: Fonts.bold, fontSize: 16, fontWeight: '700' },
  itemContent: { color: Palette.deepNavy, fontFamily: Fonts.regular, fontSize: 15, lineHeight: 22 },
  buttonRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, alignItems: 'center', marginTop: 4 },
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
    marginTop: 4,
  },
  confirmText: { color: Palette.coralText, fontFamily: Fonts.bold, fontSize: 14, fontWeight: '700' },
  primaryButton: {
    backgroundColor: Palette.teal,
    borderRadius: Radii.md,
    paddingHorizontal: 18,
    paddingVertical: 11,
    alignSelf: 'flex-start',
  },
  primaryButtonLabel: { color: Palette.cream, fontFamily: Fonts.bold, fontSize: 14, fontWeight: '700' },
  outlineButton: {
    backgroundColor: Palette.white,
    borderColor: Palette.teal,
    borderWidth: 1.5,
    borderRadius: Radii.md,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  outlineButtonLabel: { color: Palette.deepNavy, fontFamily: Fonts.semibold, fontSize: 14, fontWeight: '600' },
  coralButton: {
    backgroundColor: Palette.coral,
    borderRadius: Radii.md,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  coralButtonLabel: { color: Palette.deepNavy, fontFamily: Fonts.bold, fontSize: 14, fontWeight: '700' },
  errorBox: { backgroundColor: Palette.coralSoft, borderColor: Palette.coral, borderWidth: 1, borderRadius: Radii.md, padding: Spacing.md },
  errorText: { color: Palette.coralText, fontFamily: Fonts.semibold, fontSize: 14 },
  successBox: { backgroundColor: Palette.mintSoft, borderColor: Palette.teal, borderWidth: 1, borderRadius: Radii.md, padding: Spacing.md },
  successText: { color: Palette.tealDark, fontFamily: Fonts.semibold, fontSize: 14 },
});
