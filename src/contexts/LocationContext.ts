import { createContext } from "react";
import { Location } from "src/models/Location";

export interface LocationContextType {
  currentLocation?: Location;
  locations: Location[];
  changeLocation: (location: string | Location) => void;
}

const LocationContext = createContext<LocationContextType | undefined>(
  undefined
);

export default LocationContext;
