import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useGame } from '../context/GameContext';
import { BASSES, BASS_CATEGORIES, GUITARS, SHOP_CATEGORIES } from '../data/constants';
import { audioEngine } from '../engine/audio';
import { drawBassArt, drawBassShowcase } from '../engine/bassArt';
import { drawGuitarArt, drawGuitarShowcase } from '../engine/guitarArt';

function InstrumentThumb({ item, isBass }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const g = cv.getContext('2d');
    const W = cv.width;
    const H = cv.height;
    g.clearRect(0, 0, W, H);
    g.save();
    g.translate(W * (isBass ? 0.33 : 0.34), H * 0.56);
    g.rotate(isBass ? -0.24 : -0.26);
    const sc = isBass ? 1.0 : 1.1;
    g.scale(sc, sc);
    if (isBass) drawBassArt(g, item, 0);
    else drawGuitarArt(g, item, 0);
    g.restore();
  }, [item, isBass]);
  return <canvas ref={ref} width={150} height={82} className="shop-thumb" />;
}

export default function ShopScreen() {
  const {
    coins,
    ownedGuitars,
    ownedBasses,
    bandBass,
    setBandBass,
    buyGuitar,
    buyBass,
    look,
    updateLook,
    setScreen,
  } = useGame();

  const shopGuitars = useMemo(() => GUITARS.filter((gt) => gt.price > 0), []);
  const shopBasses = useMemo(() => BASSES.filter((bs) => bs.price > 0), []);

  const [tab, setTab] = useState('guitars'); // 'guitars' | 'basses'
  const [category, setCategory] = useState('Todas');
  const [selectedId, setSelectedId] = useState(shopGuitars[0]?.id || 's01');
  const [feedback, setFeedback] = useState('');
  const showcaseRef = useRef(null);

  const isBassTab = tab === 'basses';
  const pool = isBassTab ? shopBasses : shopGuitars;
  const categories = isBassTab ? BASS_CATEGORIES : SHOP_CATEGORIES;
  const allLabel = isBassTab ? 'Todos' : 'Todas';

  const filtered = useMemo(
    () => (category === allLabel ? pool : pool.filter((item) => item.cat === category)),
    [pool, category, allLabel]
  );

  const selected = useMemo(
    () => pool.find((item) => item.id === selectedId) || filtered[0] || pool[0],
    [pool, filtered, selectedId]
  );

  const globalIdx = useMemo(() => {
    if (!selected) return 0;
    return isBassTab
      ? BASSES.findIndex((x) => x.id === selected.id)
      : GUITARS.findIndex((x) => x.id === selected.id);
  }, [selected, isBassTab]);

  const isOwned = isBassTab ? ownedBasses.includes(selected?.id) : ownedGuitars.includes(selected?.id);
  const canAfford = coins >= (selected?.price || 0);

  const eqP1 = isBassTab ? look[0]?.bass === globalIdx : look[0]?.bass == null && look[0]?.g === globalIdx;
  const eqP2 = isBassTab ? look[1]?.bass === globalIdx : look[1]?.bass == null && look[1]?.g === globalIdx;
  const eqBand = isBassTab && bandBass === globalIdx;

  useEffect(() => {
    if (!selected) return;
    let rafId;
    const loop = (ms) => {
      if (showcaseRef.current) {
        if (isBassTab) drawBassShowcase(showcaseRef.current, selected, ms, isOwned);
        else drawGuitarShowcase(showcaseRef.current, selected, ms, isOwned);
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [selected, isOwned, isBassTab]);

  const switchTab = (nextTab) => {
    setTab(nextTab);
    setFeedback('');
    setCategory(nextTab === 'basses' ? 'Todos' : 'Todas');
    const first = nextTab === 'basses' ? shopBasses[0] : shopGuitars[0];
    if (first) setSelectedId(first.id);
  };

  // Allow L1/R1 on any controller to switch between Guitarras & Baixos tabs
  useEffect(() => {
    window.__menuPage = () => {
      switchTab(isBassTab ? 'guitars' : 'basses');
    };
    return () => {
      delete window.__menuPage;
    };
  });

  const handleBuy = () => {
    if (!selected || isOwned || !canAfford) return;
    const ok = isBassTab ? buyBass(selected) : buyGuitar(selected);
    if (ok) {
      audioEngine.init();
      audioEngine.applause(1.6, 0.45, true);
      if (isBassTab) {
        setBandBass(globalIdx);
        setFeedback(`Comprou "${selected.n}"! Equipado no baixista da banda (você também pode tocar com ele no J1).`);
      } else {
        updateLook(0, { g: globalIdx, bass: null });
        setFeedback(`Você comprou e equipou "${selected.n}"!`);
      }
    }
  };

  return (
    <div className="screen shop-screen">
      <div className="shop-header">
        <div>
          <h2>Loja de Instrumentos</h2>
          <p className="shop-sub">
            {shopGuitars.length} guitarras ({ownedGuitars.length}/{shopGuitars.length}) · {shopBasses.length} baixos (
            {ownedBasses.length}/{shopBasses.length}) · ganhe moedas ao finalizar músicas!
          </p>
        </div>
        <div className="coin-pill">
          <span className="coin-ico">$</span> {coins.toLocaleString('pt-BR')} moedas
        </div>
      </div>

      <div className="shop-tabs">
        <button className={`tab-btn ${!isBassTab ? 'active' : ''}`} onClick={() => switchTab('guitars')}>
          Guitarras ({shopGuitars.length})
        </button>
        <button className={`tab-btn ${isBassTab ? 'active' : ''}`} onClick={() => switchTab('basses')}>
          Baixos ({shopBasses.length})
        </button>
      </div>

      <div className="shop-cats">
        {categories.map((cat) => {
          const count = cat === allLabel ? pool.length : pool.filter((item) => item.cat === cat).length;
          return (
            <button
              key={cat}
              className={`cat-btn ${category === cat ? 'active' : ''}`}
              onClick={() => {
                setCategory(cat);
                setFeedback('');
                const first = cat === allLabel ? pool[0] : pool.find((item) => item.cat === cat);
                if (first) setSelectedId(first.id);
              }}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      <div className="shop-layout">
        {selected && (
          <div className="shop-showcase">
            <canvas ref={showcaseRef} width={420} height={240} className="showcase-canvas" />
            <div className="showcase-info">
              <div className="showcase-title">
                <span>{selected.n}</span>
                <span className="showcase-cat">{selected.cat}</span>
              </div>
              <p className="showcase-desc">{selected.desc}</p>

              <div className="showcase-actions">
                {!isOwned ? (
                  <button className="buy-btn" disabled={!canAfford} onClick={handleBuy}>
                    {canAfford
                      ? `Comprar por ${selected.price.toLocaleString('pt-BR')} moedas`
                      : `Faltam ${(selected.price - coins).toLocaleString('pt-BR')} moedas`}
                  </button>
                ) : isBassTab ? (
                  <div className="equip-col">
                    <button
                      className={`equip-btn ${eqBand ? 'equipped' : ''}`}
                      onClick={() => {
                        setBandBass(globalIdx);
                        setFeedback(`"${selected.n}" equipado no baixista da banda!`);
                      }}
                    >
                      {eqBand ? '✓ Equipado na Banda (Baixista)' : 'Equipar no Baixista da Banda'}
                    </button>
                    <div className="equip-row">
                      <button
                        className={`equip-btn ${eqP1 ? 'equipped' : ''}`}
                        onClick={() => {
                          updateLook(0, { bass: globalIdx });
                          setFeedback(`Jogador 1 agora toca com o baixo "${selected.n}"!`);
                        }}
                      >
                        {eqP1 ? '✓ Tocando (J1)' : 'Tocar com Baixo (J1)'}
                      </button>
                      <button
                        className={`equip-btn ${eqP2 ? 'equipped' : ''}`}
                        onClick={() => {
                          updateLook(1, { bass: globalIdx });
                          setFeedback(`Jogador 2 agora toca com o baixo "${selected.n}"!`);
                        }}
                      >
                        {eqP2 ? '✓ Tocando (J2)' : 'Tocar com Baixo (J2)'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="equip-row">
                    <button
                      className={`equip-btn ${eqP1 ? 'equipped' : ''}`}
                      onClick={() => {
                        updateLook(0, { g: globalIdx, bass: null });
                        setFeedback(`"${selected.n}" equipada no Jogador 1!`);
                      }}
                    >
                      {eqP1 ? '✓ Equipada (J1)' : 'Equipar J1'}
                    </button>
                    <button
                      className={`equip-btn ${eqP2 ? 'equipped' : ''}`}
                      onClick={() => {
                        updateLook(1, { g: globalIdx, bass: null });
                        setFeedback(`"${selected.n}" equipada no Jogador 2!`);
                      }}
                    >
                      {eqP2 ? '✓ Equipada (J2)' : 'Equipar J2'}
                    </button>
                  </div>
                )}
              </div>
              {feedback && <p className="shop-feedback">{feedback}</p>}
            </div>
          </div>
        )}

        <div className="shop-grid">
          {filtered.map((item) => {
            const owned = isBassTab ? ownedBasses.includes(item.id) : ownedGuitars.includes(item.id);
            const active = selected?.id === item.id;
            const idx = isBassTab
              ? BASSES.findIndex((x) => x.id === item.id)
              : GUITARS.findIndex((x) => x.id === item.id);
            const equipped = isBassTab
              ? bandBass === idx || look[0]?.bass === idx || look[1]?.bass === idx
              : (look[0]?.bass == null && look[0]?.g === idx) || (look[1]?.bass == null && look[1]?.g === idx);
            return (
              <button
                key={item.id}
                className={`shop-card ${active ? 'selected' : ''} ${owned ? 'owned' : ''}`}
                onFocus={() => {
                  setSelectedId(item.id);
                  setFeedback('');
                }}
                onClick={() => {
                  if (active) {
                    const actBtn = document.querySelector('.showcase-actions button:not(:disabled)');
                    if (actBtn) {
                      actBtn.focus();
                      actBtn.scrollIntoView({ block: 'nearest' });
                    }
                    return;
                  }
                  setSelectedId(item.id);
                  setFeedback('');
                }}
              >
                <InstrumentThumb item={item} isBass={isBassTab} />
                <span className="shop-card-name">{item.n}</span>
                <span className={`shop-card-price ${owned ? 'is-owned' : ''}`}>
                  {equipped ? '★ Equipado' : owned ? '✓ Seu' : `$ ${item.price}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <button className="menu-btn" onClick={() => setScreen('main')}>
        Voltar
      </button>
    </div>
  );
}
