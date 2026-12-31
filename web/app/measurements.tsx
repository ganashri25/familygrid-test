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
  createMeasurementApi,
  deleteMeasurementApi,
  listFamilyMembersApi,
  listMeasurementsApi,
  updateMeasurementApi,
  type FamilyMember,
  type MeasurementItem,
} from '@/services/familygrid-api';

const UNITS = ['cm', 'in', 'mm', 'kg', 'lb', 'eu', 'us', 'uk'] as const;

export default function MeasurementsScreen() {
  const { user, token } = useAuth();
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [measurements, setMeasurements] = useState<MeasurementItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [category, setCategory] = useState('');
  const [valueText, setValueText] = useState('');
  const [unit, setUnit] = useState<string>('cm');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadMembers = useCallback(async () => {
    if (!user) return;
    setError(null);
    try {
      const list = await listFamilyMembersApi(user.id, token);
      setMembers(list);
      setSelectedMemberId((prev) => prev ?? (list[0]?.id ?? null));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }, [user, token]);

  const loadMeasurements = useCallback(async () => {
    if (!user || !selectedMemberId) {
      setMeasurements([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setMeasurements(await listMeasurementsApi(selectedMemberId, token));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setLoading(false);
    }
  }, [user, selectedMemberId, token]);

  useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

  useEffect(() => {
    void loadMeasurements();
  }, [loadMeasurements]);

  function resetForm() {
    setEditingId(null);
    setCategory('');
    setValueText('');
    setUnit('cm');
  }

  function startEdit(item: MeasurementItem) {
    setEditingId(item.id);
    setCategory(item.category);
    setValueText(String(item.measurementValue));
    setUnit(item.unit);
    setError(null);
    setSuccess(null);
  }

  async function handleSave() {
    if (!selectedMemberId) {
      setError('Please select a family member first.');
      return;
    }
    const parsed = Number(valueText);
    if (!category.trim() || !Number.isFinite(parsed) || parsed <= 0) {
      setError('Enter a valid category and positive measurement value.');
      return;
    }
    setError(null);
    setSuccess(null);
    setSaving(true);
    try {
      if (editingId) {
        const updated = await updateMeasurementApi(
          editingId,
          { category: category.trim(), measurementValue: parsed, unit },
          token,
        );
        setMeasurements((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
        setSuccess(`Updated ${updated.category}.`);
      } else {
        const created = await createMeasurementApi(
          {
            familyMemberId: selectedMemberId,
            category: category.trim(),
            measurementValue: parsed,
            unit,
          },
          token,
        );
        setMeasurements((prev) => [created, ...prev]);
        setSuccess(`Saved ${created.category}.`);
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
    try {
      await deleteMeasurementApi(id, token);
      setMeasurements((prev) => prev.filter((m) => m.id !== id));
      setConfirmDeleteId(null);
      if (editingId === id) resetForm();
      setSuccess('Measurement deleted.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.content}>
        <View style={styles.headerCard}>
          <Text style={styles.eyebrow}>MEASUREMENTS</Text>
          <Text style={styles.title}>Body & fit measurements</Text>
          <Text style={styles.subtitle}>
            Track editable measurements and units for every family member in PostgreSQL.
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

            {/* Member Selector */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Select family member</Text>
              {members.length === 0 ? (
                <Text style={styles.helperText}>No family members found. Add one in Members first.</Text>
              ) : (
                <View style={styles.chipRow}>
                  {members.map((m) => {
                    const active = m.id === selectedMemberId;
                    return (
                      <Pressable
                        key={m.id}
                        onPress={() => {
                          setSelectedMemberId(m.id);
                          resetForm();
                        }}
                        style={[styles.chip, active && styles.chipActive]}>
                        <Text style={[styles.chipText, active && styles.chipTextActive]}>
                          {m.fullName}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>

            {/* Add / Edit Form */}
            {selectedMemberId ? (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>
                  {editingId ? 'Edit measurement' : 'Add measurement'}
                </Text>
                <View style={styles.formRow}>
                  <TextInput
                    placeholder="Category (e.g., Chest, Waist, Height)"
                    placeholderTextColor={Palette.mutedText}
                    value={category}
                    onChangeText={setCategory}
                    style={styles.input}
                  />
                  <TextInput
                    keyboardType="decimal-pad"
                    placeholder="Value (e.g., 96.5)"
                    placeholderTextColor={Palette.mutedText}
                    value={valueText}
                    onChangeText={setValueText}
                    style={styles.input}
                  />
                </View>

                <Text style={styles.label}>Unit</Text>
                <View style={styles.chipRow}>
                  {UNITS.map((u) => {
                    const active = u === unit;
                    return (
                      <Pressable
                        key={u}
                        onPress={() => setUnit(u)}
                        style={[styles.chip, active && styles.chipActive]}>
                        <Text style={[styles.chipText, active && styles.chipTextActive]}>{u}</Text>
                      </Pressable>
                    );
                  })}
                </View>

                <View style={styles.buttonRow}>
                  <Pressable
                    disabled={saving}
                    onPress={() => void handleSave()}
                    style={styles.primaryButton}>
                    <Text style={styles.primaryButtonLabel}>
                      {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Add Measurement'}
                    </Text>
                  </Pressable>
                  {editingId ? (
                    <Pressable onPress={resetForm} style={styles.outlineButton}>
                      <Text style={styles.outlineButtonLabel}>Cancel Edit</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            ) : null}

            {/* Measurements List */}
            {selectedMemberId ? (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Saved measurements ({measurements.length})</Text>
                {loading ? (
                  <ActivityIndicator color={Palette.teal} />
                ) : measurements.length === 0 ? (
                  <Text style={styles.helperText}>No measurements recorded for this member yet.</Text>
                ) : (
                  measurements.map((item) => (
                    <View key={item.id} style={styles.itemCard}>
                      <View>
                        <Text style={styles.itemTitle}>{item.category}</Text>
                        <Text style={styles.itemValue}>
                          {item.measurementValue} {item.unit}
                        </Text>
                      </View>
                      {confirmDeleteId === item.id ? (
                        <View style={styles.confirmRow}>
                          <Text style={styles.confirmText}>Delete {item.category}?</Text>
                          <Pressable
                            onPress={() => void handleConfirmDelete(item.id)}
                            style={styles.coralButton}>
                            <Text style={styles.coralButtonLabel}>Confirm</Text>
                          </Pressable>
                          <Pressable
                            onPress={() => setConfirmDeleteId(null)}
                            style={styles.outlineButton}>
                            <Text style={styles.outlineButtonLabel}>Cancel</Text>
                          </Pressable>
                        </View>
                      ) : (
                        <View style={styles.buttonRow}>
                          <Pressable onPress={() => startEdit(item)} style={styles.outlineButton}>
                            <Text style={styles.outlineButtonLabel}>Edit</Text>
                          </Pressable>
                          <Pressable
                            onPress={() => setConfirmDeleteId(item.id)}
                            style={styles.coralButton}>
                            <Text style={styles.coralButtonLabel}>Delete</Text>
                          </Pressable>
                        </View>
                      )}
                    </View>
                  ))
                )}
              </View>
            ) : null}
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
  cardTitle: { color: Palette.deepNavy, fontFamily: Fonts.bold, fontSize: 20, fontWeight: '700' },
  label: { color: Palette.deepNavy, fontFamily: Fonts.bold, fontSize: 14, fontWeight: '700' },
  helperText: { color: Palette.mutedText, fontFamily: Fonts.regular, fontSize: 14 },
  formRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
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
    gap: Spacing.sm,
  },
  itemTitle: { color: Palette.deepNavy, fontFamily: Fonts.bold, fontSize: 16, fontWeight: '700' },
  itemValue: { color: Palette.tealDark, fontFamily: Fonts.semibold, fontSize: 15, fontWeight: '600' },
  buttonRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, alignItems: 'center' },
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
