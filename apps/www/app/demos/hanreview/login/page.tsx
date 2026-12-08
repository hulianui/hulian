"use client";
import { copy } from "./page.content";

import { useRouter } from "next/navigation";
import { ShieldCheck, GitPullRequest, Sparkles } from "lucide-react";
import { Button, Heading, Link, LoginForm, Meteors, Text, toast } from "@hulianui/ui";
import { withDocsBasePath } from "../../../../lib/docs-locale";

const FEATURES = [
  { icon: GitPullRequest, title: copy("fileByFileAiReview"), desc: copy("prEntersAndAutomaticallyReviewsEachFile") },
  { icon: Sparkles, title: copy("intelligentModelSelection"), desc: copy("assignTheMostSuitableModelBasedOn") },
  { icon: ShieldCheck, title: copy("qualityAccessControl"), desc: copy("scoresSeriousIssuesAndCoverageRatesAre") },
];

export default function HanReviewLoginPage() {
  const router = useRouter();

  return (
    <main className="flex h-dvh bg-bg">
      <aside
        data-theme="dark"
        className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-bg p-12 text-foreground lg:flex"
      >
        <Meteors number={18} />
        <div className="relative z-10 flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-[var(--radius)] bg-primary text-sm font-bold text-primary-foreground">{copy("coral")}</span>
          <span className="text-base font-semibold tracking-tight">{copy("hanreviewHanreview")}</span>
        </div>

        <div className="relative z-10 max-w-md">
          <Heading level={1} size="3xl" balance>{copy("seniorReviewers")}<br />{copy("eyeScaling")}</Heading>
          <Text tone="muted" className="mt-4">{copy("eachPrIsReviewedAndAiReviewers")}</Text>

          <ul className="mt-10 flex flex-col gap-5">
            {FEATURES.map((f) => (
              <li key={f.title} className="flex items-start gap-3">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-[var(--radius)] bg-surface text-primary">
                  <f.icon className="size-[18px]" />
                </span>
                <div>
                  <div className="font-medium text-foreground">{f.title}</div>
                  <Text size="sm" tone="muted">
                    {f.desc}
                  </Text>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <Text size="sm" tone="muted" className="relative z-10">{copy("hulianBuiltInExample")}</Text>
      </aside>

      <div className="flex flex-1 items-center justify-center p-6">
        <div className="flex w-full max-w-md flex-col gap-3">
          <LoginForm
            logo={
              <span className="inline-flex items-center gap-2">
                <span className="grid size-7 place-items-center rounded-[var(--radius)] bg-primary text-sm font-bold text-primary-foreground">{copy("coral2")}</span>
                <span className="text-base font-semibold tracking-tight">{copy("hanreviewHanreview2")}</span>
              </span>
            }
            subtitle={copy("logInToEnterTheCodeReview")}
            onFinish={async () => {
              await new Promise((r) => setTimeout(r, 600));
              router.push("/demos/hanreview");
            }}
            footer={
              <div className="flex items-center justify-between text-sm">
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="h-auto px-0"
                  onClick={() => toast({ title: copy("demoEnvironmentLogInByEnteringAny"), tone: "info" })}
                >
                  {copy("forgotThePassword")}
                </Button>
                <Link href={withDocsBasePath("/demos/hanreview/settings")}>{copy("connectToYourWarehouse")}</Link>
              </div>
            }
          />
          <Text size="xs" tone="muted" className="text-center">{copy("demoEnvironmentLogInByEnteringAny")}</Text>
        </div>
      </div>
    </main>
  );
}
