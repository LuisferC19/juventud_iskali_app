import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Iskali } from '@/constants/iskali-theme';
import {
  AppFrame,
  Avatar,
  MetricCard,
  Panel,
  PrimaryButton,
  ProgressBar,
  RowLink,
  SectionHeading,
  Tag,
} from '@/components/iskali-ui';

export function VolunteerHomeScreen() {
  return (
    <AppFrame role="volunteer" activeTab="home" title="Hola, Mariana 👋" subtitle="San Martín Texmelucan">
      <View style={styles.metricsGrid}>
        <MetricCard icon="◷" value="128 h" label="Horas sociales acumuladas" />
        <MetricCard icon="▤" value="24" label="Eventos asistidos" />
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/volunteer/store')}
        style={styles.pointsCard}>
        <View style={styles.pointsHeader}>
          <Text style={styles.pointsEyebrow}>✿  PUNTOS PARA REGALOS</Text>
          <Image
            source={require('@/assets/images/gamificacion_trofeo.png')}
            style={styles.pointsIcon}
            contentFit="contain"
          />
        </View>
        <View style={styles.pointsRow}>
          <Text style={styles.pointsValue}>150</Text>
          <Text style={styles.pointsUnit}>Pts canjeables</Text>
        </View>
        <View style={styles.pointsButton}>
          <Text style={styles.pointsButtonText}>▦  Canjear premios</Text>
        </View>
        <Text style={styles.pointsHint}>Tu participación se convierte en reconocimientos.</Text>
      </Pressable>

      <Panel style={styles.campPanel}>
        <View style={styles.campHeading}>
          <Text style={styles.campLabel}>✓  CAMPAMENTOS Y CONVIVENCIAS</Text>
          <Tag>En camino</Tag>
        </View>
        <Text style={styles.campPoints}>1,120 / 1,000 pts</Text>
        <ProgressBar progress={85} />
        <Text style={styles.campHint}>¡Ya puedes apartar tu lugar para el próximo campamento!</Text>
      </Panel>

      <SectionHeading
        title="Próxima actividad"
        action="Ver todas"
        onAction={() => router.replace('/volunteer/activities')}
      />
      <Panel style={styles.eventCard}>
        <Tag>ACOPIO · +80 pts</Tag>
        <Text style={styles.eventTitle}>Un sábado para compartir</Text>
        <Text style={styles.eventDetail}>◷  14 nov · 09:00–13:00</Text>
        <Text style={styles.eventDetail}>⌖  Centro Iskali · San Martín Texmelucan</Text>
        <PrimaryButton
          title="Ver actividad y confirmar"
          onPress={() => router.replace('/volunteer/activities')}
        />
      </Panel>
      <Text style={styles.footnote}>Cada hora cuenta. Gracias por ser parte de Iskali.</Text>
    </AppFrame>
  );
}

export function VolunteerQrScreen() {
  return (
    <AppFrame role="volunteer" activeTab="qr" title="Mi QR de asistencia" subtitle="Tu credencial digital">
      <Panel style={styles.qrCard}>
        <View style={styles.qrStripe}>
          <Text style={styles.qrStripeText}>✿  VOLUNTARIADO</Text>
          <Text style={styles.qrStripeMark}>ISKALI</Text>
        </View>
        <Text style={styles.qrName}>MARIANA LÓPEZ</Text>
        <Tag>Identidad verificada</Tag>
        <Image
          source={require('@/assets/images/codigo_qr.jpg')}
          contentFit="contain"
          style={styles.qrImage}
          accessibilityLabel="Código QR de asistencia de Mariana López"
        />
        <Text style={styles.qrCode}>582 194</Text>
        <Text style={styles.qrCaption}>Código alternativo de un solo uso</Text>
      </Panel>
      <Panel style={styles.activeEvent}>
        <View style={styles.activeEventRow}>
          <View style={styles.statusDot} />
          <Text style={styles.activeEventTitle}>Actividad en curso</Text>
          <Tag>VÁLIDO</Tag>
        </View>
        <Text style={styles.eventDetail}>QR válido para el pase de asistencia de hoy.</Text>
        <Text style={styles.qrTime}>18:30 · Hoy</Text>
      </Panel>
      <Text style={styles.footnote}>
        Código de muestra. La credencial real se conectará al integrar el servicio de asistencia.
      </Text>
    </AppFrame>
  );
}

const activities = [
  { day: '05', month: 'NOV', title: 'Entrega de material escolar', place: 'Tlaxcala', points: '+10 pts', type: 'Comunidad' },
  { day: '12', month: 'NOV', title: 'Jornada médica gratuita', place: 'San Martín', points: '+15 pts', type: 'Salud' },
  { day: '19', month: 'NOV', title: 'Campaña de ropa de abrigo', place: 'Tlaxcala', points: '+10 pts', type: 'Comunidad' },
];

export function VolunteerActivitiesScreen() {
  const [filter, setFilter] = useState('Todas');
  const filters = ['Todas', 'San Martín', 'Tlaxcala'];

  return (
    <AppFrame role="volunteer" activeTab="activities" title="Actividades" subtitle="NOVIEMBRE 2026">
      <Panel style={styles.featuredActivity}>
        <Tag>ACOPIO · +80 pts</Tag>
        <Text style={styles.eventTitle}>Un sábado para compartir</Text>
        <Text style={styles.eventDetail}>◷  14 nov · 09:00–13:00</Text>
        <Text style={styles.eventDetail}>⌖  Centro Iskali · San Martín Texmelucan</Text>
        <PrimaryButton
          title="Ver actividad y confirmar"
          onPress={() =>
            Alert.alert('Actividad', 'Te compartiremos los detalles para confirmar tu asistencia.')
          }
        />
      </Panel>

      <View style={styles.filterRow}>
        {filters.map((item) => (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityState={{ selected: filter === item }}
            onPress={() => setFilter(item)}
            style={[styles.filterChip, filter === item && styles.filterChipActive]}>
            <Text style={[styles.filterText, filter === item && styles.filterTextActive]}>{item}</Text>
          </Pressable>
        ))}
      </View>

      {activities
        .filter((activity) => filter === 'Todas' || activity.place === filter)
        .map((activity) => (
          <Panel key={activity.day} style={styles.activityItem}>
            <View style={styles.dateBlock}>
              <Text style={styles.dateDay}>{activity.day}</Text>
              <Text style={styles.dateMonth}>{activity.month}</Text>
            </View>
            <View style={styles.activityInfo}>
              <Text style={styles.activityTitle}>{activity.title}</Text>
              <Text style={styles.eventDetail}>{activity.place} · 09:00 h</Text>
            </View>
            <Text style={styles.activityPoints}>{activity.points}</Text>
          </Panel>
        ))}
    </AppFrame>
  );
}

export function VolunteerProfileScreen() {
  return (
    <AppFrame role="volunteer" activeTab="profile" title="Mi perfil">
      <Panel style={styles.profileCard}>
        <Avatar name="Mariana López" size={76} />
        <Text style={styles.profileName}>Mariana López García</Text>
        <Text style={styles.profileSub}>Voluntaria · San Martín Texmelucan</Text>
        <Tag>Nivel 3 · Voluntaria destacada</Tag>
      </Panel>

      <SectionHeading title="Información personal" />
      <Panel>
        <ProfileDetail label="Correo electrónico" value="mariana.lopez@gmail.com" />
        <ProfileDetail label="Sede de voluntariado" value="San Martín Texmelucan" />
        <ProfileDetail label="Horas acumuladas" value="128 horas" />
      </Panel>

      <SectionHeading title="Ajustes" />
      <Panel style={styles.linksPanel}>
        <RowLink
          icon="♧"
          title="Notificaciones"
          detail="Avisos de actividades y comunidad"
          onPress={() => router.push('/volunteer/notifications')}
        />
        <RowLink icon="▤" title="Términos y privacidad" onPress={() => Alert.alert('Términos y privacidad', 'Consulta las políticas de tu comunidad Iskali.')} />
        <RowLink
          icon="⇥"
          title="Cerrar sesión"
          onPress={() =>
            Alert.alert('Cerrar sesión', '¿Quieres salir de tu cuenta?', [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Cerrar sesión', onPress: () => router.replace('/') },
            ])
          }
        />
      </Panel>
    </AppFrame>
  );
}

export function VolunteerStoreScreen() {
  const rewards = [
    { title: 'Termo Iskali', detail: 'Acero reutilizable · 500 ml', points: '650 pts', icon: '♧' },
    { title: 'Playera del colectivo', detail: 'Tallas CH a XG · Unisex', points: '900 pts', icon: '✿' },
    { title: 'Libreta de ideas', detail: 'Papel reciclado · tamaño A5', points: '350 pts', icon: '▤' },
  ];

  return (
    <AppFrame role="volunteer" activeTab="home" title="Tienda canjeable" subtitle="Reconocimientos por tu compromiso">
      <View style={styles.storeBalance}>
        <Text style={styles.storeBalanceLabel}>✿  BOLSA DE CANJE LIBRE</Text>
        <Text style={styles.storeBalanceValue}>150 pts</Text>
        <Text style={styles.storeBalanceHint}>Elige el reconocimiento que más te guste.</Text>
      </View>
      <SectionHeading title="Elige tu próximo reconocimiento" />
      {rewards.map((reward) => (
        <Panel key={reward.title} style={styles.rewardCard}>
          <View style={styles.rewardIcon}>
            <Text style={styles.rewardIconText}>{reward.icon}</Text>
          </View>
          <View style={styles.rewardDetails}>
            <Text style={styles.activityTitle}>{reward.title}</Text>
            <Text style={styles.eventDetail}>{reward.detail}</Text>
            <Text style={styles.activityPoints}>{reward.points} · disponibles</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Canjear ${reward.title}`}
            onPress={() => Alert.alert('Canje', 'La solicitud de canje estará disponible próximamente.')}
            style={styles.rewardArrow}>
            <Text style={styles.rewardArrowText}>›</Text>
          </Pressable>
        </Panel>
      ))}
    </AppFrame>
  );
}

const volunteerNotifications = [
  { icon: '♧', type: 'MEDIO AMBIENTE', time: '06 nov · 09:00 h', title: 'Sumemos vida a nuestro entorno', body: 'Súmate a la jornada de reforestación del 14 de noviembre, a las 09:00 h, en San Martín Texmelucan.', tone: 'green' as const },
  { icon: '◷', type: 'PUNTUALIDAD', time: '06 nov · 08:30 h', title: 'Cuidemos nuestra puntualidad', body: 'Los retardos y las faltas pueden afectar tu elegibilidad para convivencias. Si necesitas apoyo, acércate a coordinación.', tone: 'gold' as const },
  { icon: '▤', type: 'PLANNING · RECORDATORIO', time: '05 nov · 08:00 h', title: 'Mañana: Jornada de donación', body: 'Te esperamos el 7 de noviembre a las 10:00 h en Sede San Martín. Gracias por compartir tu tiempo.', tone: 'green' as const },
];

export function VolunteerNotificationsScreen() {
  return (
    <AppFrame role="volunteer" activeTab="home" title="Notificaciones" subtitle="Avisos de tu comunidad Iskali">
      <View style={styles.noticeCounter}>
        <Text style={styles.eventDetail}>Tus novedades importantes</Text>
        <Tag>2 nuevas</Tag>
      </View>
      {volunteerNotifications.map((notice) => (
        <Panel key={notice.title} style={styles.noticeCard}>
          <View style={styles.noticeHeading}>
            <Text style={styles.noticeIcon}>{notice.icon}</Text>
            <Text style={styles.noticeType}>{notice.type}</Text>
            <Tag tone={notice.tone}>No leída</Tag>
          </View>
          <Text style={styles.noticeTime}>{notice.time}</Text>
          <Text style={styles.noticeTitle}>{notice.title}</Text>
          <Text style={styles.eventDetail}>{notice.body}</Text>
          <Text style={styles.noticeAction}>Ver detalles  →</Text>
        </Panel>
      ))}
    </AppFrame>
  );
}

function ProfileDetail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.profileDetail}>
      <Text style={styles.profileDetailLabel}>{label}</Text>
      <Text style={styles.profileDetailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  metricsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  pointsCard: {
    padding: 18,
    borderRadius: 19,
    backgroundColor: Iskali.forestDark,
    gap: 11,
  },
  pointsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pointsEyebrow: {
    color: '#D5E9DF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  pointsIcon: {
    width: 21,
    height: 21,
    tintColor: '#D5E9DF',
  },
  pointsRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  pointsValue: {
    color: '#FFFFFF',
    fontSize: 35,
    fontWeight: '800',
  },
  pointsUnit: {
    color: '#D5E9DF',
    fontSize: 11,
  },
  pointsButton: {
    minHeight: 40,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointsButtonText: {
    color: Iskali.forest,
    fontSize: 12,
    fontWeight: '700',
  },
  pointsHint: {
    color: '#D5E9DF',
    fontSize: 11,
  },
  campPanel: {
    backgroundColor: Iskali.greenLight,
    borderColor: Iskali.greenLight,
  },
  campHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  campLabel: {
    color: Iskali.forest,
    fontSize: 9,
    fontWeight: '800',
    flexShrink: 1,
  },
  campPoints: {
    color: Iskali.forest,
    fontSize: 21,
    fontWeight: '800',
  },
  campHint: {
    color: Iskali.forest,
    fontSize: 11,
    lineHeight: 16,
  },
  eventCard: {
    gap: 10,
  },
  eventTitle: {
    color: Iskali.text,
    fontSize: 17,
    fontWeight: '700',
  },
  eventDetail: {
    color: Iskali.muted,
    fontSize: 12,
    lineHeight: 18,
  },
  footnote: {
    color: Iskali.muted,
    fontSize: 11,
    textAlign: 'center',
    paddingVertical: 6,
  },
  qrCard: {
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 0,
    overflow: 'hidden',
  },
  qrStripe: {
    width: '100%',
    marginHorizontal: -22,
    minHeight: 42,
    backgroundColor: Iskali.forest,
    paddingHorizontal: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  qrStripeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  qrStripeMark: {
    color: '#D5E9DF',
    fontSize: 8,
    fontWeight: '700',
  },
  qrName: {
    color: Iskali.text,
    fontSize: 15,
    fontWeight: '800',
    marginTop: 16,
  },
  qrImage: {
    width: 232,
    height: 232,
    marginTop: 8,
    borderRadius: 8,
  },
  qrCode: {
    color: Iskali.forest,
    fontSize: 21,
    fontWeight: '800',
  },
  qrCaption: {
    color: Iskali.muted,
    fontSize: 10,
    paddingBottom: 4,
  },
  activeEvent: {
    backgroundColor: Iskali.greenLight,
    borderColor: Iskali.greenLight,
  },
  activeEventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Iskali.green,
  },
  activeEventTitle: {
    color: Iskali.forest,
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
  qrTime: {
    color: Iskali.forest,
    fontSize: 12,
    fontWeight: '700',
  },
  featuredActivity: {
    backgroundColor: Iskali.forestDark,
    borderColor: Iskali.forestDark,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    minHeight: 34,
    borderRadius: 18,
    backgroundColor: Iskali.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Iskali.border,
  },
  filterChipActive: {
    backgroundColor: Iskali.forest,
    borderColor: Iskali.forest,
  },
  filterText: {
    color: Iskali.muted,
    fontSize: 11,
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
  },
  dateBlock: {
    width: 42,
    height: 46,
    borderRadius: 10,
    backgroundColor: Iskali.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateDay: {
    color: Iskali.forest,
    fontSize: 16,
    fontWeight: '800',
  },
  dateMonth: {
    color: Iskali.forest,
    fontSize: 8,
    fontWeight: '700',
  },
  activityInfo: {
    flex: 1,
    gap: 3,
  },
  activityTitle: {
    color: Iskali.text,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
  },
  activityPoints: {
    color: Iskali.forest,
    fontSize: 10,
    fontWeight: '700',
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: 22,
  },
  profileName: {
    color: Iskali.text,
    fontSize: 17,
    fontWeight: '700',
  },
  profileSub: {
    color: Iskali.muted,
    fontSize: 11,
    textAlign: 'center',
  },
  profileDetail: {
    paddingVertical: 7,
    gap: 4,
    borderBottomWidth: 1,
    borderBottomColor: Iskali.border,
  },
  profileDetailLabel: {
    color: Iskali.muted,
    fontSize: 10,
  },
  profileDetailValue: {
    color: Iskali.text,
    fontSize: 13,
    fontWeight: '600',
  },
  linksPanel: {
    paddingVertical: 4,
  },
  storeBalance: {
    padding: 18,
    borderRadius: 17,
    backgroundColor: Iskali.greenLight,
    gap: 7,
  },
  storeBalanceLabel: {
    color: Iskali.forest,
    fontSize: 10,
    fontWeight: '800',
  },
  storeBalanceValue: {
    color: Iskali.forest,
    fontSize: 25,
    fontWeight: '800',
  },
  storeBalanceHint: {
    color: Iskali.muted,
    fontSize: 11,
  },
  rewardCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
  },
  rewardIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Iskali.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rewardIconText: {
    color: Iskali.forest,
    fontSize: 18,
  },
  rewardDetails: {
    flex: 1,
    gap: 3,
  },
  rewardArrow: {
    padding: 5,
  },
  noticeCounter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  noticeCard: {
    gap: 9,
  },
  noticeHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  noticeIcon: {
    color: Iskali.forest,
    fontSize: 15,
  },
  noticeType: {
    color: Iskali.forest,
    fontSize: 9,
    fontWeight: '800',
    flex: 1,
  },
  noticeTime: {
    color: Iskali.muted,
    fontSize: 10,
  },
  noticeTitle: {
    color: Iskali.text,
    fontSize: 13,
    fontWeight: '700',
  },
  noticeAction: {
    color: Iskali.forest,
    fontSize: 11,
    fontWeight: '700',
  },
  rewardArrowText: {
    color: Iskali.muted,
    fontSize: 23,
    paddingHorizontal: 3,
  },
});
