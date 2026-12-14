import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { BrandLogo, Card } from '../components/CommonUI';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { COLORS, RADIUS } from '../theme/colors';
import type { Language } from '../types';

type Props = NativeStackScreenProps<any, 'Register'>;

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const { register, isLoading } = useAuth();
  const { language, setLanguage, isRtl, t } = useLanguage();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+92 300 ');
  const [location, setLocation] = useState('Multan, Punjab');
  const [farmName, setFarmName] = useState('');
  const [melonVariety, setMelonVariety] = useState('Cantaloupe / Muskmelon');
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(language);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async () => {
    setError(null);
    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        location: location.trim(),
        preferredLanguage,
        password,
        farmName: farmName.trim() || undefined,
        melonVariety: melonVariety.trim() || undefined,
      });
      await setLanguage(preferredLanguage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <BrandLogo subtitle={t('tagline')} />

        <Card style={styles.card}>
          <Text style={[styles.title, isRtl && styles.rtlText]}>{t('registerTitle')}</Text>
          <Text style={[styles.sub, isRtl && styles.rtlText]}>
            {language === 'ur'
              ? 'فصل ڈاکٹر پر اپنا کسان اکاؤنٹ بنائیں'
              : 'Join FasalDoctor to screen melon leaves & consult experts'}
          </Text>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.field}>
            <Text style={styles.label}>Full Name *</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              style={styles.input}
              placeholder="Ahmed Raza"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Email *</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
              placeholder="farmer@example.com"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Phone Number *</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              style={styles.input}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Farm Location *</Text>
            <TextInput
              value={location}
              onChangeText={setLocation}
              style={styles.input}
              placeholder="Multan, Punjab"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Farm Name (Optional)</Text>
            <TextInput
              value={farmName}
              onChangeText={setFarmName}
              style={styles.input}
              placeholder="Green Crescent Melon Farm"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Melon Variety</Text>
            <TextInput
              value={melonVariety}
              onChangeText={setMelonVariety}
              style={styles.input}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Preferred Language</Text>
            <View style={styles.langRow}>
              <TouchableOpacity
                onPress={() => setPreferredLanguage('en')}
                style={[styles.langChip, preferredLanguage === 'en' && styles.langChipActive]}
              >
                <Text
                  style={[
                    styles.langChipText,
                    preferredLanguage === 'en' && styles.langChipTextActive,
                  ]}
                >
                  English
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setPreferredLanguage('ur')}
                style={[styles.langChip, preferredLanguage === 'ur' && styles.langChipActive]}
              >
                <Text
                  style={[
                    styles.langChipText,
                    preferredLanguage === 'ur' && styles.langChipTextActive,
                  ]}
                >
                  اردو (Urdu)
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password *</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              style={styles.input}
              placeholder="Min 6 characters"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Confirm Password *</Text>
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              style={styles.input}
              placeholder="Re-enter password"
            />
          </View>

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => void handleRegister()}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryBtnText}>{t('createAccount')}</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.linkBtn}>
            <Text style={styles.linkText}>Already have an account? Sign In</Text>
          </TouchableOpacity>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 20, gap: 16 },
  card: { padding: 20, gap: 12 },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.textMain },
  sub: { fontSize: 12, color: COLORS.textMuted, marginTop: -6 },
  rtlText: { textAlign: 'right' },
  errorBox: {
    backgroundColor: COLORS.redSoft,
    borderColor: COLORS.redBorder,
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    padding: 10,
  },
  errorText: { color: COLORS.danger, fontSize: 12, fontWeight: '600' },
  field: { gap: 5 },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textMain },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textMain,
  },
  langRow: { flexDirection: 'row', gap: 10 },
  langChip: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 10,
    alignItems: 'center',
  },
  langChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  langChipText: { fontSize: 13, fontWeight: '700', color: COLORS.textMain },
  langChipTextActive: { color: '#FFFFFF' },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  linkBtn: { alignItems: 'center', paddingTop: 4 },
  linkText: { color: COLORS.primary, fontSize: 13, fontWeight: '700' },
});
