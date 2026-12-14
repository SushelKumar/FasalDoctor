import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Card } from '../components/CommonUI';
import { useLanguage } from '../context/LanguageContext';
import { COLORS } from '../theme/colors';
import type { KnowledgeArticle } from '../types';

type Props = NativeStackScreenProps<any, 'KnowledgeArticle'>;

export const KnowledgeArticleScreen: React.FC<Props> = ({ route }) => {
  const { article } = (route.params || {}) as { article: KnowledgeArticle };
  const { language, setLanguage, isRtl } = useLanguage();

  if (!article) return null;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <Image source={{ uri: article.imageUrl }} style={styles.hero} />
        <View style={styles.body}>
          <View style={styles.topRow}>
            <Text style={styles.cat}>{article.category}</Text>
            <View style={styles.langSwitch}>
              <TouchableOpacity
                onPress={() => void setLanguage('en')}
                style={[styles.langBtn, language === 'en' && styles.langBtnActive]}
              >
                <Text style={[styles.langText, language === 'en' && styles.langTextActive]}>
                  English
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => void setLanguage('ur')}
                style={[styles.langBtn, language === 'ur' && styles.langBtnActive]}
              >
                <Text style={[styles.langText, language === 'ur' && styles.langTextActive]}>
                  اردو
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={[styles.title, isRtl && styles.rtl]}>{article.title[language]}</Text>
          <Text style={styles.meta}>
            {article.publishedAt} • {article.readTimeMinutes} min read
          </Text>

          {article.content[language].map((para, idx) => (
            <Text key={idx} style={[styles.para, isRtl && styles.rtl]}>
              {para}
            </Text>
          ))}
        </View>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 32 },
  hero: { width: '100%', height: 200, backgroundColor: '#0F172A' },
  body: { padding: 18, gap: 12 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cat: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  langSwitch: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 2,
  },
  langBtn: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  langBtnActive: { backgroundColor: COLORS.primary },
  langText: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted },
  langTextActive: { color: '#FFFFFF' },
  title: { fontSize: 21, fontWeight: '800', color: COLORS.textMain, lineHeight: 28 },
  meta: { fontSize: 11, color: COLORS.textMuted },
  para: { fontSize: 14, color: COLORS.textMain, lineHeight: 22 },
  rtl: { textAlign: 'right' },
});
