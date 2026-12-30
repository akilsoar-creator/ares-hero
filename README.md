<div align="center">

# 🎸 ARES HERO

**Jogo rítmico estilo Guitar Hero desenvolvido em React, Canvas 2D, Web Audio API, Electron e Cloudflare Workers — com Modo Carreira, Loja de 52 Instrumentos com efeitos ao vivo e Modo Online 1v1 em tempo real.**

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Electron](https://img.shields.io/badge/Electron-Desktop_Port%C3%A1til-47848F?style=for-the-badge&logo=electron&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-Online_1v1-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)
![Canvas 2D](https://img.shields.io/badge/HTML5_Canvas-60_FPS-E34F26?style=for-the-badge&logo=html5&logoColor=white)

<br/>

[![Baixar Ares Hero.exe](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F_BAIXAR_ARES_HERO.EXE_(WINDOWS_PORT%C3%81TIL)-FFD23F?style=for-the-badge&labelColor=160a24)](https://github.com/akilsoar-creator/ares-hero/releases/latest)

<br/>

![Gameplay do Ares Hero](docs/media/gameplay.gif)

</div>

---

## Sobre o Projeto

Desenvolvi o **Ares Hero** com o objetivo de criar um jogo rítmico completo, fluido e divertido para jogar sozinho, em dupla no mesmo PC ou desafiando amigos online. Além da jogabilidade clássica de 5 pistas, construí um **analisador musical próprio com FFT e Beat Tracking** para sincronizar as notas com as batidas reais das músicas, um **motor gráfico em Canvas 2D** com banda animada e 10 cenários vivos, uma **loja com 50 instrumentos vetoriais exclusivos** (30 guitarras e 20 baixos) e um **servidor WebSocket serverless na Cloudflare Workers** para duelos **Online 1v1** sem precisar configurar roteador.

Também criei um empacotador portátil com **launcher nativo em C#** que faz cache inteligente na primeira execução e abre o executável `.exe` em cerca de **0,5 segundo**.

---

## Principais Funcionalidades

### 🎵 Jogabilidade & Áudio (DSP)
- **5 pistas completas** com palhetada opcional, **notas ligadas (hammer-on / pull-off)**, **notas longas com alavanca (whammy bar)**, **acordes** e **4 dificuldades** (*Fácil, Médio, Difícil e Expert*).
- **Poder Especial (Star Power)**: sequências de estrelas na pista carregam a barra para multiplicar a pontuação e eletrizar o palco.
- **Análise musical com FFT + Dynamic Programming Beat Tracking** (`src/engine/analyzer.js`): detecta BPM real, picos espectrais e contorno melódico para sincronizar as notas sem gerar notas falsas — também suporta importar suas próprias músicas `.mp3` / `.ogg` / `.wav` e até **gravar seus próprios mapas** tocando ao vivo.
- **Feedback sonoro dinâmico**: áudio abafado ao errar, aplausos, vaias e **calibração guiada de atraso (ms)**.

### 🌐 Modo Online 1v1 em Tempo Real
- **Salas por código (`ARES-XXXX`)**: crie uma sala e passe o código para um amigo jogar de qualquer internet, usando meu servidor WebSocket com **Cloudflare Workers + Durable Objects** (ou hospede em 1 clique no próprio PC em rede local).
- **Duelo justo e sincronizado**: um jogador escolhe a música e a dificuldade (mesma pista para os dois), o áudio carrega sincronizado e o placar do adversário aparece **ao vivo** na tela (`+X NA FRENTE` / `-X ATRÁS`).
- **Recompensas em moedas**: quem fizer mais pontos vence e ganha moedas direto para a Loja.

### 🏆 Modo Carreira & 10 Cenários Vivos
- **7 etapas progressivas** onde cada fase acontece no seu palco específico:
  1. **Garagem** → 2. **Bar do rock** → 3. **Praia ao Pôr do Sol** → 4. **Festival ao ar livre** → 5. **Topo de Arranha-Céu** → 6. **Arena lotada** → 7. **Vulcão Infernal**
- Mais 3 cenários extras livres nos modos Tocar, Treino, 2 Jogadores e Online: **Restaurante chique**, **Floresta Encantada** e **Estação Espacial**.
- Todos os mapas têm animações vivas (vento, folhas, vaga-lumes, ondas, brasas, relâmpagos, fumaça, luzes no ritmo da música) e **cena final animada** (comemoração com confetes de 3 a 5★ ou plateia vaiando e jogando tomates em 1–2★ / queda do palco).

### 🎸 Loja de Instrumentos & Efeitos Especiais
- **31 guitarras elétricas** e **21 baixos** desenhados em vetor (`Canvas 2D`), incluindo modelos icônicos, temáticos, asas de anjo e edições míticas exclusivas (*Ares Apocalipse*, *Ares Subgrave Supremo*, *Ever Infinita* e *Ever Soberano*).
- **Efeitos especiais ao vivo** no palco e nos trilhos da pista: raios celestiais brancos e penas nas guitarras de anjo, raios duplos em *Ares Apocalipse*, cristais de gelo, chamas, plasma tóxico, estrelas cósmicas e ondas de sub-grave em todos os baixos.
- Os baixos podem ser equipados tanto no **baixista da banda** quanto para você tocar na pista.

### 🎮 Suporte Universal a Controles
- Funciona **100% no controle** desde a tela inicial até Loja, Opções, Pausa, Calibração e gameplay.
- Compatível com **Xbox**, **PlayStation (DS4/DualSense)**, **Nintendo Switch**, **Controles Genéricos USB / DirectInput (com POV Hat Switch)** e **Guitarras USB** — além de remapeamento completo em *Config → Configurar controle*.

---

## Capturas de Tela

| Tela Inicial (Raios Roxos) | Carreira — Fase 1: Garagem |
| :---: | :---: |
| ![Tela Inicial](docs/media/title.png) | ![Cenário Garagem](docs/media/stage-garagem.png) |

| Praia ao Pôr do Sol + Efeitos ao Vivo | Vulcão Infernal |
| :---: | :---: |
| ![Praia ao Pôr do Sol](docs/media/stage-beach.png) | ![Vulcão Infernal](docs/media/stage-volcano.png) |

| Loja de Guitarras e Baixos (50 modelos) | Modo Online 1v1 ao Vivo |
| :---: | :---: |
| ![Loja de Instrumentos](docs/media/shop.png) | ![Modo Online 1v1](docs/media/online-1v1.png) |

---

## Como Baixar e Jogar (Windows)

Não precisa instalar nada nem configurar servidor — o executável portátil já vem com o jogo completo, todas as músicas e conexão automática para o **Online 1v1**:

1. Acesse a aba [**Releases**](https://github.com/akilsoar-creator/ares-hero/releases/latest).
2. Baixe o arquivo **`Ares.Hero.exe`**.
3. Dê dois cliques para abrir (na 1ª vez ele prepara o cache rapidamente; a partir da 2ª vez abre em menos de 1 segundo em tela cheia).

---

## Controles

| Ação | Teclado (1P) | Controle (Xbox / PS / Genérico) |
| :--- | :--- | :--- |
| **Frets (5 pistas)** | `A` `S` `J` `K` `L` | `LT/L2` · `LB/L1` · `RB/R1` · `RT/R2` · `A / ✕ / 3` |
| **Palhetada** *(opcional)* | `↑` `↓` ou `Enter` | Direcional `↑` `↓` |
| **Alavanca (Whammy)** | `Shift` | Analógico direito |
| **Poder Especial** | `Espaço` | `Select / Back / Share` |
| **Pausar / Tela cheia** | `Esc` / `F11` | `Start / Options` |

---

## Arquitetura & Stack Técnica

```text
ares-hero/
├── src/
│   ├── engine/
│   │   ├── analyzer.js       # FFT radix-2 + fluxo espectral adaptativo + DP Beat Tracking
│   │   ├── audio.js          # Web Audio API, clock de alta precisão, whammy, abafamento e SFX
│   │   ├── chart.js          # Gerador de charts por dificuldade, contorno melódico e acordes
│   │   ├── gameSession.js    # Loop de gameplay, janelas de acerto, HOPOs e Star Power
│   │   ├── renderer.js       # Renderizador 60 FPS: pista 3D em perspectiva, banda reativa e HUD
│   │   ├── scenes.js         # 10 cenários desenhados proceduralmente + animações ambientais
│   │   ├── guitarArt.js      # Renderização vetorial das 30+ guitarras elétricas
│   │   ├── bassArt.js        # Renderização vetorial dos 20+ baixos de 4 cordas
│   │   ├── instrumentFx.js   # Efeitos especiais por raridade/tema no palco e na pista
│   │   ├── gamepad.js        # Suporte universal (XInput, DualSense, POV Hat DirectInput, Guitarras)
│   │   └── onlineClient.js   # Cliente WebSocket para matchmaking e sincronização 1v1
│   ├── components/           # Telas React (Menu, Carreira, Loja, Online 1v1, Treino, Finale)
│   └── data/                 # Catálogos de guitarras, baixos, músicas e etapas da Carreira
├── electron/
│   ├── main.cjs              # App desktop Electron + protocolo seguro app:// + servidor LAN embutido
│   ├── wsServer.cjs          # Servidor WebSocket RFC6455 zero-dependências em Node.js puro
│   └── launcher.cs           # Stub nativo em C# para inicialização ultrarrápida do portátil
├── server/
│   ├── cloudflare-worker/    # Worker + SQLite Durable Object para o Online 1v1 na nuvem 24h
│   └── server.js             # Versão standalone Node.js (Render / Fly.io / VPS)
└── scripts/
    └── build-portable.py     # Empacotador do executável portátil Windows
```

---

## Como Rodar o Código Localmente (Desenvolvimento)

```bash
# Instalar dependências
npm install

# Rodar no navegador (http://localhost:3000)
npm run dev

# Build de produção
npm run build
```

> **Nota sobre áudios no repositório:** os arquivos de música (`.mp3` / `.ogg`) não ficam versionados no Git para manter o repositório leve e limpo. Para jogar imediatamente com o repertório completo, baixe o executável pronto na aba [**Releases**](https://github.com/akilsoar-creator/ares-hero/releases/latest) — ou use o botão **Importar música** dentro do jogo para tocar qualquer áudio do seu PC.
