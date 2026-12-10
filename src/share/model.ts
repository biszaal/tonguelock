import { decksLabel, gameModeLabel, mostCards, ranking, resultsTitle, type GameState } from '@/game/game';

import { STORE_LINK_LABEL } from '@/share/constants';

export type ResultsRow = {
  place: number;
  name: string;
  score: number;
  cardsGot: number;
};

export type ResultsCardModel = {
  appName: 'Tonguelock';
  title: string;
  tie: boolean;
  winners: string[];
  rows: ResultsRow[];
  modeLabel: string;
  decksLabel: string;
  cardsGot: number;
  totalCardsGot: number;
  mvp: string;
  mvpCount: number;
  storeLink: string;
};

export function buildResultsModel(state: GameState): ResultsCardModel {
  const ranked = ranking(state);
  const winners = ranked.filter((entry) => entry.place === 1);
  const leaders = mostCards(state);
  return {
    appName: 'Tonguelock',
    title: resultsTitle(ranked),
    tie: winners.length > 1,
    winners: winners.map((entry) => entry.side.name),
    rows: ranked.map((entry) => ({
      place: entry.place,
      name: entry.side.name,
      score: entry.side.score,
      cardsGot: entry.side.cardsGot,
    })),
    modeLabel: gameModeLabel(state),
    decksLabel: decksLabel(state.deckNames),
    cardsGot: winners.reduce((sum, entry) => sum + entry.side.cardsGot, 0),
    totalCardsGot: state.sides.reduce((sum, side) => sum + side.cardsGot, 0),
    mvp: leaders.map((side) => side.name).join(', '),
    mvpCount: leaders[0]?.cardsGot ?? 0,
    storeLink: STORE_LINK_LABEL,
  };
}
