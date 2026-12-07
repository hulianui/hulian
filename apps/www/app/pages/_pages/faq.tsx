/** @jsxImportSource ../../../lib/fixture-jsx */
import { Heading, Text, Tag } from "@hulianui/ui";
import { FaqBlock } from "../../blocks/_blocks/faq";
import { ContactFormBlock } from "../../blocks/_blocks/contact-form";
import { CtaBlock } from "../../blocks/_blocks/cta";

// FAQ 帮助页 —— 紧凑页头 + 常见问题 + 联系我们答疑 + 行动号召,自助优先、答疑兜底。
export function FaqPage() {
  return (
    <div className="bg-bg">
      <section className="px-6 pt-20 pb-6 text-center">
        <div className="mx-auto max-w-3xl flex flex-col items-center gap-3">
          <Tag variant="soft" tone="brand" size="sm">
            帮助中心
          </Tag>
          <Heading level={1} size="4xl" weight="bold" balance>
            常见问题与使用帮助
          </Heading>
          <Text tone="muted" size="lg">
            快速查阅迁移、计费与合规等高频问题，也可以直接联系我们的支持团队。
          </Text>
        </div>
      </section>
      <FaqBlock />
      <section className="px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <ContactFormBlock />
        </div>
      </section>
      <CtaBlock />
    </div>
  );
}
