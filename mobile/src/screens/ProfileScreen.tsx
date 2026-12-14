import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Card } from '../components/CommonUI';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { COLORS, RADIUS } from '../theme/colors';
import type { Language } from '../types';

export const ProfileScreen: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const { setLanguage } = useLanguage();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [location, setLocation] = useState(user?.location || '');
  const [farmName, setFarmName] = useState(user?.farmName || '');
  const [farmSizeAcres, setFarmSizeAcres] = useState(String(user?.farmSizeAcres ?? '5'));
  const [melonVariety, setMelonVariety] = useState(user?.melonVariety || '');
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(
    user?.preferredLanguage || 'en'
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        location: location.trim(),
        farmName: farmName.trim(),
        farmSizeAcres: Number(farmSizeAcres) || 0,
        melonVariety: melonVariety.trim(),
        preferredLanguage,
      });
      await setLanguage(preferredLanguage);
      Alert.alert('Saved', 'Your farmer profile has been updated in PostgreSQL.');
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Unable to save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Card style={{ gap: 12 }}>
        <View style={styles.avatarHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(user?.name || 'F').slice(0, 2).toUpperCase()}</Text>
          </View>
          <View>
            <Text style={styles.nameTitle}>{user?.name}</Text>
            <Text style={styles.emailSub}>{user?.email}</Text>
          </View>
        </View>

        {[
          { label: 'Full Name', value: name, set: setName },
          { label: 'Phone Number', value: phone, set: setPhone },
          { label: 'Farm Location', value: location, set: setLocation },
          { label: 'Farm Name', value: farmName, set: setFarmName },
          { label: 'Farm Size (Acres)', value: farmSizeAcres, set: setFarmSizeAcres },
          { label: 'Primary Melon Variety', value: melonVariety, set: setMelonVariety },
        ].map((f) => (
          <View key={f.label} style={styles.field}>
            <Text style={styles.label}>{f.label}</Text>
            <TextInput value={f.value} onChangeText={f.set} style={styles.input} />
          </View>
        ))}

        <View style={styles.field}>
          <Text style={styles.label}>Preferred Language</Text>
          <View style={styles.rowGap}>
            <TouchableOpacity
              onPress={() => setPreferredLanguage('en')}
              style={[styles.chip, preferredLanguage === 'en' && styles.chipActive]}
            >
              <Text style={[styles.chipText, preferredLanguage === 'en' && styles.chipTextActive]}>
                English
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setPreferredLanguage('ur')}
              style={[styles.chip, preferredLanguage === 'ur' && styles.chipActive]}
            >
              <Text style={[styles.chipText, preferredLanguage === 'ur' && styles.chipTextActive]}>
                اردو (Urdu)
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.primaryBtn}
          disabled={saving}
          onPress={() => void handleSave()}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryBtnText}>Save Profile Changes</Text>
          )}
        </TouchableOpacity>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 32 },
  avatarHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  nameTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textMain },
  emailSub: { fontSize: 12, color: COLORS.textMuted },
  field: { gap: 5 },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textMain },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
  },
  rowGap: { flexDirection: 'row', gap: 8 },
  chip: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 10,
    alignItems: 'center',
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '700', color: COLORS.textMain },
  chipTextActive: { color: '#FFFFFF' },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});
