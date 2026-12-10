import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { modeLabel, ROUND_LENGTHS, ROUND_TARGETS, SCORE_TARGETS, SKIP_OPTIONS } from '@/game/types';
import { useGame } from '@/session/GameSession';
import { Body, Button, Chip, Column, Columns, Field, Muted, Screen, Title } from '@/ui/components';

export default function SetupScreen() {
  const { setup, updateSetup, startGame, matchingCount } = useGame();
  const [message, setMessage] = useState<string | null>(null);
  const forehead = setup.mode === 'forehead';
  const names = forehead && setup.noTeams ? setup.playerNames : setup.teamNames;
  const count = forehead && setup.noTeams ? setup.playerCount : setup.teamCount;

  function setCount(next: number) {
    if (forehead && setup.noTeams) updateSetup({ playerCount: next });
    else if (next === 2 || next === 3 || next === 4) updateSetup({ teamCount: next });
  }

  function setName(index: number, value: string) {
    if (forehead && setup.noTeams) {
      const playerNames = setup.playerNames.slice();
      playerNames[index] = value;
      updateSetup({ playerNames });
      return;
    }
    const teamNames = [...setup.teamNames] as typeof setup.teamNames;
    teamNames[index] = value;
    updateSetup({ teamNames });
  }

  return (
    <Screen
      footer={
        <>
          {message ? <Muted>{message}</Muted> : null}
          <Button
            label="Start"
            onPress={() => {
              const error = startGame();
              if (error) {
                setMessage(error);
                return;
              }
              router.push('/play/pass');
            }}
          />
        </>
      }
    >
      <Title>{modeLabel(setup.mode)}</Title>
      <Body>{matchingCount} cards ready.</Body>
      <Button label="Change decks" tone="quiet" onPress={() => router.push('/decks')} />

      <Columns>
      <Column>
      {forehead ? (
        <>
          <Muted>Who scores?</Muted>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Chip label="Teams" selected={!setup.noTeams} onPress={() => updateSetup({ noTeams: false })} />
            <Chip label="No teams" selected={setup.noTeams} onPress={() => updateSetup({ noTeams: true })} />
          </View>
          <Muted>{setup.noTeams ? 'Each player scores for themselves.' : 'Teams take turns.'}</Muted>
        </>
      ) : (
        <Muted>Teams take turns.</Muted>
      )}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {(forehead && setup.noTeams ? [1, 2, 3, 4, 5, 6] : [2, 3, 4]).map((value) => (
          <Chip key={value} label={String(value)} selected={count === value} onPress={() => setCount(value)} />
        ))}
      </View>
      {Array.from({ length: count }, (_, index) => (
        <Field
          key={index}
          label={forehead && setup.noTeams ? `Player ${index + 1}` : `Team ${index + 1}`}
          value={names[index] ?? ''}
          onChangeText={(value) => setName(index, value)}
        />
      ))}
      </Column>
      <Column>

      <Muted>Round length</Muted>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {ROUND_LENGTHS.map((seconds) => (
          <Chip
            key={seconds}
            label={`${seconds}s`}
            selected={setup.roundLength === seconds}
            onPress={() => updateSetup({ roundLength: seconds })}
          />
        ))}
      </View>

      <Muted>Skips per turn</Muted>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {SKIP_OPTIONS.map((option) => (
          <Chip
            key={String(option)}
            label={option === 'unlimited' ? 'Unlimited' : String(option)}
            selected={setup.skips === option}
            onPress={() => updateSetup({ skips: option })}
          />
        ))}
      </View>

      <Muted>Win</Muted>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Chip label="First to" selected={setup.winKind === 'score'} onPress={() => updateSetup({ winKind: 'score' })} />
        <Chip label="Rounds" selected={setup.winKind === 'rounds'} onPress={() => updateSetup({ winKind: 'rounds' })} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {setup.winKind === 'score'
          ? SCORE_TARGETS.map((target) => (
              <Chip
                key={target}
                label={String(target)}
                selected={setup.scoreTarget === target}
                onPress={() => updateSetup({ scoreTarget: target })}
              />
            ))
          : ROUND_TARGETS.map((rounds) => (
              <Chip
                key={rounds}
                label={String(rounds)}
                selected={setup.roundTarget === rounds}
                onPress={() => updateSetup({ roundTarget: rounds })}
              />
            ))}
      </View>
      </Column>
      </Columns>
    </Screen>
  );
}
