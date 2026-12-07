import { Heading, Text, Tag } from "@hulianui/ui";
import { FaqBlock } from "../../blocks/_blocks/faq.en";
import { ContactFormBlock } from "../../blocks/_blocks/contact-form.en";
import { CtaBlock } from "../../blocks/_blocks/cta.en";
export function FaqPage() {
    return (<div className="bg-bg">
      <section className="px-6 pt-20 pb-6 text-center">
        <div className="mx-auto max-w-3xl flex flex-col items-center gap-3">
          <Tag variant="soft" tone="brand" size="sm">
            Help center
          </Tag>
          <Heading level={1} size="4xl" weight="bold" balance>
            Frequently asked questions and support
          </Heading>
          <Text tone="muted" size="lg">
            Find quick answers on migration, billing, and compliance, or reach out directly to our support team.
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
    </div>);
}
