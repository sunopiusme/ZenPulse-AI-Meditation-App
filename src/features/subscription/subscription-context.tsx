import { createContext, ReactNode, useContext, useState } from "react";

import { SubscriptionPlan, SubscriptionState } from "./types";

type SubscriptionContextValue = SubscriptionState & {
  selectPlan: (plan: SubscriptionPlan) => void;
  unlockPremium: () => void;
};

const SubscriptionContext = createContext<SubscriptionContextValue | null>(null);

const initialState: SubscriptionState = {
  isSubscribed: false,
  selectedPlan: "yearly",
};

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SubscriptionState>(initialState);

  const selectPlan = (plan: SubscriptionPlan) => {
    setState((current) => ({ ...current, selectedPlan: plan }));
  };

  const unlockPremium = () => {
    setState((current) => ({
      ...current,
      isSubscribed: true,
      unlockedAt: new Date().toISOString(),
    }));
  };

  return <SubscriptionContext.Provider value={{ ...state, selectPlan, unlockPremium }}>{children}</SubscriptionContext.Provider>;
}

export function useSubscription() {
  const value = useContext(SubscriptionContext);

  if (!value) {
    throw new Error("useSubscription must be used inside SubscriptionProvider");
  }

  return value;
}
