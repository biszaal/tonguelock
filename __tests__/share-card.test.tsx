import { StyleSheet } from 'react-native';
import renderer, { act } from 'react-test-renderer';

import { ResultsCard } from '@/share/ResultsCard';
import type { ResultsCardModel } from '@/share/model';

const model: ResultsCardModel = {
  appName: 'Tonguelock',
  title: 'Red wins',
  tie: false,
  winners: ['Red'],
  rows: [
    { place: 1, name: 'Red', score: 12, cardsGot: 14 },
    { place: 2, name: 'Blue', score: 9, cardsGot: 11 },
  ],
  modeLabel: 'Forbidden',
  decksLabel: 'Everyday Things and Food & Drink',
  cardsGot: 14,
  totalCardsGot: 25,
  mvp: 'Red',
  mvpCount: 14,
  storeLink: 'biszaal.github.io/tonguelock',
};

describe('results card', () => {
  it('renders at 1080 by 1920 with the fields a share needs', async () => {
    let tree!: renderer.ReactTestRenderer;
    await act(async () => {
      tree = renderer.create(<ResultsCard model={model} />);
    });
    const card = tree.root.findByProps({ accessibilityLabel: 'Results card' });
    const style = StyleSheet.flatten(card.props.style);
    expect(style.width).toBe(1080);
    expect(style.height).toBe(1920);
    const text = JSON.stringify(tree.toJSON());
    expect(text).toContain('Tonguelock');
    expect(text).toContain('Red wins');
    expect(text).toContain('Forbidden');
    expect(text).toContain('Everyday Things and Food & Drink');
    expect(text).toContain('Blue');
    expect(text).toContain('14 cards got');
    expect(text).toContain('Most cards: Red (14)');
    expect(text).toContain('biszaal.github.io/tonguelock');
  });
});
