import React from 'react';
import { useGame } from '../context/GameContext';

export default function HowToPlayScreen() {
  const { confirmTipAndPlay } = useGame();
  return (
    <div className="screen">
      <h2>Como jogar</h2>
      <p className="desc">
        Aperte o botão da pista (A S J K L no teclado, ou os botões do controle) quando a nota chegar na linha. Segure
        nas notas longas.
      </p>
      <p className="desc">
        Quer jogar como numa guitarra de verdade? Em Config, ligue a Palhetada: segure o fret e toque ↑ ↓ (ou Enter).
        Notas ligadas dispensam a palhetada.
      </p>
      <p className="desc accent">Este aviso aparece só desta vez.</p>
      <button className="menu-btn" onClick={confirmTipAndPlay}>
        Entendi, jogar
      </button>
    </div>
  );
}
