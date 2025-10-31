export function isObjectEmpty<T extends object>(input: T) {
  for (const key in input) {
    if (Object.prototype.hasOwnProperty.call(input, key)) {
      const value = input[key];
      let result = true;
      if (typeof value === "object" && value !== null) {
        result = isObjectEmpty(value);
      } else {
        result = !!value;
      }

      if (result) {
        return false;
      }
    }
  }

  return true;
}

export function clearUndefinedProperties<T extends { [key: string]: any }>(
  object: T
) {
  for (const key in object) {
    if (Object.prototype.hasOwnProperty.call(object, key)) {
      const value = object[key];
      if (value === undefined) {
        delete object[key];
      } else if (typeof value === "object") {
        clearUndefinedProperties(value);
      }
    }
  }

  return object;
}

export function emptyObject<T>(obj: T): T {
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      delete obj[key];
    }
  }

  return obj;
}

export function clearObject<T extends { [key: string]: any }>(obj: T): T {
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      obj[key] = undefined as any;
    }
  }

  return obj;
}
