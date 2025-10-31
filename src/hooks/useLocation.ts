import { useContext } from "react";
import LocationContext from "src/contexts/LocationContext";

export default function useLocation() {
  const context = useContext(LocationContext);

  if (!context) {
    throw new Error("useLocation must be use in LocationProvider");
  }

  return context;
}
