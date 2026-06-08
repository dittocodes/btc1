import { createContext, useContext } from "react";

type LandingBootContextValue = {
  bootReady: boolean;
  paused: boolean;
};

export const LandingBootContext = createContext<LandingBootContextValue>({
  bootReady: true,
  paused: false,
});

export function useLandingBootState() {
  return useContext(LandingBootContext);
}
