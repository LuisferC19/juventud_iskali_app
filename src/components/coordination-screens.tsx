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

export function CoordinationHomeScreen() {
  return (
    <AppFrame
      role="coordination"
      activeTab="home"
      title="Hola, Mariana 👋"
      subtitle="Coordinación · San Martín Texmelucan">
      <View style={styles.statsGrid}>
        <MetricCard icon="♙" value="38" label="Voluntarios activos" />
        <MetricCard icon="⌂" value="124" label="Familias atendidas" />
        <MetricCard icon="✿" value="286" label="Donaciones recibidas" />
        <MetricCard icon="✓" value="92%" label="Asistencia del mes" />
      </View>

      <SectionHeading title="Hoy en Iskali" />
      <Panel style={styles.todayCard}>
        <View style={styles.todayHeader}>
          <Tag>EN CURSO</Tag>
          <Text style={styles.todayDate}>18 NOV · 10:00 H</Text>
        </View>
        <Text style={styles.todayTitle}>Acopio solidario · Centro Iskali</Text>
        <Text style={styles.bodyText}>14 de 24 voluntarios registrados</Text>
        <PrimaryButton
          title="Abrir pase de lista"
          onPress={() => router.replace('/coordination/scan')}
        />
      </Panel>

      <SectionHeading
        title="Pendientes de revisión"
        action="Ver todo"
        onAction={() => router.replace('/coordination/evidence')}
      />
      <Panel style={styles.reviewCard}>
        <View style={styles.reviewCount}>
          <Text style={styles.reviewNumber}>3</Text>
          <View style={styles.reviewCopy}>
            <Text style={styles.reviewTitle}>aclaraciones de asistencia</Text>
            <Text style={styles.bodyText}>Revisa los registros pendientes del equipo.</Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/coordination/evidence')}
          style={styles.reviewLink}>
          <Text style={styles.reviewLinkText}>Revisar ahora  →</Text>
        </Pressable>
      </Panel>

      <Panel style={styles.campaignCard}>
        <Text style={styles.campaignLabel}>CAMPAÑAS Y CONVIVENCIAS</Text>
        <Text style={styles.campaignValue}>1,120 / 1,000 pts</Text>
        <ProgressBar progress={85} />
        <Text style={styles.campaignHint}>Meta de participación comunitaria alcanzada.</Text>
      </Panel>
    </AppFrame>
  );
}

export function CoordinationScanScreen() {
  return (
    <AppFrame
      role="coordination"
      activeTab="scan"
      title="Escanear asistencia"
      subtitle="Acopio solidario · San Martín Texmelucan">
      <Panel style={styles.eventSummary}>
        <View style={styles.todayHeader}>
          <Tag>✓  PROTECCIÓN AL MEDIO AMBIENTE</Tag>
          <Text style={styles.onlineMark}>●</Text>
        </View>
        <Text style={styles.todayTitle}>Pase de lista inverso · SMT</Text>
        <Text style={styles.bodyText}>06 nov 2026 · 10:00 h · San Martín Texmelucan</Text>
      </Panel>

      <View style={styles.scanArea}>
        <Image
          source={require('@/assets/images/codigo_qr.jpg')}
          contentFit="contain"
          style={styles.scanQr}
          accessibilityLabel="Vista previa del código QR de asistencia"
        />
        <View style={styles.scanCorners}>
          <View style={[styles.corner, styles.cornerTopLeft]} />
          <View style={[styles.corner, styles.cornerTopRight]} />
          <View style={[styles.corner, styles.cornerBottomLeft]} />
          <View style={[styles.corner, styles.cornerBottomRight]} />
        </View>
        <Text style={styles.scanName}>J-MT-024</Text>
      </View>

      <Panel style={styles.scanResult}>
        <View style={styles.scanResultHeader}>
          <View style={styles.checkBadge}>
            <Text style={styles.checkText}>✓</Text>
          </View>
          <View style={styles.reviewCopy}>
            <Text style={styles.reviewTitle}>Mariana López García</Text>
            <Text style={styles.pointsAdded}>+15 pts agregados a ambas bolsas</Text>
          </View>
        </View>
        <View style={styles.rewardTags}>
          <Tag>◷  Requisitos +15</Tag>
          <Tag>✿  Campamentos +15</Tag>
        </View>
      </Panel>

      <Text style={styles.scanHint}>Mantén el código dentro del recuadro.</Text>
      <PrimaryButton
        title="Escanear siguiente QR"
        icon="▦"
        onPress={() =>
          Alert.alert(
            'Modo de demostración',
            'No se registró asistencia. Conecta un lector QR para habilitar el escaneo.',
          )
        }
      />

      <Panel style={styles.attendanceCount}>
        <Text style={styles.campaignLabel}>VOLUNTARIOS REGISTRADOS EN LA JORNADA</Text>
        <Text style={styles.countValue}>20 <Text style={styles.countUnit}>de 30 esperados · 66%</Text></Text>
        <ProgressBar progress={66} />
        <Text style={styles.bodyText}>20 sincronizados · 12 en el dispositivo</Text>
      </Panel>
    </AppFrame>
  );
}

export function CoordinationEvidenceScreen() {
  return (
    <AppFrame
      role="coordination"
      activeTab="evidence"
      title="Evidencia fotográfica"
      subtitle="Apoyo_ENT-SMT-038.jpg · 1.8 MB">
      <View style={styles.offlineNotice}>
        <Text style={styles.offlineIcon}>⌁</Text>
        <Text style={styles.offlineText}>
          Vista de muestra sin conexión. La evidencia aún no se guarda ni se sincroniza.
        </Text>
      </View>

      <Text style={styles.fieldHeading}>Evidencia fotográfica</Text>
      <Text style={styles.bodyText}>Apoyo_ENT-SMT-038.jpg · 1.8 MB</Text>
      <Panel style={styles.evidenceImagePanel}>
        <Image
          source={require('@/assets/images/evidencia.jpg')}
          contentFit="contain"
          style={styles.evidenceImage}
          accessibilityLabel="Vista previa de evidencia"
        />
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            Alert.alert('Agregar evidencia', 'La selección de fotos estará disponible al conectar la cámara del dispositivo.')
          }
          style={styles.changePhoto}>
          <Text style={styles.changePhotoText}>▧  Cambiar foto</Text>
        </Pressable>
      </Panel>

      <Panel style={styles.beneficiaryCard}>
        <View style={styles.beneficiaryAvatar}>
          <Text style={styles.beneficiaryInitial}>R</Text>
        </View>
        <View style={styles.reviewCopy}>
          <Text style={styles.reviewTitle}>Rosa M. · Beneficiaria</Text>
          <Text style={styles.bodyText}>BEN-SMT-018 · San Martín Texmelucan</Text>
        </View>
        <Tag>Guardado local</Tag>
      </Panel>

      <Panel style={styles.evidenceDetails}>
        <Text style={styles.fieldHeading}>Apoyo alimentario</Text>
        <Text style={styles.todayTitle}>Despensa de productos básicos</Text>
        <Text style={styles.bodyText}>Donación física · Sin domicilio necesario</Text>
        <View style={styles.divider} />
        <Text style={styles.fieldHeading}>Descripción</Text>
        <Text style={styles.bodyText}>
          Entrega de despensa registrada en la jornada comunitaria de esta semana.
        </Text>
      </Panel>

      <PrimaryButton
        title="Guardar cambios"
        onPress={() =>
          Alert.alert(
            'Modo de demostración',
            'La evidencia no se guardó. Conecta almacenamiento local para habilitar esta acción.',
          )
        }
      />
      <Text style={styles.bodyText}>La selección y sincronización de evidencia aún no están conectadas.</Text>
    </AppFrame>
  );
}

export function CoordinationProfileScreen() {
  return (
    <AppFrame role="coordination" activeTab="profile" title="Mi perfil">
      <View style={styles.profileHeader}>
        <View style={styles.profileCover}>
          <Text style={styles.coverTitle}>JUVENTUD ISKALI</Text>
          <Text style={styles.coverSubtitle}>Tu compromiso deja huella.</Text>
        </View>
        <View style={styles.profileAvatarWrap}>
          <Avatar name="Mariana López" size={76} />
        </View>
        <Text style={styles.profileName}>Mariana López García</Text>
        <Text style={styles.bodyText}>Coordinación · San Martín Texmelucan</Text>
      </View>

      <SectionHeading title="Información sobre ti" />
      <Panel>
        <View style={styles.profileField}>
          <Text style={styles.fieldLabel}>Nombre completo</Text>
          <Text style={styles.profileValue}>Mariana López García</Text>
        </View>
        <View style={styles.profileField}>
          <Text style={styles.fieldLabel}>Sede de coordinación</Text>
          <Text style={styles.profileValue}>⌖  San Martín Texmelucan</Text>
        </View>
        <View style={styles.profileField}>
          <Text style={styles.fieldLabel}>Rol en el proyecto</Text>
          <Text style={styles.profileValue}>Coordinación · Nivel 3</Text>
        </View>
        <PrimaryButton
          title="Guardar cambios"
          icon="✓"
          onPress={() =>
            Alert.alert('Modo de demostración', 'Los cambios del perfil aún no se guardan.')
          }
        />
      </Panel>

      <SectionHeading title="Ajustes" />
      <Panel style={styles.settingsPanel}>
        <RowLink
          icon="♧"
          title="Notificaciones"
          onPress={() => router.push('/coordination/notifications')}
        />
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

const coordinationNotifications = [
  { title: 'La jornada inicia a las 10:00', category: 'Cambio de horario', detail: 'Se recorre una hora. Avisa al equipo y ajusta el pase de lista.', location: 'Acopio solidario · Centro Iskali', time: 'Hace 10 min', priority: 'Prioridad alta', unread: true },
  { title: 'Mañana: acopio solidario', category: 'Próximo evento', detail: 'Revisa la lista de voluntarios y los puntos de recepción con tu equipo.', location: 'Acopio solidario · Centro Iskali', time: 'Hace 1 h', priority: 'Prioridad normal', unread: true },
  { title: 'Acuerdos de reunión disponibles', category: 'Organización', detail: 'Consulta la distribución de tareas para la próxima jornada.', location: 'Reunión de coordinación · SMT', time: 'Ayer', priority: 'Prioridad normal', unread: true },
];

export function CoordinationNotificationsScreen() {
  const [filter, setFilter] = useState('Todas');
  const [notices, setNotices] = useState(coordinationNotifications);
  const unreadCount = notices.filter((notice) => notice.unread).length;
  const highPriorityUnreadCount = notices.filter(
    (notice) => notice.unread && notice.priority === 'Prioridad alta',
  ).length;
  const filters = [
    { key: 'Todas', label: `Todas ${notices.length}` },
    { key: 'Sin leer', label: `Sin leer ${unreadCount}` },
    { key: 'Prioridad alta', label: `Prioridad alta ${highPriorityUnreadCount}` },
  ];

  return (
    <AppFrame
      role="coordination"
      activeTab="home"
      title="Notificaciones"
      subtitle="Avisos de tus eventos y pendientes del equipo.">
      <View style={styles.noticeSummary}>
        <Tag>{unreadCount} sin leer · {highPriorityUnreadCount} de prioridad alta</Tag>
        <Text style={styles.campaignLabel}>SMT</Text>
      </View>
      <View style={styles.filterRow}>
        {filters.map((item) => (
            <Pressable
              key={item.key}
              accessibilityRole="button"
              accessibilityState={{ selected: filter === item.key }}
              onPress={() => setFilter(item.key)}
              style={[styles.filterChip, filter === item.key && styles.filterChipActive]}>
              <Text style={[styles.filterText, filter === item.key && styles.filterTextActive]}>{item.label}</Text>
            </Pressable>
        ))}
      </View>
      {notices
        .filter((notice) => {
          if (filter === 'Sin leer') return notice.unread;
          if (filter === 'Prioridad alta') {
            return notice.unread && notice.priority === 'Prioridad alta';
          }
          return true;
        })
        .map((notice, index) => (
        <Panel key={notice.title} style={styles.coordinationNotice}>
          <View style={styles.noticeTop}>
            <Text style={styles.noticeIcon}>{index === 0 ? '◷' : index === 1 ? '▤' : '♙'}</Text>
            <Text style={styles.noticeCategory}>{notice.category.toUpperCase()}</Text>
            <Text style={styles.noticeTime}>{notice.time}</Text>
          </View>
          <Text style={styles.noticeTitle}>{notice.title}</Text>
          <Text style={styles.bodyText}>{notice.detail}</Text>
          <Text style={styles.bodyText}>{notice.location} · 09:00–10:00 h</Text>
          <View style={styles.noticeBottom}>
            <Tag tone={index === 0 ? 'gold' : 'green'}>{notice.priority}</Tag>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={notice.unread ? 'Marcar como leída' : 'Notificación leída'}
              disabled={!notice.unread}
              onPress={() =>
                setNotices((current) =>
                  current.map((item) =>
                    item.title === notice.title ? { ...item, unread: false } : item,
                  ),
                )
              }>
              <Text style={styles.noticeAction}>
                {notice.unread ? 'Marcar como leída' : 'Leída ✓'}
              </Text>
            </Pressable>
          </View>
        </Panel>
      ))}
    </AppFrame>
  );
}

const styles = StyleSheet.create({
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  todayCard: {
    gap: 10,
  },
  todayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  todayDate: {
    color: Iskali.muted,
    fontSize: 9,
    fontWeight: '700',
  },
  todayTitle: {
    color: Iskali.text,
    fontSize: 15,
    fontWeight: '700',
  },
  bodyText: {
    color: Iskali.muted,
    fontSize: 11,
    lineHeight: 16,
  },
  reviewCard: {
    gap: 10,
  },
  reviewCount: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  reviewNumber: {
    color: Iskali.forest,
    fontSize: 28,
    fontWeight: '800',
  },
  reviewCopy: {
    flex: 1,
    gap: 3,
  },
  reviewTitle: {
    color: Iskali.text,
    fontSize: 13,
    fontWeight: '700',
  },
  reviewLink: {
    alignSelf: 'flex-start',
  },
  reviewLinkText: {
    color: Iskali.forest,
    fontSize: 12,
    fontWeight: '700',
  },
  campaignCard: {
    backgroundColor: Iskali.forestDark,
    borderColor: Iskali.forestDark,
  },
  campaignLabel: {
    color: '#D5E9DF',
    fontSize: 9,
    fontWeight: '800',
  },
  campaignValue: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '800',
  },
  campaignHint: {
    color: '#D5E9DF',
    fontSize: 11,
  },
  onlineMark: {
    color: Iskali.green,
    fontSize: 12,
  },
  eventSummary: {
    gap: 8,
  },
  scanArea: {
    minHeight: 310,
    borderRadius: 19,
    backgroundColor: '#213F35',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  scanQr: {
    width: 185,
    height: 185,
    borderRadius: 12,
  },
  scanCorners: {
    position: 'absolute',
    width: 222,
    height: 222,
  },
  corner: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderColor: '#FFFFFF',
  },
  cornerTopLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 8,
  },
  cornerTopRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: 8,
  },
  cornerBottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 8,
  },
  cornerBottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 8,
  },
  scanName: {
    position: 'absolute',
    bottom: 15,
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  scanResult: {
    gap: 10,
  },
  scanResultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Iskali.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: {
    color: Iskali.forest,
    fontWeight: '800',
  },
  pointsAdded: {
    color: Iskali.green,
    fontSize: 10,
    fontWeight: '700',
  },
  rewardTags: {
    flexDirection: 'row',
    gap: 7,
    flexWrap: 'wrap',
  },
  scanHint: {
    color: Iskali.muted,
    fontSize: 11,
    textAlign: 'center',
  },
  attendanceCount: {
    backgroundColor: Iskali.forestDark,
    borderColor: Iskali.forestDark,
  },
  countValue: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: '800',
  },
  countUnit: {
    color: '#D5E9DF',
    fontSize: 11,
    fontWeight: '500',
  },
  offlineNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F1D9B3',
    backgroundColor: '#FFF5E7',
  },
  offlineIcon: {
    color: Iskali.warning,
    fontSize: 17,
  },
  offlineText: {
    flex: 1,
    color: '#79501B',
    fontSize: 11,
    lineHeight: 16,
  },
  fieldHeading: {
    color: Iskali.text,
    fontSize: 12,
    fontWeight: '700',
  },
  evidenceImagePanel: {
    position: 'relative',
    padding: 0,
    overflow: 'hidden',
  },
  evidenceImage: {
    width: '100%',
    height: 210,
  },
  changePhoto: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  changePhotoText: {
    color: Iskali.forest,
    fontSize: 10,
    fontWeight: '700',
  },
  beneficiaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    backgroundColor: Iskali.greenLight,
  },
  beneficiaryAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#D3E5DA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  beneficiaryInitial: {
    color: Iskali.forest,
    fontWeight: '800',
  },
  evidenceDetails: {
    gap: 9,
  },
  divider: {
    height: 1,
    backgroundColor: Iskali.border,
  },
  profileHeader: {
    backgroundColor: Iskali.surface,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: Iskali.border,
    overflow: 'hidden',
    alignItems: 'center',
    paddingBottom: 17,
    gap: 7,
  },
  profileCover: {
    width: '100%',
    backgroundColor: Iskali.forest,
    minHeight: 82,
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 5,
  },
  coverTitle: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  coverSubtitle: {
    color: '#CDE0D5',
    fontSize: 9,
  },
  profileAvatarWrap: {
    marginTop: -38,
  },
  profileName: {
    color: Iskali.text,
    fontSize: 16,
    fontWeight: '700',
  },
  profileField: {
    gap: 6,
  },
  fieldLabel: {
    color: Iskali.muted,
    fontSize: 10,
  },
  profileValue: {
    color: Iskali.text,
    fontSize: 12,
    fontWeight: '600',
    padding: 10,
    borderRadius: 9,
    backgroundColor: Iskali.background,
  },
  settingsPanel: {
    paddingVertical: 4,
  },
  noticeSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 7,
  },
  filterChip: {
    minHeight: 32,
    paddingHorizontal: 9,
    borderRadius: 16,
    backgroundColor: Iskali.surface,
    borderWidth: 1,
    borderColor: Iskali.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipActive: {
    backgroundColor: Iskali.forest,
    borderColor: Iskali.forest,
  },
  filterText: {
    color: Iskali.muted,
    fontSize: 9,
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  coordinationNotice: {
    gap: 9,
  },
  noticeTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  noticeIcon: {
    color: Iskali.forest,
    fontSize: 15,
  },
  noticeCategory: {
    color: Iskali.forest,
    fontSize: 9,
    fontWeight: '800',
    flex: 1,
  },
  noticeTime: {
    color: Iskali.muted,
    fontSize: 9,
  },
  noticeBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
});
