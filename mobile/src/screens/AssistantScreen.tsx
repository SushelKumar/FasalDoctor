import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLanguage } from '../context/LanguageContext';
import { mobileAssistantService } from '../services/farmerServices';
import { COLORS, RADIUS } from '../theme/colors';
import type { AssistantMessage, Language } from '../types';

const EXAMPLE_QUESTIONS: Record<Language, string[]> = {
  en: [
    'What are the symptoms of powdery mildew?',
    'How to protect melon leaves in rainy weather?',
    'Why are yellow spots on my melon leaves?',
  ],
  ur: [
    'سفوفی پھپھوندی کی علامات کیا ہیں؟',
    'بارش کے موسم میں خربوزے کی حفاظت کیسے کریں؟',
    'پتوں پر پیلے دھبے کیوں آ رہے ہیں؟',
  ],
};

export const AssistantScreen: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);

  // Voice recording state
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [transcribing, setTranscribing] = useState(false);
  const [transcriptPreview, setTranscriptPreview] = useState<string | null>(null);
  const [transcriptNotice, setTranscriptNotice] = useState<string | null>(null);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    mobileAssistantService
      .getHistory()
      .then((hist) => {
        if (hist.length > 0) {
          setMessages(hist);
        } else {
          setMessages([
            {
              id: 'welcome',
              sender: 'assistant',
              language,
              text:
                language === 'ur'
                  ? 'السلام علیکم! میں فصل ڈاکٹر ہوں۔ آپ اردو یا انگریزی میں تحریری یا صوتی سوال پوچھ سکتے ہیں۔'
                  : 'Assalam-o-Alaikum! I am Ask FasalDoctor. Ask melon crop questions by text or voice in English or Urdu.',
              timestamp: new Date().toISOString(),
              isDemoResponse: true,
            },
          ]);
        }
      })
      .catch(() => {});
  }, []);

  const sendMessage = async (textToSend: string, viaVoice = false) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;
    setInputText('');
    setTranscriptPreview(null);
    setTranscriptNotice(null);
    setSending(true);
    try {
      const res = await mobileAssistantService.sendMessage(trimmed, language, viaVoice);
      setMessages((prev) => [...prev, res.userMessage, res.assistantMessage]);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 120);
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Unable to send query');
    } finally {
      setSending(false);
    }
  };

  const toggleVoiceRecording = async () => {
    if (recording) {
      // Stop and upload to Faster-Whisper endpoint
      setTranscribing(true);
      try {
        await recording.stopAndUnloadAsync();
        const uri = recording.getURI();
        setRecording(null);
        if (uri) {
          const stt = await mobileAssistantService.transcribeAudio(uri, language);
          setTranscriptPreview(stt.text);
          setTranscriptNotice(stt.engineLabel);
        }
      } catch (err) {
        Alert.alert('Voice Error', err instanceof Error ? err.message : 'Transcription failed');
      } finally {
        setTranscribing(false);
      }
      return;
    }

    try {
      const perm = await Audio.requestPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Microphone Needed', 'Please allow microphone access for voice queries.');
        return;
      }
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });
      const rec = new Audio.Recording();
      await rec.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await rec.startAsync();
      setRecording(rec);
    } catch (err) {
      Alert.alert('Audio Error', err instanceof Error ? err.message : 'Unable to record');
    }
  };

  const handleClear = async () => {
    await mobileAssistantService.clearHistory();
    setMessages([]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.title}>{t('askFasalDoctor')}</Text>
          <Text style={styles.sub}>Bilingual Text & Voice Advisory</Text>
        </View>
        <View style={styles.topRight}>
          <TouchableOpacity
            style={styles.langToggle}
            onPress={() => void setLanguage(language === 'en' ? 'ur' : 'en')}
          >
            <Text style={styles.langToggleText}>{language === 'en' ? 'اردو' : 'EN'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.clearBtn} onPress={() => void handleClear()}>
            <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Suggestion Chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll} contentContainerStyle={styles.chipsContent}>
        {EXAMPLE_QUESTIONS[language].map((q) => (
          <TouchableOpacity key={q} style={styles.chip} onPress={() => void sendMessage(q)}>
            <Text style={styles.chipText}>{q}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Messages */}
      <ScrollView ref={scrollRef} style={styles.feed} contentContainerStyle={styles.feedContent}>
        {messages.map((m) => {
          const isUser = m.sender === 'user';
          const isUr = m.language === 'ur' || /[\u0600-\u06FF]/.test(m.text);
          return (
            <View
              key={m.id}
              style={[styles.bubble, isUser ? styles.userBubble : styles.botBubble]}
            >
              <Text
                style={[
                  styles.bubbleText,
                  isUser && styles.userBubbleText,
                  isUr && { textAlign: 'right' },
                ]}
              >
                {m.text}
              </Text>
              <Text style={[styles.bubbleMeta, isUser && { color: '#DCFCE7' }]}>
                {m.viaVoice ? 'Voice • ' : ''}
                {m.engineLabel || (m.isDemoResponse ? 'Demo Guide' : 'Live AI')}
              </Text>
            </View>
          );
        })}
        {sending ? <ActivityIndicator color={COLORS.primary} style={{ marginTop: 8 }} /> : null}
      </ScrollView>

      {/* Editable Transcript Preview */}
      {transcriptPreview !== null ? (
        <View style={styles.previewBox}>
          <Text style={styles.previewNotice}>{transcriptNotice}</Text>
          <View style={styles.previewRow}>
            <TextInput
              value={transcriptPreview}
              onChangeText={setTranscriptPreview}
              style={styles.previewInput}
            />
            <TouchableOpacity
              style={styles.previewSend}
              onPress={() => void sendMessage(transcriptPreview, true)}
            >
              <Ionicons name="send" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      ) : null}

      {/* Composer */}
      <View style={styles.composer}>
        <TouchableOpacity
          style={[styles.micBtn, recording && styles.micBtnRecording]}
          onPress={() => void toggleVoiceRecording()}
          disabled={transcribing}
        >
          {transcribing ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <Ionicons
              name={recording ? 'stop' : 'mic-outline'}
              size={20}
              color={recording ? '#FFFFFF' : COLORS.primary}
            />
          )}
        </TouchableOpacity>
        <TextInput
          value={inputText}
          onChangeText={setInputText}
          placeholder={
            language === 'ur'
              ? 'فصل کے بارے میں سوال لکھیں...'
              : 'Ask about melon diseases or care...'
          }
          placeholderTextColor={COLORS.textMuted}
          style={[styles.input, language === 'ur' && { textAlign: 'right' }]}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!inputText.trim() || sending) && { opacity: 0.4 }]}
          disabled={!inputText.trim() || sending}
          onPress={() => void sendMessage(inputText)}
        >
          <Ionicons name="send" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: { fontSize: 17, fontWeight: '800', color: COLORS.textMain },
  sub: { fontSize: 11, color: COLORS.textMuted },
  topRight: { flexDirection: 'row', gap: 8 },
  langToggle: {
    backgroundColor: COLORS.emeraldSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  langToggleText: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  clearBtn: {
    padding: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipsScroll: { maxHeight: 48, backgroundColor: COLORS.background },
  chipsContent: { paddingHorizontal: 14, alignItems: 'center', gap: 8 },
  chip: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipText: { fontSize: 11, fontWeight: '600', color: COLORS.textMain },
  feed: { flex: 1 },
  feedContent: { padding: 14, gap: 10 },
  bubble: {
    maxWidth: '84%',
    borderRadius: RADIUS.lg,
    padding: 12,
    gap: 4,
  },
  userBubble: { alignSelf: 'flex-end', backgroundColor: COLORS.primary },
  botBubble: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  bubbleText: { fontSize: 13.5, lineHeight: 20, color: COLORS.textMain },
  userBubbleText: { color: '#FFFFFF' },
  bubbleMeta: { fontSize: 10, color: COLORS.textMuted },
  previewBox: {
    backgroundColor: COLORS.emeraldSoft,
    borderTopWidth: 1,
    borderTopColor: COLORS.emeraldBorder,
    padding: 10,
    gap: 6,
  },
  previewNotice: { fontSize: 10, color: COLORS.primary, fontWeight: '700' },
  previewRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  previewInput: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
  },
  previewSend: {
    backgroundColor: COLORS.primary,
    padding: 10,
    borderRadius: RADIUS.sm,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  micBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micBtnRecording: { backgroundColor: COLORS.danger, borderColor: COLORS.danger },
  input: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13.5,
    color: COLORS.textMain,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
