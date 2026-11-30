export const volunteerDemo = {
  firstName: 'Mariana',
  fullName: 'Mariana López García',
  email: 'mariana.lopez@gmail.com',
  location: 'San Martín Texmelucan',
  hours: 128,
  eventsAttended: 24,
  points: 1250,
  campPoints: 1120,
  campGoal: 1000,
  qrCode: '582 194',
  qrValidUntil: '18:30 · Hoy',
};

export type Reward = {
  id: string;
  title: string;
  detail: string;
  description: string;
  points: number;
  available: number;
  image: number;
  sizes?: readonly string[];
};

export const rewards: Reward[] = [
  {
    id: 'thermos',
    title: 'Termo Iskali',
    detail: 'Acero reutilizable · 500 ml',
    description: 'Mantiene tus bebidas frías o calientes por horas.',
    points: 650,
    available: 12,
    image: require('@/assets/images/gamificacion_trofeo.png'),
  },
  {
    id: 'shirt',
    title: 'Playera del colectivo',
    detail: 'Tallas CH a XG · Gris',
    description: 'Playera de algodón con el logo del colectivo.',
    points: 900,
    available: 8,
    image: require('@/assets/images/voluntario.png'),
    sizes: ['CH', 'M', 'G', 'XG'],
  },
  {
    id: 'notebook',
    title: 'Libreta de ideas',
    detail: 'Papel reciclado · Tamaño A5',
    description: 'Libreta de 80 hojas de papel reciclado.',
    points: 350,
    available: 20,
    image: require('@/assets/images/planificacion.png'),
  },
];

export type Activity = {
  id: string;
  day: string;
  month: string;
  date: string;
  title: string;
  location: 'San Martín' | 'Tlaxcala';
  place: string;
  time: string;
  points: number;
  tag: string;
  capacity: number;
  confirmed: number;
  description: string;
  whatToBring: string;
};

export const featuredActivity: Activity = {
  id: 'compartir',
  day: '14',
  month: 'NOV',
  date: '14 nov 2026',
  title: 'Un sábado para compartir',
  location: 'San Martín',
  place: 'Centro Iskali · San Martín Texmelucan',
  time: '09:00–13:00',
  points: 80,
  tag: 'ACOPIO',
  capacity: 24,
  confirmed: 18,
  description:
    'Jornada solidaria del colectivo. Ayudarás a recibir, clasificar y entregar apoyos a las familias.',
  whatToBring: 'Ropa cómoda, botella de agua y tu código QR.',
};

export const activities: Activity[] = [
  {
    id: 'material-escolar',
    day: '05',
    month: 'NOV',
    date: '05 nov 2026',
    title: 'Entrega de material escolar',
    location: 'Tlaxcala',
    place: 'Sede Tlaxcala',
    time: '09:00 h',
    points: 10,
    tag: 'ENTREGA',
    capacity: 24,
    confirmed: 18,
    description: 'Acompaña la entrega de útiles escolares a niñas y niños de la comunidad.',
    whatToBring: 'Ropa cómoda y disposición para apoyar al equipo.',
  },
  {
    id: 'jornada-medica',
    day: '12',
    month: 'NOV',
    date: '12 nov 2026',
    title: 'Jornada médica gratuita',
    location: 'San Martín',
    place: 'Sede San Martín',
    time: '10:00 h',
    points: 15,
    tag: 'SALUD',
    capacity: 24,
    confirmed: 18,
    description: 'Apoya al equipo durante la jornada de atención médica gratuita.',
    whatToBring: 'Ropa cómoda, agua y tu código QR.',
  },
  {
    id: 'ropa-abrigo',
    day: '19',
    month: 'NOV',
    date: '19 nov 2026',
    title: 'Campaña de ropa de abrigo',
    location: 'Tlaxcala',
    place: 'Sede Tlaxcala',
    time: '08:30 h',
    points: 10,
    tag: 'ACOPIO',
    capacity: 24,
    confirmed: 18,
    description: 'Clasifica y prepara ropa de abrigo para las familias de la comunidad.',
    whatToBring: 'Ropa cómoda y tu código QR.',
  },
];
