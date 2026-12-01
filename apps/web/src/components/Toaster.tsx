"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useT } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n/translate";

type ToastKind = "success" | "error" | "info";
interface Toast { id: number; kind: ToastKind; message: string }
interface ToastApi { show: (kind: ToastKind, message: string) => void; success: (m: string) => void; error: (m: string) => void; info: (m: string) => void }

const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>.");
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useT();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => setToasts((all) => all.filter((x) => x.id !== id)), []);
  const show = useCallback((kind: ToastKind, message: string) => {
    const id = nextId.current++;
    setToasts((all) => [...all.slice(-3), { id, kind, message }]);
    setTimeout(() => dismiss(id), kind === "error" ? 6000 : 3500);
  }, [dismiss]);
  const api = useMemo<ToastApi>(() => ({
    show,
    success: (m) => show("success", m),
    error: (m) => show("error", m),
    info: (m) => show("info", m),
  }), [show]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="toast-region" aria-live="polite">
        {toasts.map((x) => (
          <div key={x.id} className={`toast toast-${x.kind}`} role={x.kind === "error" ? "alert" : "status"}>
            <span>{x.message}</span>
            <button type="button" className="toast-close" aria-label={t("toast.dismiss")} onClick={() => dismiss(x.id)}>×</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

const STATUS_TOASTS: Record<string, { kind: ToastKind; key: MessageKey }> = {
  saved: { kind: "success", key: "profile.saved" },
  invalid: { kind: "error", key: "profile.invalid" },
};

/**
 * Turns the `?status=` flag set by server actions that redirect into a toast, then removes it
 * from the URL so a refresh does not repeat the message.
 */
export function StatusToast() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useT();
  const toast = useToast();
  const status = params.get("status");
  useEffect(() => {
    const entry = status ? STATUS_TOASTS[status] : undefined;
    if (!entry) return;
    toast.show(entry.kind, t(entry.key));
    const next = new URLSearchParams(params.toString());
    next.delete("status");
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);
  return null;
}
