"use client";

import { useModal } from "@payloadcms/ui";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";

import { SAVE_DRAFT_AND_SWITCH_TITLE } from "../editor/languageSwitch";
import { ConfirmDialog } from "../kit/ConfirmDialog";
import { notify } from "../kit/Toast";
import { changeCountText, CONTINUE_VERBS, type GuardTrigger } from "./changes";

export const UNSAVED_CHANGES_SLUG = "dil-unsaved-changes";

export type FormReport = {
  modified: boolean;
  count: number;
  title: string;
  titled?: boolean;
  save: () => Promise<boolean>;
  saveDraft?: () => Promise<{
    ok: boolean;
    createdId?: string | number;
  }>;
};

export type GuardCompany = { name: string; domain?: string };

type Pending = {
  trigger: GuardTrigger;
  action: (createdId?: string | number) => void;
  form: FormReport;
};

type GuardContext = {
  company?: GuardCompany;
  guard: (
    trigger: GuardTrigger,
    action: (createdId?: string | number) => void,
  ) => void;
  report: (form: FormReport | undefined) => void;
  setCompany: (company: GuardCompany | undefined) => void;
};

const Context = createContext<GuardContext>({
  guard: (_, action) => action(),
  report: () => undefined,
  setCompany: () => undefined,
});

export function useUnsavedChangesGuard(): GuardContext {
  return useContext(Context);
}

export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  const { openModal } = useModal();
  const form = useRef<FormReport>(undefined);
  const company = useRef<GuardCompany>(undefined);
  const [pending, setPending] = useState<Pending>();
  const [shownCompany, setShownCompany] = useState<GuardCompany>();
  const [currentCompany, setCurrentCompany] = useState<GuardCompany>();

  const setCompany = useCallback((next: GuardCompany | undefined) => {
    company.current = next;
    setCurrentCompany(next);
  }, []);

  const report = useCallback((next: FormReport | undefined) => {
    form.current = next;
  }, []);

  const guard = useCallback(
    (trigger: GuardTrigger, action: (createdId?: string | number) => void) => {
      const current = form.current;
      if (!current?.modified) {
        action();
        return;
      }
      setShownCompany(company.current);
      setPending({ trigger, action, form: current });
      openModal(UNSAVED_CHANGES_SLUG);
    },
    [openModal],
  );

  const value = useMemo<GuardContext>(
    () => ({ company: currentCompany, guard, report, setCompany }),
    [currentCompany, guard, report, setCompany],
  );

  const saveAndContinue = async () => {
    if (!pending) return;
    const { form: current, trigger } = pending;
    let createdId: string | number | undefined;
    let saved: boolean;
    if (trigger === "language" && current.saveDraft) {
      const draft = await current.saveDraft();
      saved = draft.ok;
      createdId = draft.createdId;
    } else {
      saved = await current.save();
    }
    if (!saved) {
      notify({
        tone: "error",
        title: "Couldn't save.",
        body: "Your changes are still here. Fix them and try again.",
      });
      return;
    }
    pending.action(createdId);
  };

  return (
    <Context value={value}>
      {children}
      {pending && (
        <ConfirmDialog
          body={
            <p>
              You have {changeCountText(pending.form.count)}
              {shownCompany && <> for {shownCompany.name}</>}.
              {shownCompany?.domain && pending.trigger !== "language" && (
                <>
                  {" "}
                  Saving puts {pending.form.count === 1 ? "it" : "them"} on{" "}
                  {shownCompany.domain}.
                </>
              )}
            </p>
          }
          busyLabel="Saving…"
          confirmLabel={CONTINUE_VERBS[pending.trigger]}
          icon="edit_off"
          onConfirm={saveAndContinue}
          secondary={{ label: "Discard", onClick: () => pending.action() }}
          slug={UNSAVED_CHANGES_SLUG}
          title={
            pending.trigger === "language"
              ? SAVE_DRAFT_AND_SWITCH_TITLE
              : `Save changes to ${pending.form.titled === false ? "this" : "the"} ${pending.form.title} first?`
          }
          tone="discard"
        />
      )}
    </Context>
  );
}
