import { AgentCardBlock } from "../../blocks/_blocks/agent-card.en";
import { ChatPanelBlock } from "../../blocks/_blocks/chat-panel.en";
export function AiChatPage() {
    return (<div className="bg-bg px-6 py-10">
      <div className="mx-auto grid max-w-6xl items-start gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="min-w-0 space-y-4">
          <AgentCardBlock />
        </aside>
        <div className="min-w-0 space-y-4 lg:sticky lg:top-6">
          <ChatPanelBlock />
        </div>
      </div>
    </div>);
}
