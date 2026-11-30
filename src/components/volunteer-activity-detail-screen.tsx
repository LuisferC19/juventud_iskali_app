import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Iskali } from '@/constants/iskali-theme';
import { useVolunteerData } from '@/context/volunteer-context';
import { activities, featuredActivity } from '@/data/volunteer';
import { AppFrame, Panel, PrimaryButton, Tag, TextButton } from '@/components/iskali-ui';

const allActivities = [featuredActivity, ...activities];

export function VolunteerActivityDetailScreen() {
  const { activityId } = useLocalSearchParams<{ activityId: string }>();
  const { attendance, toggleAttendance } = useVolunteerData();
  const activity = allActivities.find((item) => item.id === activityId);

  if (!activity) {
    return (
      <AppFrame role="volunteer" activeTab="activities" title="Actividad no encontrada">
        <TextButton title="← Actividades" onPress={() => router.back()} />
        <Panel>
          <Text style={styles.bodyText}>No encontramos esta actividad. Vuelve a la lista para elegir otra.</Text>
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
          <Tag>{activity.tag} · +{activity.points} pts</Tag>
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
