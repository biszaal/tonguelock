import { sideNamesFor, uniqueSideNames, loadSettings, saveSettings, normaliseSetup } from '@/storage/settings';

describe('settings storage', () => {
  it('saves sound and haptics on the device store', async () => {
    await saveSettings({ sound: false, haptics: true, filming: true });
    await expect(loadSettings()).resolves.toEqual({ sound: false, haptics: true, filming: true });
  });

  it('fills a blank name and separates duplicates', () => {
    expect(uniqueSideNames(['Lions', 'lions', 'Bears'])).toEqual(['Lions', 'lions 2', 'Bears']);
    const names = sideNamesFor({
      mode: 'describe',
      roundLength: 60,
      skips: 3,
      winKind: 'score',
      scoreTarget: 10,
      roundTarget: 3,
      deckIds: ['everyday'],
      difficulties: ['easy'],
      noTeams: false,
      teamCount: 2,
      teamNames: ['', '  ', 'Team 3', 'Team 4'],
      playerCount: 2,
      playerNames: ['Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5', 'Player 6'],
    });
    expect(names).toEqual(['Team 1', 'Team 2']);
  });

  it('drops deck ids that are no longer in the app', () => {
    const setup = normaliseSetup({ deckIds: ['missing', 'everyday'], mode: 'forehead', noTeams: true }, ['everyday']);
    expect(setup.deckIds).toEqual(['everyday']);
    expect(setup.mode).toBe('forehead');
    expect(setup.noTeams).toBe(true);
  });
});
