import { createContext } from "react";

export type LoadingContextType = {
  startLoading: () => void;
  stopLoading: () => void;
  state: boolean;
};

export const LoadingContext = createContext<LoadingContextType | undefined>(
  undefined
);
