import dayjs from "dayjs";
import IMask from "imask";

export function withInputMask(
  mask: string,
  options: any,
  input: HTMLInputElement | HTMLTextAreaElement
) {
  import("use-mask-input").then(({ withMask }) => {
    withMask(mask, options)(input);
  });
}

export function dateMask(input: HTMLInputElement) {
  const format = "DD/MM/YYYY";
  IMask(input, {
    mask: Date,
    pattern: format,
    lazy: true,
    min: new Date(1970, 0, 1),
    max: new Date(9999, 0, 1),

    format: (date: any) => dayjs(date).format(format),
    parse: (str: string) => dayjs(str, format),

    blocks: {
      YYYY: {
        mask: IMask.MaskedRange,
        from: 1970,
        to: 9999,
      },
      MM: {
        mask: IMask.MaskedRange,
        from: 1,
        to: 12,
      },
      DD: {
        mask: IMask.MaskedRange,
        from: 1,
        to: 31,
      },
    },
  } as any);
}
