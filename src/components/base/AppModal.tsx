"use client";

import { Modal, ModalProps } from "antd";
import classNames from "classnames";
import { useEffect, useState } from "react";
import { useDidUpdate } from "src/hooks/useDidUpdate";
import { useUnMount } from "src/hooks/useUnMount";
import { useWindowSize } from "src/hooks/useWindowSize";
import tw, { styled, theme } from "twin.macro";

export interface AppModalProps extends ModalProps {
  mobileStyle?: "fullscreen" | "bottom";
}

export default function AppModal({
  className,
  mobileStyle,
  open,
  ...props
}: AppModalProps) {
  const windowSize = useWindowSize();
  const [mobileClass, setMobileClass] = useState("");

  useEffect(() => {
    if (windowSize.width <= parseInt(theme("screens.sm").replace("px", ""))) {
      setMobileClass(
        mobileStyle === "bottom" ? "mobile-bottom" : "mobile-fullscreen"
      );
      return;
    }

    setMobileClass("");
  }, [windowSize.width]);

  // Handle body scroll effect on modal open

  useDidUpdate(() => {
    if (open) {
      document.body.classList.add("modal-open");
    } else {
      if (!document.querySelector(".ant-modal.show")) {
        document.body.classList.remove("modal-open");
      }
    }
  }, [open]);

  useUnMount(() => {
    if (!document.querySelector(".ant-modal.show")) {
      document.body.classList.remove("modal-open");
    }
  });

  return (
    <StyledModal
      {...props}
      open={open}
      transitionName="fade"
      className={classNames(className, open && "show", mobileClass)}
      focusTriggerAfterClose={false}
    />
  );
}

const StyledModal = styled(Modal)`
  ${tw`!py-4`}

  .ant-modal-close {
    ${tw`rounded-full hover:text-white hover:bg-primary-green-100 w-6 h-6
      inline-flex items-center justify-center !leading-[1]
     `}

    .ant-modal-close-x {
      ${tw`!leading-[1]`}
    }
  }

  .ant-modal-content {
    ${tw`rounded-xl`}

    .ant-modal-header {
      ${tw`!mb-4`}
    }
  }

  &.mobile-bottom {
    ${tw`absolute bottom-0 left-0 !w-screen max-w-full !top-auto !pb-0`}

    .ant-modal-content {
      ${tw`rounded-b-none`}
    }
  }

  &.mobile-fullscreen {
    ${tw`top-0 !w-full max-w-full !py-0`}

    .ant-modal-content {
      ${tw`rounded-none h-[100dvh] overflow-auto`}
    }
  }

  &.slide-up {
    ${tw`translate-y-full invisible opacity-0 transition-all duration-[0.2s] ease-in-out`}

    &.slide-up-appear-prepare {
      display: none;
    }

    &.slide-up-appear-start {
      ${tw`translate-y-full invisible opacity-0`}
    }

    &.slide-up-appear.slide-up-appear-active,
    &.slide-up-enter.slide-up-enter-active {
      ${tw`translate-y-0 visible opacity-100`}
    }
  }

  &.fade {
    ${tw`invisible opacity-0 transition-all duration-300 ease-in-out`}

    &.fade-appear-prepare {
      display: none;
    }

    &.fade-appear-start {
      ${tw`invisible opacity-0`}
    }

    &.fade-appear.fade-appear-active,
    &.fade-enter.fade-enter-active {
      ${tw`visible opacity-100`}
    }
  }
`;

AppModal.config = Modal.config;
AppModal.confirm = Modal.confirm;
AppModal.error = Modal.error;
AppModal.success = Modal.success;
AppModal.warning = Modal.warning;
AppModal.warn = Modal.warn;
AppModal.info = Modal.info;
AppModal.destroyAll = Modal.destroyAll;
AppModal.useModal = Modal.useModal;
