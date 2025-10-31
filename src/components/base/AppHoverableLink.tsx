"use client";

import classNames from "classnames";
import AppLink, { AppLinkProps } from "src/components/base/AppLink";

export interface HoverableLinkProps extends AppLinkProps {
  canActive?: boolean;
}

export default function HoverableLink({
  canActive,
  className,
  href,
  ...props
}: HoverableLinkProps) {
  return (
    <AppLink
      {...props}
      href={href}
      activeClassName={canActive ? "!border-b-neutral-200" : undefined}
      className={classNames(
        className,
        "inline-block py-1 transition-colors duration-300",
        "text-neutral-200 leading-normal border-b-2 border-transparent hover:border-b-neutral-200"
      )}
    />
  );
}
