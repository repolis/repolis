import type { AnchorHTMLAttributes, ReactNode } from "react";

import { BUTTON_VARIANTS, type ButtonVariant } from "./button-variants";

interface Props extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ButtonVariant;
  icon?: ReactNode;
}

export function ButtonLink({
  variant = "secondary",
  icon,
  className = "",
  children,
  ...rest
}: Props) {
  return (
    <a {...rest} className={`${BUTTON_VARIANTS[variant]} ${className}`}>
      {icon}
      {children}
    </a>
  );
}
