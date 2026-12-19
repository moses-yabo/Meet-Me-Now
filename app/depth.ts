import type { PointerEvent } from "react";
function trackPointer({
  currentTarget: target,
  clientX,
  clientY,
  pointerType,
}: PointerEvent<HTMLElement>) {
  if (
    pointerType !== "mouse" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const bounds = target.getBoundingClientRect();
  target.style.setProperty(
    "--px",
    String((2 * (clientX - bounds.left)) / bounds.width - 1),
  );
  target.style.setProperty(
    "--py",
    String((2 * (clientY - bounds.top)) / bounds.height - 1),
  );
}
function center({ currentTarget }: PointerEvent<HTMLElement>) {
  currentTarget.style.removeProperty("--px");
  currentTarget.style.removeProperty("--py");
}
export const depth = {
  onPointerMove: trackPointer,
  onPointerLeave: center,
  onPointerCancel: center,
};
