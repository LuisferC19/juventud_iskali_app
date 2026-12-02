import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Iskali } from '@/constants/iskali-theme';
import { useCoordinationData } from '@/context/coordination-context';
import { useAuth } from '@/context/auth-context';
import { attendanceVolunteers, coordinationDemo } from '@/data/coordination';
import { listar, type Actividad } from '@/services/actividades';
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
  const { registeredCount, pendingReviews } = useCoordinationData();
  const [nextActivity, setNextActivity] = useState<Actividad | null>(null);
  const [activityLoading, setActivityLoading] = useState(true);
  const [activityError, setActivityError] = useState('');

  useEffect(() => {
    let active = true;

    listar()
      .then((items) => {
        if (active) {
          setNextActivity(items[0] ?? null);
          setActivityError('');
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setActivityError(
            error instanceof Error ? error.message : 'No se pudieron cargar las actividades.',
          );
        }
      })
      .finally(() => {
        if (active) {
          setActivityLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <AppFrame
      role="coordination"
      activeTab="home"
      title={coordinationDemo.name}
      subtitle={`${coordinationDemo.role} · ${coordinationDemo.location}`}>
      <View style={styles.statsGrid}>
        {coordinationDemo.stats.map((stat) => (
          <MetricCard
            key={stat.label}
            icon={stat.icon}
            value={stat.value}
            label={stat.label}
          />
        ))}
      </View>

      <SectionHeading title="Hoy en Iskali" />
      <Panel style={styles.todayCard}>
        <View style={styles.todayHeader}>
          <Tag>EN CURSO</Tag>
          <Text style={styles.todayDate}>
            {nextActivity
              ? `${formatActivityDate(nextActivity.date)} · ${nextActivity.time}`
              : activityLoading
                ? 'Cargando…'
                : 'Sin actividades'}
          </Text>
        </View>
        <Text style={styles.todayTitle}>
          {nextActivity ? nextActivity.title : activityError || 'No hay actividades registradas.'}
        </Text>
        {nextActivity ? (
          <Text style={styles.bodyText}>
            {nextActivity.location} · {nextActivity.place}
          </Text>
        ) : null}
        <Text style={styles.bodyText}>
          {registeredCount} de {nextActivity?.capacity ?? coordinationDemo.event.expectedVolunteers} voluntarios registrados
        </Text>
        <PrimaryButton
          title="Abrir pase de lista"
          onPress={() => router.replace('/coordination/scan')}
        />
      </Panel>

      <PrimaryButton
        title="Gestionar actividades"
        onPress={() => router.push('./activities')}
      />

      <SectionHeading
        title="Pendientes de revisión"
        action="Ver todo"
        onAction={() => router.push('/coordination/reviews')}
      />
      <Panel style={styles.reviewCard}>
        <View style={styles.reviewCount}>
          <Text style={styles.reviewNumber}>{pendingReviews.length}</Text>
          <View style={styles.reviewCopy}>
            <Text style={styles.reviewTitle}>aclaraciones de asistencia</Text>
            <Text style={styles.bodyText}>Revisa los registros pendientes del equipo.</Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/coordination/reviews')}
          style={styles.reviewLink}>
          <Text style={styles.reviewLinkText}>Revisar ahora  →</Text>
        </Pressable>
      </Panel>
    </AppFrame>
  );
}

export function CoordinationScanScreen() {
  const {
    attendance,
    closed,
    scanMessage,
    registeredCount,
    toggleVolunteer,
    scanNextQr,
    closeAttendance,
  } = useCoordinationData();
  const progress = (registeredCount / coordinationDemo.event.expectedVolunteers) * 100;

  return (
    <AppFrame
      role="coordination"
      activeTab="scan"
      title="Pase de lista"
      subtitle={`${coordinationDemo.event.title} · ${coordinationDemo.location}`}>
      <Panel style={styles.eventSummary}>
        <View style={styles.todayHeader}>
          <Tag>EN CURSO</Tag>
          <Text style={styles.todayDate}>06 NOV · 10:00 H</Text>
        </View>
        <Text style={styles.todayTitle}>{coordinationDemo.event.title}</Text>
        <Text style={styles.bodyText}>{coordinationDemo.location}</Text>
        <Text style={styles.countValue}>
          {registeredCount}
          <Text style={styles.countUnit}> de {coordinationDemo.event.expectedVolunteers}</Text>
        </Text>
        <ProgressBar progress={progress} />
      </Panel>

      <SectionHeading title="Faltan por registrar" />
      {attendanceVolunteers.map((volunteer) => {
        const checked = attendance[volunteer.id] === true;
        return (
          <Pressable
            key={volunteer.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked, disabled: closed }}
            disabled={closed}
            onPress={() => toggleVolunteer(volunteer.id)}
            style={styles.attendanceRow}>
            <Text style={styles.volunteerName}>{volunteer.name}</Text>
            <View style={[styles.checkBox, checked && styles.checkBoxSelected]}>
              {checked && <Text style={styles.checkMark}>✓</Text>}
            </View>
          </Pressable>
        );
      })}

      {closed ? (
        <Panel style={styles.closedPanel}>
          <Text style={styles.closedText}>✓ Pase de lista cerrado</Text>
        </Panel>
      ) : (
        <>
          <PrimaryButton title="▦  Escanear QR" onPress={scanNextQr} />
          {scanMessage ? (
            <Panel style={styles.scanMessagePanel}>
              <Text style={styles.scanMessageText}>✓ {scanMessage}</Text>
            </Panel>
          ) : null}
          <PrimaryButton title="Cerrar pase de lista" onPress={closeAttendance} />
        </>
      )}
    </AppFrame>
  );
}

export function CoordinationEvidenceScreen() {
  const { evidencePhotos, evidenceSent, addEvidence, sendEvidence } = useCoordinationData();
  const [pickerError, setPickerError] = useState('');

  async function pickImages() {
    setPickerError('');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        quality: 0.8,
      });
      if (!result.canceled) {
        addEvidence(result.assets.map((asset) => asset.uri));
      }
    } catch (error) {
      setPickerError(
        error instanceof Error
          ? `No se pudieron elegir fotos: ${error.message}`
          : 'No se pudieron elegir fotos. Intenta de nuevo.',
      );
    }
  }

  async function takePhoto() {
    setPickerError('');
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setPickerError('Se necesita permiso de cámara para tomar una foto.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      });
      if (!result.canceled) {
        addEvidence(result.assets.map((asset) => asset.uri));
      }
    } catch (error) {
      setPickerError(
        error instanceof Error
          ? `No se pudo abrir la cámara: ${error.message}`
          : 'No se pudo abrir la cámara. Intenta de nuevo.',
      );
    }
  }

  return (
    <AppFrame
      role="coordination"
      activeTab="evidence"
      title="Evidencia fotográfica"
      subtitle="Sube fotos de la actividad de hoy.">
      <Panel style={styles.photoPickerPanel}>
        <View style={styles.cameraIcon}>
          <Text style={styles.cameraIconText}>▧</Text>
        </View>
        <Text style={styles.bodyText}>Agrega fotos como evidencia de la actividad.</Text>
        <View style={styles.photoActions}>
          <View style={styles.photoActionButton}>
            <PrimaryButton title="Tomar foto" onPress={takePhoto} />
          </View>
          <View style={styles.photoActionButton}>
            <PrimaryButton title="Elegir foto" onPress={pickImages} />
          </View>
        </View>
      </Panel>

      {pickerError ? <Text style={styles.pickerError}>{pickerError}</Text> : null}

      {evidencePhotos.length > 0 ? (
        <View style={styles.photoGrid}>
          {evidencePhotos.map((uri, index) => (
            <Image
              key={`${uri}-${index}`}
              source={{ uri }}
              contentFit="cover"
              style={styles.photoThumbnail}
              accessibilityLabel={`Evidencia fotográfica ${index + 1}`}
            />
          ))}
        </View>
      ) : (
        <Text style={styles.emptyPhotos}>Aún no hay fotos.</Text>
      )}

      {evidenceSent ? (
        <Panel style={styles.sentPanel}>
          <Text style={styles.sentText}>✓ Evidencia enviada ({evidencePhotos.length})</Text>
        </Panel>
      ) : evidencePhotos.length > 0 ? (
        <PrimaryButton title="Enviar evidencia" onPress={sendEvidence} />
      ) : null}
    </AppFrame>
  );
}

export function CoordinationReviewsScreen() {
  const { pendingReviews, resolveReview } = useCoordinationData();
  const [resolutionMessage, setResolutionMessage] = useState('');

  function decide(reviewId: string, name: string, decision: 'Aprobada' | 'Rechazada') {
    resolveReview(reviewId);
    setResolutionMessage(`${decision}: aclaración de ${name}.`);
  }

  return (
    <AppFrame
      role="coordination"
      activeTab="home"
      title="Aclaraciones"
      subtitle="Pendientes de revisión">
      {resolutionMessage ? <Text style={styles.reviewFeedback}>{resolutionMessage}</Text> : null}
      {pendingReviews.length === 0 ? (
        <Panel style={styles.sentPanel}>
          <Text style={styles.sentText}>✓ No hay pendientes</Text>
        </Panel>
      ) : (
        pendingReviews.map((review) => (
          <Panel key={review.id} style={styles.reviewItem}>
            <Text style={styles.reviewTitle}>{review.name}</Text>
            <Text style={styles.bodyText}>{review.detail}</Text>
            <View style={styles.reviewActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => decide(review.id, review.name, 'Aprobada')}
                style={styles.approveButton}>
                <Text style={styles.approveButtonText}>Aprobar</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => decide(review.id, review.name, 'Rechazada')}
                style={styles.rejectButton}>
                <Text style={styles.rejectButtonText}>Rechazar</Text>
              </Pressable>
            </View>
          </Panel>
        ))
      )}
    </AppFrame>
  );
}

export function CoordinationProfileScreen() {
  const { signOut } = useAuth();

  return (
    <AppFrame role="coordination" activeTab="profile" title="Mi perfil">
      <Panel style={styles.profileCard}>
        <Avatar name="Mariana López" size={76} />
        <Text style={styles.profileName}>Mariana López García</Text>
        <Text style={styles.bodyText}>Coordinadora · San Martín Texmelucan</Text>
        <Tag>Nivel 3 · Coordinadora</Tag>
      </Panel>

      <SectionHeading title="Información personal" />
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
          <Text style={styles.profileValue}>Coordinadora</Text>
        </View>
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
          onPress={async () => {
            try {
              await signOut();
            } catch (logoutError: unknown) {
              Alert.alert(
                'Sesión cerrada en este dispositivo',
                logoutError instanceof Error
                  ? `No se pudo revocar el token en el servidor: ${logoutError.message}`
                  : 'No se pudo revocar el token en el servidor.',
              );
            } finally {
              router.replace('/');
            }
          }}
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

function formatActivityDate(date: string) {
  const [year, month, day] = date.split('-');
  return year && month && day ? `${day}/${month}/${year}` : date;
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
  reviewItem: {
    gap: 10,
  },
  reviewActions: {
    flexDirection: 'row',
    gap: 8,
  },
  approveButton: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: Iskali.forest,
  },
  approveButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  rejectButton: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: Iskali.greenLight,
  },
  rejectButtonText: {
    color: Iskali.forest,
    fontSize: 13,
    fontWeight: '700',
  },
  reviewFeedback: {
    color: Iskali.forest,
    fontSize: 12,
    fontWeight: '600',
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
  attendanceRow: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Iskali.border,
    backgroundColor: Iskali.surface,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  volunteerName: {
    flex: 1,
    color: Iskali.text,
    fontSize: 13,
    fontWeight: '600',
  },
  checkBox: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Iskali.forest,
  },
  checkBoxSelected: {
    backgroundColor: Iskali.forest,
  },
  checkMark: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  closedPanel: {
    backgroundColor: Iskali.greenLight,
    borderColor: Iskali.greenLight,
  },
  closedText: {
    color: Iskali.forest,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  scanMessagePanel: {
    backgroundColor: Iskali.greenLight,
    borderColor: Iskali.greenLight,
  },
  scanMessageText: {
    color: Iskali.forest,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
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
  photoPickerPanel: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  cameraIcon: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 32,
    backgroundColor: Iskali.greenLight,
  },
  cameraIconText: {
    color: Iskali.forest,
    fontSize: 27,
  },
  photoActions: {
    width: '100%',
    flexDirection: 'row',
    gap: 8,
  },
  photoActionButton: {
    flex: 1,
  },
  pickerError: {
    color: '#A1352B',
    fontSize: 12,
    lineHeight: 18,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  photoThumbnail: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: 12,
    backgroundColor: Iskali.greenLight,
  },
  emptyPhotos: {
    color: Iskali.muted,
    fontSize: 12,
    textAlign: 'center',
  },
  sentPanel: {
    backgroundColor: Iskali.greenLight,
    borderColor: Iskali.greenLight,
  },
  sentText: {
    color: Iskali.forest,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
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
  profileCard: {
    alignItems: 'center',
    paddingVertical: 22,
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
