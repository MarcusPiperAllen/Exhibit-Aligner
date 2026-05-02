import { AlertTriangle } from "lucide-react";

export function DisclaimerBanner() {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-3 bg-amber-500 text-amber-950 font-medium text-sm flex items-start sm:items-center gap-3 shadow-lg max-w-[560px] mx-auto sm:border-x sm:border-t sm:rounded-t-lg border-amber-600">
      <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0" />
      <p className="leading-tight">
        Estimates only — not survey-grade. Always perform utility locating, markout, and field verification.
      </p>
    </div>
  );
}