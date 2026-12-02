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

export type Actividad = DatosActividad & {
  id: string;
  confirmed: number;
  description: string;
  whatToBring: string;
};

export function listar(): Promise<Actividad[]>;
export function crear(datos: DatosActividad): Promise<Actividad>;
export function editar(id: string, datos: DatosActividad): Promise<Actividad>;
export function eliminar(id: string): Promise<void>;
