import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Card, EmptyBox, LoadingBox, StatusBadge } from '../components/CommonUI';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { DISEASE_PROFILES } from '../data/constants';
import { mobileDiseaseService } from '../services/farmerServices';
import { COLORS, RADIUS } from '../theme/colors';
import type { DiseaseScan } from '../types';

const DISEASES = ['ALL', 'Healthy Leaf', 'Powdery Mildew', 'Downy Mildew', 'Anthracnose'];

export const ScanHistoryScreen: React.FC = () => {
  const { user } = useAuth();
  const { language } = useLanguage();
  const navigation = useNavigation<any>();
  const [scans, setScans] = useState<DiseaseScan[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [diseaseFilter, setDiseaseFilter] = useState('ALL');

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      setLoading(true);
      mobileDiseaseService
        .getHistory(user.id)
        .then(setScans)
        .catch(() => {})
        .finally(() => setLoading(false));
    }, [user])
  );

  const filtered = useMemo(() => {
    return scans.filter((s) => {
      if (diseaseFilter !== 'ALL' && s.disease !== diseaseFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          s.disease.toLowerCase().includes(q) ||
          s.location.toLowerCase().includes(q) ||
          s.id.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [scans, diseaseFilter, query]);

  if (loading) return <LoadingBox label="Loading scan history..." />;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search by disease, block, or scan ID..."
        placeholderTextColor={COLORS.textMuted}
        style={styles.search}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
        {DISEASES.map((d) => (
          <TouchableOpacity
            key={d}
            onPress={() => setDiseaseFilter(d)}
            style={[styles.pill, diseaseFilter === d && styles.pillActive]}
          >
            <Text style={[styles.pillText, diseaseFilter === d && styles.pillTextActive]}>
              {d === 'ALL' ? 'All' : d}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {filtered.length === 0 ? (
        <EmptyBox
          title="No matching scan records"
          description="Run a melon leaf scan to populate your history."
          actionLabel="Scan a Leaf"
          onAction={() => navigation.navigate('ScanTab')}
        />
      ) : (
        filtered.map((scan) => {
          const profile = DISEASE_PROFILES[scan.disease];
          return (
            <TouchableOpacity
              key={scan.id}
              onPress={() => navigation.navigate('ScanResults', { scanId: scan.id, initialScan: scan })}
            >
              <Card style={styles.rowCard}>
                <Image source={{ uri: scan.imageUrl }} style={styles.thumb} />
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={styles.rowTop}>
                    <Text style={styles.title}>{profile?.name[language] ?? scan.disease}</Text>
                    <Text style={styles.conf}>{scan.confidence.toFixed(1)}%</Text>
                  </View>
                  <Text style={styles.meta}>
                    {scan.location} • {new Date(scan.scannedAt).toLocaleDateString()}
                  </Text>
                  <StatusBadge label={scan.status} />
                </View>
              </Card>
            </TouchableOpacity>
          );
        })
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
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
  pills: { gap: 8, paddingVertical: 2 },
  pill: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 99,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  pillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  pillTextActive: { color: '#FFFFFF' },
  rowCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumb: { width: 68, height: 68, borderRadius: 12, backgroundColor: '#0F172A' },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 14, fontWeight: '800', color: COLORS.textMain },
  conf: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  meta: { fontSize: 11, color: COLORS.textMuted },
});
