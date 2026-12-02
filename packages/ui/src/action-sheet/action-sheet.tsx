"use client";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { createContext, useCallback, useContext, useRef, type ComponentProps } from "react";
import { cn } from "../lib/cn";
import { overlayTransitions, useSheetDragDismiss } from "../motion";
import type { ActionSheetContentProps } from "./action-sheet.types";

// 移动端动作面板（底滑·建在 Base UI Dialog 上，同 drawer 范式：overlay 自管 mount，motion token CSS 镜像驱动过渡，零 motion 运行时）。
// 每个动作即一个 Dialog.Close（点击先跑 onClick 再自然关闭）；底部独立「取消」块。底部吃安全区 inset。
// 面板整块从屏底滑上来，与 Drawer 同属"大面积位移"，故同样走 drawer 曲线 + slow —— 这也是
// 用户对底部弹层的肌肉记忆来源（iOS 原生 action sheet 就是这条曲线）。遮罩仍走通用淡入档。
const ActionSheetDismissContext = createContext<(() => void) | null>(null);

export function ActionSheet({ actionsRef: userActionsRef, ...props }: ComponentProps<typeof BaseDialog.Root>) {
  const internalActionsRef = useRef<BaseDialog.Root.Actions | null>(null);
  const actionsRef = userActionsRef ?? internalActionsRef;
  const dismiss = useCallback(() => {
    actionsRef.current?.close();
  }, [actionsRef]);
  return (
    <ActionSheetDismissContext.Provider value={dismiss}>
      <BaseDialog.Root actionsRef={actionsRef} {...props} />
    </ActionSheetDismissContext.Provider>
  );
}

export const ActionSheetTrigger = BaseDialog.Trigger;
export const ActionSheetClose = BaseDialog.Close;

export function ActionSheetContent({
  title,
  description,
  actions,
  cancelText = "取消",
  container,
  className,
}: ActionSheetContentProps) {
  const dismiss = useContext(ActionSheetDismissContext);
  const popupRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const dragHandlers = useSheetDragDismiss({
    side: "bottom",
    popupRef,
    backdropRef,
    onDismiss: () => dismiss?.(),
    enabled: dismiss != null,
  });
  return (
    <BaseDialog.Portal container={container}>
      <BaseDialog.Backdrop
        ref={backdropRef}
        className={cn(
          // 有 container 时用 absolute（贴容器）；否则 fixed（贴视口）。
          container ? "absolute" : "fixed",
          "inset-0 z-[calc(var(--hl-z-overlay,50)-10)] bg-black/40 backdrop-blur-sm data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
        )}
        style={overlayTransitions.backdrop}
      />
      <BaseDialog.Popup
        ref={popupRef}
        className={cn(
          container ? "absolute" : "fixed",
          "inset-x-0 bottom-0 z-[var(--hl-z-overlay,50)] mx-auto flex max-w-md flex-col gap-2 p-3 outline-none",
          "data-[ending-style]:translate-y-full data-[starting-style]:translate-y-full",
          className,
        )}
        style={{ ...overlayTransitions.slide, paddingBottom: "max(0.75rem, env(safe-area-inset-bottom, 0px))" }}
        {...dragHandlers}
      >
        {(title || description) && (
          <div className="rounded-[var(--radius)] bg-surface px-4 py-3 text-center">
            {title && (
              <BaseDialog.Title className="text-sm font-medium text-foreground">{title}</BaseDialog.Title>
            )}
            {description && (
              <BaseDialog.Description className="mt-0.5 text-xs text-muted-foreground">
                {description}
              </BaseDialog.Description>
            )}
          </div>
        )}
        <div className="flex flex-col overflow-hidden rounded-[var(--radius)] bg-surface">
          {actions.map((a, i) => (
            <BaseDialog.Close
              key={a.key}
              disabled={a.disabled}
              onClick={() => a.onClick?.()}
              className={cn(
                "flex w-full flex-col items-center gap-0.5 px-4 py-3.5 text-center outline-none transition-colors",
                i > 0 && "border-t border-border",
                // ActionSheet 是移动端形态：主要输入是手指，没有真正的 hover 阶段。
                // 按压反馈走 active 底色（而非缩放）—— 全宽条目缩放位移过大，变色才是 iOS 原生手感。
                a.disabled
                  ? "pointer-events-none opacity-40"
                  : "hover:bg-surface-hover focus-visible:bg-surface-hover active:bg-surface-hover",
                a.danger ? "text-danger" : "text-foreground",
              )}
            >
              <span className="text-sm font-medium">{a.label}</span>
              {a.description && <span className="text-xs text-muted-foreground">{a.description}</span>}
            </BaseDialog.Close>
          ))}
        </div>
        {cancelText !== null && (
          <BaseDialog.Close className="rounded-[var(--radius)] bg-surface px-4 py-3.5 text-sm font-semibold text-foreground outline-none transition-colors hover:bg-surface-hover focus-visible:bg-surface-hover active:bg-surface-hover">
            {cancelText}
          </BaseDialog.Close>
        )}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
}
