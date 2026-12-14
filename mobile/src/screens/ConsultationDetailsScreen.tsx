import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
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
import type { ConsultationRequest } from '../types';

type Props = NativeStackScreenProps<any, 'ConsultationDetails'>;

export const ConsultationDetailsScreen: React.FC<Props> = ({ route }) => {
  const { requestId } = (route.params || {}) as { requestId: string };
  const { language } = useLanguage();
  const [req, setReq] = useState<ConsultationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [followUp, setFollowUp] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!requestId) return;
    mobileConsultationService
      .getById(requestId)
      .then(setReq)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [requestId]);

  const handleSend = async () => {
    if (!req || !followUp.trim()) return;
    setSending(true);
    try {
      const updated = await mobileConsultationService.sendFollowUp(
        req.id,
        followUp.trim(),
        language
      );
      setReq(updated);
      setFollowUp('');
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Unable to send follow-up');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <LoadingBox label="Loading consultation details..." />;
  if (!req) {
    return (
      <View style={styles.root}>
        <EmptyBox
          title="Consultation not found"
          description="Unable to locate this support ticket."
        />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={{ gap: 8 }}>
          <View style={styles.topRow}>
            <Text style={styles.ticketId}>{req.id}</Text>
            <StatusBadge label={req.status} />
          </View>
          <Text style={styles.subject}>{req.subject}</Text>
          <Text style={styles.desc}>{req.description}</Text>

          <View style={styles.metaGrid}>
            <Text style={styles.metaItem}>Crop: {req.cropType}</Text>
            <Text style={styles.metaItem}>Category: {req.category}</Text>
            <Text style={styles.metaItem}>
              Expert: {req.expertName || 'Pending Assignment'}
            </Text>
            <Text style={styles.metaItem}>Priority: {req.priority}</Text>
          </View>

          {req.images.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {req.images.map((uri, i) => (
                <Image key={i} source={{ uri }} style={styles.photo} />
              ))}
            </ScrollView>
          ) : null}
        </Card>

        <Text style={styles.threadTitle}>
          Consultation Conversation ({req.messages.length})
        </Text>

        {req.messages.map((m) => {
          const isExpert = m.senderRole === 'expert';
          const isUr = m.language === 'ur' || /[\u0600-\u06FF]/.test(m.text);
          return (
            <Card
              key={m.id}
              style={{
                backgroundColor: isExpert ? COLORS.surface : COLORS.emeraldSoft,
                borderColor: isExpert ? COLORS.emeraldBorder : COLORS.border,
                gap: 6,
              }}
            >
              <View style={styles.msgHead}>
                <Text style={styles.sender}>
                  {m.senderName} ({isExpert ? 'Expert' : 'Farmer'})
                </Text>
                <Text style={styles.time}>
                  {new Date(m.timestamp).toLocaleDateString()}
                </Text>
              </View>
              <Text style={[styles.msgText, isUr && { textAlign: 'right' }]}>{m.text}</Text>

              {m.preventiveSuggestions && m.preventiveSuggestions.length > 0 ? (
                <View style={styles.suggestBox}>
                  <Text style={styles.suggestTitle}>Preventive Suggestions</Text>
                  {m.preventiveSuggestions.map((s, idx) => (
                    <Text key={idx} style={styles.suggestItem}>
                      • {s}
                    </Text>
                  ))}
                </View>
              ) : null}

              {m.treatmentGuidance && m.treatmentGuidance.length > 0 ? (
                <View style={styles.treatBox}>
                  <Text style={styles.treatTitle}>Treatment Guidance</Text>
                  {m.treatmentGuidance.map((tItem, idx) => (
                    <Text key={idx} style={styles.treatItem}>
                      • {tItem}
                    </Text>
                  ))}
                </View>
              ) : null}
            </Card>
          );
        })}
      </ScrollView>

      {req.status !== 'Closed' ? (
        <View style={styles.composer}>
          <TextInput
            value={followUp}
            onChangeText={setFollowUp}
            placeholder="Write a follow-up question..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.input}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!followUp.trim() || sending) && { opacity: 0.45 }]}
            disabled={!followUp.trim() || sending}
            onPress={() => void handleSend()}
          >
            {sending ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Ionicons name="send" size={18} color="#FFFFFF" />
            )}
          </TouchableOpacity>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, gap: 12, paddingBottom: 24 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ticketId: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  subject: { fontSize: 17, fontWeight: '800', color: COLORS.textMain },
  desc: { fontSize: 13, color: COLORS.textMuted, lineHeight: 19 },
  metaGrid: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: 10,
    gap: 3,
  },
  metaItem: { fontSize: 12, color: COLORS.textMain, fontWeight: '600' },
  photo: { width: 100, height: 80, borderRadius: 10, backgroundColor: '#0F172A' },
  threadTitle: { fontSize: 14, fontWeight: '800', color: COLORS.textMain, marginTop: 4 },
  msgHead: { flexDirection: 'row', justifyContent: 'space-between' },
  sender: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  time: { fontSize: 10, color: COLORS.textMuted },
  msgText: { fontSize: 13.5, color: COLORS.textMain, lineHeight: 20 },
  suggestBox: { backgroundColor: COLORS.background, borderRadius: 10, padding: 10, gap: 3 },
  suggestTitle: { fontSize: 11, fontWeight: '800', color: COLORS.primary },
  suggestItem: { fontSize: 12, color: COLORS.textMain },
  treatBox: { backgroundColor: COLORS.amberSoft, borderRadius: 10, padding: 10, gap: 3 },
  treatTitle: { fontSize: 11, fontWeight: '800', color: '#92400E' },
  treatItem: { fontSize: 12, color: '#78350F' },
  composer: {
    flexDirection: 'row',
    gap: 8,
    padding: 10,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
