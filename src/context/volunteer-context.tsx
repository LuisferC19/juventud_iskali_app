import { createContext, useContext, useReducer, type PropsWithChildren } from 'react';

import { rewards, volunteerDemo } from '@/data/volunteer';

type VolunteerState = {
  points: number;
  inventory: Record<string, number>;
  attendance: Record<string, boolean>;
};

type VolunteerAction =
  | { type: 'redeem'; productId: string; cost: number }
  | { type: 'toggle-attendance'; activityId: string };

type VolunteerContextValue = VolunteerState & {
  redeem: (productId: string, cost: number) => void;
  toggleAttendance: (activityId: string) => void;
};

function createInitialState(): VolunteerState {
  return {
    points: volunteerDemo.points,
    inventory: rewards.reduce<Record<string, number>>((stock, reward) => {
      stock[reward.id] = reward.available;
      return stock;
    }, {}),
    attendance: {},
  };
}

function volunteerReducer(state: VolunteerState, action: VolunteerAction): VolunteerState {
  if (action.type === 'redeem') {
    const remaining = state.inventory[action.productId] ?? 0;
    if (state.points < action.cost || remaining <= 0) {
      return state;
    }

    return {
      ...state,
      points: state.points - action.cost,
      inventory: { ...state.inventory, [action.productId]: remaining - 1 },
    };
  }

  return {
    ...state,
    attendance: {
      ...state.attendance,
      [action.activityId]: !state.attendance[action.activityId],
    },
  };
}

const VolunteerContext = createContext<VolunteerContextValue | null>(null);

export function VolunteerProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(volunteerReducer, undefined, createInitialState);

  return (
    <VolunteerContext.Provider
      value={{
        ...state,
        redeem: (productId, cost) => dispatch({ type: 'redeem', productId, cost }),
        toggleAttendance: (activityId) => dispatch({ type: 'toggle-attendance', activityId }),
      }}>
      {children}
    </VolunteerContext.Provider>
  );
}

export function useVolunteerData() {
  const value = useContext(VolunteerContext);
  if (!value) {
    throw new Error('useVolunteerData must be used within a VolunteerProvider');
  }
  return value;
}
