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
import { useAuth } from '../context/AuthContext';
import { mobileConsultationService } from '../services/farmerServices';
import { COLORS, RADIUS } from '../theme/colors';
import type { ConsultationRequest } from '../types';

const STATUSES = ['ALL', 'Pending', 'Assigned', 'In Progress', 'Responded', 'Closed'];

export const SupportRequestsScreen: React.FC = () => {
  const { user } = useAuth();
  const navigation = useNavigation<any>();
  const [requests, setRequests] = useState<ConsultationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [query, setQuery] = useState('');

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      setLoading(true);
      mobileConsultationService
        .getFarmerRequests(user.id)
        .then(setRequests)
        .catch(() => {})
        .finally(() => setLoading(false));
    }, [user])
  );

  const filtered = useMemo(() => {
    return requests.filter((r) => {
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          r.id.toLowerCase().includes(q) ||
          r.subject.toLowerCase().includes(q) ||
          (r.expertName ?? '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [requests, statusFilter, query]);

  if (loading) return <LoadingBox label="Loading consultation tickets..." />;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search by Ticket ID, subject, or expert..."
        placeholderTextColor={COLORS.textMuted}
        style={styles.search}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
        {STATUSES.map((st) => (
          <TouchableOpacity
            key={st}
            onPress={() => setStatusFilter(st)}
            style={[styles.pill, statusFilter === st && styles.pillActive]}
          >
            <Text style={[styles.pillText, statusFilter === st && styles.pillTextActive]}>
              {st === 'ALL' ? 'All' : st}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {filtered.length === 0 ? (
        <EmptyBox
          title="No consultation requests found"
          description="Submit a new consultation request to connect with an expert."
          actionLabel="New Consultation"
          onAction={() => navigation.navigate('NewConsultation')}
        />
      ) : (
        filtered.map((req) => (
          <TouchableOpacity
            key={req.id}
            onPress={() => navigation.navigate('ConsultationDetails', { requestId: req.id })}
          >
            <Card style={{ gap: 6 }}>
              <View style={styles.topRow}>
                <Text style={styles.ticketId}>{req.id}</Text>
                <StatusBadge label={req.status} />
              </View>
              <Text style={styles.subject}>{req.subject}</Text>
              <Text style={styles.meta}>
                Expert: {req.expertName || 'Pending Assignment'} • {req.category}
              </Text>
              <Text style={styles.preview} numberOfLines={2}>
                {req.messages[req.messages.length - 1]?.text || req.description}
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
    color: COLORS.textMain,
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
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ticketId: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  subject: { fontSize: 15, fontWeight: '800', color: COLORS.textMain },
  meta: { fontSize: 11, color: COLORS.textMuted },
  preview: { fontSize: 12, color: COLORS.textMuted, lineHeight: 17 },
});
