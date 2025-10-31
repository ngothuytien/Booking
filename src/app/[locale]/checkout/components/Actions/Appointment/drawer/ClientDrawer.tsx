import { CloseOutlined, LeftOutlined, PlusOutlined } from "@ant-design/icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import classNames from "classnames";
import dayjs, { isDayjs } from "dayjs";
import { isValidPhoneNumber } from "libphonenumber-js";
import { useDeferredValue, useMemo, useState } from "react";
import { useResetFormOnClose } from "src/app/[locale]/appointment/components/Actions/common/helper";
import useFetchClients from "src/app/[locale]/appointment/hooks/useFetchClients";
import { Client, ClientItem } from "src/app/[locale]/appointment/models/client";
import ClientRepository from "src/app/[locale]/appointment/repositories/ClientsRepository";
import EventRepository from "src/app/[locale]/appointment/repositories/EventRepository";
import { getLocationAvailableTimes } from "src/app/[locale]/appointment/utilities/locationOpenDateTime";
import { roundToNearestQuarterHour } from "src/app/[locale]/appointment/utilities/time";
import useCheckout from "src/app/[locale]/checkout/context/useCheckout";
import AppAvatar from "src/components/base/AppAvatar";
import AppButton from "src/components/base/AppButton";
import AppDatePicker from "src/components/base/AppDatePicker";
import AppDrawer from "src/components/base/AppDrawer";
import AppForm, { AppFormItem } from "src/components/base/AppForm";
import AppInput from "src/components/base/AppInput";
import AppModal from "src/components/base/AppModal";
import AppTypography from "src/components/base/AppTypography";
import Search from "src/components/icons/Search";
import UserFilled from "src/components/icons/UserFilled";
import { useDebounceFn } from "src/hooks/useDebounceFn";
import useLocation from "src/hooks/useLocation";
import useNotification from "src/hooks/useNotification";
import usePartyId from "src/hooks/usePartyId";
import { createDuration, formatDuration } from "src/utilities/dateTime";
import { dateMask } from "src/utilities/input";
import { formatCurrency, formatUKPhoneNumber } from "src/utilities/number";
import tw, { styled } from "twin.macro";

export const ClientDrawer = ({
  isClientDrawerOpen,
  closeClientDrawer,
}: {
  isClientDrawerOpen: boolean;
  closeClientDrawer: (value: boolean) => void;
}) => {
  const [form] = AppForm.useForm();
  const [addClientForm] = AppForm.useForm();

  const queryClient = useQueryClient();
  const notification = useNotification();
  const partyId = usePartyId() || "";
  const { currentLocation } = useLocation();
  const { checkout, selectedDate } = useCheckout();
  const startHour = checkout?.start_time;
  const endHour = checkout?.end_time;
  const [user, setUser] = useState<ClientItem | undefined>(undefined);
  const [lastBookDetail, setLastBookDetail] = useState<any | undefined>(
    undefined
  );
  const [redoLastBookedModal, setRedoLastBookedModal] = useState(false);
  const [isNewClientValid, setNewClientValid] = useState(false);

  // Handle fetch client
  const { clients } = useFetchClients();

  // Hanld add client
  const addClientMutation = useMutation({
    mutationKey: ["clients"],
    mutationFn: (client: Client) => {
      if (client.dob && isDayjs(client.dob)) {
        client.dob = client.dob.format("YYYY-MM-DD");
      }

      return ClientRepository.create({
        ...client,
        party_id: partyId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      notification.success({
        duration: 3,
        className: "ant-notification-top-disable-hover",
        message: "Add Client Successfully",
      });
      const clientFrmValue = addClientForm.getFieldsValue(true);
      form.setFieldValue("customer", { ...clientFrmValue });
      form.submit();
      handleClose();
    },
    onError: () => {
      notification.error({
        duration: 3,
        className: "ant-notification-top-disable-hover",
        message: "Add Client Error",
      });
    },
  });

  const checkClientHistoryMutation = useMutation({
    mutationKey: ["events"],
    mutationFn: (user: ClientItem) => {
      return EventRepository.get({
        party_id: partyId,
        location_id: currentLocation?.id,
        customer_id: user?.id,
      }).then((data) => data.json());
    },
    onSuccess: (data) => {
      form.setFieldValue("services", undefined);
      if (data && data?.length) {
        setLastBookDetail(data[data?.length - 1]);
        setRedoLastBookedModal(true);
        return;
      }
      form.setFieldValue("customer", user);
      form.submit();
      handleClose();
    },
    onError: () => {},
  });

  const [isAddNewClientOpen, setAddNewClientModal] = useState(false);
  const [clientSearchValue, setClientSearchValue] = useState("");

  const deferredSearchValue = useDeferredValue(clientSearchValue);

  // transform client list : name does not start with alphabet => add # at beginning
  const transformClientList = useMemo(() => {
    return clients.map((item) => ({
      ...item,
      name: item.name
        ? /^[a-zA-Z]/.test(item.name)
          ? item.name
          : `#${item.name}`
        : undefined,
    }));
  }, [clients]);

  // sort user alphabetically
  const sortedUsers = useMemo(() => {
    return [...transformClientList].sort((a, b) => {
      if (a.name && b.name) {
        return a.name?.localeCompare(b.name);
      }

      if (!a.name) {
        return -1;
      }

      if (!b.name) {
        return 1;
      }

      return 0;
    });
  }, [transformClientList]);

  // after sort user => get 1st character as header
  const firstLetters = useMemo(() => {
    return Array.from(
      new Set(sortedUsers.map((user) => user.name?.charAt(0).toUpperCase()))
    );
  }, [sortedUsers]);

  // filter user when searching base on sorted user
  const filteredClients = useMemo(() => {
    return sortedUsers.filter((client) => {
      const name = (client?.name || "").toLowerCase();
      const phone = (client?.phone || "").toLowerCase();

      return (
        name.includes(deferredSearchValue.toLowerCase()) ||
        phone.includes(deferredSearchValue.toLowerCase())
      );
    });
  }, [sortedUsers, deferredSearchValue]);

  const handleClose = () => {
    closeClientDrawer(false);
    setAddNewClientModal(false);
    setUser(undefined);
    setRedoLastBookedModal(false);
    addClientForm.resetFields();
  };

  const { run: validateNewClientForm } = useDebounceFn(
    function validateForm() {
      setNewClientValid(false);
      addClientForm
        .validateFields({ validateOnly: true })
        .then(() => {
          setNewClientValid(true);
        })
        .catch((error) => {
          console.log(error);
          setNewClientValid(error ? !error.errorFields.length : false);
        });
    },
    { wait: 100 }
  );

  const addNewClient = () => {
    setAddNewClientModal(true);
  };

  const saveNewClient = () => {
    const clientFrmValue = addClientForm.getFieldsValue(true);

    addClientMutation.mutate({ party_id: partyId || "", ...clientFrmValue });
  };

  const cancelAddClient = () => {
    setAddNewClientModal(false);
  };

  const selectClient = (user: ClientItem) => {
    setUser(user);
    return checkClientHistoryMutation.mutate(user);
  };

  const handleRedoBooking = () => {
    // if user change date time => get user input else default current date time but round it to nearest quarter
    const initHour = checkout?.start_time
      ? checkout.start_time
      : Number(defaultTime.startTime);

    const cloneBookingDetail = { ...lastBookDetail };

    let newEndTime = initHour; // Initialize newEndTime

    const newBookingDetailServices = cloneBookingDetail?.products?.map(
      (item: any, index: number) => {
        const newStartTime = index === 0 ? initHour : newEndTime; // Use previous end time as new start time
        const newEndTimeCal = newStartTime + (item.end_time - item.start_time); // Calculate new end time
        newEndTime = newEndTimeCal; // Update newEndTime for the next iteration

        return {
          ...item,
          start_time: newStartTime,
          end_time: newEndTimeCal,
        };
      }
    );

    form.setFieldValue("services", {
      ...cloneBookingDetail,
      products: [...newBookingDetailServices],
    });
    form.setFieldValue("customer", user);
    form.submit();
    handleClose();
  };

  // reset form fields when drawer closed
  useResetFormOnClose({
    form,
    open: isAddNewClientOpen,
  });

  // get default start time and end time
  const getCurrentStartEndTime = () => {
    if (currentLocation) {
      const currentDateTime = dayjs();
      const { startTime: availableTimeStart, endTime: availableTimeEnd } =
        getLocationAvailableTimes(currentLocation, currentDateTime);

      return {
        startTime: dayjs(availableTimeStart),
        endTime: dayjs(availableTimeEnd),
      };
    }
  };

  const defaultTime = useMemo(() => {
    if (startHour === undefined || endHour === undefined) {
      const currentDateTime = getCurrentStartEndTime();
      return {
        startTime: currentDateTime?.startTime,
        endTime: currentDateTime?.endTime,
      };
    }

    // Get the current date and time
    let currentDateTime = dayjs();

    // Round startHour to the nearest quarter
    const roundedStartHour = createDuration(startHour || 0, "h").format(
      "HH:mm"
    );

    const roundedEndHour = createDuration(endHour || 0, "h").format("HH:mm");

    // Parse the open and close times
    const openTimeParsed = dayjs(
      currentDateTime.format("YYYY-MM-DD") + " " + roundedStartHour,

      { format: "YYYY-MM-DD HH.mm" }
    );

    const closeTimeParsed = dayjs(
      currentDateTime.format("YYYY-MM-DD") + " " + roundedEndHour,
      { format: "YYYY-MM-DD HH.mm" }
    );

    let startTime, endTime;

    if (currentDateTime.isBefore(openTimeParsed)) {
      // If currentDateTime < openTime
      startTime = openTimeParsed;
      endTime = startTime.add(15, "minutes");
    } else if (closeTimeParsed.diff(currentDateTime, "minutes") >= 15) {
      // If closeTime - currentDateTime >= 15mins
      startTime = roundToNearestQuarterHour(currentDateTime);
      endTime = startTime.add(15, "minutes");
    } else if (
      currentDateTime.isAfter(openTimeParsed) &&
      closeTimeParsed.diff(currentDateTime, "minutes") <= 15
    ) {
      // If currentDateTime > openTime & closeTime - currentDateTime <= 15mins
      startTime = openTimeParsed;
      endTime = startTime.add(15, "minutes");
    } else if (currentDateTime.isAfter(closeTimeParsed)) {
      // If currentTime > closeTime
      startTime = openTimeParsed;
      endTime = startTime.add(15, "minutes");
    }

    // Return the start and end times in string format
    return {
      startTime: startTime?.valueOf() || startHour,
      endTime: endTime?.valueOf() || endHour,
    };
  }, [selectedDate]);

  const { run: isPhoneNumberExisted } = useDebounceFn(
    async function isPhoneNumberExisted(phone: string) {
      if (!partyId) {
        return Promise.resolve();
      }

      const customers = await (
        await ClientRepository.get({
          partyId: partyId,
          phoneNumber: phone,
        })
      ).json();

      if (customers.data && customers.data.length) {
        return Promise.reject();
      }

      return Promise.resolve();
    },
    {
      wait: 300,
      leading: true,
    }
  );

  return (
    <>
      <StyledDrawer
        title={
          <div className="flex items-center py-4 gap-5">
            <LeftOutlined
              className="text-xl cursor-pointer"
              onClick={handleClose}
            />
            <div className="flex-col grow justify-center items-start">
              <div className="text-lg font-bold leading-7">Client Search</div>
            </div>
          </div>
        }
        open={isClientDrawerOpen}
        onClose={handleClose}
        closable={false}
        closeIcon={null}
        bodyStyle={{
          padding: 0,
        }}
        contentWrapperStyle={{
          transition: "0s",
        }}
      >
        <AppForm name="customerForm" form={form}>
          <AppFormItem name="services" hidden />

          <div className="mb-[18px] px-4">
            <AppInput
              placeholder="Search by name or phone number"
              prefix={<Search className="text-primary-green-100" />}
              className="bg-neutral-500"
              onChange={(e) => setClientSearchValue(e.target.value)}
              styles={{
                input: { fontSize: "14px" },
                prefix: { fontSize: "20px" },
              }}
              allowClear
            />
          </div>

          <div
            className="flex gap-2 items-center cursor-pointer py-3 px-4 group hover:underline"
            onClick={addNewClient}
          >
            <PlusOutlined className="text-primary-green-100  group-hover:rotate-[360deg] transition-transform duration-300" />
            <AppTypography className="text-primary-green-100">
              Add New Client
            </AppTypography>
          </div>

          <div>
            {firstLetters.map((letter) => {
              const matchedClients = filteredClients.filter(
                (client) => client.name?.charAt(0).toUpperCase() === letter
              );

              // Skip rendering the letter if there are no matched clients
              if (matchedClients.length === 0) {
                return null;
              }

              return (
                <div className="bg-neutral-500" key={letter}>
                  <AppTypography className="text-xs leading-4 py-2 px-4">
                    {letter}
                  </AppTypography>
                  {filteredClients
                    .filter(
                      (user) => user?.name?.charAt(0).toUpperCase() === letter
                    )
                    .map((user, index, usersArr) => (
                      <AppFormItem
                        key={user?.id}
                        className="!mb-0"
                        name="customer"
                      >
                        <div
                          className={`flex bg-white py-2 px-4 gap-3 items-center cursor-pointer hover:bg-primary-green-400 ${
                            index < usersArr.length - 1
                              ? "border-b border-b-gray-400"
                              : ""
                          }`}
                          onClick={() => selectClient(user)}
                        >
                          <AppAvatar
                            icon={<UserFilled className="!text-neutral-300" />}
                            className="!bg-neutral-400"
                          />
                          <div className="flex flex-col ">
                            <AppTypography className="text-[15px]">
                              {user?.name?.replace("#", "")}
                            </AppTypography>
                            <AppTypography className="text-[13px] text-gray-300">
                              {formatUKPhoneNumber(user?.phone)}
                            </AppTypography>
                          </div>
                        </div>
                      </AppFormItem>
                    ))}
                </div>
              );
            })}
          </div>
        </AppForm>
      </StyledDrawer>

      {isAddNewClientOpen && (
        <AppModal
          open={isAddNewClientOpen}
          onCancel={() => setAddNewClientModal(false)}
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
              Add New Client
            </AppTypography>

            <AppForm
              layout="vertical"
              form={addClientForm}
              className="pt-4"
              preserve={false}
              onValuesChange={validateNewClientForm}
            >
              <AppFormItem
                label="Full name"
                name="name"
                rules={[
                  {
                    required: true,
                    message: "This field is required",
                  },
                ]}
              >
                <AppInput placeholder="Enter full name" />
              </AppFormItem>
              <AppFormItem
                label="Phone Number"
                name="phone"
                rules={[
                  {
                    validator(_, value) {
                      if (isValidPhoneNumber(value, "GB")) {
                        return Promise.resolve();
                      }

                      return Promise.reject();
                    },
                    message: "Invalid phone number format",
                  },
                  {
                    validator(_, value) {
                      return isPhoneNumberExisted(value);
                    },
                    message: "Phone number is registered by an existing client",
                  },
                  {
                    required: true,
                    message: "This field is required",
                  },
                ]}
              >
                <AppInput placeholder="Enter phone number" />
              </AppFormItem>
              <AppFormItem
                label="Email (Optional)"
                name="email"
                rules={[
                  {
                    type: "email",
                    message: "Incorrect email format",
                  },
                ]}
              >
                <AppInput placeholder="example@gmail.com" />
              </AppFormItem>
              <AppFormItem label="Date of birth (Optional)" name="dob">
                <AppDatePicker
                  // ref={datePickerRef}
                  className={classNames(
                    "form-date-picker",
                    "!px-4 !py-3 w-full"
                  )}
                  format="DD/MM/YYYY"
                  getPopupContainer={(trigger) => trigger.parentElement!}
                  showNow={false}
                  allowClear={false}
                  dropdownClassName={classNames("form-date-picker", "w-full")}
                  placeholder="DD/MM/YYYY"
                  inputRender={(props) => {
                    return (
                      <input
                        {...props}
                        ref={(el) => {
                          if (el) {
                            dateMask(el);
                          }
                        }}
                      />
                    );
                  }}
                />
              </AppFormItem>
              <div className="grid grid-cols-2 gap-2">
                <AppButton className="w-full" onClick={cancelAddClient}>
                  Cancel
                </AppButton>
                <AppButton
                  className="w-full"
                  type="primary"
                  onClick={saveNewClient}
                  disabled={!isNewClientValid || addClientMutation.isPending}
                >
                  Save
                </AppButton>
              </div>
            </AppForm>
          </div>
        </AppModal>
      )}
      {redoLastBookedModal && (
        <AppModal
          open={redoLastBookedModal}
          onCancel={() => setRedoLastBookedModal(false)}
          closable={false}
          footer={null}
          centered
          bodyStyle={{ padding: 0 }}
          width={400}
          destroyOnClose
          mobileStyle="bottom"
          title={
            <div className="flex items-center">
              <AppTypography className="text-xl font-bold leading-7">
                Redo last booked appointment?
              </AppTypography>

              <CloseOutlined
                className="cursor-pointer ml-auto"
                onClick={() => setRedoLastBookedModal(false)}
              />
            </div>
          }
        >
          <div className="flex flex-col">
            <div className="flex flex-col items-center pb-6 gap-2">
              <AppTypography className="font-bold leading-5">
                {lastBookDetail?.products?.[0]?.name}
              </AppTypography>
              <div className="flex gap-1">
                <AppTypography className="text-neutral-200">
                  {formatDuration(
                    lastBookDetail?.products?.[0]?.duration_in_minutes
                  )}
                </AppTypography>
                <span>-</span>
                <AppTypography className="font-bold">
                  {formatCurrency(lastBookDetail?.products?.[0]?.price)}
                </AppTypography>
              </div>
              <div className="flex gap-1">
                <AppTypography className="text-neutral-200">
                  Staffer:
                </AppTypography>
                <AppTypography className="font-bold">
                  {lastBookDetail?.products?.[0]?.staff_name || "Anyone"}
                </AppTypography>
              </div>
            </div>

            <div className="gap-2 w-full flex flex-col">
              <AppButton type="primary" onClick={handleRedoBooking}>
                Yes
              </AppButton>
              <AppButton
                onClick={() => {
                  form.setFieldValue("customer", user);
                  form.submit();
                  handleClose();
                }}
              >
                Choose Service Manually
              </AppButton>
            </div>
          </div>
        </AppModal>
      )}
    </>
  );
};

const StyledDrawer = styled(AppDrawer)`
  .ant-drawer-header {
    padding: 0px 16px;
    border-bottom: 0;
  }
  .ant-drawer-body {
    &::-webkit-scrollbar {
      ${tw`w-1 h-1`}
    }
    &::-webkit-scrollbar-thumb {
      ${tw`bg-gray`}
    }
  }
`;
