import type { SyntheticEvent } from "react";

export const FALLBACK_AVATAR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Crect width='160' height='160' rx='80' fill='%23eff6ff'/%3E%3Ccircle cx='80' cy='65' r='28' fill='%232563eb' opacity='.22'/%3E%3Cpath d='M34 132c8-26 26-39 46-39s38 13 46 39' fill='%232563eb' opacity='.22'/%3E%3C/svg%3E";

export function handleImageFallback(
  event: SyntheticEvent<HTMLImageElement>
): void {
  const image = event.currentTarget;

  if (image.src !== FALLBACK_AVATAR) {
    image.src = FALLBACK_AVATAR;
  }
}
