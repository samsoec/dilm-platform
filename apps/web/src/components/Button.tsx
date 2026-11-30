import type { ButtonStyle } from "@dilm/shared-types";
import type { ComponentProps, ComponentType, ReactNode } from "react";

import type { IconProps } from "@/components/icons";
import { siteHref } from "@/rendering/hrefs";
import type { Locale } from "@/tenant/locales";

export type ButtonKind = "primary" | "secondary" | "tertiary" | "link";

export type ButtonVariant = "default" | "invert";

export type ButtonAppearance = { kind: ButtonKind; variant: ButtonVariant };

export const CMS_BUTTON_APPEARANCE: Record<ButtonStyle, ButtonAppearance> = {
  primary: { kind: "primary", variant: "default" },
  light: { kind: "primary", variant: "invert" },
  text: { kind: "link", variant: "invert" },
};

type Paint = { rest: string; hover: string; disabled: string };

const RING_ON_LIGHT = "focus-visible:outline-border-action";
const RING_ON_DARK = "focus-visible:outline-surface-default";

function unchanging(classes: string): Paint {
  return { rest: classes, hover: "", disabled: classes };
}

const PRIMARY: Record<ButtonVariant, Paint> = {
  default: {
    rest: `bg-surface-action text-text-invert ${RING_ON_LIGHT}`,
    hover: "hover:bg-surface-action-hover",
    disabled: "bg-surface-brand text-text-invert",
  },
  invert: {
    rest: `bg-surface-default text-text-action ${RING_ON_DARK}`,
    hover: "hover:bg-surface-subtle",
    disabled: "bg-surface-default text-text-action",
  },
};

const PLAIN: Record<ButtonVariant, Paint> = {
  default: unchanging(`text-text-invert ${RING_ON_DARK}`),
  invert: unchanging(`text-text-action ${RING_ON_LIGHT}`),
};

const PAINT: Record<ButtonKind, Record<ButtonVariant, Paint>> = {
  primary: PRIMARY,
  secondary: {
    default: unchanging(
      `inset-ring inset-ring-border-default text-text-invert ${RING_ON_DARK}`,
    ),
    invert: {
      rest: `inset-ring inset-ring-border-action text-text-action ${RING_ON_LIGHT}`,
      hover: "hover:inset-ring-border-action-hover",
      disabled: "inset-ring inset-ring-border-action text-text-action",
    },
  },
  tertiary: PLAIN,
  link: PLAIN,
};

const BASE =
  "inline-flex items-center justify-center gap-xlarge rounded-xlarge text-action-1 transition-interactive focus-visible:outline-solid focus-visible:outline-(length:--spacing-small) focus-visible:outline-offset-(--spacing-small)";

const WHOLE_PIXEL_WIDTH = "w-[calc-size(max-content,round(up,size,1px))]";

const BOXED = "min-h-8xlarge px-xxxlarge py-xlarge";

type LinkProps = Omit<ComponentProps<"a">, "href" | "children"> & {
  href: string;
  locale: Locale;
  newTab?: boolean;
  disabled?: never;
};

type NativeButtonProps = Omit<ComponentProps<"button">, "children"> & {
  href?: never;
  locale?: never;
  newTab?: never;
};

type ActionProps = LinkProps | NativeButtonProps;

function Action({
  paint,
  className,
  children,
  ...props
}: ActionProps & { paint: Paint; children: ReactNode }) {
  const classes = [
    BASE,
    props.disabled
      ? `${paint.disabled} cursor-not-allowed opacity-30`
      : `${paint.rest} ${paint.hover} cursor-pointer`,
    className,
  ]
    .filter(Boolean)
    .join(" ");
  if (props.href !== undefined) {
    const { href, locale, newTab, ...anchor } = props;
    return (
      <a
        {...anchor}
        href={siteHref(locale, href)}
        {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className={classes}
      >
        {children}
      </a>
    );
  }
  return (
    <button type="button" {...props} className={classes}>
      {children}
    </button>
  );
}

export type ButtonProps = ActionProps & {
  kind?: ButtonKind;
  variant?: ButtonVariant;
  iconStart?: ComponentType<IconProps>;
  iconEnd?: ComponentType<IconProps>;
  children: ReactNode;
};

export function Button({
  kind = "primary",
  variant = "default",
  iconStart: IconStart,
  iconEnd: IconEnd,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <Action
      {...props}
      paint={PAINT[kind][variant]}
      className={[kind === "link" ? "" : BOXED, className]
        .filter(Boolean)
        .join(" ")}
    >
      {IconStart ? <IconStart size={20} /> : null}
      <span className={WHOLE_PIXEL_WIDTH}>{children}</span>
      {IconEnd ? <IconEnd size={20} /> : null}
    </Action>
  );
}

export type IconButtonProps = ActionProps & {
  variant?: ButtonVariant;
  icon: ComponentType<IconProps>;
  label: string;
};

export function IconButton({
  variant = "default",
  icon: ButtonIcon,
  label,
  className,
  ...props
}: IconButtonProps) {
  return (
    <Action
      {...props}
      aria-label={label}
      paint={PRIMARY[variant]}
      className={["size-8xlarge shrink-0", className].filter(Boolean).join(" ")}
    >
      <ButtonIcon size={20} />
    </Action>
  );
}
