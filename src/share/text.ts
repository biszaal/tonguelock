import type { ResultsCardModel } from '@/share/model';

/** Plain-text share when the image capture or the image sheet is unavailable. */
export function resultsPlainText(model: ResultsCardModel): string {
  const scores = model.rows.map((row) => `${row.place}. ${row.name}: ${row.score}`).join('\n');
  return [
    model.title,
    scores,
    `${model.modeLabel}. ${model.decksLabel}.`,
    `${model.cardsGot} cards got.`,
    model.appName,
  ].join('\n');
}
