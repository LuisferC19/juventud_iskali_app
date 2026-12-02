import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Iskali } from '@/constants/iskali-theme';
import { useVolunteerData } from '@/context/volunteer-context';
import { listar, type Actividad } from '@/services/actividades';
import { AppFrame, Panel, PrimaryButton, Tag, TextButton } from '@/components/iskali-ui';

export function VolunteerActivityDetailScreen() {
  const { activityId } = useLocalSearchParams<{ activityId: string }>();
  const { attendance, toggleAttendance } = useVolunteerData();
  const [activity, setActivity] = useState<Actividad | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    listar()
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

  const confirmed = attendance[activity.id] === true;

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
          ♙  Cupo: {activity.capacity} voluntarios ({activity.confirmed} confirmados)
        </Text>
      </Panel>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Descripción</Text>
        <Text style={styles.bodyText}>{activity.description}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Qué llevar</Text>
        <Text style={styles.bodyText}>{activity.whatToBring}</Text>
      </View>

      <Panel style={styles.rewardPanel}>
        <Text style={styles.rewardText}>Recompensa: +{activity.points} pts al registrar tu asistencia</Text>
      </Panel>

      {confirmed ? (
        <>
          <Panel style={styles.confirmedPanel}>
            <Text style={styles.confirmedText}>✓ Asistencia confirmada</Text>
          </Panel>
          <PrimaryButton
            title="Cancelar mi asistencia"
            onPress={() => toggleAttendance(activity.id)}
          />
        </>
      ) : (
        <PrimaryButton
          title="Confirmar asistencia"
          onPress={() => toggleAttendance(activity.id)}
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
});
