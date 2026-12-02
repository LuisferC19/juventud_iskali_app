import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Iskali } from '@/constants/iskali-theme';
import { useAuth } from '@/context/auth-context';
import {
  crear,
  editar,
  eliminar,
  listar,
  type Actividad,
  type DatosActividad,
  type EstadoActividad,
  type SedeActividad,
} from '@/services/actividades';
import { AppFrame, Field, Panel, PrimaryButton, SectionHeading, TextButton } from '@/components/iskali-ui';

type ActivityForm = Omit<DatosActividad, 'capacity' | 'points'> & {
  capacity: string;
  points: string;
};

const emptyForm: Omit<ActivityForm, 'location'> = {
  title: '',
  type: 'Acopio',
  status: 'planeada',
  place: '',
  date: '',
  time: '',
  endTime: '',
  capacity: '',
  points: '',
  description: '',
  whatToBring: '',
};

const activityTypes = ['Acopio', 'Entrega', 'Salud', 'Otro'];
const activityStatuses: { value: EstadoActividad; label: string }[] = [
  { value: 'planeada', label: 'Planeada' },
  { value: 'en_curso', label: 'En curso' },
  { value: 'completada', label: 'Completada' },
  { value: 'cancelada', label: 'Cancelada' },
];

export function ManageActivitiesScreen() {
  const { user } = useAuth();
  const userLocation: SedeActividad =
    user?.sede === 'tlaxcala'
      ? 'Tlaxcala'
      : user?.sede === 'ambas'
        ? 'Ambas sedes'
        : 'San Martín';
  const locations: SedeActividad[] =
    user?.role === 'coordination' && user.sede && user.sede !== 'ambas'
      ? [userLocation]
      : ['San Martín', 'Tlaxcala', 'Ambas sedes'];
  const [activities, setActivities] = useState<Actividad[]>([]);
  const [form, setForm] = useState<ActivityForm>({ ...emptyForm, location: userLocation });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    listar()
      .then((items) => {
        if (active) {
          setActivities(items);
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

  function updateField<Key extends keyof ActivityForm>(key: Key, value: ActivityForm[Key]) {
    setForm((current) => ({ ...current, [key]: value }));
    setError('');
    setSuccess('');
  }

  function startEditing(activity: Actividad) {
    setSelectedId(activity.id);
    setForm({
      title: activity.title,
      type: activity.type,
      status: activity.status,
      location: activity.location,
      place: activity.place,
      date: activity.date,
      time: activity.time,
      endTime: activity.endTime,
      capacity: String(activity.capacity),
      points: String(activity.points),
      description: activity.description ?? '',
      whatToBring: activity.whatToBring ?? '',
    });
    setConfirmDelete(false);
    setError('');
    setSuccess('');
  }

  function resetForm() {
    setForm({ ...emptyForm, location: userLocation });
    setSelectedId(null);
    setConfirmDelete(false);
    setError('');
    setSuccess('');
  }

  async function saveActivity() {
    const validationError = validateForm(form);
    if (validationError) {
      setError(validationError);
      setSuccess('');
      return;
    }

    const data: DatosActividad = {
      title: form.title.trim(),
      type: form.type,
      status: form.status,
      location: form.location,
      place: form.place.trim(),
      date: form.date.trim(),
      time: form.time.trim(),
      endTime: form.endTime.trim(),
      capacity: Number(form.capacity),
      points: Number(form.points),
      description: form.description?.trim() ?? '',
      whatToBring: form.whatToBring?.trim() ?? '',
    };

    setIsSaving(true);
    setError('');
    setSuccess('');
    try {
      if (selectedId) {
        await editar(selectedId, data);
      } else {
        await crear(data);
      }

      setActivities(await listar());
      setSuccess(selectedId ? 'Actividad actualizada correctamente.' : 'Actividad creada correctamente.');
      if (!selectedId) {
        setForm({ ...emptyForm, location: userLocation });
      }
    } catch (saveError: unknown) {
      setError(
        saveError instanceof Error ? saveError.message : 'No se pudo guardar la actividad.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteActivity() {
    if (!selectedId) {
      return;
    }

    setIsDeleting(true);
    setError('');
    setSuccess('');
    try {
      await eliminar(selectedId);
      setActivities(await listar());
      setSuccess('Actividad eliminada correctamente.');
      setForm({ ...emptyForm, location: userLocation });
      setSelectedId(null);
      setConfirmDelete(false);
    } catch (deleteError: unknown) {
      setError(
        deleteError instanceof Error ? deleteError.message : 'No se pudo eliminar la actividad.',
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <AppFrame role="coordination" activeTab="home" title="Gestionar actividades">
      <SectionHeading title={selectedId ? 'Editar actividad' : 'Nueva actividad'} />
      <Panel style={styles.formPanel}>
        <Field
          label="Título"
          placeholder="Nombre de la actividad"
          value={form.title}
          onChangeText={(value) => updateField('title', value)}
        />

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Tipo</Text>
          <View style={styles.choices}>
            {activityTypes.map((type) => (
              <Choice
                key={type}
                label={type}
                selected={form.type === type}
                onPress={() => updateField('type', type)}
              />
            ))}
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Sede</Text>
          <View style={styles.choices}>
            {locations.map((location) => (
              <Choice
                key={location}
                label={location}
                selected={form.location === location}
                onPress={() => updateField('location', location)}
              />
            ))}
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Estado</Text>
          <View style={styles.choices}>
            {activityStatuses.map((status) => (
              <Choice
                key={status.value}
                label={status.label}
                selected={form.status === status.value}
                onPress={() => updateField('status', status.value)}
              />
            ))}
          </View>
        </View>

        <Field
          label="Lugar"
          placeholder="Ej. Centro Iskali"
          value={form.place}
          onChangeText={(value) => updateField('place', value)}
        />
        <Field
          label="Descripción"
          placeholder="Describe brevemente la actividad"
          value={form.description}
          onChangeText={(value) => updateField('description', value)}
          multiline
          numberOfLines={3}
        />
        <Field
          label="Qué llevar"
          placeholder="Materiales o indicaciones para voluntarios"
          value={form.whatToBring}
          onChangeText={(value) => updateField('whatToBring', value)}
          multiline
          numberOfLines={2}
        />
        <Field
          label="Fecha"
          placeholder="AAAA-MM-DD"
          value={form.date}
          onChangeText={(value) => updateField('date', value)}
          autoCapitalize="none"
        />
        <Field
          label="Hora"
          placeholder="HH:mm (24 horas)"
          value={form.time}
          onChangeText={(value) => updateField('time', value)}
        />
        <Field
          label="Hora de término (opcional)"
          placeholder="HH:mm (24 horas)"
          value={form.endTime}
          onChangeText={(value) => updateField('endTime', value)}
        />
        <Field
          label="Cupo"
          placeholder="0"
          keyboardType="numeric"
          value={form.capacity}
          onChangeText={(value) => updateField('capacity', value)}
        />
        <Field
          label="Puntos"
          placeholder="0"
          keyboardType="numeric"
          value={form.points}
          onChangeText={(value) => updateField('points', value)}
        />

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {success ? <Text style={styles.successText}>{success}</Text> : null}

        <PrimaryButton
          title={isSaving ? 'Guardando…' : selectedId ? 'Actualizar' : 'Guardar'}
          onPress={saveActivity}
          disabled={isSaving || isDeleting}
        />

        {selectedId ? (
          <>
            <Pressable
              accessibilityRole="button"
              disabled={isDeleting || isSaving}
              onPress={() => setConfirmDelete(true)}
              style={styles.deleteButton}>
              <Text style={styles.deleteButtonText}>
                {isDeleting ? 'Eliminando…' : 'Eliminar'}
              </Text>
            </Pressable>
            <TextButton title="Cancelar edición" onPress={resetForm} muted />
          </>
        ) : null}
      </Panel>

      {confirmDelete && selectedId ? (
        <Panel style={styles.confirmPanel}>
          <Text style={styles.confirmText}>
            ¿Seguro que quieres eliminar “{form.title}”? Esta acción no se puede deshacer.
          </Text>
          <View style={styles.confirmActions}>
            <Pressable
              accessibilityRole="button"
              disabled={isDeleting}
              onPress={() => setConfirmDelete(false)}
              style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={isDeleting}
              onPress={deleteActivity}
              style={styles.deleteButton}>
              <Text style={styles.deleteButtonText}>
                {isDeleting ? 'Eliminando…' : 'Sí, eliminar'}
              </Text>
            </Pressable>
          </View>
        </Panel>
      ) : null}

      <SectionHeading title="Actividades registradas" />
      {isLoading ? (
        <Panel>
          <Text style={styles.statusText}>Cargando actividades…</Text>
        </Panel>
      ) : activities.length === 0 ? (
        <Panel>
          <Text style={styles.statusText}>Aún no hay actividades registradas.</Text>
        </Panel>
      ) : (
        activities.map((activity) => (
          <Pressable
            key={activity.id}
            accessibilityRole="button"
            accessibilityLabel={`Editar ${activity.title}`}
            accessibilityState={{ selected: selectedId === activity.id }}
            onPress={() => startEditing(activity)}>
            <Panel
              style={
                selectedId === activity.id ? styles.activityCardSelected : styles.activityCard
              }>
              <View style={styles.activityCopy}>
                <Text style={styles.activityTitle}>{activity.title}</Text>
                <Text style={styles.activityDetail}>
                  {activity.type} · {activity.location} · {formatDate(activity.date)}
                </Text>
                <Text style={styles.activityDetail}>
                  Cupo {activity.capacity} · {activity.points} puntos
                </Text>
              </View>
              <Text style={styles.editMark}>›</Text>
            </Panel>
          </Pressable>
        ))
      )}
    </AppFrame>
  );
}

function Choice({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.choice, selected && styles.choiceSelected]}>
      <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>{label}</Text>
    </Pressable>
  );
}

function validateForm(form: ActivityForm) {
  const requiredFields: [keyof ActivityForm, string][] = [
    ['title', 'título'],
    ['type', 'tipo'],
    ['location', 'sede'],
    ['place', 'lugar'],
    ['date', 'fecha'],
    ['time', 'hora'],
    ['capacity', 'cupo'],
    ['points', 'puntos'],
  ];

  for (const [field, label] of requiredFields) {
    if (!String(form[field]).trim()) {
      return `El campo ${label} es obligatorio.`;
    }
  }

  for (const [field, label] of [
    ['capacity', 'cupo'],
    ['points', 'puntos'],
  ] as const) {
    const value = Number(form[field]);
    if (!Number.isInteger(value) || value < 1) {
      return `${label[0].toUpperCase()}${label.slice(1)} debe ser un número entero mayor a 0.`;
    }
  }

  if (Number(form.points) < 5 || Number(form.points) > 20) {
    return 'Los puntos deben estar entre 5 y 20.';
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date.trim())) {
    return 'La fecha debe tener el formato AAAA-MM-DD.';
  }

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(form.time.trim())) {
    return 'La hora debe tener el formato HH:mm, en horario de 24 horas.';
  }

  if (form.endTime.trim() && !/^([01]\d|2[0-3]):[0-5]\d$/.test(form.endTime.trim())) {
    return 'La hora de término debe tener el formato HH:mm, en horario de 24 horas.';
  }

  return '';
}

function formatDate(date: string) {
  const [year, month, day] = date.split('-');
  return year && month && day ? `${day}/${month}/${year}` : date;
}

const styles = StyleSheet.create({
  formPanel: {
    gap: 14,
  },
  fieldGroup: {
    gap: 7,
  },
  fieldLabel: {
    color: Iskali.text,
    fontSize: 12,
    fontWeight: '700',
  },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  choice: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 13,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Iskali.border,
    backgroundColor: Iskali.surface,
  },
  choiceSelected: {
    borderColor: Iskali.forest,
    backgroundColor: Iskali.forest,
  },
  choiceText: {
    color: Iskali.muted,
    fontSize: 11,
  },
  choiceTextSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  errorText: {
    color: '#A1352B',
    fontSize: 12,
    lineHeight: 18,
  },
  successText: {
    color: Iskali.forest,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
  deleteButton: {
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E8C8C4',
    borderRadius: 11,
    backgroundColor: '#FFF4F2',
    paddingHorizontal: 14,
  },
  deleteButtonText: {
    color: '#A1352B',
    fontSize: 13,
    fontWeight: '700',
  },
  confirmPanel: {
    borderColor: '#E8C8C4',
    backgroundColor: '#FFF9F8',
  },
  confirmText: {
    color: Iskali.text,
    fontSize: 13,
    lineHeight: 19,
  },
  confirmActions: {
    flexDirection: 'row',
    gap: 9,
  },
  cancelButton: {
    flex: 1,
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Iskali.border,
    borderRadius: 11,
    backgroundColor: Iskali.surface,
    paddingHorizontal: 10,
  },
  cancelButtonText: {
    color: Iskali.text,
    fontSize: 13,
    fontWeight: '600',
  },
  statusText: {
    color: Iskali.muted,
    fontSize: 12,
    textAlign: 'center',
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  activityCardSelected: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderColor: Iskali.green,
  },
  activityCopy: {
    flex: 1,
    gap: 4,
  },
  activityTitle: {
    color: Iskali.text,
    fontSize: 13,
    fontWeight: '700',
  },
  activityDetail: {
    color: Iskali.muted,
    fontSize: 11,
    lineHeight: 15,
  },
  editMark: {
    color: Iskali.forest,
    fontSize: 24,
    paddingLeft: 8,
  },
});
