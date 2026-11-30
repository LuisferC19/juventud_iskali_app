import { createContext, useContext, useReducer, type PropsWithChildren } from 'react';

import { attendanceReviews, attendanceVolunteers, coordinationDemo } from '@/data/coordination';

type CoordinationState = {
  attendance: Record<string, boolean>;
  closed: boolean;
  scanMessage: string;
  pendingReviews: typeof attendanceReviews;
  evidencePhotos: string[];
  evidenceSent: boolean;
};

type CoordinationAction =
  | { type: 'toggle-volunteer'; volunteerId: string }
  | { type: 'scan-next-qr' }
  | { type: 'close-attendance' }
  | { type: 'resolve-review'; reviewId: string }
  | { type: 'add-evidence'; uris: string[] }
  | { type: 'send-evidence' };

type CoordinationContextValue = CoordinationState & {
  registeredCount: number;
  toggleVolunteer: (volunteerId: string) => void;
  scanNextQr: () => void;
  closeAttendance: () => void;
  resolveReview: (reviewId: string) => void;
  addEvidence: (uris: string[]) => void;
  sendEvidence: () => void;
};

function createInitialState(): CoordinationState {
  return {
    attendance: {},
    closed: false,
    scanMessage: '',
    pendingReviews: attendanceReviews.map((review) => ({ ...review })),
    evidencePhotos: [],
    evidenceSent: false,
  };
}

function coordinationReducer(
  state: CoordinationState,
  action: CoordinationAction,
): CoordinationState {
  switch (action.type) {
    case 'toggle-volunteer':
      if (state.closed) return state;
      return {
        ...state,
        attendance: {
          ...state.attendance,
          [action.volunteerId]: !state.attendance[action.volunteerId],
        },
      };
    case 'scan-next-qr': {
      if (state.closed) return state;
      const nextVolunteer = attendanceVolunteers.find(
        (volunteer) => !state.attendance[volunteer.id],
      );
      if (!nextVolunteer) {
        return { ...state, scanMessage: 'Todos los voluntarios están registrados.' };
      }
      return {
        ...state,
        attendance: { ...state.attendance, [nextVolunteer.id]: true },
        scanMessage: `QR escaneado: ${nextVolunteer.name}`,
      };
    }
    case 'close-attendance':
      return { ...state, closed: true };
    case 'resolve-review':
      return {
        ...state,
        pendingReviews: state.pendingReviews.filter((review) => review.id !== action.reviewId),
      };
    case 'add-evidence':
      if (action.uris.length === 0) return state;
      return {
        ...state,
        evidencePhotos: [...state.evidencePhotos, ...action.uris],
        evidenceSent: false,
      };
    case 'send-evidence':
      if (state.evidencePhotos.length === 0) return state;
      return { ...state, evidenceSent: true };
  }
}

const CoordinationContext = createContext<CoordinationContextValue | null>(null);

export function CoordinationProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(
    coordinationReducer,
    undefined,
    createInitialState,
  );
  const checkedCount = Object.values(state.attendance).filter(Boolean).length;

  return (
    <CoordinationContext.Provider
      value={{
        ...state,
        registeredCount: coordinationDemo.event.registeredVolunteers + checkedCount,
        toggleVolunteer: (volunteerId) => dispatch({ type: 'toggle-volunteer', volunteerId }),
        scanNextQr: () => dispatch({ type: 'scan-next-qr' }),
        closeAttendance: () => dispatch({ type: 'close-attendance' }),
        resolveReview: (reviewId) => dispatch({ type: 'resolve-review', reviewId }),
        addEvidence: (uris) => dispatch({ type: 'add-evidence', uris }),
        sendEvidence: () => dispatch({ type: 'send-evidence' }),
      }}>
      {children}
    </CoordinationContext.Provider>
  );
}

export function useCoordinationData() {
  const value = useContext(CoordinationContext);
  if (!value) {
    throw new Error('useCoordinationData must be used within a CoordinationProvider');
  }
  return value;
}
