"use client";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { ChatMessage } from "../../../../packages/ui/src/chat-message/chat-message";
import type { ChatMessageStatus, ChatMessageVariant, ChatRole } from "../../../../packages/ui/src/chat-message/chat-message.types";
import { Avatar } from "../../../../packages/ui/src/avatar";
import { MessageActions } from "../../../../packages/ui/src/message-actions";
export const chatMessageShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Users and Assistants",
            description: "role determines the alignment and bubble background color: user right-aligned primary bottom / assistant left-aligned surface bottom. name appears above the text.",
            code: `<>
  <ChatMessage role="user" name="Me">Help me rewrite the homepage to 100% dogfood</ChatMessage>
  <ChatMessage role="assistant" name="Hulian AI">Okay, let me take a look at the existing structure before starting.</ChatMessage>
</>`,
            render: () => (<div className="flex w-full max-w-lg flex-col gap-5">
          <ChatMessage role="user" name="Me">
            Help me rewrite the homepage to 100% dogfood
          </ChatMessage>
          <ChatMessage role="assistant" name="Hulian AI">
            Okay, let me take a look at the existing structure before starting.
          </ChatMessage>
        </div>),
        },
        {
            title: "Loading state",
            description: "While the agent is responding, loading renders TypingDots in the message body and ignores placeholder children.",
            code: `<ChatMessage role="assistant" name="Hulian AI" loading>Placeholder</ChatMessage>`,
            render: () => (<ChatMessage role="assistant" name="Hulian AI" loading>
          Placeholder
        </ChatMessage>),
        },
        {
            title: "Read receipt",
            description: "status renders only for role=user (right bubble): sending (spinner) / sent (single check) / read (double blue check) / failed (error, with optional onRetry).",
            code: `<>
  <ChatMessage role="user" name="Agent\u00B7Xiao Lian" timestamp="Just now" status="sent">A work order has been submitted for you. </ChatMessage>
  <ChatMessage role="user" name="Agent\u00B7Xiao Lian" timestamp="Just now" status="read">Refunds are expected to arrive in 1-3 working days.</ChatMessage>
</>`,
            render: () => (<div className="flex w-full max-w-lg flex-col gap-5">
          <ChatMessage role="user" name="Agent·Xiao Lian" timestamp="Just now" status="sent">
            A work order has been submitted for you.
          </ChatMessage>
          <ChatMessage role="user" name="Agent·Xiao Lian" timestamp="Just now" status="read">
            Refunds are expected to arrive in 1-3 working days.
          </ChatMessage>
        </div>),
        },
        {
            title: "Avatar and operation area",
            description: "avatar slot customization <Avatar/>, actions slot <MessageActions/> (copy/like/dislike, etc., press callback and content to show or hide).",
            code: `<ChatMessage
  role="assistant"
  name="Hulian AI"
  avatar={<Avatar fallback="Lian" />}
  actions={
    <MessageActions
      content="Home page rewriting completed"
      onLike={() => {}}
      onDislike={() => {}}
    />
  }
>
  Completed home page rewrite, 100% dogfood @hulianui/ui.
</ChatMessage>`,
            render: () => (<ChatMessage role="assistant" name="Hulian AI" avatar={<Avatar fallback="Lian"/>} actions={<MessageActions content="Home page rewriting completed" onLike={() => { }} onDislike={() => { }}/>}>
          Completed home page rewrite, 100% dogfood @hulianui/ui.
        </ChatMessage>),
        },
        {
            title: "Failed State & Retry",
            description: "status=\"failed\" shows a failure indicator below the right bubble, and renders a retry button when onRetry is provided.",
            code: `<ChatMessage role="user" name="Me" timestamp="Just now" status="failed" onRetry={() => {}}>
  Network connection lost. This message could not be sent.
</ChatMessage>`,
            render: () => (<div className="flex w-full max-w-lg flex-col">
          <ChatMessage role="user" name="Me" timestamp="Just now" status="failed" onRetry={() => { }}>
            Network connection lost. This message could not be sent.
          </ChatMessage>
        </div>),
        },
        {
            title: "Card Variant (card)",
            description: "variant=\"card\" removes the outer bubble background and padding, ideal for rich cards, images, or structured content.",
            code: `<ChatMessage role="assistant" name="Hulian AI" variant="card">
  <div className="rounded-[var(--radius)] border border-border bg-surface p-3 text-sm">
    <div className="font-medium text-foreground">Order #2024-0612</div>
    <p className="mt-1 text-xs text-muted-foreground">Status: Shipped \u00B7 SF Express</p>
  </div>
</ChatMessage>`,
            render: () => (<ChatMessage role="assistant" name="Hulian AI" variant="card">
          <div className="rounded-[var(--radius)] border border-border bg-surface p-3 text-sm">
            <div className="font-medium text-foreground">Order #2024-0612</div>
            <p className="mt-1 text-xs text-muted-foreground">Status: Shipped · SF Express</p>
          </div>
        </ChatMessage>),
        },
        {
            title: "System Announcement",
            description: "role=system is centered and weakened, does not enter the bubble/avatar system, and is used for switching prompts, etc.",
            code: `<ChatMessage role="system">Switched to Opus 4.8</ChatMessage>`,
            render: () => <ChatMessage role="system">Switched to Opus 4.8</ChatMessage>,
        },
    ],
    controls: [
        { prop: "role", type: "select", options: ["user", "assistant", "system"], defaultValue: "assistant" },
        { prop: "variant", type: "select", options: ["bubble", "card"], defaultValue: "bubble", label: "Form" },
        { prop: "children", type: "text", defaultValue: "Hello, how can I help you?", label: "Text" },
        { prop: "loading", type: "boolean", defaultValue: false },
        {
            prop: "status",
            type: "select",
            options: ["", "sending", "sent", "read", "failed"],
            defaultValue: "",
            label: "Receipt (right bubble only)",
        },
    ],
    states: [
        {
            name: "user",
            render: () => (<ChatMessage role="user" name="Me" timestamp="Just now">
          Help me rewrite the homepage to 100% dogfood
        </ChatMessage>),
        },
        {
            name: "Read receipt (sent by agent\u00B7read)",
            render: () => (<ChatMessage role="user" name="Agent·Xiao Lian" timestamp="Just now" status="read">
          Hello, the refund has been processed for you and is expected to arrive in your account within 1-3 working days.
        </ChatMessage>),
        },
        {
            name: "assistant",
            render: () => (<ChatMessage role="assistant" name="Hulian AI">
          Okay, let me take a look at the existing structure before starting.
        </ChatMessage>),
        },
        {
            name: "loading (generating)",
            render: () => (<ChatMessage role="assistant" name="Hulian AI" loading>
          Placeholder
        </ChatMessage>),
        },
        { name: "system", render: () => <ChatMessage role="system">Switched to Opus 4.8</ChatMessage> },
    ],
    renderWithProps: (p) => (<ChatMessage role={p.role as ChatRole} variant={p.variant as ChatMessageVariant} loading={p.loading as boolean} status={(p.status as ChatMessageStatus | "") || undefined} onRetry={p.status === "failed" ? () => { } : undefined}>
      {p.children as string}
    </ChatMessage>),
    toCode: (p) => `<ChatMessage role="${p.role}"${p.variant && p.variant !== "bubble" ? ` variant="${p.variant}"` : ""}${p.loading ? " loading" : ""}${p.status ? ` status="${p.status}"` : ""}${p.status === "failed" ? " onRetry={() => {}}" : ""}>${p.children}</ChatMessage>`,
};
