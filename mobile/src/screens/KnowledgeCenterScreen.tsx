import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { Card, EmptyBox, LoadingBox } from '../components/CommonUI';
import { useLanguage } from '../context/LanguageContext';
import { mobileKnowledgeService } from '../services/farmerServices';
import { COLORS, RADIUS } from '../theme/colors';
import type { KnowledgeArticle } from '../types';

const CATEGORIES = [
  'All',
  'Melon Diseases',
  'Symptoms',
  'Prevention',
  'Crop Care',
  'Weather and Farming',
];

export const KnowledgeCenterScreen: React.FC = () => {
  const { language, isRtl } = useLanguage();
  const navigation = useNavigation<any>();
  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      mobileKnowledgeService
        .list(category, query)
        .then(setArticles)
        .catch(() => {})
        .finally(() => setLoading(false));
    }, [category, query])
  );

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search agricultural articles..."
        placeholderTextColor={COLORS.textMuted}
        style={styles.search}
      />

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

      {loading ? (
        <LoadingBox label="Loading Knowledge Center..." />
      ) : articles.length === 0 ? (
        <EmptyBox title="No articles found" description="Try selecting another category." />
      ) : (
        articles.map((art) => (
          <TouchableOpacity
            key={art.id}
            onPress={() => navigation.navigate('KnowledgeArticle', { article: art })}
          >
            <Card style={{ padding: 0, overflow: 'hidden' }}>
              <Image source={{ uri: art.imageUrl }} style={styles.img} />
              <Text style={styles.catBadge}>{art.category}</Text>
              <Text style={[styles.title, isRtl && styles.rtl]}>{art.title[language]}</Text>
              <Text style={[styles.summary, isRtl && styles.rtl]}>{art.summary[language]}</Text>
              <Text style={styles.readMore}>
                {art.readTimeMinutes} min read • Read Guide →
              </Text>
            </Card>
          </TouchableOpacity>
        ))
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
  },
  pills: { gap: 8, paddingVertical: 2 },
  pill: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  pillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  pillTextActive: { color: '#FFFFFF' },
  img: { width: '100%', height: 140, backgroundColor: '#0F172A' },
  catBadge: {
    marginTop: 12,
    marginHorizontal: 14,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
  },
  title: {
    marginHorizontal: 14,
    marginTop: 4,
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  summary: {
    marginHorizontal: 14,
    marginTop: 4,
    fontSize: 12.5,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  rtl: { textAlign: 'right' },
  readMore: {
    margin: 14,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
  },
});
