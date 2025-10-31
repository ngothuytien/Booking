"use client";

import { message } from "antd";
import { ReactNode, useCallback, useState } from "react";

export function useProgressMessage() {
  const [key] = useState(Math.random() * 9999);

  const startMessage = useCallback((text: ReactNode) => {
    message.loading({
      content: text,
      key,
      duration: 0,
    });
  }, []);

  const successMessage = useCallback((text: ReactNode) => {
    message.success({
      content: text,
      key,
    });
  }, []);

  const errorMessage = useCallback((text: ReactNode) => {
    message.error({
      content: text,
      key,
    });
  }, []);

  const destroyMessage = useCallback(() => {
    message.destroy(key);
  }, []);

  return {
    startMessage,
    successMessage,
    errorMessage,
    destroyMessage,
  };
}
