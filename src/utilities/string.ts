export function abbreviateName(str?: string | null) {
  return str
    ? str
        .split(/\s/)
        .reduce(
          (response, word) =>
            (response += word.slice(0, 1).toLocaleUpperCase()),
          ""
        )
    : "";
}

export function normalizeString(str?: string | null) {
  return str ? str.normalize("NFD").replace(/[\u0300-\u036f]/g, "") : "";
}
