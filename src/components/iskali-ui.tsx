import { Image } from 'expo-image';
import { router } from 'expo-router';
import type { PropsWithChildren, ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Iskali } from '@/constants/iskali-theme';
import type { AppRole } from '@/context/role-context';

export type TabKey = 'home' | 'qr' | 'activities' | 'profile' | 'scan' | 'evidence';

type FrameProps = PropsWithChildren<{
  role: AppRole;
  activeTab: TabKey;
  title?: string;
  subtitle?: string;
}>;

const volunteerTabs = [
  { key: 'home', label: 'Inicio', icon: '⌂', href: '/volunteer/home' },
  { key: 'qr', label: 'Mi QR', icon: '▦', href: '/volunteer/qr' },
  { key: 'activities', label: 'Actividades', icon: '▤', href: '/volunteer/activities' },
  { key: 'profile', label: 'Perfil', icon: '♙', href: '/volunteer/profile' },
] as const;

const coordinationTabs = [
  { key: 'home', label: 'Inicio', icon: '⌂', href: '/coordination/home' },
  { key: 'scan', label: 'Pase de lista', icon: '▦', href: '/coordination/scan' },
  { key: 'evidence', label: 'Evidencia', icon: '▧', href: '/coordination/evidence' },
  { key: 'profile', label: 'Perfil', icon: '♙', href: '/coordination/profile' },
] as const;

export function AppFrame({ role, activeTab, title, subtitle, children }: FrameProps) {
  const tabs = role === 'volunteer' ? volunteerTabs : coordinationTabs;
  const notificationsPath =
    role === 'volunteer' ? '/volunteer/notifications' : '/coordination/notifications';

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.appInner}>
        <View style={styles.brandBar}>
          <View style={styles.brandIdentity}>
            <Image source={require('@/assets/images/logo_official.jpg')} style={styles.brandLogo} />
            <View>
              <Text style={styles.brandName}>JUVENTUD ISKALI</Text>
              <Text style={styles.brandCaption}>
                {role === 'volunteer' ? 'Comunidad voluntaria' : 'Panel de coordinación'}
              </Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Abrir notificaciones"
            onPress={() => router.push(notificationsPath)}
            style={styles.bellButton}>
            <Text style={styles.bellIcon}>♧</Text>
            <View style={styles.notificationDot} />
          </Pressable>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {(title || subtitle) && (
            <View style={styles.pageHeading}>
              {title && <Text style={styles.pageTitle}>{title}</Text>}
              {subtitle && <Text style={styles.pageSubtitle}>{subtitle}</Text>}
            </View>
          )}
          {children}
        </ScrollView>

        <View style={styles.tabBar}>
          {tabs.map((tab) => {
            const selected = tab.key === activeTab;
            return (
              <Pressable
                key={tab.key}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => router.replace(tab.href)}
                style={styles.tabButton}>
                <View style={[styles.tabIconWrap, selected && styles.tabIconWrapSelected]}>
                  <Text style={[styles.tabIcon, selected && styles.tabIconSelected]}>{tab.icon}</Text>
                </View>
                <Text style={[styles.tabLabel, selected && styles.tabLabelSelected]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

export function AuthFrame({ children }: PropsWithChildren) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.authScroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.authContent}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

export function BrandLogo({ size = 112 }: { size?: number }) {
  return (
    <Image
      source={require('@/assets/images/logo_official.jpg')}
      contentFit="contain"
      style={{ width: size, height: size }}
    />
  );
}

export function Panel({
  children,
  style,
}: PropsWithChildren<{ style?: ViewStyle }>) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

export function PageHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.pageHeading}>
      <Text style={styles.pageTitle}>{title}</Text>
      {subtitle && <Text style={styles.pageSubtitle}>{subtitle}</Text>}
    </View>
  );
}

export function SectionHeading({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action && (
        <Pressable onPress={onAction} accessibilityRole="button">
          <Text style={styles.sectionAction}>{action}</Text>
        </Pressable>
      )}
    </View>
  );
}

export function PrimaryButton({
  title,
  onPress,
  icon,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  icon?: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryButton,
        pressed && styles.pressed,
        disabled && styles.buttonDisabled,
      ]}>
      {icon && <Text style={styles.primaryButtonIcon}>{icon}</Text>}
      <Text style={styles.primaryButtonText}>{title}</Text>
    </Pressable>
  );
}

export function TextButton({
  title,
  onPress,
  muted = false,
}: {
  title: string;
  onPress: () => void;
  muted?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.textButton}>
      <Text style={muted ? styles.mutedButtonText : styles.textButtonText}>{title}</Text>
    </Pressable>
  );
}

export function Field({
  label,
  icon,
  ...props
}: TextInputProps & { label: string; icon?: string }) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputWrap}>
        {icon && <Text style={styles.inputIcon}>{icon}</Text>}
        <TextInput
          placeholderTextColor={Iskali.muted}
          style={styles.input}
          accessibilityLabel={label}
          {...props}
        />
      </View>
    </View>
  );
}

export function Tag({ children, tone = 'green' }: { children: ReactNode; tone?: 'green' | 'gold' }) {
  return (
    <View style={[styles.tag, tone === 'gold' && styles.tagGold]}>
      <Text style={[styles.tagText, tone === 'gold' && styles.tagTextGold]}>{children}</Text>
    </View>
  );
}

export function MetricCard({
  icon,
  value,
  label,
}: {
  icon: string;
  value: string;
  label: string;
}) {
  return (
    <View style={styles.metricCard}>
      <View style={styles.metricTop}>
        <Text style={styles.metricIcon}>{icon}</Text>
        <Text style={styles.metricValue}>{value}</Text>
      </View>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

export function Avatar({ name, size = 58 }: { name: string; size?: number }) {
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.avatarText, { fontSize: size * 0.3 }]}>{initials}</Text>
    </View>
  );
}

export function RowLink({
  icon,
  title,
  detail,
  onPress,
}: {
  icon: string;
  title: string;
  detail?: string;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.rowLink}>
      <View style={styles.rowIcon}>
        <Text style={styles.rowIconText}>{icon}</Text>
      </View>
      <View style={styles.rowBody}>
        <Text style={styles.rowTitle}>{title}</Text>
        {detail && <Text style={styles.rowDetail}>{detail}</Text>}
      </View>
      <Text style={styles.rowArrow}>›</Text>
    </Pressable>
  );
}

export function ProgressBar({ progress }: { progress: number }) {
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${Math.min(progress, 100)}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Iskali.background,
  },
  appInner: {
    width: '100%',
    maxWidth: 520,
    flex: 1,
    alignSelf: 'center',
  },
  brandBar: {
    minHeight: 66,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Iskali.background,
  },
  brandIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  brandLogo: {
    width: 38,
    height: 38,
    borderRadius: 9,
  },
  brandName: {
    color: Iskali.forest,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.35,
  },
  brandCaption: {
    color: Iskali.muted,
    fontSize: 10,
    marginTop: 2,
  },
  bellButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Iskali.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Iskali.border,
  },
  bellIcon: {
    fontSize: 19,
    color: Iskali.forest,
  },
  notificationDot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Iskali.green,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 16,
  },
  pageHeading: {
    gap: 5,
    marginBottom: 2,
  },
  pageTitle: {
    color: Iskali.text,
    fontSize: 25,
    lineHeight: 31,
    fontWeight: '700',
  },
  pageSubtitle: {
    color: Iskali.muted,
    fontSize: 13,
    lineHeight: 19,
  },
  tabBar: {
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: Iskali.border,
    backgroundColor: Iskali.surface,
    paddingHorizontal: 5,
  },
  tabButton: {
    minWidth: 68,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 5,
  },
  tabIconWrap: {
    width: 34,
    height: 28,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconWrapSelected: {
    backgroundColor: Iskali.greenLight,
  },
  tabIcon: {
    color: Iskali.muted,
    fontSize: 20,
    lineHeight: 24,
  },
  tabIconSelected: {
    color: Iskali.forest,
  },
  tabLabel: {
    color: Iskali.muted,
    fontSize: 9,
  },
  tabLabelSelected: {
    color: Iskali.forest,
    fontWeight: '700',
  },
  panel: {
    backgroundColor: Iskali.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Iskali.border,
    padding: 16,
    gap: 12,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: Iskali.text,
    fontSize: 16,
    fontWeight: '700',
  },
  sectionAction: {
    color: Iskali.forest,
    fontSize: 12,
    fontWeight: '700',
  },
  primaryButton: {
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    backgroundColor: Iskali.green,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  primaryButtonIcon: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  pressed: {
    opacity: 0.78,
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  textButton: {
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textButtonText: {
    color: Iskali.forest,
    fontSize: 13,
    fontWeight: '700',
  },
  mutedButtonText: {
    color: Iskali.muted,
    fontSize: 13,
  },
  fieldGroup: {
    gap: 7,
  },
  fieldLabel: {
    color: Iskali.text,
    fontSize: 12,
    fontWeight: '700',
  },
  inputWrap: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Iskali.border,
    borderRadius: 11,
    backgroundColor: Iskali.greenLight,
    paddingHorizontal: 12,
  },
  inputIcon: {
    width: 24,
    color: Iskali.muted,
    fontSize: 17,
  },
  input: {
    flex: 1,
    color: Iskali.text,
    fontSize: 14,
    minHeight: 46,
    paddingVertical: 8,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    alignSelf: 'flex-start',
    borderRadius: 20,
    backgroundColor: Iskali.greenLight,
  },
  tagText: {
    color: Iskali.forest,
    fontSize: 10,
    fontWeight: '700',
  },
  tagGold: {
    backgroundColor: Iskali.warningLight,
  },
  tagTextGold: {
    color: Iskali.warning,
  },
  metricCard: {
    flex: 1,
    minWidth: '46%',
    minHeight: 94,
    padding: 13,
    borderRadius: 15,
    backgroundColor: Iskali.surface,
    borderWidth: 1,
    borderColor: Iskali.border,
    gap: 7,
  },
  metricTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  metricIcon: {
    color: Iskali.green,
    fontSize: 17,
  },
  metricValue: {
    color: Iskali.forest,
    fontSize: 22,
    fontWeight: '800',
  },
  metricLabel: {
    color: Iskali.muted,
    fontSize: 11,
    lineHeight: 15,
  },
  avatar: {
    backgroundColor: Iskali.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Iskali.surface,
  },
  avatarText: {
    color: Iskali.forest,
    fontWeight: '800',
  },
  rowLink: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderBottomWidth: 1,
    borderBottomColor: Iskali.border,
    paddingVertical: 8,
  },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Iskali.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconText: {
    color: Iskali.forest,
    fontSize: 16,
  },
  rowBody: {
    flex: 1,
    gap: 3,
  },
  rowTitle: {
    color: Iskali.text,
    fontSize: 13,
    fontWeight: '700',
  },
  rowDetail: {
    color: Iskali.muted,
    fontSize: 11,
    lineHeight: 15,
  },
  rowArrow: {
    color: Iskali.muted,
    fontSize: 23,
    paddingHorizontal: 3,
  },
  progressTrack: {
    height: 7,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: '#D6E4DC',
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
    backgroundColor: Iskali.green,
  },
  authScroll: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  authContent: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    paddingHorizontal: 26,
    paddingTop: 28,
    paddingBottom: 36,
    gap: 18,
  },
});
