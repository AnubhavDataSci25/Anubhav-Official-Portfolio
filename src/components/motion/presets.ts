export const easeOut = [.18, .72, .21, 1] as const;
export const layoutSpring = { type: "spring", stiffness: 390, damping: 34 } as const;
export const pointerSpring = { stiffness: 255, damping: 27, mass: .52 };
export const overlayTransition = { duration: .24, ease: easeOut } as const;
