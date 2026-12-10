import { router } from 'expo-router';

import { Body, Button, Muted, Screen, Title } from '@/ui/components';

export default function HowToScreen() {
  return (
    <Screen footer={<Button label="Back" tone="quiet" onPress={() => router.back()} />}>
      <Title>How to play</Title>
      <Body>Sit together with one phone. Take turns. The word stays hidden until the person whose turn it is presses Ready.</Body>
      <Muted>Describe</Muted>
      <Body>
        The clue-giver sees one word and can say anything except that word, or part of it. The team shouts guesses. Got it scores 1. Skip moves to the next word, up to the limit you chose.
      </Body>
      <Muted>Forbidden</Muted>
      <Body>
        The card also shows five words you must not say. The other team watches. If they hear one, they press Buzz. That card scores minus 1 and is discarded.
      </Body>
      <Muted>Forehead</Muted>
      <Body>
        The guesser holds the phone on their forehead, screen facing the room, top of the phone toward the ceiling. Everyone else gives clues. Tilt the top down for got it, or up to pass. The large buttons do the same thing, which helps if the tilt feels wrong or someone cannot tilt the phone.
      </Body>
      <Muted>Passing the phone</Muted>
      <Body>
        When the time runs out, check the words, then press next. The following screen hides the card. Do not turn the phone around until you see Ready. If the app goes into the background during a turn, the clock pauses and the word is covered until you press Resume.
      </Body>
      <Muted>Winning</Muted>
      <Body>Play first to 10, 20 or 30, or play a set number of rounds. The highest score wins. Equal scores share the place.</Body>
    </Screen>
  );
}
