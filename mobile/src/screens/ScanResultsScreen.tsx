import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Card, EmptyBox, LoadingBox, StatusBadge } from '../components/CommonUI';
import { useLanguage } from '../context/LanguageContext';
import { DISEASE_PROFILES } from '../data/constants';
import { mobileDiseaseService } from '../services/farmerServices';
import { COLORS, RADIUS } from '../theme/colors';
import type { DiseaseScan } from '../types';

type Props = NativeStackScreenProps<any, 'ScanResults'>;

export const ScanResultsScreen: React.FC<Props> = ({ route, navigation }) => {
  const { scanId, initialScan } = (route.params || {}) as {
    scanId: string;
    initialScan?: DiseaseScan;
  };
  const { language, isRtl } = useLanguage();
  const [scan, setScan] = useState<DiseaseScan | null>(initialScan ?? null);
  const [loading, setLoading] = useState(!initialScan);

  useEffect(() => {
    if (!scanId) return;
    mobileDiseaseService
      .getById(scanId)
      .then(setScan)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [scanId]);

  if (loading) return <LoadingBox label="Loading scan report..." />;
  if (!scan) {
    return (
      <View style={styles.root}>
        <EmptyBox
          title="Scan record not found"
          description="Run a new melon leaf scan to view results."
          actionLabel="Scan Leaf"
          onAction={() => navigation.goBack()}
        />
      </View>
    );
  }

  const profile = DISEASE_PROFILES[scan.disease] ?? DISEASE_PROFILES['Powdery Mildew'];
  const barColor =
    scan.severity === 'healthy'
      ? COLORS.secondary
      : scan.severity === 'moderate'
      ? COLORS.warning
      : COLORS.danger;

  const handleShareReport = async () => {
    await Share.share({
      title: `FasalDoctor Report ${scan.id}`,
      message: `FasalDoctor Leaf Report (${scan.id})\nClassification: ${profile.name[language]}\nConfidence: ${scan.confidence.toFixed(1)}%\nStatus: ${scan.status}\nLocation: ${scan.location}\nNote: Screening guidance only; verify treatments with an agronomist.`,
    });
  };

  const handleSave = async () => {
    const saved = await mobileDiseaseService.saveToHistory(scan.id);
    setScan(saved);
    Alert.alert('Saved', `Scan ${scan.id} is saved in your history.`);
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Card style={styles.warnCard}>
        <Ionicons name="shield-outline" size={20} color={COLORS.warning} />
        <Text style={styles.warnText}>
          {scan.isMockPrediction
            ? 'Possible Prediction (Unconfigured Model Fallback) — Verify with a local agricultural expert before applying treatments.'
            : 'AI Screening Prediction — Verify chemical treatments with a qualified agronomist.'}
        </Text>
      </Card>

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <Image source={{ uri: scan.imageUrl }} style={styles.heroImg} resizeMode="contain" />
        <View style={styles.summaryBody}>
          <View style={styles.topMeta}>
            <Text style={styles.scanId}>{scan.id}</Text>
            <StatusBadge label={scan.status} />
          </View>
          <Text style={[styles.diseaseTitle, isRtl && styles.rtlText]}>
            {profile.name[language]}
          </Text>
          <Text style={[styles.desc, isRtl && styles.rtlText]}>
            {profile.description[language]}
          </Text>

          <View style={styles.confBox}>
            <View style={styles.confRow}>
              <Text style={styles.confLabel}>Confidence Score</Text>
              <Text style={styles.confVal}>{scan.confidence.toFixed(1)}%</Text>
            </View>
            <View style={styles.barBg}>
              <View
                style={[
                  styles.barFill,
                  { width: `${Math.min(100, scan.confidence)}%`, backgroundColor: barColor },
                ]}
              />
            </View>
            {scan.modelEngine ? (
              <Text style={styles.engineNote}>Engine: {scan.modelEngine}</Text>
            ) : null}
          </View>

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() =>
                navigation.navigate('ExpertsTab', {
                  screen: 'NewConsultation',
                  params: { scanId: scan.id, scan },
                })
              }
            >
              <Ionicons name="medkit-outline" size={16} color="#FFFFFF" />
              <Text style={styles.primaryBtnText}>Ask Expert</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.outlineBtn} onPress={() => void handleShareReport()}>
              <Ionicons name="share-outline" size={16} color={COLORS.primary} />
              <Text style={styles.outlineBtnText}>Share</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.outlineBtn} onPress={() => void handleSave()}>
              <Ionicons name="bookmark-outline" size={16} color={COLORS.primary} />
              <Text style={styles.outlineBtnText}>
                {scan.savedToHistory ? 'Saved' : 'Save'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Card>

      {[
        { title: 'Common Symptoms', items: profile.symptoms[language], icon: 'alert-circle-outline', color: COLORS.warning },
        { title: 'Prevention Measures', items: profile.prevention[language], icon: 'checkmark-circle-outline', color: COLORS.secondary },
        { title: 'Treatment Guidance', items: profile.treatment[language], icon: 'medical-outline', color: COLORS.primary },
        { title: 'Next Steps', items: profile.nextSteps[language], icon: 'arrow-forward-circle-outline', color: COLORS.primary },
      ].map((section) => (
        <Card key={section.title} style={{ gap: 8 }}>
          <Text style={[styles.secTitle, isRtl && styles.rtlText]}>{section.title}</Text>
          {section.items.map((item, idx) => (
            <View key={idx} style={styles.bulletRow}>
              <Ionicons name={section.icon as any} size={16} color={section.color} />
              <Text style={[styles.bulletText, isRtl && styles.rtlText]}>{item}</Text>
            </View>
          ))}
        </Card>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  warnCard: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: COLORS.amberSoft,
    borderColor: COLORS.amberBorder,
  },
  warnText: { flex: 1, fontSize: 12, color: '#78350F', fontWeight: '600', lineHeight: 17 },
  heroImg: { width: '100%', height: 220, backgroundColor: '#0F172A' },
  summaryBody: { padding: 16, gap: 10 },
  topMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  scanId: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  diseaseTitle: { fontSize: 22, fontWeight: '800', color: COLORS.textMain },
  desc: { fontSize: 13, color: COLORS.textMuted, lineHeight: 19 },
  rtlText: { textAlign: 'right' },
  confBox: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: 12,
    gap: 6,
  },
  confRow: { flexDirection: 'row', justifyContent: 'space-between' },
  confLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textMain },
  confVal: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
  barBg: { height: 10, backgroundColor: '#E2E8F0', borderRadius: 99, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 99 },
  engineNote: { fontSize: 10, color: COLORS.textMuted },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  primaryBtn: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 11,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  outlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 11,
  },
  outlineBtnText: { color: COLORS.primary, fontSize: 12, fontWeight: '700' },
  secTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textMain },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  bulletText: { flex: 1, fontSize: 13, color: COLORS.textMuted, lineHeight: 19 },
});
