import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type ViewStyle,
} from 'react-native';
import { COLORS, RADIUS } from '../theme/colors';

export const StatusBadge: React.FC<{ label: string }> = ({ label }) => {
  const s = label.toLowerCase();
  let bg: string = COLORS.emeraldSoft;
  let border: string = COLORS.emeraldBorder;
  let text: string = COLORS.primary;

  if (
    s.includes('attention') ||
    s.includes('moderate') ||
    s.includes('pending') ||
    s.includes('busy') ||
    s.includes('medium')
  ) {
    bg = COLORS.amberSoft;
    border = COLORS.amberBorder;
    text = '#92400E';
  } else if (s.includes('action') || s.includes('high')) {
    bg = COLORS.redSoft;
    border = COLORS.redBorder;
    text = COLORS.danger;
  } else if (s.includes('closed') || s.includes('offline')) {
    bg = '#F1F5F9';
    border = '#CBD5E1';
    text = '#475569';
  }

  return (
    <View style={[styles.badge, { backgroundColor: bg, borderColor: border }]}>
      <Text style={[styles.badgeText, { color: text }]}>{label}</Text>
    </View>
  );
};

export const Card: React.FC<{
  children: React.ReactNode;
  style?: ViewStyle;
}> = ({ children, style }) => <View style={[styles.card, style]}>{children}</View>;

export const BrandLogo: React.FC<{ subtitle?: string }> = ({ subtitle }) => (
  <View style={styles.logoRow}>
    <View style={styles.logoIcon}>
      <Ionicons name="leaf" size={20} color={COLORS.accent} />
    </View>
    <View>
      <Text style={styles.logoText}>FasalDoctor</Text>
      {subtitle ? <Text style={styles.logoSub}>{subtitle}</Text> : null}
    </View>
  </View>
);

export const LoadingBox: React.FC<{ label?: string }> = ({ label = 'Loading...' }) => (
  <View style={styles.centerBox}>
    <ActivityIndicator size="large" color={COLORS.primary} />
    <Text style={styles.mutedText}>{label}</Text>
  </View>
);

export const EmptyBox: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <View style={styles.emptyBox}>
    <Ionicons name="leaf-outline" size={32} color={COLORS.primary} />
    <Text style={styles.emptyTitle}>{title}</Text>
    <Text style={styles.emptyDesc}>{description}</Text>
    {actionLabel && onAction ? (
      <TouchableOpacity style={styles.primaryBtn} onPress={onAction}>
        <Text style={styles.primaryBtnText}>{actionLabel}</Text>
      </TouchableOpacity>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  badge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  logoSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 10,
  },
  mutedText: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  emptyBox: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 28,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textMain,
    textAlign: 'center',
  },
  emptyDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
  primaryBtn: {
    marginTop: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
});
