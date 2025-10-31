import { CheckoutItem } from "src/app/[locale]/checkout/models/Checkout";
import { UpdateCheckoutRequest } from "src/app/[locale]/checkout/models/CheckoutPayment";
import { JsonPatchOperators } from "src/models/JsonPatch";
import createTransformer from "src/utilities/createTransformer";

const transformPartialCheckoutToCheckout = createTransformer<
  Partial<CheckoutItem> | undefined,
  CheckoutItem
>({
  party_id: "party_id",
  location_id: "location_id",
  location: "location",
  start_time: "start_time",
  end_time: "end_time",
  time_submit: "time_submit",
  reservation_id: "reservation_id",
  booking_id: "booking_id",
  customer: "customer",
  products: "products",
  total_products: "total_products",
  tips: "tips",
  discount: "discount",
  payment_method: "payment_method",
  payment_method_type: "payment_method_type",
  payments: "payments",
  total: "total",
  amounts: "amounts",
  paid: "paid",
  ref: "ref",
});

const transformCheckoutToPatchCheckout = function (
  checkoutItem: any,
  unPatchKeys: Array<string>
): UpdateCheckoutRequest {
  let acc: JsonPatchOperators = [],
    x;
  for (const property in checkoutItem) {
    if (unPatchKeys.indexOf(property) >= 0) {
      continue;
    }
    acc.push({
      op: "replace",
      path: `/${property}`,
      value: checkoutItem[property],
    });
  }
  return { operations: acc };
};

export { transformCheckoutToPatchCheckout, transformPartialCheckoutToCheckout };
