import { ClipboardList } from "lucide-react";
import type { ReactNode } from "react";

// Adapted from React Components “Empty State” (MIT).
export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="empty-state">
      <ClipboardList size={24} aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}
