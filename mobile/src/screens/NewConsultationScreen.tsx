import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Card } from '../components/CommonUI';
import { useLanguage } from '../context/LanguageContext';
import { resolveAssetUrl } from '../services/api';
import { mobileConsultationService } from '../services/farmerServices';
import { COLORS, RADIUS } from '../theme/colors';
import type {
  ConsultationPriority,
  ConsultationRequest,
  DiseaseScan,
  ExpertProfile,
  Language,
} from '../types';

type Props = NativeStackScreenProps<any, 'NewConsultation'>;

const CATEGORIES: ConsultationRequest['category'][] = [
  'Leaf Disease',
  'Pest Damage',
  'Soil & Irrigation',
  'Weather Stress',
  'General Crop Care',
];

export const NewConsultationScreen: React.FC<Props> = ({ route, navigation }) => {
  const { expertId: initialExpertId, scanId, scan } = (route.params || {}) as {
    expertId?: string;
    scanId?: string;
    scan?: DiseaseScan;
  };
  const { language } = useLanguage();

  const [experts, setExperts] = useState<ExpertProfile[]>([]);
  const [selectedExpertId, setSelectedExpertId] = useState(initialExpertId || '');
  const [subject, setSubject] = useState(
    scan ? `Follow-up on ${scan.disease} (${scan.id})` : ''
  );
  const [description, setDescription] = useState('');
  const [cropType, setCropType] = useState('Melon');
  const [category, setCategory] =
    useState<ConsultationRequest['category']>('Leaf Disease');
  const [priority, setPriority] = useState<ConsultationPriority>('Medium');
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(language);
  const [images, setImages] = useState<string[]>(scan ? [scan.imageUrl] : []);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    mobileConsultationService.getExperts().then(setExperts).catch(() => {});
  }, []);

  const handleAddImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!res.canceled && res.assets[0]) {
      try {
        const uploadedUrl = await mobileConsultationService.uploadImage(
          res.assets[0].uri,
          res.assets[0].fileName || 'crop.jpg',
          res.assets[0].mimeType || 'image/jpeg'
        );
        setImages((prev) => [...prev, uploadedUrl].slice(0, 4));
      } catch (err) {
        Alert.alert('Upload Failed', err instanceof Error ? err.message : 'Unable to upload photo');
      }
    }
  };

  const handleSubmit = async () => {
    if (subject.trim().length < 5 || description.trim().length < 10) {
      Alert.alert('Missing Details', 'Please enter a clear subject and crop problem description.');
      return;
    }
    setSubmitting(true);
    try {
      const created = await mobileConsultationService.createRequest({
        subject: subject.trim(),
        description: description.trim(),
        cropType,
        category,
        preferredLanguage,
        images,
        expertId: selectedExpertId || undefined,
        priority,
        linkedScanId: scanId,
        linkedScanSummary: scan
          ? `Possible ${scan.disease} (${scan.confidence.toFixed(1)}% confidence)`
          : undefined,
      });
      navigation.replace('ConsultationDetails', { requestId: created.id });
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to submit consultation');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Card style={{ gap: 12 }}>
        <Text style={styles.title}>New Expert Consultation</Text>

        {scan ? (
          <View style={styles.scanBanner}>
            <Text style={styles.scanBannerTitle}>Attached Scan: {scan.id}</Text>
            <Text style={styles.scanBannerSub}>
              {scan.disease} ({scan.confidence.toFixed(1)}%)
            </Text>
          </View>
        ) : null}

        <View style={styles.field}>
          <Text style={styles.label}>Subject *</Text>
          <TextInput
            value={subject}
            onChangeText={setSubject}
            placeholder="e.g., Yellow angular patches on melon leaves"
            style={styles.input}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Crop Type</Text>
          <TextInput value={cropType} onChangeText={setCropType} style={styles.input} />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
            {CATEGORIES.map((c) => (
              <TouchableOpacity
                key={c}
                onPress={() => setCategory(c)}
                style={[styles.pill, category === c && styles.pillActive]}
              >
                <Text style={[styles.pillText, category === c && styles.pillTextActive]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Priority</Text>
          <View style={styles.rowGap}>
            {(['Low', 'Medium', 'High'] as ConsultationPriority[]).map((p) => (
              <TouchableOpacity
                key={p}
                onPress={() => setPriority(p)}
                style={[styles.chipBtn, priority === p && styles.pillActive]}
              >
                <Text style={[styles.pillText, priority === p && styles.pillTextActive]}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Select Expert (Optional)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
            <TouchableOpacity
              onPress={() => setSelectedExpertId('')}
              style={[styles.pill, selectedExpertId === '' && styles.pillActive]}
            >
              <Text style={[styles.pillText, selectedExpertId === '' && styles.pillTextActive]}>
                Auto-assign
              </Text>
            </TouchableOpacity>
            {experts.map((e) => (
              <TouchableOpacity
                key={e.id}
                onPress={() => setSelectedExpertId(e.id)}
                style={[styles.pill, selectedExpertId === e.id && styles.pillActive]}
              >
                <Text
                  style={[styles.pillText, selectedExpertId === e.id && styles.pillTextActive]}
                >
                  {e.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Response Language</Text>
          <View style={styles.rowGap}>
            <TouchableOpacity
              onPress={() => setPreferredLanguage('en')}
              style={[styles.chipBtn, preferredLanguage === 'en' && styles.pillActive]}
            >
              <Text style={[styles.pillText, preferredLanguage === 'en' && styles.pillTextActive]}>
                English
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setPreferredLanguage('ur')}
              style={[styles.chipBtn, preferredLanguage === 'ur' && styles.pillActive]}
            >
              <Text style={[styles.pillText, preferredLanguage === 'ur' && styles.pillTextActive]}>
                اردو (Urdu)
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Problem Description *</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            placeholder="Describe symptoms, affected block, irrigation & weather..."
            style={[styles.input, { minHeight: 96, textAlignVertical: 'top' }]}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Crop Photos ({images.length}/4)</Text>
          <View style={styles.imgRow}>
            {images.map((uri, i) => (
              <Image key={i} source={{ uri: resolveAssetUrl(uri) }} style={styles.thumb} />
            ))}
            {images.length < 4 ? (
              <TouchableOpacity style={styles.addImgBtn} onPress={() => void handleAddImage()}>
                <Ionicons name="add" size={24} color={COLORS.primary} />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        <TouchableOpacity
          style={styles.primaryBtn}
          disabled={submitting}
          onPress={() => void handleSubmit()}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryBtnText}>Submit Consultation Request</Text>
          )}
        </TouchableOpacity>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 18, fontWeight: '800', color: COLORS.textMain },
  scanBanner: {
    backgroundColor: COLORS.emeraldSoft,
    borderColor: COLORS.emeraldBorder,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: 10,
  },
  scanBannerTitle: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  scanBannerSub: { fontSize: 11, color: COLORS.textMuted },
  field: { gap: 6 },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textMain },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    color: COLORS.textMain,
  },
  pills: { gap: 8 },
  pill: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: COLORS.background,
  },
  pillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  pillTextActive: { color: '#FFFFFF' },
  rowGap: { flexDirection: 'row', gap: 8 },
  chipBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 9,
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  imgRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  thumb: { width: 68, height: 68, borderRadius: 10, backgroundColor: '#0F172A' },
  addImgBtn: {
    width: 68,
    height: 68,
    borderRadius: 10,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});
