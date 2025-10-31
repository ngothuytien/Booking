import { isServer } from "@tanstack/react-query";
import { getServerSession } from "next-auth";
import { cookies } from "next/headers";
import { LIST_LOCATION_KEY, LOCATION_KEY } from "src/constants/location";
import { authOptions } from "src/lib/auth";
import { Location } from "src/models/Location";
import { transformServerLocationToLocation } from "src/models/transformers/location";
import LocationRepository from "src/repositories/LocationRepository";

function getLocationsFromCookie(): Location[] {
  if (isServer && cookies().has(LIST_LOCATION_KEY)) {
    const locationsStr = cookies().get(LIST_LOCATION_KEY);

    return locationsStr ? JSON.parse(locationsStr.value) : [];
  }

  return [];
}

function saveLocations(locations: Location[]) {
  if (isServer) {
    try {
      cookies().set(LIST_LOCATION_KEY, JSON.stringify(locations));
    } catch (error) {}
  }
}

export async function getLocations() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.partyId) {
      return [];
    }

    return LocationRepository.get(session?.user?.partyId)
      .then((res) => res.json())
      .then((data) =>
        data.map((item) => transformServerLocationToLocation(item))
      )
      .then((locations) => {
        saveLocations(locations);
        return locations;
      })
      .catch(() => {
        return getLocationsFromCookie();
      });
  } catch (e) {
    return [];
  }
}

function getCurrentLocationFromCookie(): Location | undefined {
  if (isServer && cookies().has(LOCATION_KEY)) {
    const locationsStr = cookies().get(LOCATION_KEY);

    return locationsStr ? JSON.parse(locationsStr.value) : undefined;
  }
}

export function saveCurrentLocation(location: Location) {
  if (isServer) {
    try {
      cookies().set(LOCATION_KEY, JSON.stringify(location));
    } catch (error) {}
  }
}

export async function getCurrentLocation() {
  const currentLocation = getCurrentLocationFromCookie();
  if (currentLocation) {
    return currentLocation;
  }

  const locations = await getLocations();
  const defaultLocation = locations.find(({ isDefault }) => isDefault);

  if (defaultLocation) {
    saveCurrentLocation(defaultLocation);
  }

  return defaultLocation;
}
