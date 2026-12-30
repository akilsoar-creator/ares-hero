import React, { useEffect, useRef, useState } from 'react';
import { useGame } from '../context/GameContext';
import { BASSES, CHARS, GUITARS } from '../data/constants';
import { gameRenderer } from '../engine/renderer';
import { getTotalStars, isUnlocked } from '../utils/storage';

export default function CharactersScreen() {
  const { career, ownedGuitars, ownedBasses, bandBass, setBandBass, look, updateLook, setScreen } = useGame();
  const [playerIdx, setPlayerIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(look[0]?.c || 0);
  const [guitarIdx, setGuitarIdx] = useState(look[0]?.g || 0);
  const [bassIdx, setBassIdx] = useState(bandBass || 0);
  const canvasRef = useRef(null);

  const totalStars = getTotalStars(career);
  const charObj = CHARS[charIdx];
  const guitarObj = GUITARS[guitarIdx] || GUITARS[0];
  const bassObj = BASSES[bassIdx] || BASSES[0];
  const charOpen = isUnlocked(charObj, totalStars, ownedGuitars);
  const guitarOpen = isUnlocked(guitarObj, totalStars, ownedGuitars);
  const bassOpen = isUnlocked(bassObj, totalStars, ownedBasses);
  const playerBassIdx = look[playerIdx]?.bass;
  const activeInst = playerBassIdx != null && BASSES[playerBassIdx] ? BASSES[playerBassIdx] : guitarObj;
  const locked = !charOpen || (playerBassIdx == null && !guitarOpen);

  useEffect(() => {
    setCharIdx(look[playerIdx]?.c || 0);
    setGuitarIdx(look[playerIdx]?.g || 0);
  }, [playerIdx, look]);

  useEffect(() => {
    let rafId;
    const render = (ms) => {
      if (canvasRef.current) {
        gameRenderer.drawCharacterPreview(canvasRef.current, charObj, activeInst, locked, ms);
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [charObj, activeInst, locked]);

  const cyclePlayer = () => setPlayerIdx((p) => 1 - p);

  const cycleChar = (delta) => {
    const next = (charIdx + delta + CHARS.length) % CHARS.length;
    setCharIdx(next);
    if (isUnlocked(CHARS[next], totalStars, ownedGuitars)) {
      updateLook(playerIdx, { c: next });
    }
  };

  const cycleGuitar = (delta) => {
    const next = (guitarIdx + delta + GUITARS.length) % GUITARS.length;
    setGuitarIdx(next);
    if (isUnlocked(GUITARS[next], totalStars, ownedGuitars)) {
      updateLook(playerIdx, { g: next, bass: null });
    }
  };

  const cycleBandBass = (delta) => {
    const next = (bassIdx + delta + BASSES.length) % BASSES.length;
    setBassIdx(next);
    if (isUnlocked(BASSES[next], totalStars, ownedBasses)) {
      setBandBass(next);
    }
  };

  // Expose left/right cycle callbacks for keyboard/gamepad menu nav
  useEffect(() => {
    window.__charCycles = {
      'char-p': cyclePlayer,
      'char-c': cycleChar,
      'char-g': cycleGuitar,
      'char-b': cycleBandBass,
    };
    return () => {
      delete window.__charCycles;
    };
  });

  const needed = [charObj, guitarObj, bassObj]
    .filter((x, i) => !isUnlocked(x, totalStars, i === 2 ? ownedBasses : ownedGuitars))
    .map((x) => (x.price > 0 ? `${x.n} (Loja · ${x.price} moedas)` : `${x.n} (${x.req}★)`));

  return (
    <div className="screen">
      <h2>Personagens</h2>
      <canvas ref={canvasRef} className="preview-canvas" width={340} height={280} />
      <button className="menu-btn" data-cycle-id="char-p" onClick={cyclePlayer}>
        Jogador: {playerIdx + 1}
      </button>
      <button className="menu-btn" data-cycle-id="char-c" onClick={() => cycleChar(1)}>
        Personagem: {charObj.n}
        {charOpen ? '' : ' 🔒'}
      </button>
      <button className="menu-btn" data-cycle-id="char-g" onClick={() => cycleGuitar(1)}>
        {playerBassIdx != null ? `Tocando Baixo: ${activeInst.n}` : `Guitarra: ${guitarObj.n}${guitarOpen ? '' : ' 🔒'}`}
      </button>
      <button className="menu-btn" data-cycle-id="char-b" onClick={() => cycleBandBass(1)}>
        Baixo da banda: {bassObj.n}
        {bassOpen ? '' : ' 🔒'}
      </button>
      <p className="desc">
        {needed.length
          ? `Bloqueado: ${needed.join(', ')}. Ganhe estrelas na Carreira (${totalStars}★) ou compre na Loja.`
          : `A escolha vale para o Jogador ${playerIdx + 1} (e o Baixo da banda aparece no baixista no palco).`}
      </p>
      <button className="menu-btn" onClick={() => setScreen('shop')}>
        Ir para a Loja
      </button>
      <button className="menu-btn" onClick={() => setScreen('main')}>
        Voltar
      </button>
    </div>
  );
}
