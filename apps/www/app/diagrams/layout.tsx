import type { ReactNode } from "react";
import { ToastProvider, ModalProvider, NotificationProvider } from "@hulianui/ui";
import { SiteNavbar } from "../../components/site-navbar";

export default function DiagramsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh">
      <SiteNavbar />
      <main>{children}</main>
      <ToastProvider />
      <ModalProvider />
      <NotificationProvider />
    </div>
  );
}
