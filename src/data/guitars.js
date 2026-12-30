// 6 originais (3 iniciais + 3 da Carreira) + 30 exclusivas da Loja = 36 guitarras
export const SHOP_CATEGORIES = ['Todas', 'Lendas', 'Únicas', 'Personalizadas', 'Míticas'];

export const GUITARS = [
  // === Originais (grátis / Carreira) ===
  { id: 'g00', n: 'Strato', desc: 'Clássica de palco, versátil e equilibrada.', cat: 'Clássica', body: '#e0314b', trim: '#fff', neck: '#c89b5d', head: '#7a4a22', sh: 0, fb: '#3a2416', rail: '#ff3d5a', req: 0, price: 0 },
  { id: 'g01', n: 'Les Paul', desc: 'Timbre encorpado de rock clássico.', cat: 'Clássica', body: '#b5651d', trim: '#ffe9b0', neck: '#6b4423', head: '#2a1a0e', sh: 1, fb: '#2c1a10', rail: '#ffb02e', req: 0, price: 0 },
  { id: 'g02', n: 'Flying V', desc: 'Visual agressivo de heavy metal.', cat: 'Clássica', body: '#14141f', trim: '#3de8ff', neck: '#555', head: '#14141f', sh: 2, fb: '#10161f', rail: '#3de8ff', req: 0, price: 0 },
  { id: 'g03', n: 'Ares', desc: 'Edição oficial do Ares Hero (Carreira).', cat: 'Carreira', body: '#7a2bd1', trim: '#ffd23f', neck: '#d6c38a', head: '#4a1670', sh: 3, fb: '#2a1245', rail: '#c86bff', req: 8, price: 0 },
  { id: 'g04', n: 'Verde Ácida', desc: 'Pintura radioativa (Carreira).', cat: 'Carreira', body: '#2ee66b', trim: '#0e2a1c', neck: '#e8e0c8', head: '#0e2a1c', sh: 0, fb: '#10281a', rail: '#2ee66b', req: 24, price: 0 },
  { id: 'g05', n: 'Ouro', desc: 'Folheada a ouro puro (Carreira).', cat: 'Carreira', body: '#e6b800', trim: '#fff6b0', neck: '#8a6a1e', head: '#e6b800', sh: 1, fb: '#33260a', rail: '#ffd23f', req: 45, price: 0 },

  // === 10 LENDAS DO ROCK (guitarristas lendários) ===
  { id: 's01', n: 'Kurt Jag-Stang', desc: 'Inspirada em Kurt Cobain: offset azul Sonic Blue grunge.', cat: 'Lendas', body: '#6bb8e8', trim: '#f4f0e4', neck: '#d9b982', head: '#c49f64', sh: 4, pat: 'pickguard', fb: '#2f2118', rail: '#6bb8e8', req: 0, price: 250 },
  { id: 's02', n: 'Kurt Mustang', desc: 'Azul Lake Placid com faixas de corrida estilo anos 90.', cat: 'Lendas', body: '#1f5ca8', trim: '#eaf4ff', neck: '#d8b47c', head: '#1f5ca8', sh: 4, pat: 'racing', fb: '#1d2436', rail: '#4aa3ff', req: 0, price: 400 },
  { id: 's03', n: 'Slash Appetite Burst', desc: 'Inspirada em Slash: Les Paul Sunburst âmbar com captadores zebra.', cat: 'Lendas', body: '#d97a16', trim: '#ffe6a3', neck: '#5e3516', head: '#1a110b', sh: 1, pat: 'sunburst', fb: '#381e0e', rail: '#ffaa2b', req: 0, price: 450 },
  { id: 's04', n: 'Slash Cartola Negra', desc: 'Les Paul preto piano com frisos de ouro e emblema de cartola.', cat: 'Lendas', body: '#121016', trim: '#ffd23f', neck: '#382a1e', head: '#121016', sh: 1, pat: 'tophat', fb: '#1c1512', rail: '#ffd23f', req: 0, price: 650 },
  { id: 's05', n: 'Angus SG Diabólica', desc: 'Inspirada em Angus Young: chifres duplos vermelho cereja.', cat: 'Lendas', body: '#9e1120', trim: '#1a0a0d', neck: '#59201b', head: '#1a080a', sh: 5, pat: 'horns', fb: '#331115', rail: '#ff2b45', req: 0, price: 500 },
  { id: 's06', n: 'Eddie Frankenstrat', desc: 'Inspirada em Van Halen: vermelha com listras cruzadas brancas e pretas.', cat: 'Lendas', body: '#d91c28', trim: '#ffffff', neck: '#e0c694', head: '#d0b07a', sh: 0, pat: 'franken', fb: '#361515', rail: '#ff4252', req: 0, price: 600 },
  { id: 's07', n: 'Jimi Woodstock', desc: 'Inspirada em Hendrix: branco creme com aura psicodélica.', cat: 'Lendas', body: '#f5efe0', trim: '#ff70c8', neck: '#e3c891', head: '#f5efe0', sh: 0, pat: 'psycho', fb: '#2c1e36', rail: '#ff85d0', req: 0, price: 550 },
  { id: 's08', n: 'Hetfield Explorer', desc: 'Inspirada em Metallica: angular branco neve com placa metálica.', cat: 'Lendas', body: '#eef2f7', trim: '#9aa7b8', neck: '#252830', head: '#eef2f7', sh: 6, pat: 'metal', fb: '#181c24', rail: '#b8dcff', req: 0, price: 700 },
  { id: 's09', n: 'Dimebag Raio ML', desc: 'Inspirada em Dimebag Darrell: corpo pontudo com raios elétricos.', cat: 'Lendas', body: '#123a85', trim: '#82f0ff', neck: '#242b38', head: '#123a85', sh: 7, pat: 'lightning', fb: '#0d1b36', rail: '#3de8ff', req: 0, price: 800 },
  { id: 's10', n: 'Brian Red Special', desc: 'Inspirada em Brian May: mogno vinho artesanal e 3 captadores.', cat: 'Lendas', body: '#7c1420', trim: '#f2d9b8', neck: '#4d1418', head: '#5c0f18', sh: 8, pat: 'redspec', fb: '#2e1014', rail: '#ff526b', req: 0, price: 600 },

  // === 10 FORMATOS ÚNICOS & RADICAIS ===
  { id: 's11', n: 'Seraphim Zero', desc: 'Guitarra em asas de anjo brancas e ouro puro com auréola flutuante.', cat: 'Únicas', body: '#f7f9ff', trim: '#ffd23f', neck: '#efe2c0', head: '#ffd23f', sh: 9, pat: 'angel', fb: '#2d2642', rail: '#ffe066', req: 0, price: 950 },
  { id: 's12', n: 'Lúcifer Eclipse', desc: 'Asas negras obsidiana rasgadas por veios carmesim e aura sombria.', cat: 'Únicas', body: '#1b0e28', trim: '#ff2e63', neck: '#38224f', head: '#150820', sh: 9, pat: 'fallen', fb: '#1c0b29', rail: '#c84bff', req: 0, price: 1100 },
  { id: 's13', n: 'Sol Invictus', desc: 'Asas angélicas forjadas em ouro solar e fogo celestial.', cat: 'Únicas', body: '#ffb703', trim: '#fff7c2', neck: '#ffe082', head: '#ff8800', sh: 9, pat: 'seraph', fb: '#3b2408', rail: '#ffd23f', req: 0, price: 1400 },
  { id: 's14', n: 'Valhalla Guillotine', desc: 'Machado de batalha em aço forjado com lâmina dupla carmesim.', cat: 'Únicas', body: '#b8c4d4', trim: '#d91c28', neck: '#2d2f36', head: '#6c7582', sh: 10, pat: 'axe', fb: '#22242c', rail: '#e0ecff', req: 0, price: 900 },
  { id: 's15', n: 'Morte Súbita', desc: 'Foice shredder negra com lâmina curva verde veneno.', cat: 'Únicas', body: '#161b18', trim: '#2ee66b', neck: '#1b2b20', head: '#2ee66b', sh: 11, pat: 'scythe', fb: '#0b2114', rail: '#2ee66b', req: 0, price: 1050 },
  { id: 's16', n: 'Stairway Twin-Neck', desc: 'SG de braço duplo para solos épicos de estádio.', cat: 'Únicas', body: '#a81828', trim: '#ffd23f', neck: '#c99e63', head: '#3d0c12', sh: 12, pat: 'double', fb: '#331218', rail: '#ffd23f', req: 0, price: 1250 },
  { id: 's17', n: 'Memento Mori', desc: 'Shredder pontuda com crânio de prata esculpido e olhos rubi.', cat: 'Únicas', body: '#24202b', trim: '#ff1f45', neck: '#1c1922', head: '#d9d6cc', sh: 13, pat: 'skull', fb: '#211c24', rail: '#ff3d5a', req: 0, price: 850 },
  { id: 's18', n: 'Alta Voltagem', desc: 'Silhueta de raio cortante com descarga elétrica ciano.', cat: 'Únicas', body: '#ffd23f', trim: '#3de8ff', neck: '#1e2c40', head: '#ffd23f', sh: 14, pat: 'bolt', fb: '#13263d', rail: '#ffe84d', req: 0, price: 950 },
  { id: 's19', n: 'Abismo de Hades', desc: 'Tridente de metal extremo forjado em magma incandescente.', cat: 'Únicas', body: '#2b0d0a', trim: '#ff6a00', neck: '#4d1b12', head: '#ff4500', sh: 15, pat: 'trident', fb: '#2e100a', rail: '#ff6a00', req: 0, price: 1150 },
  { id: 's20', n: 'Supernova V-Star', desc: 'Estrela shredder assimétrica com pintura galáxia profunda.', cat: 'Únicas', body: '#241459', trim: '#3de8ff', neck: '#472894', head: '#3de8ff', sh: 16, pat: 'galaxy', fb: '#170d3b', rail: '#7b68ff', req: 0, price: 1000 },

  // === 7 PERSONALIZADAS ===
  { id: 's21', n: 'Inferno 666', desc: 'Warlock preto fosco rasgado por labaredas em brasa viva.', cat: 'Personalizadas', body: '#141016', trim: '#ff6a00', neck: '#331c14', head: '#141016', sh: 3, pat: 'flames', fb: '#2e130c', rail: '#ff7b1c', req: 0, price: 500 },
  { id: 's22', n: 'Fúria Sunset Strip', desc: 'Superstrato amarela elétrica com listras de tigre Hair Metal.', cat: 'Personalizadas', body: '#ffbe0b', trim: '#141016', neck: '#e8d090', head: '#ffbe0b', sh: 0, pat: 'tiger', fb: '#33240a', rail: '#ffbe0b', req: 0, price: 450 },
  { id: 's23', n: 'Anarquia 77', desc: 'Offset punk quadriculada preto e branco com choque magenta.', cat: 'Personalizadas', body: '#f5f5f5', trim: '#ff2e97', neck: '#d8c5a0', head: '#141016', sh: 4, pat: 'checker', fb: '#241224', rail: '#ff2e97', req: 0, price: 350 },
  { id: 's24', n: 'Kavinsky Outrun 84', desc: 'Explorer retro-futurista com sol neon e grade laser ciano.', cat: 'Personalizadas', body: '#14082b', trim: '#ff2ed1', neck: '#281452', head: '#3de8ff', sh: 6, pat: 'synth', fb: '#1a0a36', rail: '#ff2ed1', req: 0, price: 750 },
  { id: 's25', n: 'Veneno de Jade', desc: 'Warlock com escamas esmeralda metálicas e ferragens douradas.', cat: 'Personalizadas', body: '#0d7a48', trim: '#ffd23f', neck: '#1a4a33', head: '#0d7a48', sh: 3, pat: 'dragon', fb: '#0b2b1d', rail: '#2ee66b', req: 0, price: 850 },
  { id: 's26', n: 'Megalodon Steel', desc: 'Flying V aço escovado com pintura de mandíbula de tubarão.', cat: 'Personalizadas', body: '#5a6e82', trim: '#ffffff', neck: '#324150', head: '#5a6e82', sh: 2, pat: 'shark', fb: '#182430', rail: '#7ec8ff', req: 0, price: 650 },
  { id: 's27', n: 'Ronin Shogun', desc: 'Explorer katana branco pérola, faixa carmesim e guarda de ouro.', cat: 'Personalizadas', body: '#f2ece4', trim: '#c91422', neck: '#2b1b1e', head: '#c91422', sh: 6, pat: 'samurai', fb: '#2e1216', rail: '#ff3d5a', req: 0, price: 900 },

  // === 3 EDIÇÃO MÍTICA ===
  { id: 's28', n: 'Subzero Diamante', desc: 'Shredder lapidada em cristal glacial translúcido cortante.', cat: 'Míticas', body: '#8ceeff', trim: '#ffffff', neck: '#bdf4ff', head: '#5ce1ff', sh: 17, pat: 'crystal', fb: '#102c3b', rail: '#8ceeff', req: 0, price: 1500 },
  { id: 's29', n: 'Horizonte de Eventos', desc: 'Estrela prismática cósmica com constelações cintilantes.', cat: 'Míticas', body: '#12082e', trim: '#ff5ce1', neck: '#2d1466', head: '#3de8ff', sh: 16, pat: 'nebula', fb: '#140933', rail: '#ff5ce1', req: 0, price: 1750 },
  { id: 's30', n: 'Ares Apocalipse', desc: 'Uma asa de serafim dourada + uma asa demoníaca carmesim. A obra-prima.', cat: 'Míticas', body: '#1c0c2b', trim: '#ffd23f', neck: '#d9b45a', head: '#ffd23f', sh: 9, pat: 'ares_god', fb: '#241038', rail: '#ffd23f', req: 0, price: 2500 },
  { id: 's31', n: 'Ever Infinita', desc: 'Lâmina Fênix exclusiva em éter violeta e ciano prismático com cristal flutuante.', cat: 'Míticas', body: '#170a30', trim: '#c85cff', neck: '#3c1b70', head: '#3de8ff', sh: 18, pat: 'ever_god', fb: '#1b0b38', rail: '#c85cff', req: 0, price: 2300 },
];
