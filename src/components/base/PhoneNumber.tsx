import { InputRef } from "antd";
import { DefaultOptionType } from "antd/es/select";
import CountryList from "country-list-with-dial-code-and-flag";
import parsePhoneNumberFromString, {
  CountryCode,
  getCountryCallingCode,
} from "libphonenumber-js";
import {} from "libphonenumber-js/core";
import { sortBy, uniqBy } from "lodash-es";
import { ChangeEvent, useMemo, useRef, useState } from "react";
import AppInput, { AppInputSearch } from "src/components/base/AppInput";
import AppSelect, { AppSelectOption } from "src/components/base/AppSelect";
import { useConst } from "src/hooks/useConst";
import { useDidUpdate } from "src/hooks/useDidUpdate";
import { useLocationDefaultCountryCode } from "src/hooks/useLocationDefaultCountryCode";

interface PhoneNumberProps {
  value?: string;
  placeholder?: string;
  onChange?: (value: string | undefined) => void;
}

function getCountryCodeFromPhoneNumber(
  phoneNumber: string,
  countryCode?: CountryCode
): CountryCode | undefined {
  const dialCode = countryCode && `+${getCountryCallingCode(countryCode)}`;
  try {
    if (dialCode && phoneNumber.startsWith(dialCode)) {
      return countryCode;
    }

    const phone = parsePhoneNumberFromString(phoneNumber);
    if (!phone) return;

    return phone.country || phone.getPossibleCountries()[0];
  } catch (e) {
    if (
      dialCode &&
      (phoneNumber.startsWith(dialCode) || dialCode.startsWith(phoneNumber))
    ) {
      return countryCode;
    }

    const country = CountryList.findOneByDialCode(phoneNumber);
    return country?.code as CountryCode | undefined;
  }
}

export const PhoneNumber = ({
  value,
  placeholder,
  onChange,
}: PhoneNumberProps) => {
  const inputRef = useRef<InputRef>(null);
  const defaultCountryCode = useLocationDefaultCountryCode();

  const [countryCode, setCountryCode] = useState<CountryCode | undefined>(
    () => {
      return getCountryCodeFromPhoneNumber(value || "") || defaultCountryCode;
    }
  );

  const [phoneNumber, setPhoneNumber] = useState<string | undefined>(() => {
    if (value) {
      return value;
    }

    if (countryCode) {
      return `+${getCountryCallingCode(countryCode)}`;
    }

    return undefined;
  });

  const changeCountryCode = (newCountryCode: CountryCode) => {
    setCountryCode(newCountryCode);
    const newPhoneNumber = `+${getCountryCallingCode(newCountryCode)}`;
    setPhoneNumber(newPhoneNumber);
    onChange?.(newPhoneNumber);
    inputRef.current?.focus();
  };

  const changePhoneNumber = (e: ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    let number = value.replace(/\D/g, "");
    number = `+${number}`;
    const newCountryCode = getCountryCodeFromPhoneNumber(number, countryCode);

    if (newCountryCode) {
      const callingCode = getCountryCallingCode(newCountryCode);
      const prefix = `+${callingCode}`;

      if (number.startsWith(prefix) && number.trim() !== prefix) {
        number = number.slice(prefix.length).trim().replace(/^(0)+/, "");
        number = `+${callingCode}${number}`;
      }
    }

    setPhoneNumber(number);
    setCountryCode(newCountryCode);
    onChange?.(number);
  };

  useDidUpdate(() => {
    try {
      if (typeof value === "undefined") {
        setPhoneNumber(`+${getCountryCallingCode(defaultCountryCode)}`);
        setCountryCode(defaultCountryCode);
        return;
      }

      setPhoneNumber((currentPhoneNumber) => {
        if (currentPhoneNumber === value) {
          return currentPhoneNumber;
        }

        if (value) {
          setCountryCode(getCountryCodeFromPhoneNumber(value, countryCode));
        }

        return value;
      });
    } catch {}
  }, [value]);

  return (
    <AppInput
      ref={inputRef}
      addonBefore={
        <PhoneNumberCountryList
          value={countryCode}
          onChange={changeCountryCode}
        />
      }
      className="!p-0"
      inputMode="tel"
      placeholder={placeholder}
      value={phoneNumber}
      onChange={changePhoneNumber}
    />
  );
};

interface CountryItem extends DefaultOptionType {
  label: string;
  flag: string;
}

export interface PhoneNumberCountryListProps {
  value?: CountryCode;
  onChange?: (value: CountryCode) => void;
}

export function PhoneNumberCountryList({
  value,
  onChange,
}: PhoneNumberCountryListProps) {
  const inputRef = useRef<InputRef>(null);

  const countries = useConst(() =>
    uniqBy(
      sortBy(CountryList.getAll(), "name").map<CountryItem>((country) => ({
        label: `${country.name}`,
        value: country.code,
        flag: country.flag,
      })),
      "value"
    )
  );
  const [searchText, setSearchText] = useState("");

  const filteredCountries = useMemo(() => {
    if (!searchText) {
      return countries;
    }

    return countries.filter((country) => {
      return country.label.toLowerCase().includes(searchText.toLowerCase());
    });
  }, [searchText, countries]);

  const handleChange = (value: CountryCode) => {
    if (onChange) {
      onChange(value);
    }
    setSearchText("");
  };

  return (
    <AppSelect
      value={value}
      onChange={handleChange}
      optionLabelProp="flag"
      dropdownRender={(menu) => (
        <div className="w-80">
          <div className="p-3">
            <AppInputSearch
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
              }}
              placeholder="Search by country name"
              autoFocus
            />
          </div>
          {menu}
        </div>
      )}
    >
      {filteredCountries.map((country) => (
        <AppSelectOption
          value={country.value}
          key={country.value}
          label={country.flag}
        >
          {`${country.flag} ${country.label}`}
        </AppSelectOption>
      ))}
    </AppSelect>
  );
}
