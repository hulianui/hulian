/** @jsxImportSource ../../../lib/fixture-jsx */
import { Heading, Text, Tag } from "@hulianui/ui";
import { ContactFormBlock } from "../../blocks/_blocks/contact-form";
import { FaqBlock } from "../../blocks/_blocks/faq";
import { CtaBlock } from "../../blocks/_blocks/cta";

// 联系页 —— 紧凑页头 + 联系表单 + 常见问题 + 行动号召,销售线索收集。
export function ContactPage() {
  return (
    <div className="bg-bg">
      <section className="px-6 pt-20 pb-6 text-center">
        <div className="mx-auto max-w-3xl flex flex-col items-center gap-3">
          <Tag variant="soft" tone="brand" size="sm">
            联系我们
          </Tag>
          <Heading level={1} size="4xl" weight="bold" balance>
            与瀚云团队聊一聊你的需求
          </Heading>
          <Text tone="muted" size="lg">
            无论是方案选型、产品演示还是迁移评估，我们都在一个工作日内回复。
          </Text>
        </div>
      </section>
      <section className="px-6 pb-20 pt-10">
        <div className="mx-auto max-w-5xl">
          <ContactFormBlock />
        </div>
      </section>
      <FaqBlock />
      <CtaBlock />
    </div>
  );
}
