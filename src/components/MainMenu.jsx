import React from 'react';
import { useGame } from '../context/GameContext';

export default function MainMenu() {
  const { wakeAudio, setMode, setScreen, coins } = useGame();

  const enterPlaylist = (nextMode) => {
    wakeAudio();
    setMode(nextMode);
    setScreen('pl');
  };

  return (
    <div className="screen">
      <h1>ARES HERO</h1>
      <div className="coin-pill main-coins">
        <span className="coin-ico">$</span> {coins.toLocaleString('pt-BR')} moedas
      </div>
      <button className="menu-btn" onClick={() => enterPlaylist('quick')}>
        Tocar
      </button>
      <button
        className="menu-btn"
        onClick={() => {
          wakeAudio();
          setMode('career');
          setScreen('career');
        }}
      >
        Carreira
      </button>
      <button className="menu-btn" onClick={() => enterPlaylist('practice')}>
        Treino
      </button>
      <button className="menu-btn" onClick={() => enterPlaylist('duo')}>
        2 Jogadores
      </button>
      <button
        className="menu-btn"
        onClick={() => {
          wakeAudio();
          setMode('online');
          setScreen('online');
        }}
      >
        Online 1v1
      </button>
      <button
        className="menu-btn"
        onClick={() => {
          wakeAudio();
          setScreen('shop');
        }}
      >
        Loja (Guitarras e Baixos)
      </button>
      <button
        className="menu-btn"
        onClick={() => {
          wakeAudio();
          setScreen('chars');
        }}
      >
        Personagens
      </button>
      <button
        className="menu-btn"
        onClick={() => {
          wakeAudio();
          setScreen('cfg');
        }}
      >
        Config
      </button>
      <button
        className="menu-btn"
        onClick={() => {
          window.close();
          setScreen('bye');
        }}
      >
        Sair
      </button>
    </div>
  );
}
