import { Ionicons } from '@expo/vector-icons';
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

type Props = NativeStackScreenProps<any, 'Login'>;

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const { login, loginAsDemoFarmer, isLoading } = useAuth();
  const { language, isRtl, setLanguage, t } = useLanguage();

  const [email, setEmail] = useState('ahmed.farmer@fasaldoctor.demo');
  const [password, setPassword] = useState('demo1234');
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setError(null);
    if (!email.trim() || password.length < 6) {
      setError(
        language === 'ur'
          ? 'براہ کرم درست ای میل اور کم از کم 6 حروف کا پاس ورڈ درج کریں۔'
          : 'Please enter a valid email and a password of at least 6 characters.'
      );
      return;
    }
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    }
  };

  const handleDemo = async () => {
    setError(null);
    try {
      await loginAsDemoFarmer();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to backend');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.topRow}>
          <BrandLogo subtitle={t('tagline')} />
          <View style={styles.langSwitch}>
            <TouchableOpacity
              onPress={() => void setLanguage('en')}
              style={[styles.langBtn, language === 'en' && styles.langBtnActive]}
            >
              <Text style={[styles.langText, language === 'en' && styles.langTextActive]}>EN</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => void setLanguage('ur')}
              style={[styles.langBtn, language === 'ur' && styles.langBtnActive]}
            >
              <Text style={[styles.langText, language === 'ur' && styles.langTextActive]}>اردو</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Card style={styles.card}>
          <Text style={[styles.title, isRtl && styles.rtlText]}>{t('loginTitle')}</Text>
          <Text style={[styles.sub, isRtl && styles.rtlText]}>{t('loginSub')}</Text>

          <TouchableOpacity
            style={styles.demoBox}
            onPress={() => void handleDemo()}
            disabled={isLoading}
          >
            <Ionicons name="sparkles" size={16} color={COLORS.primary} />
            <Text style={styles.demoText}>{t('demoFarmer')}</Text>
          </TouchableOpacity>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.field}>
            <Text style={[styles.label, isRtl && styles.rtlText]}>{t('email')}</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              style={[styles.input, isRtl && styles.rtlText]}
              placeholder="ahmed.farmer@fasaldoctor.demo"
              placeholderTextColor={COLORS.textMuted}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, isRtl && styles.rtlText]}>{t('password')}</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              style={[styles.input, isRtl && styles.rtlText]}
              placeholder="••••••••"
              placeholderTextColor={COLORS.textMuted}
            />
          </View>

          <TouchableOpacity
            style={[styles.primaryBtn, isLoading && styles.disabled]}
            onPress={() => void handleLogin()}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryBtnText}>{t('signIn')}</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate('Register')}
            style={styles.linkBtn}
          >
            <Text style={styles.linkText}>
              {language === 'ur'
                ? 'نئے صارف ہیں؟ کسان اکاؤنٹ بنائیں'
                : 'New to FasalDoctor? Create a Farmer Account'}
            </Text>
          </TouchableOpacity>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 20, gap: 18 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  langSwitch: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 3,
  },
  langBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 9 },
  langBtnActive: { backgroundColor: COLORS.primary },
  langText: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  langTextActive: { color: '#FFFFFF' },
  card: { padding: 22, gap: 14 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.textMain },
  sub: { fontSize: 13, color: COLORS.textMuted, marginTop: -8 },
  rtlText: { textAlign: 'right' },
  demoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.emeraldSoft,
    borderColor: COLORS.emeraldBorder,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingVertical: 11,
  },
  demoText: { color: COLORS.primary, fontWeight: '700', fontSize: 13 },
  errorBox: {
    backgroundColor: COLORS.redSoft,
    borderColor: COLORS.redBorder,
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    padding: 10,
  },
  errorText: { color: COLORS.danger, fontSize: 12, fontWeight: '600' },
  field: { gap: 6 },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textMain },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.textMain,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  disabled: { opacity: 0.6 },
  linkBtn: { alignItems: 'center', paddingTop: 6 },
  linkText: { color: COLORS.primary, fontSize: 13, fontWeight: '700' },
});
