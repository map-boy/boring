// Screen router and app-wide state. No URL routing: one phone, one flow.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Ctx } from './context';
import { makeT } from '../i18n';
import { howToSeen, loadNames, loadSettings, markHowToSeen, saveNames, saveSettings, type Settings as S } from '../platform/storage';
import type { Card, Player, RoomOptions } from '../engine';
import cardsData from '../data/cards.json';
import { Home } from './screens/Home';
import { Players, newPlayer } from './screens/Players';
import { Room } from './screens/Room';
import { Contract } from './screens/Contract';
import { Game } from './screens/Game';
import { End } from './screens/End';
import { Settings } from './screens/Settings';
import { Install } from './screens/Install';
import { HowTo } from './screens/HowTo';

const CARDS = cardsData as unknown as Card[];
type Screen = 'home' | 'howto' | 'players' | 'room' | 'contract' | 'game' | 'end' | 'settings' | 'install';

export function App() {
  const [settings, setSettingsState] = useState<S>(loadSettings);
  const [screen, setScreen] = useState<Screen>('home');
  const [players, setPlayersState] = useState<Player[]>(() => loadNames().map(newPlayer));
  const [room, setRoom] = useState<RoomOptions>({
    mode: 'shy_people',
    kidsPresent: false,
    eldersPresent: false,
    adultsConfirmed: false,
  });
  const [rounds, setRounds] = useState(0);
  const [gameKey, setGameKey] = useState(0);

  const setSettings = useCallback((patch: Partial<S>) => {
    setSettingsState((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const setPlayers = (p: Player[]) => {
    setPlayersState(p);
    saveNames(p.map((x) => x.name));
  };

  const t = useMemo(() => makeT(settings.lang), [settings.lang]);
  const ctx = useMemo(() => ({ t, settings, setSettings }), [t, settings, setSettings]);

  useEffect(() => {
    document.documentElement.lang = settings.lang;
    document.documentElement.classList.toggle('reduce-motion', settings.reduceMotion);
    document.documentElement.classList.toggle('large-text', settings.largeText);
  }, [settings.lang, settings.reduceMotion, settings.largeText]);

  // Move focus to the new screen's heading for screen-reader users.
  useEffect(() => {
    document.querySelector<HTMLElement>('main h1')?.setAttribute('tabindex', '-1');
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [screen]);

  return (
    <Ctx.Provider value={ctx}>
      {screen === 'home' && (
        <Home
          onPlay={() => setScreen(howToSeen() ? 'players' : 'howto')}
          onHowTo={() => setScreen('howto')}
          onSettings={() => setScreen('settings')}
          onInstall={() => setScreen('install')}
        />
      )}
      {screen === 'howto' && (
        <HowTo
          onDone={() => {
            const first = !howToSeen();
            markHowToSeen();
            setScreen(first ? 'players' : 'home');
          }}
        />
      )}
      {screen === 'players' && (
        <Players players={players} setPlayers={setPlayers} onBack={() => setScreen('home')} onNext={() => setScreen('room')} />
      )}
      {screen === 'room' && (
        <Room playerCount={players.length} room={room} setRoom={setRoom} onBack={() => setScreen('players')} onNext={() => setScreen('contract')} />
      )}
      {screen === 'contract' && (
        <Contract
          players={players}
          onBack={() => setScreen('room')}
          onStart={() => {
            setGameKey((k) => k + 1);
            setScreen('game');
          }}
        />
      )}
      {screen === 'game' && (
        <Game
          key={gameKey}
          players={players}
          room={room}
          cards={CARDS}
          onEnd={(n) => {
            setRounds(n);
            setScreen('end');
          }}
        />
      )}
      {screen === 'end' && <End rounds={rounds} onAgain={() => setScreen('contract')} onHome={() => setScreen('home')} />}
      {screen === 'settings' && <Settings onBack={() => setScreen('home')} />}
      {screen === 'install' && <Install onBack={() => setScreen('home')} />}
    </Ctx.Provider>
  );
}
