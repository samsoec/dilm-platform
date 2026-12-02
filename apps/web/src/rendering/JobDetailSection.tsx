import type { JobDetailBlock } from "@dilm/shared-types";

import { JobAbout } from "@/components/sections/JobAbout";
import { JobApplicationForm } from "@/components/sections/JobApplicationForm";
import type { ConsentRoot } from "@/components/sections/ConsentText";
import { getDictionary } from "@/i18n";

import type { BlockProps } from "./types";

export function JobDetailSection({
  block,
  context,
}: BlockProps<JobDetailBlock>) {
  const record = (context.record ?? {}) as { id?: number; body?: unknown };
  const { form, heading } = block;
  return (
    <div data-company={context.tenant} className="contents">
      <JobAbout
        heading={heading}
        body={record.body}
        apply={form}
        form={
          <JobApplicationForm
            locale={context.locale}
            jobId={typeof record.id === "number" ? record.id : null}
            fields={form.fields}
            consentText={
              (form.consentText as ConsentRoot | null | undefined) ?? null
            }
            policyVersion={form.privacyPolicyVersion ?? ""}
            submitLabel={form.submitLabel ?? ""}
            uploadLabel={getDictionary(context.locale).jobs.upload}
            successMessage={form.successMessage ?? ""}
            errorMessage={form.errorMessage ?? ""}
            messages={form.messages ?? {}}
          />
        }
      />
    </div>
  );
}
