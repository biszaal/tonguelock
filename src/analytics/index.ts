/**
 * PostHog stays off. There is no network client in the app.
 * Flip ANALYTICS_ENABLED only when a real client is added later, and keep
 * the allowlist: team names and card text are never properties.
 * There is no PostHog client in this repo, so session replay and autocapture
 * stay off. Do not install posthog-react-native until that is a deliberate change.
 */
export const ANALYTICS_ENABLED = false;

export const ALLOWED_EVENTS = {
  app_opened: [],
  game_started: ['mode', 'team_count', 'round_length', 'deck_count'],
  turn_finished: ['mode', 'got', 'skipped', 'buzzed'],
  game_finished: ['mode', 'rounds'],
  share_opened: ['card'],
  result_shared: ['card'],
  settings_changed: ['setting'],
  filming_mode_toggled: ['enabled'],
} as const;

export type AnalyticsEvent = keyof typeof ALLOWED_EVENTS;
export type AnalyticsValue = string | number | boolean;

export type SanitisedEvent =
  | { ok: true; name: AnalyticsEvent; props: Record<string, AnalyticsValue> }
  | { ok: false };

export function sanitise(name: string, props?: Record<string, unknown>): SanitisedEvent {
  if (!(name in ALLOWED_EVENTS)) return { ok: false };
  const event = name as AnalyticsEvent;
  const allowed = ALLOWED_EVENTS[event];
  const clean: Record<string, AnalyticsValue> = {};
  for (const key of allowed) {
    const value = props?.[key];
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      clean[key] = value;
    }
  }
  return { ok: true, name: event, props: clean };
}

/** No-op while analytics is disabled. Never throws. */
export function track(name: string, props?: Record<string, unknown>): void {
  if (!ANALYTICS_ENABLED) return;
  const event = sanitise(name, props);
  if (!event.ok) return;
}
