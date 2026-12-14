import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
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
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { mobileDiseaseService } from '../services/farmerServices';
import { COLORS, RADIUS } from '../theme/colors';

export const DiseaseDetectionScreen: React.FC = () => {
  const { user } = useAuth();
  const { language, isRtl, t } = useLanguage();
  const navigation = useNavigation<any>();

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [fileName, setFileName] = useState('leaf.jpg');
  const [mimeType, setMimeType] = useState('image/jpeg');
  const [notes, setNotes] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pickFromGallery = async () => {
    setError(null);
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission Needed', 'Please allow photo library access to select a leaf photo.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.85,
    });
    if (!res.canceled && res.assets[0]) {
      const asset = res.assets[0];
      setImageUri(asset.uri);
      setFileName(asset.fileName || 'melon-leaf.jpg');
      setMimeType(asset.mimeType || 'image/jpeg');
    }
  };

  const captureFromCamera = async () => {
    setError(null);
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission Needed', 'Please allow camera access to capture a leaf photo.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.85,
    });
    if (!res.canceled && res.assets[0]) {
      const asset = res.assets[0];
      setImageUri(asset.uri);
      setFileName(asset.fileName || `camera-${Date.now()}.jpg`);
      setMimeType(asset.mimeType || 'image/jpeg');
    }
  };

  const handleAnalyze = async () => {
    if (!imageUri || !user) {
      setError('Please capture or choose a melon leaf photograph first.');
      return;
    }
    setError(null);
    setAnalyzing(true);
    try {
      const result = await mobileDiseaseService.predictDisease({
        imageUri,
        fileName,
        mimeType,
        farmerId: user.id,
        location: user.location || 'Multan, Punjab',
        notes: notes.trim() || undefined,
      });
      navigation.navigate('ScanResults', { scanId: result.id, initialScan: result });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze leaf image');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Card>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, isRtl && styles.rtlText]}>
              {language === 'ur' ? 'خربوزے کی بیماری کی تشخیص' : 'Melon Disease Detection'}
            </Text>
            <Text style={[styles.sub, isRtl && styles.rtlText]}>
              {language === 'ur'
                ? 'پتے کی واضح تصویر لیں یا گیلری سے اپ لوڈ کریں۔'
                : 'Capture or upload a clear melon leaf photo for AI screening.'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.historyChip}
            onPress={() => navigation.navigate('ScanHistory')}
          >
            <Ionicons name="time-outline" size={16} color={COLORS.primary} />
            <Text style={styles.historyChipText}>{t('scanHistory')}</Text>
          </TouchableOpacity>
        </View>

        {imageUri ? (
          <View style={styles.previewWrap}>
            <Image source={{ uri: imageUri }} style={styles.previewImg} resizeMode="contain" />
            <TouchableOpacity style={styles.clearBtn} onPress={() => setImageUri(null)}>
              <Ionicons name="close-circle" size={24} color={COLORS.danger} />
            </TouchableOpacity>
            {analyzing ? (
              <View style={styles.overlay}>
                <ActivityIndicator size="large" color={COLORS.accent} />
                <Text style={styles.overlayTitle}>Analyzing Melon Leaf...</Text>
                <Text style={styles.overlaySub}>Uploading & running classification</Text>
              </View>
            ) : null}
          </View>
        ) : (
          <View style={styles.dropBox}>
            <Ionicons name="leaf-outline" size={40} color={COLORS.primary} />
            <Text style={styles.dropTitle}>
              {language === 'ur' ? 'پتے کی تصویر منتخب کریں' : 'Select or Capture Leaf Photo'}
            </Text>
            <Text style={styles.dropSub}>
              {language === 'ur'
                ? 'دن کی قدرتی روشنی میں پتے کے قریب سے تصویر بنائیں'
                : 'Take a close, well-lit daylight photo of the affected leaf'}
            </Text>
          </View>
        )}

        <View style={styles.pickerRow}>
          <TouchableOpacity style={styles.secondaryBtn} onPress={() => void captureFromCamera()}>
            <Ionicons name="camera-outline" size={18} color={COLORS.primary} />
            <Text style={styles.secondaryBtnText}>{t('takePhoto')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryBtn} onPress={() => void pickFromGallery()}>
            <Ionicons name="images-outline" size={18} color={COLORS.primary} />
            <Text style={styles.secondaryBtnText}>{t('chooseGallery')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, isRtl && styles.rtlText]}>
            {language === 'ur' ? 'کھیت کا نوٹ (اختیاری)' : 'Field Notes (Optional)'}
          </Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="e.g., Block A lower leaf after morning irrigation"
            placeholderTextColor={COLORS.textMuted}
            style={[styles.input, isRtl && styles.rtlText]}
          />
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <TouchableOpacity
          style={[styles.primaryBtn, (!imageUri || analyzing) && styles.disabled]}
          disabled={!imageUri || analyzing}
          onPress={() => void handleAnalyze()}
        >
          <Ionicons name="scan-outline" size={18} color="#FFFFFF" />
          <Text style={styles.primaryBtnText}>{t('analyzeImage')}</Text>
        </TouchableOpacity>
      </Card>

      <Card style={styles.noticeCard}>
        <Ionicons name="information-circle-outline" size={20} color={COLORS.warning} />
        <Text style={styles.noticeText}>
          FasalDoctor screens for Powdery Mildew, Downy Mildew, Anthracnose, and Healthy Leaf. Always verify chemical treatments with an agricultural expert.
        </Text>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 14 },
  title: { fontSize: 19, fontWeight: '800', color: COLORS.textMain },
  sub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  rtlText: { textAlign: 'right' },
  historyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.emeraldSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  historyChipText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  dropBox: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.emeraldBorder,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.lg,
    paddingVertical: 36,
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 8,
  },
  dropTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textMain },
  dropSub: { fontSize: 12, color: COLORS.textMuted, textAlign: 'center' },
  previewWrap: {
    height: 240,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    backgroundColor: '#0F172A',
    position: 'relative',
  },
  previewImg: { width: '100%', height: '100%' },
  clearBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 99,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15,23,42,0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  overlayTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  overlaySub: { color: '#BBF7D0', fontSize: 12 },
  pickerRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 11,
    backgroundColor: COLORS.background,
  },
  secondaryBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  field: { marginTop: 14, gap: 6 },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textMain },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: COLORS.textMain,
    backgroundColor: COLORS.background,
  },
  errorText: { marginTop: 10, color: COLORS.danger, fontSize: 12, fontWeight: '600' },
  primaryBtn: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  disabled: { opacity: 0.5 },
  noticeCard: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: COLORS.amberSoft,
    borderColor: COLORS.amberBorder,
    alignItems: 'flex-start',
  },
  noticeText: { flex: 1, fontSize: 12, color: '#78350F', lineHeight: 17 },
});
