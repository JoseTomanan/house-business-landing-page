import { useEffect, useId, useLayoutEffect, useRef } from "react";

// Each dialog owns one history entry so the phone's Back gesture closes only the top layer.
export function useDialogBack(onDismiss: () => void) {
  const id = useId();
  const dismiss = useRef(onDismiss);
  useEffect(() => {
    dismiss.current = onDismiss;
  }, [onDismiss]);

  useLayoutEffect(() => {
    const parent = history.state?.availabilityDialog;
    const parentId = parent === id ? history.state.parentDialog : parent;
    if (parent !== id) history.pushState({ availabilityDialog: id, parentDialog: parentId }, "");
    function onBack(event: PopStateEvent) {
      if (event.state?.availabilityDialog === parentId) dismiss.current();
    }
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, [id]);

  return () => {
    if (history.state?.availabilityDialog === id) history.back();
    else onDismiss();
  };
}
