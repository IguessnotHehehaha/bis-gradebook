import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

// Adapted from React Components “Table”, sourced from Origin UI (MIT).
export function Table({ className, containerClassName, ...props }: ComponentProps<"table"> & {
  containerClassName?: string;
}) {
  return (
    <div className={cn("table-wrap", containerClassName)} tabIndex={0}>
      <table className={className} {...props} />
    </div>
  );
}
