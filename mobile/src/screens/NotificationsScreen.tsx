import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Card, EmptyBox, LoadingBox } from '../components/CommonUI';
import { useLanguage } from '../context/LanguageContext';
import { mobileNotificationService } from '../services/farmerServices';
import { COLORS } from '../theme/colors';
import type { AppNotification } from '../types';

export const NotificationsScreen: React.FC = () => {
  const { language } = useLanguage();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      mobileNotificationService
        .list()
        .then(setItems)
        .catch(() => {})
        .finally(() => setLoading(false));
    }, [])
  );

  const handleMarkAll = async () => {
    const next = await mobileNotificationService.markAllRead();
    setItems(next);
  };

  if (loading) return <LoadingBox label="Loading notifications..." />;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      {items.length > 0 ? (
        <View style={styles.topActions}>
          <TouchableOpacity onPress={() => void handleMarkAll()}>
            <Text style={styles.markAll}>Mark all read</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {items.length === 0 ? (
        <EmptyBox
          title="No notifications"
          description="You will receive updates here when leaf scans finish or experts reply."
        />
      ) : (
        items.map((n) => (
          <TouchableOpacity
            key={n.id}
            onPress={() => void mobileNotificationService.markRead(n.id).then(setItems)}
          >
            <Card
              style={{
                backgroundColor: n.read ? COLORS.surface : COLORS.emeraldSoft,
                borderColor: n.read ? COLORS.border : COLORS.emeraldBorder,
                gap: 4,
              }}
            >
              <Text style={styles.title}>{n.title[language]}</Text>
              <Text style={styles.msg}>{n.message[language]}</Text>
              <Text style={styles.time}>
                {new Date(n.timestamp).toLocaleString()}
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
  content: { padding: 16, gap: 10, paddingBottom: 32 },
  topActions: { alignItems: 'flex-end' },
  markAll: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  title: { fontSize: 14, fontWeight: '800', color: COLORS.textMain },
  msg: { fontSize: 12.5, color: COLORS.textMuted, lineHeight: 18 },
  time: { fontSize: 10, color: COLORS.textMuted },
});
