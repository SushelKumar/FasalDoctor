import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Card, EmptyBox, LoadingBox, StatusBadge } from '../components/CommonUI';
import { useLanguage } from '../context/LanguageContext';
import { mobileConsultationService } from '../services/farmerServices';
import { COLORS, RADIUS } from '../theme/colors';
import type { ExpertProfile } from '../types';

export const ExpertsScreen: React.FC = () => {
  const { language, t } = useLanguage();
  const navigation = useNavigation<any>();
  const [experts, setExperts] = useState<ExpertProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useFocusEffect(
    useCallback(() => {
      mobileConsultationService
        .getExperts()
        .then(setExperts)
        .catch(() => {})
        .finally(() => setLoading(false));
    }, [])
  );

  const filtered = useMemo(() => {
    if (!query.trim()) return experts;
    const q = query.toLowerCase();
    return experts.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.specialization.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q)
    );
  }, [experts, query]);

  if (loading) return <LoadingBox label="Loading agricultural experts..." />;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <View style={styles.topBtns}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => navigation.navigate('NewConsultation')}
        >
          <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
          <Text style={styles.primaryBtnText}>{t('newConsultation')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.outlineBtn}
          onPress={() => navigation.navigate('SupportRequests')}
        >
          <Ionicons name="clipboard-outline" size={18} color={COLORS.primary} />
          <Text style={styles.outlineBtnText}>{t('supportRequests')}</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search expert by name, specialty, or city..."
        placeholderTextColor={COLORS.textMuted}
        style={styles.search}
      />

      {filtered.length === 0 ? (
        <EmptyBox
          title="No agricultural experts match"
          description="Try clearing your search filter."
        />
      ) : (
        filtered.map((exp) => (
          <Card key={exp.id} style={{ gap: 10 }}>
            <View style={styles.cardTop}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {exp.name
                    .split(' ')
                    .slice(0, 2)
                    .map((p) => p[0])
                    .join('')}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{exp.name}</Text>
                <Text style={styles.spec}>{exp.specialization}</Text>
                <Text style={styles.qual}>{exp.qualifications}</Text>
              </View>
              <StatusBadge label={exp.availability} />
            </View>

            <Text style={styles.bio}>{exp.bio[language]}</Text>

            <View style={styles.metaRow}>
              <Text style={styles.metaText}>
                {exp.location} • {exp.experienceYears} yrs • {exp.languages.join(', ')}
              </Text>
              <TouchableOpacity
                style={styles.consultBtn}
                onPress={() =>
                  navigation.navigate('NewConsultation', { expertId: exp.id })
                }
              >
                <Text style={styles.consultBtnText}>Consult</Text>
              </TouchableOpacity>
            </View>
          </Card>
        ))
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  topBtns: { flexDirection: 'row', gap: 10 },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  outlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
  },
  outlineBtnText: { color: COLORS.primary, fontSize: 13, fontWeight: '800' },
  search: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.textMain,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  name: { fontSize: 15, fontWeight: '800', color: COLORS.textMain },
  spec: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  qual: { fontSize: 11, color: COLORS.textMuted },
  bio: { fontSize: 12.5, color: COLORS.textMuted, lineHeight: 18 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 10,
    gap: 8,
  },
  metaText: { flex: 1, fontSize: 11, color: COLORS.textMuted },
  consultBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
  },
  consultBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
});
