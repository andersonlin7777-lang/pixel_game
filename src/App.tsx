import { useState } from 'react';
import { HomeScreen } from './pages/HomeScreen';
import { GameScreen } from './pages/GameScreen';
import { ResultScreen } from './pages/ResultScreen';

type Screen = 'HOME' | 'GAME' | 'RESULT';

function App() {
  const [screen, setScreen] = useState<Screen>('HOME');
  const [userId, setUserId] = useState('');
  const [answers, setAnswers] = useState<{ id: string, answer: string }[]>([]);

  const startGame = (id: string) => {
    setUserId(id);
    setScreen('GAME');
  };

  const finishGame = (ans: { id: string, answer: string }[]) => {
    setAnswers(ans);
    setScreen('RESULT');
  };

  const restartGame = () => {
    setScreen('HOME');
    setUserId('');
    setAnswers([]);
  };

  return (
    <div className="app-container">
      {screen === 'HOME' && <HomeScreen onStart={startGame} />}
      {screen === 'GAME' && <GameScreen userId={userId} onFinish={finishGame} />}
      {screen === 'RESULT' && <ResultScreen userId={userId} answers={answers} onRestart={restartGame} />}
    </div>
  );
}

export default App;
