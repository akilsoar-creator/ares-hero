import React from 'react';
import { useGame } from '../context/GameContext';

export default function ByeScreen() {
  const { setScreen } = useGame();
  return (
    <div className="screen">
      <h2>Valeu!</h2>
      <p className="desc">Pode fechar a aba.</p>
      <button className="menu-btn" onClick={() => setScreen('main')}>
        Voltar ao menu
      </button>
    </div>
  );
}
