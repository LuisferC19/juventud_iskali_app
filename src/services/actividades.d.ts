export type SedeActividad = 'San Martín' | 'Tlaxcala' | 'Ambas sedes';
export type EstadoActividad = 'planeada' | 'en_curso' | 'completada' | 'cancelada';

export type DatosActividad = {
  title: string;
  type: string;
  status: EstadoActividad;
  location: SedeActividad;
  place: string;
  date: string;
  time: string;
  endTime: string;
  capacity: number;
  points: number;
  description?: string;
  whatToBring?: string;
};

export type Actividad = Omit<DatosActividad, 'capacity'> & {
  id: string;
  capacity: number | null;
  confirmed: number;
  registered: boolean;
  attendanceRegistered: boolean;
  credentialAvailable: boolean;
  description: string;
  whatToBring: string;
};

export type CredencialActividad = {
  token: string;
  pin: string;
  expiresAt: string;
  qrImage: string;
};

export function listar(): Promise<Actividad[]>;
export function listarParaVoluntario(): Promise<Actividad[]>;
export function crear(datos: DatosActividad): Promise<Actividad>;
export function editar(id: string, datos: DatosActividad): Promise<Actividad>;
export function eliminar(id: string): Promise<void>;
export function inscribir(id: string): Promise<void>;
export function cancelarInscripcion(id: string): Promise<void>;
export function emitirCredencial(id: string): Promise<CredencialActividad>;
