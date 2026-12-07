"use client";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { Button } from "../../../../packages/ui/src/button";
import { Tag } from "../../../../packages/ui/src/tag";
import { Progress } from "../../../../packages/ui/src/progress";
import { Text } from "../../../../packages/ui/src/text";
import { ChevronRight } from "../../../../packages/ui/src/_icons";
import { Card, CardHeader, CardBody, CardFooter } from "../../../../packages/ui/src/card/card";
type CardVariant = "outline" | "elevated" | "featured" | "primary" | "plain";
function Demo(props: {
    variant?: CardVariant;
    size?: "sm" | "md";
    divided?: boolean;
    interactive?: boolean;
    withFooter?: boolean;
}) {
    return (<Card variant={props.variant} size={props.size} divided={props.divided} interactive={props.interactive} className="w-64">
      <CardHeader>Hulian Card</CardHeader>
      <CardBody>The jades from the ancestral temple are both beautiful and useful. Appearance + ease of use are the primary productivity.</CardBody>
      {props.withFooter && <CardFooter>footer area</CardFooter>}
    </Card>);
}
export const cardShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic usage",
            description: "outline stroke card, composed of three sections: CardHeader / CardBody / CardFooter.",
            code: `<Card variant="outline" className="w-64">
  <CardHeader>Hulian Card</CardHeader>
  <CardBody> Ancestral temple jade, extremely beautiful and useful. Appearance + ease of use are the primary productivity. </CardBody>
  <CardFooter>footer District</CardFooter>
</Card>`,
            render: () => <Demo variant="outline" withFooter/>,
        },
        {
            title: "Floating Card",
            description: "elevated replaces the solid border with shadow, and the shadow deepens in hover.",
            code: `<Card variant="elevated" className="w-64">
  <CardHeader>Hulian Card</CardHeader>
  <CardBody> Ancestral temple jade, extremely beautiful and useful. Appearance + ease of use are the primary productivity. </CardBody>
  <CardFooter>footer District</CardFooter>
</Card>`,
            render: () => <Demo variant="elevated" withFooter/>,
        },
        {
            title: "Default and compact density",
            description: "md is the default; sm tightens all three regions together. CardBody no longer assigns a font size, so its content owns typography.",
            code: `<div className="flex flex-wrap gap-4">
  <Card className="w-64">
    <CardHeader title="Runtime metrics" />
    <CardBody><Text size="lg">98.7%</Text></CardBody>
    <CardFooter>Last 5 minutes</CardFooter>
  </Card>
  <Card size="sm" className="w-64">
    <CardHeader title="Runtime metrics" />
    <CardBody><Text size="lg">98.7%</Text></CardBody>
    <CardFooter>Last 5 minutes</CardFooter>
  </Card>
</div>`,
            render: () => (<div className="flex flex-wrap gap-4">
          <Card className="w-64">
            <CardHeader title="Runtime metrics"/>
            <CardBody>
              <Text size="lg">98.7%</Text>
            </CardBody>
            <CardFooter>Last 5 minutes</CardFooter>
          </Card>
          <Card size="sm" className="w-64">
            <CardHeader title="Runtime metrics"/>
            <CardBody>
              <Text size="lg">98.7%</Text>
            </CardBody>
            <CardFooter>Last 5 minutes</CardFooter>
          </Card>
        </div>),
        },
        {
            title: "Highlight Card",
            description: "featured Use primary double-line stroke to highlight recommended items, aligned within the grid without offset.",
            code: `<Card variant="featured" className="w-64">
  <CardHeader>Hulian Card</CardHeader>
  <CardBody> Ancestral temple jade, extremely beautiful and useful. Appearance + ease of use are the primary productivity. </CardBody>
  <CardFooter>footer District</CardFooter>
</Card>`,
            render: () => <Demo variant="featured" withFooter/>,
        },
        {
            title: "No chrome",
            description: "plain draws no border, background, or shadow, leaving only the corner radius and the slot roles. Use it when an outer container already provides the chrome, otherwise you get a doubled border.",
            code: `{/* The outer container owns the chrome, Card owns the structure */}
<div className="rounded-[var(--radius)] border border-primary/40 bg-primary/5 p-1">
  <Card variant="plain" className="w-64">
    <CardHeader>Hulian Card</CardHeader>
    <CardBody> Ancestral temple jade, extremely beautiful and useful. Appearance + ease of use are the primary productivity. </CardBody>
  </Card>
</div>`,
            render: () => (<div className="rounded-[var(--radius)] border border-primary/40 bg-primary/5 p-1">
          <Demo variant="plain" withFooter={false}/>
        </div>),
        },
        {
            title: "None footer",
            description: "All three sections are optional, only Header + Body is also established.",
            code: `<Card variant="outline" className="w-64">
  <CardHeader>Hulian Card</CardHeader>
  <CardBody> Ancestral temple jade, extremely beautiful and useful. Appearance + ease of use are the primary productivity. </CardBody>
</Card>`,
            render: () => <Demo variant="outline" withFooter={false}/>,
        },
        {
            title: "Remove the section rules",
            description: "divided={false} makes the header and the body read as one block, and tightens the padding the rule used to hold open.",
            code: `<Card divided={false} className="w-64">
  <CardHeader>Pending approvals</CardHeader>
  <CardBody>Three items are waiting for review.</CardBody>
</Card>`,
            render: () => (<div className="flex gap-4">
          <Card className="w-56">
            <CardHeader>With a rule</CardHeader>
            <CardBody>The default: a rule cuts the header away from the body.</CardBody>
          </Card>
          <Card divided={false} className="w-56">
            <CardHeader>Without a rule</CardHeader>
            <CardBody>The header and the body are one block.</CardBody>
          </Card>
        </div>),
        },
        {
            title: "Title / description / extra",
            description: "Pass title to CardHeader and the heading gets an element of its own: icons and tags on the same row are no longer painted with the header font-medium, and extra aligns itself to the right.",
            code: `<Card className="w-80">
  <CardHeader
    title={<>Assign tasks<Tag>By role</Tag></>}
    description="Assign in bulk by role, effective immediately"
    extra={<Button variant="ghost" size="sm">Expand</Button>}
  />
  <CardBody>Three items are waiting for review.</CardBody>
</Card>`,
            render: () => (<Card className="w-80">
          <CardHeader title={<>
                Assign tasks
                <Tag tone="brand" size="sm">
                  By role
                </Tag>
              </>} description="Assign in bulk by role, effective immediately" extra={<Button variant="ghost" size="sm">
                Expand
              </Button>}/>
          <CardBody>Three items awaiting action.</CardBody>
        </Card>),
        },
        {
            title: "Primary card",
            description: "variant=\"primary\" has a primary gradient and sets data-surface=\"inverse\", so text and tags inside switch to inverse colors automatically; the progress bar uses tone=\"inverse\".",
            code: `<Card variant="primary" className="w-72">
  <CardBody className="space-y-4">
    <Tag size="sm">In progress</Tag>
    <Text weight="semibold">The whole palette follows your theme</Text>
    <Text size="sm" tone="muted">Assigned to Abel</Text>
    <Progress value={68} showValue tone="inverse" />
  </CardBody>
</Card>`,
            render: () => (<Card variant="primary" className="w-72">
          <CardBody className="space-y-4">
            <Tag size="sm">Ongoing</Tag>
            <Text weight="semibold">The whole palette follows your theme</Text>
            <Text size="sm" tone="muted">
              Assigned to Abel
            </Text>
            <Progress value={68} showValue tone="inverse" aria-label="Progress"/>
          </CardBody>
        </Card>),
        },
        {
            title: "Fully clickable card",
            description: "interactive lifts the card on hover and shows a ring on keyboard focus; render turns the whole card into a link, so don't put other links or buttons inside.",
            code: `<Card variant="elevated" interactive render={<a href="/docs" />}>
  <CardHeader title="Hulian docs" description="hulian.dev" />
  <CardBody>Components, blocks, pages, and templates.</CardBody>
</Card>`,
            render: () => (<Card id="card" variant="elevated" interactive render={<a href="#card"/>} className="w-64">
          <CardHeader title="Hulian Documentation" description="hulian.dev"/>
          <CardBody>Components, blocks, pages, and templates.</CardBody>
        </Card>),
        },
    ],
    controls: [
        {
            prop: "variant",
            type: "select",
            options: ["outline", "elevated", "featured", "primary", "plain"],
            defaultValue: "outline",
        },
        { prop: "size", type: "select", options: ["md", "sm"], defaultValue: "md", label: "Density" },
        { prop: "divided", type: "boolean", defaultValue: true, label: "Divider line" },
        { prop: "interactive", type: "boolean", defaultValue: false, label: "Clickable" },
        { prop: "withFooter", type: "boolean", defaultValue: true, label: "Show footer" },
    ],
    states: [
        { name: "outline", render: () => <Demo variant="outline" withFooter/> },
        { name: "elevated", render: () => <Demo variant="elevated" withFooter/> },
        { name: "featured", render: () => <Demo variant="featured" withFooter/> },
        {
            name: "plain (no chrome)",
            render: () => (<div className="rounded-[var(--radius)] border border-primary/40 bg-primary/5 p-1">
          <Demo variant="plain" withFooter={false}/>
        </div>),
        },
        { name: "None footer", render: () => <Demo variant="outline" withFooter={false}/> },
        {
            name: "Title / description / extra",
            render: () => (<Card className="w-80">
          <CardHeader title={<>
                Assign tasks
                <Tag tone="brand" size="sm">
                  By role
                </Tag>
              </>} description="Assign in bulk by role, effective immediately" extra={<Button variant="ghost" size="sm">
                Expand
              </Button>}/>
          <CardBody>Three items awaiting action.</CardBody>
        </Card>),
        },
        {
            name: "A long description does not push the trailing action down",
            render: () => (<div className="flex w-[34rem] flex-col gap-3">
          {["Daily summary", "Daily summary of revenue, average order value, and refund rate per store, grouped by region and pushed to the WeCom group"].map((desc) => (<Card key={desc}>
                <CardHeader title={<span className="truncate">Daily sales report</span>} description={<span className="line-clamp-1">{desc}</span>} extra={<ChevronRight className="size-4 text-muted-foreground"/>}/>
                <CardBody>Open it for today's breakdown.</CardBody>
              </Card>))}
        </div>),
        },
        {
            name: "divided={false} (sections without rules)",
            render: () => (<Card divided={false} className="w-64">
          <CardHeader>Pending approvals</CardHeader>
          <CardBody>The header and the content read as a single block.</CardBody>
          <CardFooter>3 items</CardFooter>
        </Card>),
        },
    ],
    renderWithProps: (p) => (<Demo variant={p.variant as CardVariant} size={(p.size as "sm" | "md") ?? "md"} divided={p.divided !== false} interactive={Boolean(p.interactive)} withFooter={p.withFooter as boolean}/>),
    toCode: (p) => {
        const attrs = [
            `variant="${p.variant}"`,
            p.size && p.size !== "md" ? `size="${p.size}"` : null,
            p.divided === false ? "divided={false}" : null,
            p.interactive ? "interactive" : null,
        ]
            .filter(Boolean)
            .join(" ");
        return `<Card ${attrs}>
  <CardHeader>Hulian Card</CardHeader>
  <CardBody>...</CardBody>${p.withFooter ? "\n  <CardFooter>footer District</CardFooter>" : ""}
</Card>`;
    },
};
