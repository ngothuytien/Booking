"use client";

import { useContext, useState } from "react";
import ReservationFrmContext from "src/contexts/ReservationFrmContext";

// Custom hook that returns the drawer state and functions from context
export const useParseFrm = () => {
  const context = useContext(ReservationFrmContext);
  if (!context) {
    throw new Error("useDrawer must be used within a ReservationFrmProvider");
  }
  return context;
};

export const ReservationFrmProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [fieldValue, setFieldValue] = useState<
    | {
        [key: string]: any;
      }
    | undefined
  >(undefined);

  const setFrmValue = (key: string, value: any) => {
    if (key) {
      setFieldValue({ ...fieldValue, [key]: value });
      return;
    }
    setFieldValue(undefined);
  };

  // Provide the drawer state and functions through context
  const value = {
    frmValue: fieldValue,
    setFrmValue,
  };

  return (
    <ReservationFrmContext.Provider value={{ ...value }}>
      {children}
    </ReservationFrmContext.Provider>
  );
};
