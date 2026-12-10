import { ANALYTICS_ENABLED, sanitise, track } from '@/analytics';

describe('analytics stub', () => {
  it('stays disabled', () => {
    expect(ANALYTICS_ENABLED).toBe(false);
  });

  it('drops names and card text and rejects unknown events', () => {
    expect(
      sanitise('game_started', {
        mode: 'describe',
        team_count: 2,
        round_length: 60,
        deck_count: 4,
        teamName: 'Lions',
        card: 'Kettle',
      }),
    ).toEqual({
      ok: true,
      name: 'game_started',
      props: { mode: 'describe', team_count: 2, round_length: 60, deck_count: 4 },
    });
    expect(sanitise('secret_event', { card: 'Kettle' })).toEqual({ ok: false });
  });

  it('does nothing when called', () => {
    expect(() => track('turn_finished', { mode: 'forbidden', got: 1, skipped: 0, buzzed: 0, card: 'Kettle' })).not.toThrow();
  });
});
