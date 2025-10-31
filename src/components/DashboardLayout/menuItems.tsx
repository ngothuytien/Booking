import { MenuItem } from "src/components/DashboardLayout/Menu";
import MenuItemAppointment from "src/components/icons/MenuItemCalendar";
import MenuItemCheckout from "src/components/icons/MenuItemCheckout";
import MenuItemClients from "src/components/icons/MenuItemClients";
import MenuItemService from "src/components/icons/MenuItemService";
import MenuItemStaff from "src/components/icons/MenuItemStaff";
import MenuItemTransactions from "src/components/icons/MenuItemTransactions";

const menuItems: MenuItem[] = [
  {
    path: "/appointment",
    label: "Appointment",
    icon: <MenuItemAppointment />,
    exact: true,
  },
  {
    path: "/clients",
    label: "Clients",
    icon: <MenuItemClients />,
  },
  {
    path: "/checkout",
    label: "Checkout",
    icon: <MenuItemCheckout />,
  },
  {
    path: "/services",
    label: "Services & Categories",
    icon: <MenuItemService />,
  },
  {
    path: "/staffs",
    label: "Staffs",
    icon: <MenuItemStaff />,
  },
  // {
  //   path: "/store",
  //   label: "Store",
  //   icon: <MenuItemStore />,
  // },
  {
    path: "/transactions",
    label: "Transactions",
    icon: <MenuItemTransactions />,
  },
  // {
  //   path: "/report",
  //   label: "Report",
  //   icon: <MenuItemReport />,
  // },
  // {
  //   path: "/support",
  //   label: "Support",
  //   icon: <MenuItemSupport />,
  // },
];

export default menuItems;
