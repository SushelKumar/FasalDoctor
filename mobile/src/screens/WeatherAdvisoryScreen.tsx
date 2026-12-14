import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Card, LoadingBox, StatusBadge } from '../components/CommonUI';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { mobileWeatherService } from '../services/farmerServices';
import { COLORS, RADIUS } from '../theme/colors';
import type { WeatherAdvisoryData } from '../types';

const DEFAULT_LOCATIONS = [
  'Multan, Punjab',
  'Bahawalpur, Punjab',
  'Faisalabad, Punjab',
  'Rahim Yar Khan, Punjab',
  'Lahore, Punjab',
  'Sargodha, Punjab',
];

export const WeatherAdvisoryScreen: React.FC = () => {
  const { user } = useAuth();
  const { language, isRtl } = useLanguage();
  const [locations, setLocations] = useState<string[]>(DEFAULT_LOCATIONS);
  const [selectedLoc, setSelectedLoc] = useState(
    DEFAULT_LOCATIONS.includes(user?.location ?? '')
      ? (user?.location as string)
      : DEFAULT_LOCATIONS[0]
  );
  const [weather, setWeather] = useState<WeatherAdvisoryData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    mobileWeatherService
      .getLocations()
      .then((res) => {
        if (res.locations?.length) setLocations(res.locations);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    mobileWeatherService
      .getAdvisory(selectedLoc)
      .then(setWeather)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedLoc]);

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
        {locations.map((loc) => (
          <TouchableOpacity
            key={loc}
            onPress={() => setSelectedLoc(loc)}
            style={[styles.pill, selectedLoc === loc && styles.pillActive]}
          >
            <Text style={[styles.pillText, selectedLoc === loc && styles.pillTextActive]}>
              {loc}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading || !weather ? (
        <LoadingBox label="Fetching weather advisory..." />
      ) : (
        <>
          <Card style={{ gap: 12 }}>
            <View style={styles.topRow}>
              <View>
                <Text style={styles.locText}>{weather.location}</Text>
                <Text style={styles.tempText}>{weather.current.temperature}°C</Text>
                <Text style={styles.condText}>{weather.current.condition}</Text>
              </View>
              <StatusBadge label={`${weather.advisory.riskLevel} Risk`} />
            </View>

            <View style={styles.metricsRow}>
              <View style={styles.metricBox}>
                <Ionicons name="water-outline" size={16} color={COLORS.primary} />
                <Text style={styles.metricVal}>{weather.current.humidity}%</Text>
                <Text style={styles.metricLabel}>Humidity</Text>
              </View>
              <View style={styles.metricBox}>
                <Ionicons name="rainy-outline" size={16} color={COLORS.primary} />
                <Text style={styles.metricVal}>{weather.current.rainfallMm}mm</Text>
                <Text style={styles.metricLabel}>Rainfall</Text>
              </View>
              <View style={styles.metricBox}>
                <Ionicons name="speedometer-outline" size={16} color={COLORS.primary} />
                <Text style={styles.metricVal}>{weather.current.windSpeedKmh}km/h</Text>
                <Text style={styles.metricLabel}>Wind</Text>
              </View>
            </View>

            {weather.sourceLabel ? (
              <Text style={styles.sourceText}>Source: {weather.sourceLabel}</Text>
            ) : null}
          </Card>

          <Card style={{ gap: 10 }}>
            <Text style={[styles.secTitle, isRtl && styles.rtlText]}>
              {weather.advisory.headline[language]}
            </Text>
            <Text style={[styles.msgText, isRtl && styles.rtlText]}>
              {weather.advisory.message[language]}
            </Text>

            <Text style={[styles.subTitle, isRtl && styles.rtlText]}>
              {language === 'ur' ? 'احتیاطی اقدامات' : 'Preventive Actions'}
            </Text>
            {weather.advisory.preventiveActions[language].map((act, idx) => (
              <View key={idx} style={styles.actionRow}>
                <Ionicons name="checkmark-circle-outline" size={16} color={COLORS.secondary} />
                <Text style={[styles.actionText, isRtl && styles.rtlText]}>{act}</Text>
              </View>
            ))}
          </Card>

          <Card style={{ gap: 10 }}>
            <Text style={styles.secTitle}>7-Day Melon Field Forecast</Text>
            {weather.forecast.map((day) => (
              <View key={day.day} style={styles.forecastRow}>
                <View style={{ width: 62 }}>
                  <Text style={styles.dayName}>{day.day}</Text>
                  <Text style={styles.dayDate}>{day.date}</Text>
                </View>
                <Text style={styles.dayTemp}>
                  {day.tempMax}° / {day.tempMin}°
                </Text>
                <Text style={styles.dayHum}>
                  {day.humidity}% • {day.rainfallMm}mm
                </Text>
                <StatusBadge label={day.riskLevel} />
              </View>
            ))}
          </Card>
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  pills: { gap: 8, paddingVertical: 2 },
  pill: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 99,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  pillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  pillTextActive: { color: '#FFFFFF' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  locText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  tempText: { fontSize: 34, fontWeight: '800', color: COLORS.textMain, marginTop: 2 },
  condText: { fontSize: 13, color: COLORS.textMuted },
  metricsRow: { flexDirection: 'row', gap: 8 },
  metricBox: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: 10,
    alignItems: 'center',
    gap: 3,
  },
  metricVal: { fontSize: 14, fontWeight: '800', color: COLORS.textMain },
  metricLabel: { fontSize: 10, color: COLORS.textMuted },
  sourceText: { fontSize: 10, color: COLORS.textMuted },
  secTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textMain },
  subTitle: { fontSize: 13, fontWeight: '800', color: COLORS.primary, marginTop: 4 },
  msgText: { fontSize: 13, color: COLORS.textMuted, lineHeight: 19 },
  rtlText: { textAlign: 'right' },
  actionRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  actionText: { flex: 1, fontSize: 12, color: COLORS.textMain, lineHeight: 18 },
  forecastRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  dayName: { fontSize: 13, fontWeight: '800', color: COLORS.textMain },
  dayDate: { fontSize: 10, color: COLORS.textMuted },
  dayTemp: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  dayHum: { fontSize: 11, color: COLORS.textMuted },
});
