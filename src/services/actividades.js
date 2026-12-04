import { apiRequest } from './api';

function fromApi(activity) {
  return {
    id: String(activity.id),
    title: activity.title,
    type: activity.type,
    status: activity.status,
    location: activity.location,
    place: activity.place,
    date: activity.date,
    time: activity.time,
    endTime: activity.endTime ?? '',
    capacity: activity.capacity == null ? null : Number(activity.capacity),
    points: Number(activity.points),
    confirmed: Number(activity.confirmed),
    registered: activity.registered === true,
    attendanceRegistered: activity.attendanceRegistered === true,
    credentialAvailable: activity.credentialAvailable === true,
    description: activity.description ?? '',
    whatToBring: activity.whatToBring ?? '',
  };
}

function toApi(activity) {
  return {
    titulo: activity.title.trim(),
    tipo: activity.type,
    estado: activity.status,
    descripcion: activity.description?.trim() || null,
    lugar: activity.place.trim(),
    que_llevar: activity.whatToBring?.trim() || null,
    fecha_inicio: `${activity.date.trim()} ${activity.time.trim()}`,
    fecha_fin: activity.endTime?.trim()
      ? `${activity.date.trim()} ${activity.endTime.trim()}`
      : null,
    zona: {
      'San Martín': 'san_martin',
      Tlaxcala: 'tlaxcala',
      'Ambas sedes': 'ambas',
    }[activity.location],
    cupo: activity.capacity,
    puntos: activity.points,
  };
}

export async function listar() {
  const result = await apiRequest('/activities');
  return result.activities.map(fromApi);
}

export async function listarParaVoluntario() {
  const result = await apiRequest('/mobile/activities');
  return result.activities.map(fromApi);
}

export async function crear(datos) {
  const result = await apiRequest('/activities', {
    method: 'POST',
    body: JSON.stringify(toApi(datos)),
  });
  return fromApi(result.activity);
}

export async function editar(id, datos) {
  const result = await apiRequest(`/activities/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(toApi(datos)),
  });
  return fromApi(result.activity);
}

export async function eliminar(id) {
  await apiRequest(`/activities/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function inscribir(id) {
  await apiRequest(`/mobile/activities/${encodeURIComponent(id)}/signup`, { method: 'POST' });
}

export async function cancelarInscripcion(id) {
  await apiRequest(`/mobile/activities/${encodeURIComponent(id)}/signup`, { method: 'DELETE' });
}

export async function emitirCredencial(id) {
  const result = await apiRequest(`/mobile/activities/${encodeURIComponent(id)}/credential`, {
    method: 'POST',
  });
  return result.credential;
}
