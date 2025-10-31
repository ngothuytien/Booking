"use client";
import { PlusOutlined } from "@ant-design/icons";
import { useQueryClient } from "@tanstack/react-query";
import classNames from "classnames";
import { useRouter } from "next-intl/client";
import { useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { DetailAppointment } from "src/app/[locale]/checkout/components/Actions/Appointment";
import ExistAppointmentCheckout from "src/app/[locale]/checkout/components/Checkout/ExistAppointmentCheckout";
import NewCheckout from "src/app/[locale]/checkout/components/Checkout/NewCheckout";
import useCheckout from "src/app/[locale]/checkout/context/useCheckout";
import {
  CHECKOUT_STATE,
  MENU_CHECKOUT,
} from "src/app/[locale]/checkout/models/Checkout";
import DashboardPageContent from "src/components/DashboardLayout/DashboardPageContent";
import AppFloatButton from "src/components/base/AppFloatButton";

interface MenuCheckoutFilterProps {
  selectedMenu?: number;
}

const MenuCheckout = ({}: MenuCheckoutFilterProps) => {
  const [selectedMenu, setSelectedMenu] = useState<string | undefined>(
    () => MENU_CHECKOUT.TO_BE_CHARGE_MENU
  );
  const [isClickMenu, setIsClickMenu] = useState(1);
  const queryClient = useQueryClient();
  const {
    reservation,
    PAGE_TYPE,
    isOpenDetail,
    isNotLoadingPage,
    viewAppointment,
    setSelectTab,
    setReveravtionSelectId,
    setPageType,
    setCheckoutState,
  } = useCheckout();
  const searchParams = useSearchParams();
  const router = useRouter();

  const handleSelectMenu = useCallback((menu: string | undefined) => {
    setSelectedMenu(menu);
    setSelectTab("today");
    if (menu === MENU_CHECKOUT.TO_BE_CHARGE_MENU) {
      router.push("/checkout");
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      setCheckoutState(CHECKOUT_STATE.SELECT_CUSTOMER_SERVICE_STATE);
      setPageType(MENU_CHECKOUT.TO_BE_CHARGE_MENU);
    } else {
      setReveravtionSelectId(undefined);
    }
    if (searchParams.has("reservationId")) {
      setReveravtionSelectId(undefined);
      router.push("/checkout");
    }
  }, []);

  useMemo(() => {
    if (selectedMenu === MENU_CHECKOUT.NEW_CHECKOUT_MENU) {
      setPageType(MENU_CHECKOUT.NEW_CHECKOUT_MENU);
    } else {
      setPageType(MENU_CHECKOUT.TO_BE_CHARGE_MENU);
    }
  }, [selectedMenu]);

  return (
    <DashboardPageContent loading={!isNotLoadingPage} width="full">
      <div className="flex md:h-[100dvh] min-h-[calc(100dvh-7.5rem)] md:pt-4">
        {/* menu */}
        <div className="border-r border-r-neutral-400 flex-none hidden md:block w-[230px] xl:w-[300px] pt-4 pl-4">
          <div
            className={classNames(
              "flex justify-between items-center py-3 pl-3 cursor-pointer hover:bg-neutral-500 border-l-2",
              ((!selectedMenu ||
                selectedMenu === MENU_CHECKOUT.TO_BE_CHARGE_MENU) &&
                "!bg-neutral-400 border-[#4A8854] font-bold") ||
                "border-[white]"
            )}
            onClick={() => {
              setIsClickMenu(isClickMenu + 1);
              handleSelectMenu(MENU_CHECKOUT.TO_BE_CHARGE_MENU);
            }}
          >
            <span className="text-base line-clamp-1 text-ellipsis inline-block overflow-hidden">
              TO BE CHARGED
            </span>
          </div>
          <div
            className={classNames(
              "flex justify-between items-center py-3 pl-3 cursor-pointer hover:bg-neutral-500 border-l-2",
              (selectedMenu === MENU_CHECKOUT.NEW_CHECKOUT_MENU &&
                "!bg-neutral-400 border-[#4A8854] font-bold") ||
                "border-[white]"
            )}
            onClick={() => {
              setIsClickMenu(isClickMenu + 1);
              viewAppointment(undefined);
              handleSelectMenu(MENU_CHECKOUT.NEW_CHECKOUT_MENU);
            }}
          >
            <span className="text-base line-clamp-1 text-ellipsis inline-block overflow-hidden">
              NEW CHECKOUT
            </span>
          </div>
        </div>
        {/* appoiment list */}
        <div className="flex-1 min-width-[400px] pt-4">
          {selectedMenu == MENU_CHECKOUT.TO_BE_CHARGE_MENU && (
            <ExistAppointmentCheckout isChange={isClickMenu} />
          )}
          {selectedMenu == MENU_CHECKOUT.NEW_CHECKOUT_MENU && (
            <NewCheckout isChange={isClickMenu} />
          )}
        </div>

        <div className="pl-3 pr-3 flex-none hidden md:block ant-detail-draw">
          <DetailAppointment
            reservation={reservation}
            isOpen={
              isOpenDetail ||
              reservation != undefined ||
              selectedMenu == MENU_CHECKOUT.NEW_CHECKOUT_MENU
            }
            setSelectedMenu={setSelectedMenu}
          />
        </div>
      </div>
      <AppFloatButton
        icon={<PlusOutlined />}
        type="primary"
        shape="circle"
        onClick={() => {
          setIsClickMenu(isClickMenu + 1);
          viewAppointment(undefined);
          handleSelectMenu(MENU_CHECKOUT.NEW_CHECKOUT_MENU);
        }}
        className={classNames(
          "md:hidden !fixed lg:!sticky right-8 bottom-10 !ml-auto top-[calc(100%-5rem)]",
          (reservation || PAGE_TYPE === MENU_CHECKOUT.NEW_CHECKOUT_MENU) &&
            "hidden"
        )}
      />
    </DashboardPageContent>
  );
};

export default MenuCheckout;
