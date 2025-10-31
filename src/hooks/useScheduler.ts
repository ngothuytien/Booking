import { useContext } from "react";
import SchedulerContext from "src/contexts/SchedulerContext";

export default function useScheduler() {
  const context = useContext(SchedulerContext);

  if (!context) {
    throw new Error("useScheduler must be use in SchedulerProvider");
  }

  return context;
}
