import type { ButtonHTMLAttributes, ReactNode } from "react";

import { BUTTON_VARIANTS, type ButtonVariant } from "./button-variants";
import { Spinner } from "./spinner";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: ReactNode;
  loading?: boolean;
}

export function Button({
  variant = "primary",
  icon,
  loading = false,
  disabled,
  className = "",
  children,
  ...rest
}: Props) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`${BUTTON_VARIANTS[variant]} ${className}`}
    >
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  );
}
