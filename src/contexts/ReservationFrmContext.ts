import { createContext } from "react";

interface IReservationFrmContext {
  frmValue: any;
  setFrmValue: (key: string, value: any) => void;
}

const ReservationFrmContext = createContext<IReservationFrmContext | undefined>(
  undefined
);

export default ReservationFrmContext;
