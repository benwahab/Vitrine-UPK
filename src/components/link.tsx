import { Link as RouterLink, NavLink as RouterNavLink } from "react-router";
import type { LinkProps, NavLinkProps } from "react-router";
import { useI18n } from "~/lib/i18n";
import { localizePath } from "~/lib/locale";

export function Link({ to, ...props }: LinkProps) {
  const { locale } = useI18n();
  return <RouterLink {...props} to={typeof to === "string" ? localizePath(to, locale) : to} />;
}

export function NavLink({ to, end, ...props }: NavLinkProps) {
  const { locale } = useI18n();
  return (
    <RouterNavLink
      {...props}
      end={end}
      to={typeof to === "string" ? localizePath(to, locale) : to}
    />
  );
}
