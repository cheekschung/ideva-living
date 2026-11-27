export type Bezier = [number, number, number, number];

/** Strong ease-out for UI entering/leaving. */
export const EASE_OUT: Bezier = [0.23, 1, 0.32, 1];
/** Strong ease-in-out for on-screen movement. */
export const EASE_IN_OUT: Bezier = [0.77, 0, 0.175, 1];
/** iOS-like drawer / sheet curve. */
export const EASE_DRAWER: Bezier = [0.32, 0.72, 0, 1];

export const DURATION = { ui: 0.25, drawer: 0.4 } as const;
