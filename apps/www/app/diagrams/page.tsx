import type { Metadata } from "next";
import { getIntlayer } from "next-intlayer";
import { DOCS_LOCALE } from "../../lib/docs-locale";
import { DiagramsGalleryClient } from "./diagrams-gallery-client";

const content = getIntlayer("diagrams", DOCS_LOCALE);

export const metadata: Metadata = {
  title: `${content.metadataTitle}`,
  description: `${content.description}`,
};

export default function DiagramsPage() {
  return <DiagramsGalleryClient />;
}
