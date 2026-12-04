import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Iskali } from '@/constants/iskali-theme';
import { useAuth } from '@/context/auth-context';
import { useVolunteerData } from '@/context/volunteer-context';
import { rewards, volunteerDemo } from '@/data/volunteer';
import {
  emitirCredencial,
  listarParaVoluntario,
  type Actividad,
  type CredencialActividad,
} from '@/services/actividades';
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
  const { points } = useVolunteerData();
  const [nextActivity, setNextActivity] = useState<Actividad | null>(null);
  const [activityLoading, setActivityLoading] = useState(true);
  const [activityError, setActivityError] = useState('');

  useEffect(() => {
    let active = true;

    listarParaVoluntario()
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
      role="volunteer"
      activeTab="home"
      title={`Hola, ${volunteerDemo.firstName} 👋`}
      subtitle={volunteerDemo.location}>
      <View style={styles.metricsGrid}>
        <MetricCard
          icon="◷"
          value={`${volunteerDemo.hours} h`}
          label="Horas sociales acumuladas"
        />
        <MetricCard
          icon="▤"
          value={`${volunteerDemo.eventsAttended}`}
          label="Eventos asistidos"
        />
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
          <Text style={styles.pointsValue}>{points.toLocaleString('en-US')}</Text>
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
        <Text style={styles.campPoints}>
          {volunteerDemo.campPoints.toLocaleString('en-US')} / {volunteerDemo.campGoal.toLocaleString('en-US')} pts
        </Text>
        <ProgressBar
          progress={(volunteerDemo.campPoints / volunteerDemo.campGoal) * 100}
        />
        <Text style={styles.campHint}>¡Ya puedes apartar tu lugar para el próximo campamento!</Text>
      </Panel>

      <SectionHeading
        title="Próxima actividad"
        action="Ver todas"
        onAction={() => router.replace('/volunteer/activities')}
      />
      {nextActivity ? (
        <Panel style={styles.eventCard}>
          <Tag>{nextActivity.type} · +{nextActivity.points} pts</Tag>
          <Text style={styles.eventTitle}>{nextActivity.title}</Text>
          <Text style={styles.eventDetail}>
            ◷  {formatActivityDate(nextActivity.date)} · {nextActivity.time}
          </Text>
          <Text style={styles.eventDetail}>⌖  {nextActivity.place}</Text>
          <PrimaryButton
            title="Ver actividad e inscribirme"
            onPress={() =>
              router.push({
                pathname: '/volunteer/activity/[activityId]',
                params: { activityId: nextActivity.id },
              })
            }
          />
        </Panel>
      ) : (
        <Panel style={styles.eventCard}>
          <Text style={styles.eventDetail}>
            {activityLoading ? 'Cargando actividades…' : activityError || 'No hay actividades registradas.'}
          </Text>
        </Panel>
      )}
      <Text style={styles.footnote}>Cada hora cuenta. Gracias por ser parte de Iskali.</Text>
    </AppFrame>
  );
}

export function VolunteerQrScreen() {
  const { activityId } = useLocalSearchParams<{ activityId?: string }>();
  const [activities, setActivities] = useState<Actividad[]>([]);
  const [selectedActivityId, setSelectedActivityId] = useState('');
  const [loadedRouteActivityId, setLoadedRouteActivityId] = useState<string | undefined>();
  const [credential, setCredential] = useState<{
    activityId: string;
    value: CredencialActividad;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isIssuing, setIsIssuing] = useState(false);
  const [error, setError] = useState('');
  const selectedActivity = loadedRouteActivityId === activityId
    ? activities.find((activity) => activity.id === selectedActivityId) ?? null
    : null;
  const displayedCredential =
    credential && credential.activityId === selectedActivity?.id ? credential.value : null;

  useEffect(() => {
    let active = true;

    listarParaVoluntario()
      .then((items) => {
        if (!active) {
          return;
        }

        const registeredActivities = items.filter((activity) => activity.registered);
        setActivities(registeredActivities);
        setSelectedActivityId((currentId) => {
          const routeActivity = registeredActivities.find((activity) => activity.id === activityId);
          const currentActivity = registeredActivities.find((activity) => activity.id === currentId);
          return routeActivity?.id ?? currentActivity?.id ?? registeredActivities[0]?.id ?? '';
        });
        setLoadedRouteActivityId(activityId);
        setError('');
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'No se pudieron cargar tus actividades inscritas.',
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [activityId]);

  async function requestCredential() {
    if (
      !selectedActivity
      || selectedActivity.attendanceRegistered
      || isIssuing
    ) {
      return;
    }

    setIsIssuing(true);
    setError('');
    try {
      const value = await emitirCredencial(selectedActivity.id);
      setCredential({ activityId: selectedActivity.id, value });
    } catch (requestError: unknown) {
      setCredential(null);
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo generar tu credencial de asistencia.',
      );
    } finally {
      setIsIssuing(false);
    }
  }

  return (
    <AppFrame
      role="volunteer"
      activeTab="qr"
      title="Mi QR de asistencia"
      subtitle="Credencial temporal para actividades inscritas">
      {isLoading ? (
        <Panel>
          <Text style={styles.activityStatus}>Cargando tus actividades…</Text>
        </Panel>
      ) : activities.length === 0 ? (
        <Panel>
          <Text style={styles.activityStatus}>
            {error || 'Aún no tienes actividades con inscripción activa.'}
          </Text>
          <PrimaryButton
            title="Ver actividades"
            onPress={() => router.replace('/volunteer/activities')}
          />
        </Panel>
      ) : (
        <>
          <SectionHeading title="Actividad" />
          {activities.map((activity) => (
            <Pressable
              key={activity.id}
              accessibilityRole="button"
              accessibilityState={{ selected: selectedActivityId === activity.id }}
              onPress={() => {
                if (selectedActivityId !== activity.id) {
                  setSelectedActivityId(activity.id);
                  setCredential(null);
                  setError('');
                }
              }}>
              <Panel
                style={
                  selectedActivityId === activity.id
                    ? styles.qrActivityOptionSelected
                    : styles.qrActivityOption
                }>
                <Text style={styles.qrActivityTitle}>{activity.title}</Text>
                <Text style={styles.qrActivityDetail}>
                  {formatActivityDate(activity.date)} · {activity.time} · {activity.location}
                </Text>
              </Panel>
            </Pressable>
          ))}

          {error ? <Text style={styles.activityError}>{error}</Text> : null}
          {selectedActivity?.attendanceRegistered ? (
            <Panel style={styles.activeEvent}>
              <Text style={styles.activeEventTitle}>✓ Asistencia registrada</Text>
              <Text style={styles.eventDetail}>
                Tu participación en esta actividad ya quedó confirmada.
              </Text>
            </Panel>
          ) : selectedActivity ? (
            <>
              <Panel style={styles.activeEvent}>
                <Text style={styles.activeEventTitle}>
                  {displayedCredential || selectedActivity.credentialAvailable
                    ? 'Credencial disponible'
                    : 'QR aún no disponible'}
                </Text>
                <Text style={styles.eventDetail}>
                  {displayedCredential || selectedActivity.credentialAvailable
                    ? 'Muestra este código a coordinación para registrar tu asistencia.'
                    : 'Se habilita 30 minutos antes de iniciar la actividad y vence dos horas después.'}
                </Text>
              </Panel>
              {displayedCredential ? (
                <Panel style={styles.qrCard}>
                  <View style={styles.qrStripe}>
                    <Text style={styles.qrStripeText}>✿  VOLUNTARIADO</Text>
                    <Text style={styles.qrStripeMark}>ISKALI</Text>
                  </View>
                  <Text style={styles.qrName}>{selectedActivity.title}</Text>
                  <Image
                    source={{ uri: displayedCredential.qrImage }}
                    contentFit="contain"
                    style={styles.qrImage}
                    accessibilityLabel={`Código QR de asistencia para ${selectedActivity.title}`}
                  />
                  <Text style={styles.qrCode}>PIN {displayedCredential.pin}</Text>
                  <Text style={styles.qrCaption}>
                    Válido hasta {new Date(displayedCredential.expiresAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </Panel>
              ) : null}
              <PrimaryButton
                title={
                  isIssuing
                    ? 'Generando…'
                    : displayedCredential
                      ? 'Actualizar credencial'
                      : selectedActivity.credentialAvailable
                        ? 'Generar mi QR'
                        : 'Verificar disponibilidad'
                }
                onPress={requestCredential}
                disabled={isIssuing}
              />
            </>
          ) : null}
        </>
      )}
    </AppFrame>
  );
}

export function VolunteerActivitiesScreen() {
  const [filter, setFilter] = useState('Todas');
  const filters = ['Todas', 'San Martín', 'Tlaxcala'];
  const [activityList, setActivityList] = useState<Actividad[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    listarParaVoluntario()
      .then((items) => {
        if (active) {
          setActivityList(items);
          setError('');
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'No se pudieron cargar las actividades.',
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);
  const filteredActivities = activityList.filter(
    (activity) =>
      filter === 'Todas'
      || activity.location === filter
      || activity.location === 'Ambas sedes',
  );
  const [featuredActivity, ...otherActivities] = filteredActivities;

  return (
    <AppFrame
      role="volunteer"
      activeTab="activities"
      title="Actividades"
      subtitle="Encuentra tu próxima oportunidad para participar.">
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

      {isLoading ? (
        <Panel>
          <Text style={styles.activityStatus}>Cargando actividades…</Text>
        </Panel>
      ) : error ? (
        <Panel>
          <Text style={styles.activityError}>{error}</Text>
        </Panel>
      ) : featuredActivity ? (
        <>
          <Panel style={styles.featuredActivity}>
            <Tag>{featuredActivity.type} · +{featuredActivity.points} pts</Tag>
            <Text style={styles.eventTitle}>{featuredActivity.title}</Text>
            <Text style={styles.eventDetail}>
              ◷  {formatActivityDate(featuredActivity.date)} · {featuredActivity.time}
            </Text>
            <Text style={styles.eventDetail}>
              ⌖  {featuredActivity.location} · {featuredActivity.place}
            </Text>
            <PrimaryButton
              title="Ver actividad e inscribirme"
              onPress={() =>
                router.push({
                  pathname: '/volunteer/activity/[activityId]',
                  params: { activityId: featuredActivity.id },
                })
              }
            />
          </Panel>

          {otherActivities.map((activity) => {
            const dateParts = getActivityDateParts(activity.date);
            return (
              <Pressable
                key={activity.id}
                accessibilityRole="button"
                accessibilityLabel={`Ver ${activity.title}`}
                onPress={() =>
                  router.push({
                    pathname: '/volunteer/activity/[activityId]',
                    params: { activityId: activity.id },
                  })
                }>
                <Panel style={styles.activityItem}>
                  <View style={styles.dateBlock}>
                    <Text style={styles.dateDay}>{dateParts.day}</Text>
                    <Text style={styles.dateMonth}>{dateParts.month}</Text>
                  </View>
                  <View style={styles.activityInfo}>
                    <Text style={styles.activityTitle}>{activity.title}</Text>
                    <Text style={styles.eventDetail}>
                      {activity.type} · {activity.location} · {formatActivityDate(activity.date)} · {activity.time}
                    </Text>
                  </View>
                  <Text style={styles.activityPoints}>
                    +{activity.points}<Text style={styles.eventDetail}> pts</Text>
                  </Text>
                </Panel>
              </Pressable>
            );
          })}
        </>
      ) : (
        <Panel>
          <Text style={styles.activityStatus}>No hay actividades para esta sede.</Text>
        </Panel>
      )}
    </AppFrame>
  );
}

function formatActivityDate(date: string) {
  const [year, month, day] = date.split('-');
  return year && month && day ? `${day}/${month}/${year}` : date;
}

function getActivityDateParts(date: string) {
  const [, month, day] = date.split('-');
  const months = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
  return {
    day: day ?? date,
    month: month ? months[Number(month) - 1] ?? '' : '',
  };
}

export function VolunteerProfileScreen() {
  const { signOut } = useAuth();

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
        <ProfileDetail label="Correo electrónico" value={volunteerDemo.email} />
        <ProfileDetail label="Sede de voluntariado" value={volunteerDemo.location} />
        <ProfileDetail label="Horas acumuladas" value={`${volunteerDemo.hours} horas`} />
      </Panel>

      <SectionHeading title="Ajustes" />
      <Panel style={styles.linksPanel}>
        <RowLink
          icon="♧"
          title="Notificaciones"
          detail="Avisos de actividades y comunidad"
          onPress={() => router.push('/volunteer/notifications')}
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

export function VolunteerStoreScreen() {
  const { points, inventory } = useVolunteerData();

  return (
    <AppFrame role="volunteer" activeTab="home" title="Tienda canjeable" subtitle="Reconocimientos por tu compromiso">
      <View style={styles.storeBalance}>
        <Text style={styles.storeBalanceLabel}>✿  BOLSA DE CANJE LIBRE</Text>
        <Text style={styles.storeBalanceValue}>{points.toLocaleString('en-US')} pts</Text>
        <Text style={styles.storeBalanceHint}>Elige el reconocimiento que más te guste.</Text>
      </View>
      <SectionHeading title="Elige tu próximo reconocimiento" />
      {rewards.map((reward) => (
        <Pressable
          key={reward.id}
          accessibilityRole="button"
          accessibilityLabel={`Ver ${reward.title}`}
          onPress={() =>
            router.push({
              pathname: '/volunteer/product/[productId]',
              params: { productId: reward.id },
            })
          }>
          <Panel style={styles.rewardCard}>
            <Image source={reward.image} contentFit="contain" style={styles.rewardImage} />
            <View style={styles.rewardDetails}>
              <Text style={styles.activityTitle}>{reward.title}</Text>
              <Text style={styles.eventDetail}>{reward.detail}</Text>
              <Text style={styles.activityPoints}>
                {reward.points} pts · {inventory[reward.id] ?? 0} disponibles
              </Text>
            </View>
            <Text
              accessibilityLabel={`Canjear ${reward.title}`}
              style={styles.rewardArrowText}>
              ›
            </Text>
          </Panel>
        </Pressable>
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
  qrActivityOption: {
    gap: 4,
    borderWidth: 1,
  },
  qrActivityOptionSelected: {
    gap: 4,
    borderWidth: 1,
    borderColor: Iskali.forest,
    backgroundColor: Iskali.greenLight,
  },
  qrActivityTitle: {
    color: Iskali.text,
    fontSize: 13,
    fontWeight: '700',
  },
  qrActivityDetail: {
    color: Iskali.muted,
    fontSize: 11,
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
  activityStatus: {
    color: Iskali.muted,
    fontSize: 12,
    textAlign: 'center',
  },
  activityError: {
    color: '#A1352B',
    fontSize: 12,
    lineHeight: 18,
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
  rewardImage: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: Iskali.greenLight,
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
