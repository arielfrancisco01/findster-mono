import type { RecoveryStatus } from "@/lib/api/types";
import { RECOVERY_STATUS } from "@/lib/recovery-status";
import { cn } from "@/lib/utils";

export function RecoveryBadge({ status }: { status: RecoveryStatus }) {
  const meta = RECOVERY_STATUS[status];
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        meta.className,
      )}
    >
      {meta.label}
    </span>
  );
}
