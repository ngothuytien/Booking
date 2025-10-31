import { tipType } from "src/app/[locale]/checkout/models/Checkout";
import {
  BankIcon,
  CardIcon,
  CashIcon,
  SplitPayIcon,
} from "src/components/icons/PaymentMethodIcons";
import { BaseResponse } from "src/models/BaseRequest";
import { JsonPatchOperators } from "src/models/JsonPatch";

export interface Checkout {
  id?: string;
  tip?: Tip;
  tips?: Array<Tip>;
  paymentMethod?: PaymentMethod;
  paymentMethods?: Array<PaymentMethod>;
  payments?: Array<Payment>;
}
export interface Tip {
  type?: tipType;
  label?: string;
  amount: number;
  amountDisplay: string;
  isSelected: boolean;
}
export interface PaymentMethod {
  icon: any;
  label: string;
  isSelected: boolean;
  type: string;
}
export interface Payment {
  icon: string;
  label: string;
}
export const initPaymentMethods = () => {
  let methods: Array<PaymentMethod> = [];
  let cash: PaymentMethod = {
    icon: CashIcon,
    label: "Cash",
    isSelected: false,
    type: "CASH",
  };
  methods.push(cash);
  let card: PaymentMethod = {
    icon: CardIcon,
    label: "Card",
    isSelected: false,
    type: "CARD",
  };
  methods.push(card);
  let bank: PaymentMethod = {
    icon: BankIcon,
    label: "Bank Transfer",
    isSelected: false,
    type: "BANK_TRANSFER",
  };
  methods.push(bank);
  let split: PaymentMethod = {
    icon: SplitPayIcon,
    label: "Split Payment",
    isSelected: false,
    type: "SPLIT_PAYMENT",
  };
  methods.push(split);
  return methods;
};

export const tipLabel = (amount: number) => {
  switch (amount) {
    case 0:
      return "NO TIP";
    case -1:
      return "Custom";
    default:
      return "";
  }
};
export const tipAmountDisplay = (amount: number) => {
  switch (amount) {
    case -1:
      return "---";
    default:
      return "£" + amount.toFixed(2);
  }
};

export const initTips = () => {
  let tips: Array<Tip> = [];
  let tipZero: Tip = {
    type: tipType.TIP_0,
    label: tipLabel(0),
    amountDisplay: tipAmountDisplay(0),
    amount: 0,
    isSelected: false,
  };
  tips.push(tipZero);
  let tip5: Tip = {
    type: tipType.TIP_5,
    label: tipLabel(5),
    amountDisplay: tipAmountDisplay(5),
    amount: 5,
    isSelected: false,
  };
  tips.push(tip5);
  let tip10: Tip = {
    type: tipType.TIP_10,
    label: tipLabel(10),
    amountDisplay: tipAmountDisplay(10),
    amount: 10,
    isSelected: false,
  };
  tips.push(tip10);
  let tipCustom: Tip = {
    type: tipType.CUSTOM,
    label: tipLabel(-1),
    amountDisplay: tipAmountDisplay(-1),
    amount: 0,
    isSelected: false,
  };
  tips.push(tipCustom);
  return tips;
};

export const PAYMENT_METHOD = {
  CASH: "Cash",
  CARD: "Card",
  BANK_TRANSFER: "Bank Transfer",
};

export interface CheckoutItem extends Checkout {}

export interface GetCheckoutsRequest {
  partyId?: string;
  locationId?: string;
}
export type GetCheckoutsResponse = BaseResponse<Checkout[]>;

export type GetCheckoutResponse = BaseResponse<Checkout>;

export type CreateCheckoutRequest = Omit<Checkout, "booking_id"> & {
  booking_id: string[];
};
export type CreateCheckoutResponse = BaseResponse<Checkout>;

export type UpdateCheckoutRequest = {
  operations: JsonPatchOperators;
};
export type UpdateCheckoutResponse = BaseResponse<Checkout>;
