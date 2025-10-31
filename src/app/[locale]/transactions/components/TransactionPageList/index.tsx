"use client";

import { LeftOutlined } from "@ant-design/icons";
import classNames from "classnames";
import { useMemo, useState } from "react";
import { CheckoutItem } from "src/app/[locale]/checkout/models/Checkout";
import { ReciepeDrawer } from "src/app/[locale]/transactions/components/Actions/Drawer/ReciepeDrawer";
import TransactionsDetail from "src/app/[locale]/transactions/components/TransactionPageList/TransactionsDetail";
import TransactionsList from "src/app/[locale]/transactions/components/TransactionPageList/TransactionsList";
import AppDrawer from "src/components/base/AppDrawer";
import { AppInputSearch } from "src/components/base/AppInput";
import DashboardPageContent from "src/components/DashboardLayout/DashboardPageContent";
import { useWindowSize } from "src/hooks/useWindowSize";
import { styled } from "twin.macro";

const TransactionsContent = () => {
  const [dateSelect, setDateSelect] = useState(0);
  const [searchText, setSearchText] = useState("");
  const [tab, setTab] = useState("last7Days");
  const [itemReceipt, setItemReceipt] = useState<CheckoutItem | undefined>(
    undefined
  );
  const [isOpenReceipt, setIsOpenReceipt] = useState(false);
  const [selectIdDetail, setSelectIdDetail] = useState("");
  const size = useWindowSize();
  const [listTransaction, setListTransaction] = useState<
    CheckoutItem[] | null | undefined
  >(null);
  const [loading, isLoading] = useState(false);

  const handleOpenDrawer = (isOpen: boolean) => {
    setIsOpenReceipt(isOpen);
    if (!isOpen) {
      setSelectIdDetail("");
    }
  };

  useMemo(() => {
    setIsOpenReceipt(false);
    setSelectIdDetail("");
  }, [searchText]);

  return (
    <DashboardPageContent
      loading={loading}
      title="All Transactions"
      headerClassName="pt-2 md:pt-0 min-h-7 justify-center md:min-h-18"
      extra={
        <AppInputSearch
          placeholder="Search by client or transactions id"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className={classNames(
            "md:hidden sm:!w-80 h-[44px]",
            tab == "custom" && "hidden"
          )}
        />
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:-mx-8">
        <div
          className={classNames(
            "lg:border-r border-neutral-400 col-span-2 lg:col-span-1 h-[75dvh] md:h-[100dvh] lg:max-h-[calc(100dvh-7.5rem)]",
            "overflow-hidden no-scrollbar",
            dateSelect && dateSelect != 0 && "hidden md:block",
            tab == "custom" &&
              "h-[84dvh] md:h-[100dvh] lg:max-h-[calc(100dvh-7.5rem)]"
          )}
        >
          <TransactionsList
            tab={tab}
            searchText={searchText}
            setDateSelect={setDateSelect}
            setItemReceipt={setItemReceipt}
            setIsOpenReceipt={setIsOpenReceipt}
            setTab={setTab}
            setSearchText={setSearchText}
            setListTransaction={setListTransaction}
            dateSelect={dateSelect}
            isLoading={isLoading}
          />
        </div>
        <div
          className={classNames(
            "lg:col-span-1 overflow-auto no-scrollbar h-[78dvh] md:h-[100dvh] lg:max-h-[calc(100dvh-7.5rem)]",
            dateSelect && dateSelect != 0 ? "block" : "hidden"
          )}
        >
          {dateSelect && dateSelect != 0 ? (
            size.width < 768 ? (
              <>
                <StyledDrawer
                  open={dateSelect != 0 && !selectIdDetail}
                  closeIcon={null}
                  mask={false}
                  maskClosable={false}
                  contentWrapperStyle={{
                    transition: "none",
                  }}
                  title={
                    <div
                      className={classNames(
                        "flex items-center bg-white pt-4 justify-between h-[52px]"
                      )}
                    >
                      <div className="">
                        <LeftOutlined
                          className={classNames("text-xl cursor-pointer")}
                          onClick={() => {
                            setDateSelect(0);
                            setItemReceipt(undefined);
                            setIsOpenReceipt(false);
                            setSelectIdDetail("");
                          }}
                        />
                      </div>
                      <div className="text-lg font-bold leading-7 pl-5 md:pl-5 mr-auto">
                        Transactions
                      </div>
                    </div>
                  }
                  className="block md:hidden"
                >
                  <TransactionsDetail
                    date={dateSelect}
                    setItemReceipt={setItemReceipt}
                    setIsOpenReceipt={setIsOpenReceipt}
                    itemReceipt={itemReceipt}
                    selectIdDetail={selectIdDetail}
                    setSelectIdDetail={setSelectIdDetail}
                    listTransaction={listTransaction}
                  />
                </StyledDrawer>
              </>
            ) : (
              <TransactionsDetail
                date={dateSelect}
                setItemReceipt={setItemReceipt}
                setIsOpenReceipt={setIsOpenReceipt}
                itemReceipt={itemReceipt}
                selectIdDetail={selectIdDetail}
                setSelectIdDetail={setSelectIdDetail}
                listTransaction={listTransaction}
              />
            )
          ) : null}
        </div>
      </div>
      <ReciepeDrawer
        isOpen={isOpenReceipt}
        setOpenReceipt={handleOpenDrawer}
        item={itemReceipt}
        transactionId={selectIdDetail}
      />
    </DashboardPageContent>
  );
};

const StyledDrawer = styled(AppDrawer)`
  .ant-drawer-header {
    padding: 0px 0px;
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

export default TransactionsContent;
