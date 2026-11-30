import {
  Button,
  IconButton,
  type ButtonKind,
  type ButtonVariant,
} from "@/components/Button";
import { PlaceholderIcon } from "@/components/icons";

import type { GalleryEntry } from "./registry";

const kinds: ButtonKind[] = ["primary", "secondary", "tertiary", "link"];
const variants: ButtonVariant[] = ["default", "invert"];
const states = ["default", "hover", "disable"] as const;

const combinations = variants.flatMap((variant) =>
  states.map((state) => ({
    variant,
    suffix: `${variant}-${state}`,
    disabled: state === "disable",
  })),
);

export const buttonEntries: GalleryEntry[] = [
  ...kinds.flatMap((kind) =>
    combinations.map(({ variant, suffix, disabled }): GalleryEntry => ({
      id: `components/button/${kind}/${suffix}`,
      frame: "fit",
      render: () => (
        <Button
          kind={kind}
          variant={variant}
          disabled={disabled}
          iconStart={PlaceholderIcon}
          iconEnd={PlaceholderIcon}
        >
          Button
        </Button>
      ),
    })),
  ),
  ...combinations.map(({ variant, suffix, disabled }): GalleryEntry => ({
    id: `components/button-icon/primary/${suffix}`,
    frame: "fit",
    render: () => (
      <IconButton
        variant={variant}
        disabled={disabled}
        icon={PlaceholderIcon}
        label="Button"
      />
    ),
  })),
];
