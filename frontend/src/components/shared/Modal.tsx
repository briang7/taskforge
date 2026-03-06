import { useEffect, useRef } from "preact/hooks";

export function Modal({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: any;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open]);

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      class="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/60"
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div class="bg-surface-800 rounded-xl w-full max-w-2xl max-h-[80vh] overflow-y-auto border border-surface-700 shadow-2xl">
        {children}
      </div>
    </div>
  );
}
