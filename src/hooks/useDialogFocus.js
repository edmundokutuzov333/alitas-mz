import { useEffect, useRef } from "react";

export function useDialogFocus(open, dialogRef, onClose, { restore = true } = {}) {
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; }, [onClose]);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    const root = dialogRef.current;
    if (!root) return;
    const focusable = () => [...root.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter((el) => el.getClientRects().length > 0 && !el.closest("[inert]"));
    (root.querySelector("[data-dialog-initial]") ?? focusable()[0] ?? root).focus();
    const keydown = (event) => {
      if (event.key === "Escape") { event.preventDefault(); close.current(); return; }
      if (event.key !== "Tab") return;
      const elements = focusable();
      const first = elements[0] ?? root;
      const last = elements.at(-1) ?? root;
      if (!root.contains(document.activeElement) || (event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener("keydown", keydown);
    return () => { document.removeEventListener("keydown", keydown); if (restore && previous?.isConnected) requestAnimationFrame(() => { if (!previous.closest("[inert]")) previous.focus?.({ preventScroll: true }); }); };
  }, [open, dialogRef, restore]);
}
