"use client";

import Link from "next/link";
import { Button, Container, Empty, Heading, Text } from "@hulianui/ui";
import { bookWordCount, novelBooks } from "../../_data/books";
import { formatWords } from "../../_lib/format";
import { copy } from "./page.content";

const NOVEL_BASE = "/demos/novel";

export default function NovelStudioPage() {
  const books = novelBooks();
  const totalChapters = books.reduce((total, book) => total + book.chapters.length, 0);
  const totalWords = books.reduce((total, book) => total + bookWordCount(book), 0);
  const latest = books.at(-1);

  return (
    <Container size="2xl" className="py-12 md:py-16">
      <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-8 border-b border-hairline pb-10">
        <div className="max-w-xl">
          <Text size="xs" tone="muted" className="novel-serif tracking-[0.42em]">
            {copy("eyebrow")}
          </Text>
          <Heading level={1} size="3xl" weight="normal" className="novel-serif mt-4">
            {copy("studioTitle")}
          </Heading>
          <Text size="sm" tone="muted" className="novel-serif mt-3 leading-relaxed">
            {copy("studioLead")}
          </Text>
        </div>

        <dl className="flex flex-wrap items-baseline gap-x-10 gap-y-4">
          {[
            [String(books.length), copy("works")],
            [String(totalChapters), copy("unitChapters")],
            [formatWords(totalWords), copy("totalWords")],
          ].map(([value, unit]) => (
            <div key={unit} className="flex flex-row-reverse items-baseline gap-1.5">
              <dt>
                <Text as="span" size="xs" tone="muted">
                  {unit}
                </Text>
              </dt>
              <dd>
                <Text as="span" size="xl" weight="medium" numeric className="novel-serif">
                  {value}
                </Text>
              </dd>
            </div>
          ))}
        </dl>
      </header>

      {books.length === 0 ? (
        <Empty className="novel-serif" title={copy("emptyHint")} description={copy("emptyLead")} />
      ) : (
      <>
      <div className="mt-8 hidden grid-cols-[1fr_auto_auto_auto] items-center gap-x-8 border-b border-hairline pb-3 md:grid">
        <Text size="xs" tone="muted" className="tracking-[0.16em]">
          {copy("colWork")}
        </Text>
        <Text size="xs" tone="muted" className="w-24 text-right tracking-[0.16em]">
          {copy("colChapters")}
        </Text>
        <Text size="xs" tone="muted" className="w-28 text-right tracking-[0.16em]">
          {copy("colWords")}
        </Text>
        <Text size="xs" tone="muted" className="w-32 text-right tracking-[0.16em]">
          {copy("colActions")}
        </Text>
      </div>

      <ul className="divide-y divide-hairline">
        {books.map((book) => (
          <li
            key={book.id}
            className="group grid grid-cols-1 items-center gap-x-8 gap-y-3 py-6 md:grid-cols-[1fr_auto_auto_auto]"
          >
            <div className="flex min-w-0 items-center gap-4">
              {/* 书脊：这是书架，不是卡片墙 —— 一列竖条比缩到 64px 的假书封更清楚 */}
              <span
                aria-hidden
                className="h-12 w-1 shrink-0 rounded-full"
                style={{ background: `linear-gradient(180deg, ${book.cover.from}, ${book.cover.to})` }}
              />
              <div className="min-w-0">
                <Heading level={2} size="base" weight="medium" className="novel-serif">
                  <Button
                    variant="link"
                    tone="neutral"
                    className="novel-serif h-auto px-0 text-base font-medium"
                    render={<Link href={`${NOVEL_BASE}/studio/${book.id}`} />}
                  >
                    {book.title}
                  </Button>
                </Heading>
                <Text size="xs" tone="muted" className="mt-1">
                  {book.author} · {book.genre} · {book.year}
                </Text>
              </div>
            </div>

            <Text size="sm" tone="muted" numeric className="md:w-24 md:text-right">
              {copy("chaptersCount", book.chapters.length)}
            </Text>
            <Text size="sm" tone="muted" numeric className="md:w-28 md:text-right">
              {copy("wordsCount", formatWords(bookWordCount(book)))}
            </Text>

            <div className="flex items-center gap-1 md:w-32 md:justify-end">
              <Button
                variant="ghost"
                size="sm"
                muted
                render={<Link href={`${NOVEL_BASE}/read/${book.id}`} />}
              >
                {copy("read")}
              </Button>
              <Button size="sm" render={<Link href={`${NOVEL_BASE}/studio/${book.id}`} />}>
                {copy("edit")}
              </Button>
            </div>
          </li>
        ))}
      </ul>
      </>
      )}

      <div className="mt-12 flex items-center justify-between gap-4 border-t border-hairline pt-6">
        {latest ? (
          <Text size="xs" tone="muted" className="novel-serif">
            {copy("lastUpdate")} · {latest.year}
          </Text>
        ) : (
          <span />
        )}
        <Button variant="ghost" size="sm" muted render={<Link href={`${NOVEL_BASE}/library`} />}>
          {copy("backToLibrary")}
        </Button>
      </div>
    </Container>
  );
}
