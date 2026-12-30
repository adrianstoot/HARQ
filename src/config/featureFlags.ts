/**
 * HARQ Feature Flags — Single source of truth for reversible modular focus.
 *
 * All disabled modules remain 100% intact in the repository (and backed up in
 * Git tag `v-full-pre-focus`). Flipping any flag back to `true` immediately
 * restores its UI entry points without data or code loss, while keeping it
 * `false` prevents the browser from downloading its lazy chunks at runtime.
 */
export const FEATURE_FLAGS = {
  /** Deep GIS geography layers (rivers, geology, mountain peaks, polar stations, True Size of Map). */
  geoAtlas: false,
  /** New World / Conquistadores maritime routes and expeditions mode. */
  conquistadores: false,
  /** Gamified Daily Challenge, Duel of Kingdoms, Campaign, and non-architectural quiz modes. */
  dailyChallengeAndDuel: false,
  /** First-person Builder / Alarife construction mini-game. */
  builderAlarife: false,
  /** Expose Back Office (#/admin) in public navigation (Ctrl+Shift+Alt+J remains private for owner). */
  publicAdminLink: false,
  /** Floating Vitruvius navigation assistant (Melis) on the globe. */
  melisAssistant: true,
} as const;

export type FeatureFlagKey = keyof typeof FEATURE_FLAGS;
