import { Link } from "react-router";
import type { ComponentProps, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost";

const base =
  "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-action text-action-ink hover:bg-action-hover",
  secondary: "border border-action/35 bg-action/5 text-brand-text hover:bg-action/10",
  ghost: "text-ink hover:bg-muted",
};

export function buttonStyles(variant: ButtonVariant = "primary", extra = ""): string {
  return `${base} ${variants[variant]} ${extra}`.trim();
}

export function ButtonLink({
  to,
  variant = "primary",
  children,
  className,
}: {
  to: string;
  variant?: ButtonVariant;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link to={to} className={buttonStyles(variant, className ?? "")}>
      {children}
    </Link>
  );
}

export function ExternalButton({
  href,
  variant = "secondary",
  children,
  className,
}: {
  href: string;
  variant?: ButtonVariant;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a href={href} className={buttonStyles(variant, className ?? "")} rel="noreferrer">
      {children}
    </a>
  );
}

export function Button({
  variant = "primary",
  className,
  children,
  ...props
}: { variant?: ButtonVariant } & ComponentProps<"button">) {
  return (
    <button className={buttonStyles(variant, className ?? "")} {...props}>
      {children}
    </button>
  );
}
