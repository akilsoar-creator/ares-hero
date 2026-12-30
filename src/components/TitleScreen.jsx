import React from 'react';
import { useGame } from '../context/GameContext';

export default function TitleScreen() {
  const { wakeAudio, setScreen } = useGame();
  return (
    <div className="screen title-screen">
      <h1 className="title-logo">ARES HERO</h1>
      <button
        className="menu-btn title-cta"
        onClick={() => {
          wakeAudio();
          setScreen('main');
        }}
      >
        Clique para começar
      </button>
    </div>
  );
}
