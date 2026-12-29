import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** false sul server e durante l'idratazione, true subito dopo: per cio' che sta solo nel browser. */
export const useHydrated = () => useSyncExternalStore(subscribe, () => true, () => false);
