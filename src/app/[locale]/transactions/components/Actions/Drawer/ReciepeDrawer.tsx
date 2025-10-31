import { LeftOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import classNames from "classnames";
import { upperCase } from "lodash-es";
import { useRouter } from "next-intl/client";
import { useMemo, useState } from "react";
import { CheckoutItem } from "src/app/[locale]/checkout/models/Checkout";
import { PAYMENT_METHOD } from "src/app/[locale]/checkout/models/CheckoutPayment";
import MailRepository from "src/app/[locale]/checkout/repositories/MailRepository";
import AppButton from "src/components/base/AppButton";
import AppDrawer from "src/components/base/AppDrawer";
import AppForm, { AppFormItem } from "src/components/base/AppForm";
import AppInput from "src/components/base/AppInput";
import AppModal from "src/components/base/AppModal";
import AppTypography from "src/components/base/AppTypography";
import Edit from "src/components/icons/Edit";
import SendEmail from "src/components/icons/SendEmail";
import useNotification from "src/hooks/useNotification";
import usePartyId from "src/hooks/usePartyId";
import { formatCurrency } from "src/utilities/number";
import { twMerge } from "tailwind-merge";
import { styled } from "twin.macro";

export const ReciepeDrawer = ({
  isOpen,
  item,
  transactionId,
  setOpenReceipt,
}: {
  isOpen: boolean;
  item: CheckoutItem | undefined;
  transactionId: string;
  setOpenReceipt: (open: boolean) => void;
}) => {
  const router = useRouter();
  const [clientEmail, setClientEmail] = useState("");
  const partyId = usePartyId();
  const notification = useNotification();
  const [isOpenMail, setOpenMail] = useState(false);
  const [validForm, isValidForm] = useState(false);
  const [mailForm] = AppForm.useForm();
  const [isSend, setIsSend] = useState(false);

  useMemo(() => {
    if (item) {
      setClientEmail(item?.customer?.contact?.email || "");
    }
  }, [item]);

  const dateBookingSumit = useMemo(() => {
    const date = new Date(item?.time_submit || 0);
    return `${date.toLocaleDateString(undefined, {
      day: "numeric",
    })} ${date.toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    })}`;
  }, [item]);

  const minutesToHour = (duration: number) => {
    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;
    if (hours === 0) {
      return `${minutes}min`;
    } else if (minutes === 0) {
      return `${hours}h`;
    }

    return `${hours}h ${minutes}min`;
  };

  const subTotal = useMemo(() => {
    const productsPrice = item?.products?.reduce((total, product) => {
      return total + (product?.price || 0);
    }, 0);

    const amountsPrice = item?.amounts?.reduce((total, amount) => {
      return total + (amount?.money || 0);
    }, 0);

    return (productsPrice || 0) + (amountsPrice || 0);
  }, [item]);

  const dateBookingPaid = useMemo(() => {
    const date = new Date(item?.time_submit || 0);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${day}/${month}/${year} ${hours}:${minutes}`;
  }, [item]);

  const senMail = useMutation({
    mutationKey: ["sendMailCheckout"],
    mutationFn: () => {
      const data = {
        data: {
          bookingId: item?.booking_id || null,
          dateCheckout: dateBookingSumit,
          customer: {
            fullName: item?.customer?.full_name || "Walk-in Client",
            phoneNumber: item?.customer?.contact?.phone_number || "",
          },
          location: {
            name: item?.location?.name,
            address: item?.location?.address,
          },
          products:
            item?.products?.map((product) => {
              return {
                name: product?.name,
                duration: minutesToHour(product?.duration || 0),
                price: formatCurrency(product?.price || 0),
              };
            }) || [],
          amounts:
            item?.amounts?.map((amount) => {
              return {
                description: amount?.description,
                money: formatCurrency(amount?.money || 0),
              };
            }) || [],
          payments:
            item?.payments?.map((payment) => {
              return {
                method: ["CASH", "CARD", "BANK_TRANSFER"].includes(
                  payment.method || ""
                )
                  ? PAYMENT_METHOD[
                      payment.method as keyof typeof PAYMENT_METHOD
                    ]
                  : payment.method,
                money: formatCurrency(payment?.money || 0),
                date: dateBookingPaid,
              };
            }) || [],
          subTotal: formatCurrency(subTotal),
          tips: formatCurrency(item?.tips || 0),
          paid: `${
            item?.paid != undefined && item?.paid != 0 ? "-" : ""
          }${formatCurrency(item?.paid || 0)}`,
          total: formatCurrency(
            subTotal + (item?.tips || 0) - (item?.paid || 0)
          ),
          totalPaid: formatCurrency(item?.total || 0),
        },
      };

      const mailInfo = {
        party_id: partyId,
        subscriber: clientEmail,
        title: !item?.booking_id
          ? `Booking Receipt`
          : `Booking ID ${upperCase(item?.booking_id)} Receipt`,
      };

      return MailRepository.sendMailReceipt(data, mailInfo).then((data) =>
        data.json()
      );
    },
    onSuccess(data) {
      notification.success({
        message: "Send Email Successfully",
      });
      setOpenMail(false);
      setIsSend(false);
    },
    onError() {
      notification.error({
        message: "Send Mail Error",
      });
      setIsSend(false);
    },
  });

  return (
    <>
      <StyledDrawer
        open={isOpen}
        title={
          <div
            className={classNames(
              "flex items-center bg-white pt-4 justify-between"
            )}
          >
            <div className="">
              <LeftOutlined
                className={classNames("text-xl cursor-pointer")}
                onClick={() => {
                  setOpenReceipt(false);
                }}
              />
            </div>
            <div className="text-lg font-bold leading-7 pl-5 md:pl-5 mr-auto">
              Receipt
            </div>

            <div className="flex gap-[8px]">
              <SendEmail
                className="border border-[#E6E8EB] p-2 rounded-lg cursor-pointer w-[36px] h-[36px]
                hover:border-[#4A8854] hover:text-[#4A8854] fill-[#4A8854]"
                onClick={() => {
                  setOpenMail(true);
                }}
              />
              <Edit
                className="border border-[#E6E8EB] p-2 rounded-lg cursor-pointer w-[36px] h-[36px]
              hover:border-[#4A8854] hover:text-[#4A8854] fill-[#4A8854]"
                onClick={() => {
                  router.push("/checkout?reservationId=" + transactionId);
                }}
              />
            </div>
          </div>
        }
        closable={false}
        closeIcon={null}
        mask={false}
        maskClosable={false}
        contentWrapperStyle={{
          transition: "0s",
        }}
      >
        <div>
          <div className="flex justify-between">
            <div className="w-[99px] h-[30px] rounded-[20px] bg-[#EDF3EE] px-[12px] py-[4px]">
              <div className="w-[75px] h-[22px] text-[#4A8854] font-bold flex justify-center text-center">
                FINISHED
              </div>
            </div>
            <div className="text-[14px]">{dateBookingSumit}</div>
          </div>
          {/* booking info */}
          <div className="pt-[16px]">
            <div className="flex justify-between text-[#011638] font-bold text-[17px]">
              {item?.booking_id ? (
                <div>Booking ID {item?.booking_id}</div>
              ) : (
                <div>No Booking ID</div>
              )}
            </div>
            <div className="pt-1 text-[#4D5C74] text-[14px]">
              <span className="font-bold">
                {item?.customer?.full_name || "Walk-in Client"}
              </span>
              <span> {item?.customer?.contact?.phone_number}</span>
            </div>
          </div>
          {/* shop info */}
          <div className="pt-[16px]">
            <div className="text-[#011638] text-[14px]">
              {item?.location?.name}
            </div>
            <div className="text-[#99A2AF] text-[12px]">
              {item?.location?.address}
            </div>
          </div>

          {/* service info */}
          <div className="pt-[16px]">
            <div className="text-[#99A2AF] flex justify-center border-b border-[#E6E8EB]">
              <div className="mr-auto text-[12px]">Item</div>
              <div className="text-[12px]">Amount</div>
            </div>
            <div className="border-b border-[#E6E8EB]">
              {item?.products &&
                item?.products.map((product, index) => (
                  <div className="flex justify-center py-[12px]" key={index}>
                    <div className="mr-auto w-[80%] text-[14px] text-[#011638]">
                      {product.name} (
                      {product.duration
                        ? minutesToHour(product.duration)
                        : minutesToHour(
                            Math.floor(
                              (product.end_time || 0) -
                                (product.start_time || 0)
                            ) / 60000 || 0
                          )}
                      )
                    </div>
                    <div className="font-bold text-[#011638] text-[14px]">
                      {formatCurrency(product.price || 0)}
                    </div>
                  </div>
                ))}
              {item?.amounts &&
                item.amounts.map((amount, index) => (
                  <div
                    className="flex justify-center py-[12px] text-[#011638]"
                    key={index}
                  >
                    <div className="mr-auto w-[80%]">{amount.description}</div>
                    <div className="font-bold">
                      {formatCurrency(amount.money || 0)}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
        <div className="pt-[4px] w-full border-b border-[#E6E8EB] text-[12px]">
          <div className="py-[8px] flex gap-[8px] justify-end text-right">
            <div className="text-[#99A2AF]">Subtotal</div>
            <div className="w-[70px]">{formatCurrency(subTotal)}</div>
          </div>
          <div className="py-[8px] flex gap-[8px] justify-end text-right">
            <div className="text-[#99A2AF]">Paid</div>
            <div className="w-[70px]">
              {item?.paid != undefined && item?.paid != 0 ? "-" : ""}
              {formatCurrency(item?.paid || 0)}
            </div>
          </div>
          <div className="py-[8px] flex gap-[8px] justify-end text-right text-[12px]">
            <div className="text-[#99A2AF]">Tip amount</div>
            <div className="w-[70px]">{formatCurrency(item?.tips || 0)}</div>
          </div>
        </div>
        <div className="py-[16px] w-full border-b border-[#E6E8EB] text-[12px]">
          <div className="py-[8px] flex gap-[8px] justify-end text-right">
            <div className="text-[#99A2AF]">Total</div>
            <div className="w-[70px] font-bold text-[#011638] text-[15px]">
              {formatCurrency(subTotal + (item?.tips || 0) - (item?.paid || 0))}
            </div>
          </div>
        </div>
        {item?.payments &&
          item.payments.map((payment, index) => (
            <div
              className="py-[12px] w-full border-b border-[#E6E8EB] text-[12px]"
              key={index}
            >
              <div className="flex gap-[8px] justify-end text-right">
                <div className="text-[#99A2AF]">
                  Paid ·{" "}
                  {["CASH", "CARD", "BANK_TRANSFER"].includes(
                    payment.method || ""
                  )
                    ? PAYMENT_METHOD[
                        payment.method as keyof typeof PAYMENT_METHOD
                      ]
                    : payment.method}{" "}
                  · {dateBookingPaid}
                </div>
                <div className="w-[70px]">
                  {formatCurrency(payment.money || 0)}
                </div>
              </div>
            </div>
          ))}
        <div className="py-[12px] w-full text-[12px]">
          <div className="flex gap-[8px] justify-end text-right">
            <div className="text-[#99A2AF]">Total Paid</div>
            <div className="w-[70px] font-bold text-[#011638]">
              {formatCurrency(item?.total || 0)}
            </div>
          </div>
        </div>
      </StyledDrawer>
      <AppModal
        open={isOpenMail}
        onCancel={() => setOpenMail(false)}
        closable={false}
        footer={null}
        centered
        bodyStyle={{ padding: 0 }}
        width={400}
        destroyOnClose
        mobileStyle="bottom"
      >
        <div className="flex flex-col">
          <AppTypography className="text-2xl font-bold leading-8">
            Send receipt to client via email
          </AppTypography>
          <AppForm
            layout="vertical"
            name="mailForm"
            className="pt-4"
            preserve={false}
            form={mailForm}
            onKeyDown={(evt) => {
              if (evt.key == "Enter" && validForm && !isSend) {
                const { clientEmail } = mailForm.getFieldsValue();
                setClientEmail(clientEmail);
                senMail.mutate();
                setIsSend(true);
              }
            }}
          >
            <AppFormItem
              label="Client email"
              name="clientEmail"
              rules={[
                {
                  type: "email",
                  message: "Incorrect email format",
                },
                {
                  required: true,
                  message: "This field is required",
                },
              ]}
              initialValue={clientEmail}
            >
              <AppInput placeholder="example@gmail.com" />
            </AppFormItem>
            <AppFormItem shouldUpdate>
              {({ getFieldsValue, getFieldsError }) => {
                const { clientEmail } = getFieldsValue();
                const formIsNotValid =
                  getFieldsError().filter(({ errors }) => errors.length)
                    .length > 0;
                const formIsComplete = !clientEmail;
                isValidForm(!formIsComplete);
                return (
                  <div className="w-full pt-5 flex">
                    <AppButton
                      type="default"
                      onClick={() => {
                        setOpenMail(false);
                      }}
                      className={twMerge(
                        "!h-12 !p-0 flex-1 flex-grow items-center justify-center !bg-white w-3/6 mr-1"
                      )}
                    >
                      Cancel
                    </AppButton>

                    <AppButton
                      type="primary"
                      onClick={() => {
                        setClientEmail(clientEmail);
                        senMail.mutate();
                      }}
                      className={twMerge(
                        "!h-12 !p-0 flex-1 flex-grow items-center justify-center w-3/6 ml-1"
                      )}
                      disabled={formIsComplete || formIsNotValid || isSend}
                    >
                      Send
                    </AppButton>
                  </div>
                );
              }}
            </AppFormItem>
          </AppForm>
        </div>
      </AppModal>
    </>
  );
};

const StyledDrawer = styled(AppDrawer)`
  .ant-drawer-header {
    padding: 0px 16px;
    border-bottom: 0;
  }

  .ant-drawer-body {
    padding: 16px 16px 0;
  }

  .ant-drawer-footer {
    border-top: none;
    position: relative;
    background-color: white;
  }
`;
