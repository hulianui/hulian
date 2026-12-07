import { Heading, Text, Tag } from "@hulianui/ui";
import { ContactFormBlock } from "../../blocks/_blocks/contact-form.en";
import { FaqBlock } from "../../blocks/_blocks/faq.en";
import { CtaBlock } from "../../blocks/_blocks/cta.en";
export function ContactPage() {
    return (<div className="bg-bg">
      <section className="px-6 pt-20 pb-6 text-center">
        <div className="mx-auto max-w-3xl flex flex-col items-center gap-3">
          <Tag variant="soft" tone="brand" size="sm">
            Contact us
          </Tag>
          <Heading level={1} size="4xl" weight="bold" balance>
            Talk to the HanCloud team about your needs
          </Heading>
          <Text tone="muted" size="lg">
            Whether you need architecture guidance, a product demo, or a migration review, we respond within one business day.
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
    </div>);
}
