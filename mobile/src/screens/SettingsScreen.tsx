import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Card } from '../components/CommonUI';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { API_BASE_URL } from '../services/api';
import { COLORS, RADIUS } from '../theme/colors';

export const SettingsScreen: React.FC = () => {
  const { changePassword, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const [weatherAlerts, setWeatherAlerts] = useState(true);
  const [expertAlerts, setExpertAlerts] = useState(true);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  const handlePasswordUpdate = async () => {
    if (newPw.length < 6 || newPw !== confirmPw) {
      Alert.alert('Invalid Password', 'Ensure new passwords match and have at least 6 characters.');
      return;
    }
    try {
      await changePassword(currentPw, newPw);
      setCurrentPw('');
      setNewPw('');
      setConfirmPw('');
      Alert.alert('Success', 'Your password has been updated.');
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Unable to update password');
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Card style={{ gap: 10 }}>
        <Text style={styles.secTitle}>{t('languageLabel')}</Text>
        <View style={styles.rowGap}>
          <TouchableOpacity
            onPress={() => void setLanguage('en')}
            style={[styles.chip, language === 'en' && styles.chipActive]}
          >
            <Text style={[styles.chipText, language === 'en' && styles.chipTextActive]}>
              English (LTR)
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => void setLanguage('ur')}
            style={[styles.chip, language === 'ur' && styles.chipActive]}
          >
            <Text style={[styles.chipText, language === 'ur' && styles.chipTextActive]}>
              اردو (RTL)
            </Text>
          </TouchableOpacity>
        </View>
      </Card>

      <Card style={{ gap: 10 }}>
        <Text style={styles.secTitle}>Notification Preferences</Text>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Weather fungal risk alerts</Text>
          <Switch
            value={weatherAlerts}
            onValueChange={setWeatherAlerts}
            trackColor={{ true: COLORS.primary }}
          />
        </View>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Expert consultation responses</Text>
          <Switch
            value={expertAlerts}
            onValueChange={setExpertAlerts}
            trackColor={{ true: COLORS.primary }}
          />
        </View>
      </Card>

      <Card style={{ gap: 10 }}>
        <Text style={styles.secTitle}>Change Password</Text>
        <TextInput
          value={currentPw}
          onChangeText={setCurrentPw}
          secureTextEntry
          placeholder="Current password"
          style={styles.input}
        />
        <TextInput
          value={newPw}
          onChangeText={setNewPw}
          secureTextEntry
          placeholder="New password"
          style={styles.input}
        />
        <TextInput
          value={confirmPw}
          onChangeText={setConfirmPw}
          secureTextEntry
          placeholder="Confirm new password"
          style={styles.input}
        />
        <TouchableOpacity style={styles.outlineBtn} onPress={() => void handlePasswordUpdate()}>
          <Text style={styles.outlineBtnText}>Update Password</Text>
        </TouchableOpacity>
      </Card>

      <Card style={{ gap: 6 }}>
        <Text style={styles.secTitle}>Shared Backend Endpoint</Text>
        <Text style={styles.muted}>{API_BASE_URL}</Text>
      </Card>

      <TouchableOpacity style={styles.logoutBtn} onPress={() => void logout()}>
        <Text style={styles.logoutText}>{t('logout')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  secTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textMain },
  rowGap: { flexDirection: 'row', gap: 10 },
  chip: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 11,
    alignItems: 'center',
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 13, fontWeight: '700', color: COLORS.textMain },
  chipTextActive: { color: '#FFFFFF' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  switchLabel: { fontSize: 13.5, color: COLORS.textMain, fontWeight: '600' },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
  },
  outlineBtn: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 11,
    alignItems: 'center',
  },
  outlineBtnText: { color: COLORS.primary, fontWeight: '800', fontSize: 13 },
  muted: { fontSize: 12, color: COLORS.textMuted },
  logoutBtn: {
    backgroundColor: COLORS.redSoft,
    borderWidth: 1,
    borderColor: COLORS.redBorder,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  logoutText: { color: COLORS.danger, fontSize: 14, fontWeight: '800' },
});
