import { Checkbox, ConsentCheckbox } from "@/components/form/Checkbox";
import { FileField } from "@/components/form/FileField";
import {
  SearchField,
  SelectField,
  TextArea,
  TextField,
} from "@/components/form/fields";
import { PlaceholderIcon } from "@/components/icons";

import type { GalleryEntry } from "./registry";

const states = ["default", "focus", "fill", "disable", "error"] as const;

type State = (typeof states)[number];

function stateProps(state: State) {
  return {
    label: "Label",
    placeholder: "Placeholder",
    defaultValue: state === "fill" ? "Placeholder" : undefined,
    disabled: state === "disable",
    error: state === "error" ? "Error message" : undefined,
  };
}

const icons = { iconStart: PlaceholderIcon, iconEnd: PlaceholderIcon };

const OPTIONS = [
  { value: "first", label: "First option" },
  { value: "second", label: "Second option" },
];

function entry(
  id: string,
  width: number,
  control: GalleryEntry["render"],
  interactionTarget?: string,
): GalleryEntry {
  return {
    id: `components/${id}`,
    frame: "fit",
    interactionTarget,
    render: () => <div style={{ width, maxWidth: "100%" }}>{control()}</div>,
  };
}

export const formEntries: GalleryEntry[] = [
  ...states.flatMap((state) => [
    entry(`input/text/${state}`, 280, () => (
      <TextField {...stateProps(state)} {...icons} />
    )),
    entry(`input/textarea/${state}`, 280, () => (
      <TextArea {...stateProps(state)} {...icons} />
    )),
    entry(`input/search-select/${state}`, 280, () => (
      <SearchField {...stateProps(state)} {...icons} />
    )),
    entry(`input/select/${state}`, 280, () => (
      <SelectField
        {...stateProps(state)}
        defaultValue={state === "fill" ? "first" : undefined}
        placeholder="Placeholder"
        options={OPTIONS}
        hideLabel
      />
    )),
  ]),
  ...(["default", "focus", "fill", "disable", "error"] as const).map((state) =>
    entry(
      `input/file/${state}`,
      510,
      () => (
        <FileField
          label="Resume/CV"
          placeholder="Upload your latest resume or CV"
          actionLabel="Upload File"
          fileName={state === "fill" ? "resume.pdf" : undefined}
          disabled={state === "disable"}
          error={state === "error" ? "Error message" : undefined}
        />
      ),
      state === "focus" ? "button" : undefined,
    ),
  ),
  entry("checkbox/default", 24, () => <Checkbox aria-label="Consent" />),
  entry("checkbox/variant2", 24, () => (
    <Checkbox aria-label="Consent" defaultChecked />
  )),
  entry("checkbox/focus", 24, () => <Checkbox aria-label="Consent" />),
  entry("checkbox/disable", 24, () => (
    <Checkbox aria-label="Consent" disabled />
  )),
  ...(["consent", "consent-error"] as const).map((state) =>
    entry(`checkbox/${state}`, 308, () => (
      <ConsentCheckbox
        label="By submitting this form, you agree that we may use the information provided to respond to your inquiry."
        error={state === "consent-error" ? "Error message" : undefined}
      />
    )),
  ),
];
