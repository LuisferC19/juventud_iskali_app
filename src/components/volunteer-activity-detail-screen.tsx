import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Iskali } from '@/constants/iskali-theme';
import {
  cancelarInscripcion,
  inscribir,
  listarParaVoluntario,
  type Actividad,
} from '@/services/actividades';
import { AppFrame, Panel, PrimaryButton, Tag, TextButton } from '@/components/iskali-ui';

export function VolunteerActivityDetailScreen() {
  const { activityId } = useLocalSearchParams<{ activityId: string }>();
  const [activity, setActivity] = useState<Actividad | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    listarParaVoluntario()
      .then((items) => {
        if (active) {
          setActivity(items.find((item) => item.id === activityId) ?? null);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'No se pudo cargar la actividad.',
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

  async function toggleRegistration() {
    if (!activity || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      if (activity.registered) {
        await cancelarInscripcion(activity.id);
      } else {
        await inscribir(activity.id);
      }

      setActivity({
        ...activity,
        registered: !activity.registered,
        confirmed: activity.confirmed + (activity.registered ? -1 : 1),
      });
    } catch (registrationError: unknown) {
      setError(
        registrationError instanceof Error
          ? registrationError.message
          : 'No se pudo actualizar tu inscripción.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <AppFrame role="volunteer" activeTab="activities" title="Cargando actividad">
        <Panel>
          <Text style={styles.bodyText}>Cargando los detalles…</Text>
        </Panel>
      </AppFrame>
    );
  }

  if (!activity) {
    return (
      <AppFrame role="volunteer" activeTab="activities" title="Actividad no encontrada">
        <TextButton title="← Actividades" onPress={() => router.back()} />
        <Panel>
          <Text style={styles.bodyText}>
            {error || 'No encontramos esta actividad. Vuelve a la lista para elegir otra.'}
          </Text>
          <PrimaryButton title="Ver actividades" onPress={() => router.replace('/volunteer/activities')} />
        </Panel>
      </AppFrame>
    );
  }

  return (
    <AppFrame role="volunteer" activeTab="activities" title={activity.title} subtitle={activity.date}>
      <TextButton title="← Actividades" onPress={() => router.back()} />

      <Panel>
        <View style={styles.activityMeta}>
          <Tag>{activity.type} · +{activity.points} pts</Tag>
          <Text style={styles.bodyText}>{activity.date}</Text>
        </View>
        <Text style={styles.detailText}>⌖  {activity.place}</Text>
        <Text style={styles.detailText}>◷  {activity.time}</Text>
        <Text style={styles.detailText}>
          ♙  {activity.capacity === null
            ? `${activity.confirmed} personas inscritas`
            : `Cupo: ${activity.capacity} voluntarios (${activity.confirmed} inscritos)`}
        </Text>
      </Panel>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Descripción</Text>
        <Text style={styles.bodyText}>{activity.description || 'Sin descripción disponible.'}</Text>
      </View>

      {activity.whatToBring ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Qué llevar</Text>
          <Text style={styles.bodyText}>{activity.whatToBring}</Text>
        </View>
      ) : null}

      <Panel style={styles.rewardPanel}>
        <Text style={styles.rewardText}>Recompensa: +{activity.points} pts al registrar tu asistencia</Text>
      </Panel>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      {activity.registered ? (
        <>
          <Panel style={styles.confirmedPanel}>
            <Text style={styles.confirmedText}>
              {activity.attendanceRegistered
                ? '✓ Asistencia registrada'
                : '✓ Inscripción confirmada'}
            </Text>
          </Panel>
          <PrimaryButton
            title={activity.attendanceRegistered ? 'Ver estado de asistencia' : 'Mostrar mi QR de asistencia'}
            onPress={() =>
              router.push({
                pathname: '/volunteer/qr',
                params: { activityId: activity.id },
              })
            }
          />
          {!activity.attendanceRegistered ? (
            <PrimaryButton
              title={isSubmitting ? 'Actualizando…' : 'Cancelar inscripción'}
              onPress={toggleRegistration}
              disabled={isSubmitting}
            />
          ) : null}
        </>
      ) : (
        <PrimaryButton
          title={isSubmitting ? 'Inscribiendo…' : 'Inscribirme'}
          onPress={toggleRegistration}
          disabled={isSubmitting}
        />
      )}
    </AppFrame>
  );
}

const styles = StyleSheet.create({
  activityMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  detailText: {
    color: Iskali.text,
    fontSize: 13,
    lineHeight: 20,
  },
  section: {
    gap: 6,
  },
  sectionTitle: {
    color: Iskali.text,
    fontSize: 16,
    fontWeight: '700',
  },
  bodyText: {
    color: Iskali.muted,
    fontSize: 12,
    lineHeight: 19,
  },
  rewardPanel: {
    backgroundColor: Iskali.greenLight,
    borderColor: Iskali.greenLight,
  },
  rewardText: {
    color: Iskali.forest,
    fontSize: 13,
    fontWeight: '600',
  },
  confirmedPanel: {
    backgroundColor: Iskali.greenLight,
    borderColor: Iskali.greenLight,
  },
  confirmedText: {
    color: Iskali.forest,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  errorText: {
    color: '#A1352B',
    fontSize: 12,
    lineHeight: 18,
  },
});
