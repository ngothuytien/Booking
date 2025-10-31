"use client";

import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { ReactNode, useState } from "react";
import { LIST_LOCATION_KEY, LOCATION_KEY } from "src/constants/location";
import LocationContext from "src/contexts/LocationContext";
import usePartyId from "src/hooks/usePartyId";
import { Location } from "src/models/Location";
import { transformServerLocationToLocation } from "src/models/transformers/location";
import LocationRepository from "src/repositories/LocationRepository";

interface LocationProviderProps {
  defaultLocations?: Location[];
  children?: ReactNode;
}

const LocationProvider = ({
  defaultLocations = [],
  children,
}: LocationProviderProps) => {
  const partyId = usePartyId();
  const [currentLocation, setCurrentLocation] = useState<Location | undefined>(
    () => {
      if (!defaultLocations) {
        return undefined;
      }

      const currentLocationId = Cookies.get(LOCATION_KEY);
      if (currentLocationId) {
        return defaultLocations.find(
          (location) => location.id === currentLocationId
        );
      }

      return defaultLocations.find(({ isDefault }) => isDefault);
    }
  );

  const { data: locations } = useQuery({
    queryKey: ["locations", partyId],
    initialData: defaultLocations,
    enabled: !!partyId,
    queryFn: async () => {
      if (!partyId) {
        return [];
      }

      return LocationRepository.get(partyId)
        .then((res) => res.json())
        .then((locations) => {
          const toSaveLocations = locations.map((location) =>
            transformServerLocationToLocation(location)
          );

          if (
            currentLocation === undefined ||
            toSaveLocations.findIndex(
              (location) => location.id === currentLocation.id
            ) < 0
          ) {
            const defaultLocation = toSaveLocations.find(
              ({ isDefault }) => isDefault
            );
            defaultLocation && changeLocation(defaultLocation);
          }

          Cookies.set(LIST_LOCATION_KEY, JSON.stringify(toSaveLocations));
          return toSaveLocations;
        });
    },
  });

  const changeLocation = (newLocation: string | Location) => {
    if (typeof newLocation === "string") {
      const toSaveLocation = locations.find(({ id }) => id === newLocation);
      if (toSaveLocation) {
        setCurrentLocation(toSaveLocation);
        Cookies.set(LOCATION_KEY, toSaveLocation.id);
      }
    } else {
      setCurrentLocation(newLocation);
      Cookies.set(LOCATION_KEY, newLocation.id);
    }
  };

  return (
    <LocationContext.Provider
      value={{ currentLocation, locations, changeLocation }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export default LocationProvider;
