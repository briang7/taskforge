import { signal } from "@preact/signals";
import { useEffect } from "preact/hooks";

const isOnline = signal(typeof navigator !== "undefined" ? navigator.onLine : true);

export function OfflineBanner() {
  useEffect(() => {
    const handleOnline = () => (isOnline.value = true);
    const handleOffline = () => (isOnline.value = false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (isOnline.value) return null;

  return (
    <div class="bg-amber-600 text-white text-center py-1.5 text-sm font-medium">
      You're offline — changes will sync when connected
    </div>
  );
}
