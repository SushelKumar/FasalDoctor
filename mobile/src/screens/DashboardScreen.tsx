import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import {
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { BrandLogo, Card, LoadingBox, StatusBadge } from '../components/CommonUI';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { DISEASE_PROFILES } from '../data/constants';
import {
  mobileConsultationService,
  mobileDiseaseService,
  mobileNotificationService,
  mobileWeatherService,
} from '../services/farmerServices';
import { COLORS, RADIUS } from '../theme/colors';
import type {
  AppNotification,
  ConsultationRequest,
  DiseaseScan,
  WeatherAdvisoryData,
} from '../types';

export const DashboardScreen: React.FC = () => {
  const { user } = useAuth();
  const { language, isRtl, toggleLanguage, t } = useLanguage();
  const navigation = useNavigation<any>();

  const [scans, setScans] = useState<DiseaseScan[]>([]);
  const [requests, setRequests] = useState<ConsultationRequest[]>([]);
  const [weather, setWeather] = useState<WeatherAdvisoryData | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadAll = useCallback(async () => {
    if (!user) return;
    try {
      const [s, r, w, n] = await Promise.all([
        mobileDiseaseService.getHistory(user.id),
        mobileConsultationService.getFarmerRequests(user.id),
        mobileWeatherService.getAdvisory(user.location || 'Multan, Punjab'),
        mobileNotificationService.list(),
      ]);
      setScans(s);
      setRequests(r);
      setWeather(w);
      setNotifications(n);
    } catch {
      // handled softly
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      void loadAll();
    }, [loadAll])
  );

  if (loading) return <LoadingBox label="Loading farm dashboard..." />;

  const healthyCount = scans.filter((s) => s.severity === 'healthy').length;
  const alertCount = scans.filter((s) => s.severity !== 'healthy').length;
  const activeCases = requests.filter((r) =>
    ['Pending', 'Assigned', 'In Progress'].includes(r.status)
  ).length;
  const unreadCount = notifications.filter((n) => !n.read).length;

  const diseaseCounts = [
    { label: 'Healthy', count: healthyCount, color: COLORS.secondary },
    {
      label: 'Powdery',
      count: scans.filter((s) => s.disease === 'Powdery Mildew').length,
      color: COLORS.warning,
    },
    {
      label: 'Downy',
      count: scans.filter((s) => s.disease === 'Downy Mildew').length,
      color: COLORS.primary,
    },
    {
      label: 'Anthracnose',
      count: scans.filter((s) => s.disease === 'Anthracnose').length,
      color: COLORS.danger,
    },
  ];
  const maxBar = Math.max(1, ...diseaseCounts.map((d) => d.count));

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            void loadAll();
          }}
        />
      }
    >
      {/* Top Bar */}
      <View style={styles.topHeader}>
        <BrandLogo subtitle={user?.location} />
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => void toggleLanguage()}>
            <Text style={styles.langLabel}>{language === 'en' ? 'اردو' : 'EN'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => navigation.navigate('Notifications')}
          >
            <Ionicons name="notifications-outline" size={20} color={COLORS.textMain} />
            {unreadCount > 0 && <View style={styles.dot} />}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.avatarBtn}
            onPress={() => navigation.navigate('Profile')}
          >
            <Text style={styles.avatarText}>
              {(user?.name || 'F').slice(0, 2).toUpperCase()}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Greeting Card */}
      <Card style={styles.heroCard}>
        <Text style={[styles.greetingTitle, isRtl && styles.rtlText]}>
          {language === 'ur'
            ? `خوش آمدید، ${user?.name || 'کاشتکار'}`
            : `Assalam-o-Alaikum, ${user?.name?.split(' ')[0] || 'Farmer'}!`}
        </Text>
        <Text style={[styles.greetingSub, isRtl && styles.rtlText]}>
          {language === 'ur'
            ? 'اپنی خربوزے کی فصل کی نگرانی کریں اور AI یا ماہرین سے رہنمائی حاصل کریں۔'
            : 'Monitor your melon crops with AI screening, weather alerts & agricultural experts.'}
        </Text>
        <View style={styles.heroBtns}>
          <TouchableOpacity
            style={styles.heroPrimaryBtn}
            onPress={() => navigation.navigate('ScanTab')}
          >
            <Ionicons name="scan" size={16} color={COLORS.primary} />
            <Text style={styles.heroPrimaryText}>{t('scanLeaf')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.heroSecondaryBtn}
            onPress={() => navigation.navigate('NewConsultation')}
          >
            <Ionicons name="medkit-outline" size={16} color="#FFFFFF" />
            <Text style={styles.heroSecondaryText}>{t('newConsultation')}</Text>
          </TouchableOpacity>
        </View>
      </Card>

      {/* 4 Stats Grid */}
      <View style={styles.statsGrid}>
        {[
          { label: t('totalScans'), val: scans.length, color: COLORS.primary },
          { label: t('healthyResults'), val: healthyCount, color: COLORS.secondary },
          { label: t('diseaseAlerts'), val: alertCount, color: COLORS.warning },
          { label: t('pendingRequests'), val: activeCases, color: COLORS.textMain },
        ].map((item) => (
          <Card key={item.label} style={styles.statCard}>
            <Text style={styles.statLabel}>{item.label}</Text>
            <Text style={[styles.statVal, { color: item.color }]}>{item.val}</Text>
          </Card>
        ))}
      </View>

      {/* Quick Navigation Tiles */}
      <View style={styles.quickGrid}>
        {[
          { label: t('scanHistory'), icon: 'time-outline', route: 'ScanHistory' },
          { label: t('knowledgeCenter'), icon: 'book-outline', route: 'KnowledgeCenter' },
          { label: t('supportRequests'), icon: 'clipboard-outline', route: 'SupportRequests' },
          { label: t('settings'), icon: 'settings-outline', route: 'Settings' },
        ].map((q) => (
          <TouchableOpacity
            key={q.route}
            style={styles.quickTile}
            onPress={() => navigation.navigate(q.route)}
          >
            <Ionicons name={q.icon as any} size={22} color={COLORS.primary} />
            <Text style={styles.quickLabel}>{q.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Weather Snapshot */}
      {weather ? (
        <Card>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('weatherAdvisory')}</Text>
            <TouchableOpacity onPress={() => navigation.navigate('WeatherTab')}>
              <Text style={styles.sectionLink}>7-Day →</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.weatherRow}>
            <View>
              <Text style={styles.weatherTemp}>{weather.current.temperature}°C</Text>
              <Text style={styles.weatherMeta}>
                {weather.location} • {weather.current.humidity}% RH
              </Text>
            </View>
            <StatusBadge label={`${weather.advisory.riskLevel} Risk`} />
          </View>
          <Text style={[styles.weatherMsg, isRtl && styles.rtlText]}>
            {weather.advisory.headline[language]}
          </Text>
        </Card>
      ) : null}

      {/* Crop Health Distribution Chart */}
      <Card>
        <Text style={styles.sectionTitle}>
          {language === 'ur' ? 'فصل کی صحت کا خلاصہ' : 'Crop Health Summary'}
        </Text>
        <View style={styles.chartWrap}>
          {diseaseCounts.map((bar) => (
            <View key={bar.label} style={styles.barCol}>
              <Text style={styles.barCount}>{bar.count}</Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: `${Math.max(10, (bar.count / maxBar) * 100)}%`,
                      backgroundColor: bar.color,
                    },
                  ]}
                />
              </View>
              <Text style={styles.barLabel}>{bar.label}</Text>
            </View>
          ))}
        </View>
      </Card>

      {/* Recent Scans */}
      <Card>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('recentScans')}</Text>
          <TouchableOpacity onPress={() => navigation.navigate('ScanHistory')}>
            <Text style={styles.sectionLink}>{t('viewAll')}</Text>
          </TouchableOpacity>
        </View>
        {scans.slice(0, 3).map((scan) => {
          const profile = DISEASE_PROFILES[scan.disease];
          return (
            <TouchableOpacity
              key={scan.id}
              style={styles.scanRow}
              onPress={() => navigation.navigate('ScanResults', { scanId: scan.id })}
            >
              <Image source={{ uri: scan.imageUrl }} style={styles.scanThumb} />
              <View style={{ flex: 1 }}>
                <Text style={styles.scanName}>{profile?.name[language] ?? scan.disease}</Text>
                <Text style={styles.scanMeta}>
                  {scan.confidence.toFixed(1)}% • {scan.location}
                </Text>
              </View>
              <StatusBadge label={scan.status} />
            </TouchableOpacity>
          );
        })}
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  topHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: {
    height: 38,
    minWidth: 38,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langLabel: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  dot: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.danger,
  },
  avatarBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  heroCard: { backgroundColor: COLORS.primary, borderColor: COLORS.primaryDark, gap: 8 },
  greetingTitle: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  greetingSub: { fontSize: 12, color: '#DCFCE7', lineHeight: 18 },
  rtlText: { textAlign: 'right' },
  heroBtns: { flexDirection: 'row', gap: 10, marginTop: 6 },
  heroPrimaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.md,
    paddingVertical: 10,
  },
  heroPrimaryText: { color: COLORS.primary, fontWeight: '800', fontSize: 13 },
  heroSecondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    borderRadius: RADIUS.md,
    paddingVertical: 10,
  },
  heroSecondaryText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: { width: '48.4%', padding: 14, gap: 4 },
  statLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted },
  statVal: { fontSize: 24, fontWeight: '800' },
  quickGrid: { flexDirection: 'row', gap: 8 },
  quickTile: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 6,
  },
  quickLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textMain, textAlign: 'center' },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textMain },
  sectionLink: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  weatherRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  weatherTemp: { fontSize: 26, fontWeight: '800', color: COLORS.textMain },
  weatherMeta: { fontSize: 12, color: COLORS.textMuted },
  weatherMsg: { marginTop: 8, fontSize: 12, color: COLORS.primary, fontWeight: '600' },
  chartWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 120,
    marginTop: 12,
    gap: 10,
  },
  barCol: { flex: 1, alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' },
  barCount: { fontSize: 11, fontWeight: '700', color: COLORS.textMain },
  barTrack: {
    width: '65%',
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: 8,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: { width: '100%', borderRadius: 8 },
  barLabel: { fontSize: 10, color: COLORS.textMuted, fontWeight: '600' },
  scanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  scanThumb: {
    width: 46,
    height: 46,
    borderRadius: 10,
    backgroundColor: '#0F172A',
  },
  scanName: { fontSize: 13, fontWeight: '700', color: COLORS.textMain },
  scanMeta: { fontSize: 11, color: COLORS.textMuted },
});
