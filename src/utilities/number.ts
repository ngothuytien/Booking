import { formatNumber, parseNumber } from "libphonenumber-js";

export function formatCurrency(num: number) {
  const formatter = Intl.NumberFormat("en", {
    style: "currency",
    currency: "GBP",
  });

  return formatter.format(num);
}

export function fromPercent(percent: number, total: number) {
  return (percent * total) / 100;
}

export const formatUKPhoneNumber = (phoneNumber?: string) => {
  const formattedPhoneNumberFromLib = formatPhoneNumber(phoneNumber);
  if (formattedPhoneNumberFromLib) {
    return formattedPhoneNumberFromLib;
  }

  const cleanedPhoneNumber = phoneNumber?.replace(/\D/g, ""); // Remove non-digit characters
  const groupLengths = [4, 3, 4];
  let formattedPhoneNumber = "";

  let currentIndex = 0;
  groupLengths.forEach((groupLength, index) => {
    const group = cleanedPhoneNumber?.slice(
      currentIndex,
      currentIndex + groupLength
    );
    if (group && group?.length > 0) {
      formattedPhoneNumber += group + " ";
      currentIndex += groupLength;
    }
  });

  if ((phoneNumber?.length ?? 0) - 1 > currentIndex) {
    formattedPhoneNumber = formattedPhoneNumber.trim();
    formattedPhoneNumber += cleanedPhoneNumber?.slice(currentIndex);
  }

  // Remove trailing space
  formattedPhoneNumber = formattedPhoneNumber.trim();

  return formattedPhoneNumber;
};

export function formatPhoneNumber(phoneNumber?: string) {
  if (!phoneNumber) {
    return undefined;
  }

  const parsedPhoneNumber = parseNumber(phoneNumber);

  if ("country" in parsedPhoneNumber) {
    return formatNumber(parsedPhoneNumber, "INTERNATIONAL");
  }

  return undefined;
}
