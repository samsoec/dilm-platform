"use client";

import type { BaseNote } from "../../../siteRouting";
import {
  SaveDraftButton,
  useConfig,
  useDocumentInfo,
  useForm,
  useFormFields,
  useLocale,
  useModal,
  useStepNav,
} from "@payloadcms/ui";
import { useRouter } from "next/navigation";
import { formatAdminURL } from "payload/shared";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

import { VersionsDrawer } from "../document/VersionsDrawer";
import { ActionButton } from "../kit/ActionButton";
import { Banner } from "../kit/Banner";
import { BaseNoteBanner } from "../kit/BaseNoteBanner";
import { notify } from "../kit/Toast";
import { PURGE_NOTICE, refreshingSites } from "../../../publish/confirmations";
import { refreshStatusOf } from "../publish/refreshStatus";
import {
  PublishConfirm,
  TrashConfirm,
  UnpublishConfirm,
  ValidationSummary,
} from "../publish/PublishConfirmations";
import {
  fieldProblems,
  type FieldProblem,
  type Impact,
} from "../../../publish/confirmations";
import { allSitesLabel } from "../kit/reach";
import { SHARED_VIEWER_BANNER } from "../pages/pagesModel";
import { withAncestorCrumbs, type AncestorCrumb } from "./crumbs";
import { DOCUMENT_ACTIONS_ID, PUBLISH_FOLLOW_UP, viewerNotice } from "./editor";
import { PreviewMenu } from "../preview/PreviewMenu";
import { LegalDateConfirm } from "../legal/LegalDateConfirm";
import { useLegalSnapshot } from "../legal/legalForm";
import {
  draftSaveAction,
  needsIndonesian,
  refusalMessageOf,
  withLocale,
} from "./languageSwitch";
import { UrlChangeGuard } from "./UrlChangeGuard";
import type { UrlSeed } from "./useEditorUrls";

const PUBLISH_SLUG = "dil-editor-publish";
const UNPUBLISH_SLUG = "dil-editor-unpublish";
const TRASH_SLUG = "dil-editor-trash";
const LEGAL_DATE_SLUG = "dil-editor-legal-date";

export function NoControl() {
  return null;
}

export function EditorCrumbs({
  ancestors,
}: {
  ancestors: { id: string; title: string }[];
}) {
  const { stepNav, setStepNav } = useStepNav();
  const {
    config: { routes },
  } = useConfig();
  const { collectionSlug } = useDocumentInfo();
  const crumbs: AncestorCrumb[] = useMemo(
    () =>
      ancestors.map(({ id, title }) => ({
        label: title,
        url: formatAdminURL({
          adminRoute: routes.admin,
          path: `/collections/${collectionSlug}/${id}`,
        }),
      })),
    [ancestors, collectionSlug, routes.admin],
  );
  useEffect(() => {
    const next = withAncestorCrumbs(stepNav, crumbs);
    if (next !== stepNav) setStepNav(next);
  }, [crumbs, setStepNav, stepNav]);
  return null;
}

export function ReadOnlyNotice({
  initials,
  shared = false,
}: {
  initials: string;
  shared?: boolean;
}) {
  const { hasSavePermission } = useDocumentInfo();
  if (hasSavePermission !== false) return null;
  return (
    <Banner className="dil-editor-readonly" tone="readonly">
      {shared ? SHARED_VIEWER_BANNER : viewerNotice(initials)}
    </Banner>
  );
}

export function EditorActions({
  seed,
  ancestors,
  initials,
  shared = false,
  home = false,
  label,
  baseNote,
  readOnlyNotice = true,
}: {
  label?: string;
  baseNote?: BaseNote;
  readOnlyNotice?: boolean;
  seed: UrlSeed;
  ancestors: { id: string; title: string }[];
  initials: string;
  shared?: boolean;
  home?: boolean;
}) {
  const router = useRouter();
  const {
    id,
    collectionSlug,
    hasSavePermission,
    hasPublishedDoc,
    setHasPublishedDoc,
    setMostRecentVersionIsAutosaved,
    setUnpublishedVersionCount,
  } = useDocumentInfo();
  const { getFields, getData, reset, submit, validateForm } = useForm();
  const { openModal } = useModal();
  const { code: locale } = useLocale();
  const {
    config: { routes, serverURL },
  } = useConfig();
  const title = useFormFields(
    ([fields]) => (fields.title ?? fields.name)?.value,
  ) as string | undefined;
  const { changed: legalTextChanged } = useLegalSnapshot();
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [problems, setProblems] = useState<FieldProblem[]>([]);
  const [refusal, setRefusal] = useState<string>();

  useEffect(() => {
    const original = window.fetch;
    window.fetch = async (...args) => {
      const response = await original(...args);
      if (response.status === 400) {
        void response
          .clone()
          .json()
          .then((body: unknown) => {
            const message = refusalMessageOf(body);
            if (message) setRefusal(message);
          })
          .catch(() => undefined);
      }
      return response;
    };
    return () => {
      window.fetch = original;
    };
  }, []);

  useEffect(() => {
    setHost(document.getElementById(DOCUMENT_ACTIONS_ID));
  }, []);

  const name = label ?? (title?.trim() ? title.trim() : "this page");
  const action = formatAdminURL({
    apiRoute: routes.api,
    serverURL,
    path: `/${collectionSlug}${id === undefined ? "" : `/${id}`}?depth=0&locale=${locale}`,
  });
  const canEdit = hasSavePermission !== false;

  const startPublish = async () => {
    if (busy) return;
    if (!(await validateForm())) {
      await submit({ action, overrides: { _status: "published" } });
      setProblems(
        fieldProblems(
          getFields() as Record<
            string,
            { valid?: boolean; errorMessage?: string }
          >,
        ),
      );
      return;
    }
    setProblems([]);
    openModal(legalTextChanged ? LEGAL_DATE_SLUG : PUBLISH_SLUG);
  };

  const saveDraftAndOpenIndonesian = async () => {
    if (busy) return;
    setBusy(true);
    setRefusal(undefined);
    const result = await submit({
      action: draftSaveAction(action),
      overrides: { _status: "draft" },
      disableSuccessStatus: true,
      skipValidation: true,
    }).catch(() => undefined);
    setBusy(false);
    if (!result?.res.ok) return;
    router.push(withLocale(window.location.href, "id"));
  };

  const publish = async (impactNow?: Impact) => {
    const result = await submit({
      action,
      overrides: { _status: "published" },
      disableSuccessStatus: true,
    });
    if (!result?.res.ok) {
      setProblems(
        fieldProblems(
          getFields() as Record<
            string,
            { valid?: boolean; errorMessage?: string }
          >,
        ),
      );
      return;
    }
    setHasPublishedDoc(true);
    setUnpublishedVersionCount(0);
    setMostRecentVersionIsAutosaved(false);
    const status = await refreshStatusOf(
      routes.api,
      serverURL,
      collectionSlug,
      id,
    );
    if (status === "failed") {
      notify({ tone: "info", icon: "sync_problem", ...PURGE_NOTICE });
    } else {
      notify({
        tone: "success",
        title: `Published "${name}".`,
        body: refreshingSites(impactNow) ?? PUBLISH_FOLLOW_UP,
      });
    }
    router.refresh();
  };

  const unpublish = async () => {
    const response = await fetch(action, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ _status: "draft" }),
    }).catch(() => undefined);
    if (!response?.ok) {
      notify({
        tone: "error",
        title: `Couldn't unpublish "${name}".`,
        body: "Try again.",
      });
      return;
    }
    await reset({ ...(getData() as object), _status: "draft" });
    setHasPublishedDoc(false);
    setUnpublishedVersionCount(1);
    notify({ tone: "success", title: `Unpublished "${name}".` });
    router.refresh();
  };

  const trash = async () => {
    const response = await fetch(action, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deletedAt: new Date().toISOString() }),
    }).catch(() => undefined);
    if (!response?.ok) {
      notify({
        tone: "error",
        title: `Couldn't move "${name}" to the trash.`,
        body: "Try again.",
      });
      return;
    }
    notify({ tone: "success", title: `Moved "${name}" to the trash.` });
    router.push(
      formatAdminURL({
        adminRoute: routes.admin,
        path: `/collections/${collectionSlug}`,
      }),
    );
  };

  const controls = (
    <>
      {id !== undefined && collectionSlug && (
        <PreviewMenu collection={collectionSlug} id={id} />
      )}
      {canEdit && (
        <>
          <SaveDraftButton />
          {hasPublishedDoc && (
            <ActionButton
              onClick={() => openModal(UNPUBLISH_SLUG)}
              type="button"
              variant="secondary"
            >
              Unpublish…
            </ActionButton>
          )}
          {id !== undefined && !home && (
            <ActionButton
              onClick={() => openModal(TRASH_SLUG)}
              type="button"
              variant="secondary"
            >
              Move to trash…
            </ActionButton>
          )}
          <ActionButton
            busy={busy}
            icon="public"
            onClick={() => void startPublish()}
            type="button"
          >
            {shared && `${allSitesLabel()} · `}Publish…
          </ActionButton>
        </>
      )}
    </>
  );

  return (
    <>
      <EditorCrumbs ancestors={ancestors} />
      {readOnlyNotice && <ReadOnlyNotice initials={initials} shared={shared} />}
      <VersionsDrawer />
      <UrlChangeGuard domain={seed.domain} />
      {host && createPortal(controls, host)}
      {baseNote && <BaseNoteBanner note={baseNote} />}
      {refusal && (
        <Banner tone="error" title="Not saved.">
          {refusal}
        </Banner>
      )}
      <ValidationSummary
        onOpenIndonesian={
          needsIndonesian(problems, locale) && canEdit
            ? () => void saveDraftAndOpenIndonesian()
            : undefined
        }
        problems={problems}
      />
      <LegalDateConfirm
        onContinue={() => openModal(PUBLISH_SLUG)}
        slug={LEGAL_DATE_SLUG}
      />
      <PublishConfirm
        collection={collectionSlug}
        id={id}
        name={name}
        onConfirm={async (impact) => {
          setBusy(true);
          try {
            await publish(impact);
          } finally {
            setBusy(false);
          }
        }}
        slug={PUBLISH_SLUG}
      />
      <UnpublishConfirm
        collection={collectionSlug}
        id={id}
        name={name}
        onConfirm={unpublish}
        slug={UNPUBLISH_SLUG}
      />
      <TrashConfirm
        collection={collectionSlug}
        id={id}
        name={name}
        onConfirm={trash}
        settingsHref={formatAdminURL({
          adminRoute: routes.admin,
          path: "/globals/tenant-settings",
        })}
        slug={TRASH_SLUG}
      />
    </>
  );
}
