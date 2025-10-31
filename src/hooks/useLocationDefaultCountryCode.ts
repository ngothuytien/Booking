import { CountryCode } from "libphonenumber-js";
import useLocation from "src/hooks/useLocation";

export function useLocationDefaultCountryCode(): CountryCode {
  const { currentLocation } = useLocation();

  if (currentLocation?.defaultPhoneRegion) {
    return currentLocation.defaultPhoneRegion;
  }

  if (process.env.NEXT_PUBLIC_DEFAULT_PHONE_NUMBER_REGION) {
    return process.env.NEXT_PUBLIC_DEFAULT_PHONE_NUMBER_REGION as CountryCode;
  }

  return "GB";
}
