"use client";

import classNames from "classnames";
import { Route } from "next";
import Link, { LinkProps } from "next/link";
import { usePathname } from "next/navigation";
import { MouseEventHandler, memo, useCallback, useMemo } from "react";

export interface AppLinkProps extends Omit<LinkProps<Route>, "as" | "ref"> {
  activeClassName?: string;
}

const AppLink = memo(
  ({ onClick, href, activeClassName, className, ...props }: AppLinkProps) => {
    const pathName = usePathname();

    const isActive = useMemo(() => {
      return typeof href === "string"
        ? href === pathName
        : pathName === href.pathname;
    }, [href, pathName]);

    const handleClick: MouseEventHandler<HTMLAnchorElement> = useCallback(
      (event) => {
        if (isActive) {
          window.scrollTo({
            top: 0,
            behavior: "smooth",
          });
        }
        onClick && onClick(event);
      },
      [onClick, isActive]
    );

    return (
      <Link
        {...props}
        className={classNames(
          className,
          isActive ? activeClassName : undefined
        )}
        href={href}
        onClick={handleClick}
      ></Link>
    );
  }
);

AppLink.displayName = "AppLik";

export default AppLink;
