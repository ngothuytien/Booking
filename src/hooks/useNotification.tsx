"use client";

import {
  CheckCircleOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";
import { ArgsProps } from "antd/lib/notification/interface";
import { useCallback } from "react";
import AntApp from "src/components/base/AntApp";

const baseConfig: Partial<ArgsProps> = {
  duration: 2,
  placement: "top",
};

export default function useNotification() {
  const app = AntApp.useApp();

  const success = useCallback(
    (args: ArgsProps) => {
      app.notification.success({
        ...baseConfig,
        ...args,
        ...{
          icon: <CheckCircleOutlined className="!text-primary-green-100" />,
          style: {
            paddingBottom: args.description ? undefined : "14px",
            ...args.style,
          },
        },
      });
    },
    [app]
  );

  const error = useCallback(
    (args: ArgsProps) => {
      app.notification.error({
        ...baseConfig,
        ...args,
        ...{
          icon: <ExclamationCircleOutlined className="!text-danger-100" />,
          style: {
            paddingBottom: args.description ? undefined : "14px",
            ...args.style,
          },
        },
      });
    },
    [app]
  );

  const warning = useCallback(
    (args: ArgsProps) => {
      app.notification.warning({
        ...baseConfig,
        ...args,
        ...{
          style: {
            paddingBottom: args.description ? undefined : "14px",
            ...args.style,
          },
        },
      });
    },
    [app]
  );

  const info = useCallback(
    (args: ArgsProps) => {
      app.notification.info({
        ...baseConfig,
        ...args,
        ...{
          style: {
            paddingBottom: args.description ? undefined : "14px",
          },
        },
      });
    },
    [app]
  );

  return {
    success,
    error,
    warning,
    info,
  };
}
