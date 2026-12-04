"use client";

import { useLocale } from "@payloadcms/ui";
import { useEffect, useState } from "react";

import { ActionButton } from "../kit/ActionButton";
import { Banner } from "../kit/Banner";
import { refusalMessageOf } from "./languageSwitch";

function methodOf(args: Parameters<typeof fetch>): string {
  const [input, init] = args;
  const method =
    init?.method ?? (input instanceof Request ? input.method : "GET");
  return method.toUpperCase();
}

export function RefusalBanner({ cleared }: { cleared?: number }) {
  const { code: locale } = useLocale();
  const [refusal, setRefusal] = useState<string>();

  useEffect(() => {
    const original = window.fetch;
    const wrapper: typeof fetch = async (...args) => {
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
      } else if (response.ok && methodOf(args) !== "GET") {
        setRefusal(undefined);
      }
      return response;
    };
    window.fetch = wrapper;
    return () => {
      if (window.fetch === wrapper) window.fetch = original;
    };
  }, []);

  useEffect(() => setRefusal(undefined), [locale, cleared]);

  if (!refusal) return null;
  return (
    <Banner tone="error" title="Not saved.">
      {refusal}{" "}
      <ActionButton
        onClick={() => setRefusal(undefined)}
        type="button"
        variant="secondary"
      >
        Dismiss
      </ActionButton>
    </Banner>
  );
}
