/* ====================================================================
   Movimento — aparência do treino (só desenho).
   Este arquivo só DESENHA: lê os 33 pontos do MediaPipe e pinta a tela.
   Não muda detecção, contagem, notas nem dados.
   Boneco e fundo são escolhidos separadamente nas Configurações.
   ==================================================================== */
(function(){
'use strict';

/* ---------- catálogo ---------- */
const BONECOS = [
  {id:'colorido',  nome:'Corpo colorido (recomendado)',       desc:'Corpo com formato de gente. Cada lado tem uma cor, com contorno branco para dar contraste.'},
  {id:'boneco',    nome:'Corpo de uma cor (alto contraste)',  desc:'Corpo de uma cor só, forte, sobre o fundo. Bom para quem enxerga pouco.'},
  {id:'suave',     nome:'Corpo em tons suaves',               desc:'Corpo com formato de gente, em cores calmas.'},
  {id:'silhueta',  nome:'Silhueta',                           desc:'O corpo vira uma sombra de uma cor só, com contorno.'},
  {id:'neon',      nome:'Linhas neon',                        desc:'Linhas brilhantes, como numa pista de dança.'},
  {id:'destaque',  nome:'Só a parte do exercício',            desc:'Mostra apenas o braço, a perna ou o tronco que o exercício usa.'},
  {id:'pontos',    nome:'Pontos (como era)',                  desc:'Os pontos do corpo ligados por linhas finas.'},
  {id:'flor',      nome:'Dona Flor',        divertido:true, desc:'Vovó de óculos e coque.'},
  {id:'ze',        nome:'Seu Zé',           divertido:true, desc:'Vovô de bigode.'},
  {id:'vovo_ursa', nome:'Vovó Ursa',        divertido:true, desc:'Ursa de óculos, vestido e colar.'},
  {id:'urso',      nome:'Ursinho',          divertido:true, desc:'Ursinho de camiseta.'},
  {id:'dino',      nome:'Dinossauro',       divertido:true, desc:'Dinossauro verde com espinhos e rabo.'},
  {id:'elfo',      nome:'Elfo da floresta', divertido:true, desc:'Elfo de orelhas pontudas e coroa de folhas.'},
  {id:'orelhudo',  nome:'Orelha pontuda',   divertido:true, desc:'Cabelo reto, sobrancelhas arqueadas e orelhas pontudas.'},
  {id:'maga',      nome:'Maga',             divertido:true, desc:'Maga de olhos grandes, chapéu, capa e varinha.'},
  {id:'robo',      nome:'Robô',             divertido:true, desc:'Robô de lata com antena.'}
];
const FUNDOS = [
  {id:'camera',           nome:'Câmera',                      video:true},
  {id:'camera_escura',    nome:'Câmera escurecida',           video:true},
  {id:'camera_desfocada', nome:'Câmera com fundo desfocado',  video:true, mascara:true},
  {id:'pista',            nome:'Pista de dança',              video:true},
  {id:'liso',             nome:'Cor lisa (alto contraste)'},
  {id:'palco',            nome:'Palco roxo'},
  {id:'palco_azul',       nome:'Palco azul'},
  {id:'floresta',         nome:'Floresta'},
  {id:'espaco',           nome:'Espaço'},
  {id:'jardim',           nome:'Jardim'},
  {id:'jardim_suave',     nome:'Jardim calmo'},
  {id:'praia',            nome:'Praia'},
  {id:'sala',             nome:'Sala'}
];
const ACESSORIOS = [
  {id:'luvas', nome:'Luvas'}, {id:'chapeu', nome:'Chapéu'}, {id:'vestido', nome:'Vestido'},
  {id:'peruca_rosa', nome:'Peruca rosa'}, {id:'black_power', nome:'Black power'}, {id:'dreads', nome:'Dreadlocks'},
  {id:'macacao', nome:'Macacão jeans'}
];
const CORES = {
  amarelo: {nome:'Amarelo no azul-marinho', fundo:'#0b1f3a', cor:'#ffd400', destaque:'#ffffff'},
  branco:  {nome:'Branco no preto',         fundo:'#000000', cor:'#ffffff', destaque:'#ffd400'},
  ciano:   {nome:'Azul-claro no preto',     fundo:'#000000', cor:'#00e5ff', destaque:'#ffd400'},
  laranja: {nome:'Laranja no azul-marinho', fundo:'#0b1f3a', cor:'#ff9d2e', destaque:'#ffffff'},
  preto:   {nome:'Preto no amarelo',        fundo:'#ffd400', cor:'#111111', destaque:'#c4005f'}
};
const PERSONAGENS = {
  flor:      {pele:'#f1c7a3', camisa:'#c86bb0', calca:'#3b4a6b', canela:'#3b4a6b', sapato:'#5a3e36', cabelo:'#dcdce4'},
  ze:        {pele:'#c98e64', camisa:'#3f9a62', calca:'#c8b48a', canela:'#c8b48a', sapato:'#3a2a20', cabelo:'#9a9a9a'},
  vovo_ursa: {pele:'#b07a4f', camisa:'#b39ddb', calca:'#b07a4f', canela:'#b07a4f', sapato:'#6e4524', cabelo:'#b07a4f', urso:true, vestido:'#b39ddb'},
  urso:      {pele:'#a8703f', camisa:'#ff9f43', calca:'#a8703f', canela:'#a8703f', sapato:'#6e4524', cabelo:'#a8703f', urso:true},
  dino:      {pele:'#5dbb63', camisa:'#5dbb63', calca:'#5dbb63', canela:'#5dbb63', sapato:'#3f8f46', cabelo:'#f4a259'},
  elfo:      {pele:'#f3d2b3', camisa:'#6a8f3a', calca:'#5b4636', canela:'#5b4636', sapato:'#7a4a26', cabelo:'#a0522d'},
  orelhudo:  {pele:'#e8c9a8', camisa:'#2a9d8f', calca:'#222222', canela:'#222222', sapato:'#111111', cabelo:'#151515'},
  maga:      {pele:'#ffe0cc', camisa:'#f4f0ff', calca:'#ffe0cc', canela:'#ffe0cc', sapato:'#2b2d6e', cabelo:'#8e5cd9', vestido:'#d6336c'},
  robo:      {pele:'#b8c4cc', camisa:'#9fb0bb', calca:'#b8c4cc', canela:'#b8c4cc', sapato:'#5f6d78', cabelo:'#7d8b96'}
};
const FIGURAS = new Set(['boneco','colorido','neon','suave','silhueta']);
const CORPOS = new Set(['boneco','colorido','suave','silhueta']);
const ESP_K = {1:0.75, 2:0.88, 3:1, 4:1.15};
const ESPESSURA = {1:0.13, 2:0.19, 3:0.26, 4:0.34};

/* ---------- utilidades ---------- */
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const mid = (a,b) => ({x:(a.x+b.x)/2, y:(a.y+b.y)/2});
const dist = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
const novoCanvas = (w,h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ok = (P,i,m=0.5) => !!(P && P[i] && P[i].v > m);
function cap(g, a, b, w, cor){ g.lineCap = 'round'; g.lineWidth = Math.max(w,0.5); g.strokeStyle = cor; g.beginPath(); g.moveTo(a.x,a.y); g.lineTo(b.x,b.y); g.stroke(); }
function bola(g, p, r, cor){ g.beginPath(); g.arc(p.x, p.y, Math.max(r,0.5), 0, Math.PI*2); g.fillStyle = cor; g.fill(); }
function poligono(g, pts){ g.beginPath(); pts.forEach((p,i) => i ? g.lineTo(p.x,p.y) : g.moveTo(p.x,p.y)); g.closePath(); }
const lerp = (a,b,t) => ({x:a.x + (b.x-a.x)*t, y:a.y + (b.y-a.y)*t});
const estender = (p, q, k) => ({x:p.x + (p.x-q.x)*k, y:p.y + (p.y-q.y)*k});
// tamanho de referência do corpo: largura dos ombros, ou o tronco quando a pessoa está de lado
function escala(P){
  const sw = ok(P,11,0.3) && ok(P,12,0.3) ? dist(P[11],P[12]) : 0;
  let t = 0;
  [[11,23],[12,24]].forEach(([o,q]) => { if(ok(P,o,0.3) && ok(P,q,0.3)) t = Math.max(t, dist(P[o],P[q])); });
  if(!t) t = sw*1.3;
  return Math.max(sw, 0.55*t, 8);
}
// quadris: os dois quando aparecem; de lado, usa o que aparece para os dois
function quadril(P, u){
  const a = ok(P,23,0.4), b = ok(P,24,0.4);
  if(a && b) return [P[23], P[24]];
  if(a || b){ const q = a ? P[23] : P[24]; return [q, q]; }
  return [{x:P[11].x, y:P[11].y + 1.3*u}, {x:P[12].x, y:P[12].y + 1.3*u}];
}

/* ---------- qual parte do corpo o exercício usa (para destacar) ---------- */
const OSSOS_GRUPO = {
  bracos: [[11,13],[13,15],[12,14],[14,16]],
  pernas: [[23,25],[25,27],[24,26],[26,28]],
  tronco: [[11,12],[11,23],[12,24],[23,24]],
  ombros: [[11,12]]
};
const ESQ = new Set([11,13,15,23,25,27,31]);
function gruposDoExercicio(ex){
  if(!ex) return [];
  if(ex.tipo === 'alvos') return ['bracos'];
  if(ex.tipo === 'segurar'){
    if(ex.condicao === 'bracos_frente') return ['bracos'];
    if(ex.condicao === 'prancha') return ['tronco','bracos'];
    if(ex.condicao === 'cavalo') return ['pernas','tronco'];
    return ['tronco','cabeca'];
  }
  switch(ex.metrica){
    case 'elevacao_braco': case 'flexao_cotovelo': case 'flexao_lateral': return ['bracos'];
    case 'elevacao_joelho': case 'extensao_joelho': case 'flexao_joelho_lateral': return ['pernas'];
    case 'inclinacao_tronco': case 'giro_tronco': case 'elevacao_tronco': return ['tronco'];
    case 'giro_cabeca': return ['cabeca'];
    case 'elevacao_ombros': return ['ombros'];
    case 'cotovelo_joelho': return ['bracos','pernas'];
    case 'altura_quadril': return ['pernas','tronco'];
  }
  return [];
}
function ativosDe(o){
  const r = { ossos:new Set(), cabeca:false, tronco:false };
  if(!o.ex || o.fase === 'feito') return r;
  const grupos = gruposDoExercicio(o.ex), alt = o.ex.modo === 'alternado' && o.lado;
  for(const gr of grupos){
    if(gr === 'cabeca'){ r.cabeca = true; continue; }
    if(gr === 'tronco' || gr === 'ombros') r.tronco = true;
    for(const [a,b] of OSSOS_GRUPO[gr]){
      if(alt && gr !== 'tronco' && gr !== 'ombros'){
        let lado = o.lado;                                  // cotovelo esquerdo vai no joelho direito
        if(o.ex.metrica === 'cotovelo_joelho' && gr === 'pernas') lado = lado === 'L' ? 'R' : 'L';
        if(ESQ.has(a) !== (lado === 'L')) continue;
      }
      r.ossos.add(a+'-'+b);
    }
  }
  return r;
}

/* ---------- estado ---------- */
let cfg = {}, palco = null, tela = null, video = null;
const st = {};
function zerar(){
  Object.assign(st, { k:1, cx:null, cy:null, braco:null, r:null, tilt:0, fundoA:1, camVisivel:false,
    semPessoa:0, ultQuadro:performance.now(), classes:'', corLado:'', cache:{}, falhaMascara:false });
}
zerar();

const bonecoId = () => { const b = BONECOS.find(x => x.id === cfg.visBoneco); return !b ? 'pontos' : (b.divertido && !cfg.visDivertidos) ? 'colorido' : b.id; };
const fundoInfo = () => FUNDOS.find(f => f.id === cfg.visFundo) || FUNDOS[0];
const coresBoneco = () => CORES[cfg.visCores] || CORES.amarelo;
const espessura = () => ESPESSURA[cfg.visEsp] || ESPESSURA[3];
const acessorios = () => new Set(cfg.visDivertidos && Array.isArray(cfg.visAcessorios) ? cfg.visAcessorios : []);
const semVideo = () => !fundoInfo().video;

/* ---------- cabeça: tamanho pelas orelhas, inclinação e giro pelo rosto ---------- */
function cabeca(P, sw){
  let c, r;
  if(ok(P,7) && ok(P,8) && dist(P[7],P[8]) > sw*0.25){ const e = mid(P[7],P[8]); r = clamp(dist(P[7],P[8])*0.62, sw*0.22, sw*0.42); c = {x:e.x, y:e.y - 0.12*r}; }
  else if(ok(P,0,0.3)){ r = sw*0.3; const o = ok(P,7) ? P[7] : ok(P,8) ? P[8] : null; c = o ? mid(P[0], o) : {x:P[0].x, y:P[0].y - 0.15*r}; }
  else return null;
  st.r = st.r == null ? r : st.r + (r - st.r)*0.15;
  r = st.r;
  let L = ok(P,2) && ok(P,5) ? [P[2],P[5]] : ok(P,7) && ok(P,8) ? [P[7],P[8]] : null, tilt = 0;
  if(L) tilt = clamp(Math.atan2(L[0].y-L[1].y, L[0].x-L[1].x), -0.6, 0.6);
  st.tilt += (tilt - st.tilt)*0.3;
  let giro = 0;
  if(ok(P,0,0.3)){ const dx = P[0].x - c.x, dy = P[0].y - c.y; giro = clamp((dx*Math.cos(st.tilt) + dy*Math.sin(st.tilt))/r, -0.8, 0.8); }
  return { c, r, tilt:st.tilt, giro };
}
function local(g, H, fn){ g.save(); g.translate(H.c.x, H.c.y); g.rotate(H.tilt); fn(H.r, H.giro*0.45*H.r); g.restore(); }
function rosto(g, H, cor, sorriso=true){
  local(g, H, (r, dx) => {
    bola(g, {x:dx-0.34*r, y:-0.06*r}, 0.11*r, cor); bola(g, {x:dx+0.34*r, y:-0.06*r}, 0.11*r, cor);
    if(sorriso){ g.beginPath(); g.moveTo(dx-0.22*r, 0.33*r); g.quadraticCurveTo(dx, 0.52*r, dx+0.22*r, 0.33*r);
      g.lineWidth = Math.max(1.5, 0.07*r); g.lineCap = 'round'; g.strokeStyle = cor; g.stroke(); }
  });
}

/* ---------- pernas: sempre / nunca / automático ---------- */
function pernasCruzadas(P){
  return ok(P,27) && ok(P,28) && ok(P,23) && ok(P,24) && Math.sign(P[27].x-P[28].x) !== Math.sign(P[23].x-P[24].x) && dist(P[23],P[24]) > 0.4*dist(P[11],P[12]);
}
function pernaOk(P, a, b, o){
  const modo = cfg.visPernas || 'auto';
  if(modo === 'nunca') return false;
  if(modo === 'sempre') return ok(P,a,0.3) && ok(P,b,0.3);
  const A = o.area || {x:0, y:0, w:o.W, h:o.H};
  const dentro = p => p.x > A.x + A.w*0.02 && p.x < A.x + A.w*0.98 && p.y > A.y && p.y < A.y + A.h*0.985;
  return ok(P,a,0.65) && ok(P,b,0.65) && dentro(P[a]) && dentro(P[b]);
}
function maoCentro(P, w, d){ return ok(P,d,0.4) ? lerp(P[w], P[d], 0.45) : P[w]; }

/* ---------- acessórios (silhueta e bonecos) ---------- */
function acessoriosAtras(g, H, ac){
  if(!H) return;
  local(g, H, r => {
    if(ac.has('black_power')){ bola(g, {x:0, y:-0.5*r}, 2.05*r, '#2b1d14'); [[-1.1,-1.2],[1.1,-1.25],[0,-1.75],[-1.6,-0.3],[1.6,-0.35]].forEach(([x,y]) => bola(g, {x:x*r, y:y*r}, 0.6*r, '#3a281b')); }
  });
}
function acessoriosCabelo(g, H, ac){
  if(!H) return;
  local(g, H, r => {
    if(ac.has('peruca_rosa')){ g.fillStyle = '#ff6fb5'; g.beginPath(); g.moveTo(-1.15*r, -0.2*r); g.quadraticCurveTo(-1.35*r, 1.6*r, -0.9*r, 2.3*r); g.lineTo(0.9*r, 2.3*r); g.quadraticCurveTo(1.35*r, 1.6*r, 1.15*r, -0.2*r); g.arc(0, -0.2*r, 1.15*r, 0, Math.PI, true); g.fill(); }
    if(ac.has('dreads')){ for(let i=-5; i<=5; i++){ const x = i*0.21*r, top = {x:x*0.9, y:-0.85*r + Math.abs(i)*0.06*r}, fim = {x:x*1.35, y:2.1*r - Math.abs(i)*0.08*r};
      cap(g, top, fim, 0.2*r, '#3a2616'); bola(g, lerp(top, fim, 0.75), 0.12*r, i % 2 ? '#e9c46a' : '#e76f51'); } }
  });
}
function acessoriosRoupa(g, P, o, u, ac, h){
  const om = mid(P[11],P[12]), qm = mid(h[0],h[1]);
  if(ac.has('macacao')){
    [[23,25,27],[24,26,28]].forEach(([q,j,t]) => { if(pernaOk(P,q,j,o)) cap(g, P[q], P[j], 0.42*u, '#2f5fa7'); if(pernaOk(P,j,t,o)) cap(g, P[j], lerp(P[j],P[t],0.85), 0.38*u, '#2f5fa7'); });
    const a = lerp(P[11], h[0], 0.45), b = lerp(P[12], h[1], 0.45);
    poligono(g, [estender(a,b,0.05), estender(b,a,0.05), estender(h[1],h[0],0.12), estender(h[0],h[1],0.12)]); g.fillStyle = '#2f5fa7'; g.fill();
    g.lineJoin = 'round'; g.lineWidth = 0.12*u; g.strokeStyle = '#2f5fa7'; g.stroke();
    cap(g, a, P[11], 0.1*u, '#2f5fa7'); cap(g, b, P[12], 0.1*u, '#2f5fa7');
    bola(g, a, 0.07*u, '#f4d35e'); bola(g, b, 0.07*u, '#f4d35e');
    g.fillStyle = '#244b87'; const c = lerp(mid(a,b), qm, 0.4); g.fillRect(c.x - 0.18*u, c.y - 0.12*u, 0.36*u, 0.24*u);
  }
  if(ac.has('vestido')){
    const a = lerp(P[11], h[0], 0.25), b = lerp(P[12], h[1], 0.25);
    const joelhos = ok(P,25,0.4) && ok(P,26,0.4) ? [P[25],P[26]] : [{x:h[0].x, y:h[0].y + 0.6*u}, {x:h[1].x, y:h[1].y + 0.6*u}];
    const ka = estender(lerp(h[0], joelhos[0], 0.85), lerp(h[1], joelhos[1], 0.85), 0.45), kb = estender(lerp(h[1], joelhos[1], 0.85), lerp(h[0], joelhos[0], 0.85), 0.45);
    poligono(g, [a, b, estender(h[1],h[0],0.12), kb, ka, estender(h[0],h[1],0.12)]); g.fillStyle = '#e05297'; g.fill();
    g.fillStyle = '#ffffffaa'; for(let i=0; i<7; i++){ const p = lerp(lerp(a, ka, (i%3+1)/4), lerp(b, kb, (i%3+1)/4), ((i*37)%10)/10); bola(g, p, 0.04*u, '#ffffffaa'); }
    poligono(g, [a, b, lerp(b,a,0.5)]); g.fillStyle = '#c23a7d'; g.fill();
  }
}
function acessoriosFrente(g, H, ac){
  if(!H) return;
  local(g, H, r => {
    if(ac.has('peruca_rosa')){ g.fillStyle = '#ff8cc6'; g.beginPath(); g.arc(0, -0.15*r, 1.08*r, Math.PI*1.05, Math.PI*1.95); g.quadraticCurveTo(0.3*r, -0.45*r, -0.1*r, -0.5*r); g.quadraticCurveTo(-0.6*r, -0.45*r, -1.04*r, -0.25*r); g.fill(); }
    if(ac.has('dreads')){ g.fillStyle = '#3a2616'; g.beginPath(); g.arc(0, -0.1*r, 1.02*r, Math.PI*1.08, Math.PI*1.92); g.closePath(); g.fill(); }
    if(ac.has('chapeu')){
      g.fillStyle = '#3b2f2f'; g.beginPath(); g.ellipse(0, -0.78*r, 1.55*r, 0.3*r, 0, 0, Math.PI*2); g.fill();
      g.beginPath(); g.moveTo(-0.85*r, -0.8*r); g.quadraticCurveTo(-0.9*r, -1.75*r, 0, -1.75*r); g.quadraticCurveTo(0.9*r, -1.75*r, 0.85*r, -0.8*r); g.closePath(); g.fill();
      g.fillStyle = '#e63946'; g.fillRect(-0.86*r, -1.08*r, 1.72*r, 0.24*r);
    }
  });
}
function luvas(g, P, u){
  [[15,19],[16,20]].forEach(([w,d]) => { if(!ok(P,w,0.4)) return; const m = maoCentro(P,w,d);
    bola(g, m, 0.27*u, '#1d1d1d'); bola(g, m, 0.24*u, '#ff4d6d'); cap(g, P[w], lerp(P[w], m, -0.25), 0.3*u, '#ffffff'); });
}

/* ---------- bonecos de linhas (uma cor, colorido, neon, suave, silhueta) ---------- */
function figura(g, P, o, E){
  const sw = escala(P), s = Math.max(o.W,o.H)/900;
  const w = Math.max(espessura()*sw, 5*s), c = E.contorno != null ? E.contorno*sw : 0.07*sw;
  const at = ativosDe(o), halo = 0.11*sw, ac = E.neon ? new Set() : acessorios();
  const desenhaOsso = (a, b, cor, larg, alpha=1) => {
    const ativo = at.ossos.has(a+'-'+b);
    g.globalAlpha = alpha;
    if(E.neon){
      g.shadowColor = cor; g.shadowBlur = 22*s;
      cap(g, P[a], P[b], larg*(ativo ? 1.25 : 0.8), cor);
      g.shadowBlur = 0; cap(g, P[a], P[b], larg*0.22, 'rgba(255,255,255,.85)');
    } else {
      if(ativo && E.corAtivo) cap(g, P[a], P[b], larg + 2*c + 2*halo, E.corAtivo);
      if(c > 0 && E.corContorno) cap(g, P[a], P[b], larg + 2*c, E.corContorno);
      cap(g, P[a], P[b], larg, cor);
    }
    g.globalAlpha = 1;
  };
  const corE = E.corE, corD = E.corD, H = cabeca(P, sw), h = quadril(P, sw);
  acessoriosAtras(g, H, ac);
  // pernas (atrás do tronco)
  const cruz = pernasCruzadas(P) && (cfg.visPernas || 'auto') === 'auto';
  [[23,25,corE],[24,26,corD]].forEach(([a,b,cor]) => { if(pernaOk(P,a,b,o)) desenhaOsso(a,b,cor,w*1.15); });
  [[25,27,corE,31],[26,28,corD,32]].forEach(([a,b,cor,pe]) => {
    if(!pernaOk(P,a,b,o)) return;
    desenhaOsso(a, b, cor, w*1.1, cruz ? 0.35 : 1);
    if(!cruz && !E.neon && ok(P,pe,0.5)){ if(c > 0 && E.corContorno) cap(g, P[b], P[pe], w + 2*c, E.corContorno); cap(g, P[b], P[pe], w, cor); }
  });
  // tronco
  const k = E.troncoCheio ? 0.12 : 0.04;
  const pts = [estender(P[11],P[12],k), estender(P[12],P[11],k), estender(h[1],h[0],k*0.6), estender(h[0],h[1],k*0.6)];
  g.lineJoin = 'round';
  if(E.neon){
    g.shadowColor = E.corTronco; g.shadowBlur = 22*s; poligono(g, pts); g.lineWidth = w*(at.tronco ? 0.9 : 0.6); g.strokeStyle = E.corTronco; g.stroke(); g.shadowBlur = 0;
  } else {
    if(at.tronco && E.corAtivo){ poligono(g, pts); g.lineWidth = w*0.7 + 2*c + 2*halo; g.strokeStyle = E.corAtivo; g.stroke(); }
    if(c > 0 && E.corContorno){ poligono(g, pts); g.lineWidth = w*0.7 + 2*c; g.strokeStyle = E.corContorno; g.stroke(); }
    poligono(g, pts); g.fillStyle = E.corTronco; g.fill(); g.lineWidth = w*0.7; g.strokeStyle = E.corTronco; g.stroke();
  }
  acessoriosRoupa(g, P, o, sw, ac, h);
  acessoriosCabelo(g, H, ac);
  // pescoço e cabeça
  if(H){
    const om = mid(P[11],P[12]);
    if(!E.neon){ if(c > 0 && E.corContorno) cap(g, om, H.c, H.r*0.55 + 2*c, E.corContorno); cap(g, om, H.c, H.r*0.55, E.corCabeca); }
    if(E.neon){ g.shadowColor = E.corCabeca; g.shadowBlur = 22*s; g.beginPath(); g.arc(H.c.x,H.c.y,H.r,0,Math.PI*2); g.lineWidth = w*(at.cabeca ? 0.85 : 0.55); g.strokeStyle = E.corCabeca; g.stroke(); g.shadowBlur = 0; }
    else {
      if(at.cabeca && E.corAtivo) bola(g, H.c, H.r + c + halo, E.corAtivo);
      if(c > 0 && E.corContorno) bola(g, H.c, H.r + c, E.corContorno);
      bola(g, H.c, H.r, E.corCabeca);
      if(E.corRosto) rosto(g, H, E.corRosto, E.sorriso !== false);
    }
  }
  acessoriosFrente(g, H, ac);
  // braços (na frente de tudo)
  [[11,13,15,19,corE],[12,14,16,20,corD]].forEach(([o1,e,p,d,cor]) => {
    if(ok(P,o1,0.4) && ok(P,e,0.4)) desenhaOsso(o1, e, cor, w);
    if(ok(P,e,0.4) && ok(P,p,0.4)){
      desenhaOsso(e, p, cor, w*0.92);
      if(E.maos !== false && !E.neon){ const m = maoCentro(P,p,d); if(c > 0 && E.corContorno) bola(g, m, w*0.72 + c, E.corContorno); bola(g, m, w*0.72, cor); }
    }
  });
  if(ac.has('luvas')) luvas(g, P, sw);
}

/* ---------- corpo com formato de gente (membros afinando, tronco com cintura) ---------- */
// segmento que afina: círculo de raio ra em a, raio rb em b, ligados pelas tangentes
function seg(g, a, b, ra, rb){
  const dx = b.x-a.x, dy = b.y-a.y, L = Math.hypot(dx,dy);
  g.beginPath();
  if(L < 1){ g.arc(a.x, a.y, Math.max(ra,rb,0.5), 0, Math.PI*2); return; }
  const tn = Math.atan2(dx, -dy);                        // ângulo da normal (d girado 90°)
  const nx = Math.cos(tn), ny = Math.sin(tn);
  g.moveTo(a.x + nx*ra, a.y + ny*ra); g.lineTo(b.x + nx*rb, b.y + ny*rb);
  g.arc(b.x, b.y, Math.max(rb,0.5), tn, tn + Math.PI, true);
  g.lineTo(a.x - nx*ra, a.y - ny*ra);
  g.arc(a.x, a.y, Math.max(ra,0.5), tn + Math.PI, tn, true);
  g.closePath();
}
function caminhoTronco(g, P, u, k, extra){
  const h = quadril(P, u), om = mid(P[11],P[12]), qm = mid(h[0],h[1]);
  let dx = qm.x-om.x, dy = qm.y-om.y; const T = Math.hypot(dx,dy) || u; dx /= T; dy /= T;
  const nx = -dy, ny = dx;                                  // perpendicular à coluna
  const lado = (P[11].x-P[12].x)*nx + (P[11].y-P[12].y)*ny >= 0 ? 1 : -1;   // de que lado fica o ombro esquerdo
  const sw = ok(P,11,0.3) && ok(P,12,0.3) ? dist(P[11],P[12]) : 0, hw = dist(h[0],h[1]);
  const hs = (Math.max(sw/2 + 0.03*u, 0.26*u))*k + extra, hh = (Math.max(hw/2 + 0.09*u, 0.25*u))*k + extra, hc = Math.min(hs, hh)*0.88 + extra*0.12;
  const pt = (base, t, w) => ({x:base.x + dx*t + nx*w*lado, y:base.y + dy*t + ny*w*lado});
  const topo = pt(om, -0.13*u - extra, 0), cint = lerp(om, qm, 0.58);
  const S1 = pt(om, 0.06*u, hs), S2 = pt(om, 0.06*u, -hs), C1 = pt(cint, 0, hc), C2 = pt(cint, 0, -hc), Q1 = pt(qm, 0.04*u, hh), Q2 = pt(qm, 0.04*u, -hh);
  const fundo = pt(qm, 0.2*u + extra, 0), cS1 = pt(om, T*0.3, hs*0.98), cS2 = pt(om, T*0.3, -hs*0.98);
  g.beginPath(); g.moveTo(S1.x, S1.y);
  g.quadraticCurveTo(cS1.x, cS1.y, C1.x, C1.y); g.quadraticCurveTo(pt(cint, T*0.25, hc*1.05).x, pt(cint, T*0.25, hc*1.05).y, Q1.x, Q1.y);
  g.quadraticCurveTo(pt(qm, 0.22*u + extra, hh*0.85).x, pt(qm, 0.22*u + extra, hh*0.85).y, fundo.x, fundo.y);
  g.quadraticCurveTo(pt(qm, 0.22*u + extra, -hh*0.85).x, pt(qm, 0.22*u + extra, -hh*0.85).y, Q2.x, Q2.y);
  g.quadraticCurveTo(pt(cint, T*0.25, -hc*1.05).x, pt(cint, T*0.25, -hc*1.05).y, C2.x, C2.y); g.quadraticCurveTo(cS2.x, cS2.y, S2.x, S2.y);
  g.quadraticCurveTo(pt(om, -0.1*u - extra, -hs*0.55).x, pt(om, -0.1*u - extra, -hs*0.55).y, topo.x, topo.y);
  g.quadraticCurveTo(pt(om, -0.1*u - extra, hs*0.55).x, pt(om, -0.1*u - extra, hs*0.55).y, S1.x, S1.y);
  g.closePath();
}
function corpoHumano(g, P, o, E){
  const u = escala(P), k = (ESP_K[cfg.visEsp] || 1) * (E.troncoCheio ? 1.08 : 1), cont = (E.contorno ?? 0.04)*u;
  const at = ativosDe(o), ac = acessorios(), H = cabeca(P, u), h = quadril(P, u);
  const cruz = pernasCruzadas(P) && (cfg.visPernas || 'auto') === 'auto';
  const om = mid(P[11],P[12]);
  // partes: [a, b, raio em a, raio em b, cor, grupo, transparência]
  const partes = { pernas:[], bracos:[], maos:[] };
  [[23,25,27,31,E.corE],[24,26,28,32,E.corD]].forEach(([q,j,t,pe,cor]) => {
    if(pernaOk(P,q,j,o)) partes.pernas.push([P[q], P[j], 0.2*u*k, 0.13*u*k, cor, q+'-'+j, 1]);
    if(pernaOk(P,j,t,o)){ partes.pernas.push([P[j], P[t], 0.13*u*k, 0.08*u*k, cor, j+'-'+t, cruz ? 0.35 : 1]);
      if(!cruz && ok(P,pe,0.5)) partes.pernas.push([P[t], P[pe], 0.075*u*k, 0.055*u*k, cor, '', 1]); }
  });
  [[11,13,15,19,E.corE],[12,14,16,20,E.corD]].forEach(([s1,e,w,d,cor]) => {
    if(ok(P,s1,0.4) && ok(P,e,0.4)) partes.bracos.push([P[s1], P[e], 0.15*u*k, 0.1*u*k, cor, s1+'-'+e, 1]);
    if(ok(P,e,0.4) && ok(P,w,0.4)){ partes.bracos.push([P[e], P[w], 0.1*u*k, 0.07*u*k, cor, e+'-'+w, 1]);
      partes.maos.push([P[w], maoCentro(P, w, d), 0.07*u*k, 0.08*u*k, cor, '', 1]); }
  });
  const pescoco = H ? [om, lerp(om, H.c, 0.55), 0.12*u*k, 0.1*u*k] : null;
  const cabecaForma = (extra) => { if(!H) return; g.beginPath(); g.ellipse(H.c.x, H.c.y, H.r*0.84 + extra, H.r + extra, H.tilt, 0, Math.PI*2); };
  const pinta = cor => { g.fillStyle = cor; g.fill(); };
  acessoriosAtras(g, H, ac);
  // destaque da parte do exercício (atrás de tudo)
  if(E.corAtivo){
    g.globalAlpha = 0.85;
    [...partes.pernas, ...partes.bracos].forEach(([a,b,ra,rb,,id]) => { if(at.ossos.has(id)){ seg(g, a, b, ra + 0.1*u, rb + 0.1*u); pinta(E.corAtivo); } });
    if(at.tronco){ caminhoTronco(g, P, u, k, 0.1*u); pinta(E.corAtivo); }
    if(at.cabeca){ cabecaForma(0.12*u); pinta(E.corAtivo); }
    g.globalAlpha = 1;
  }
  // contorno de tudo junto (fica como uma silhueta limpa)
  if(E.corContorno && cont > 0){
    [...partes.pernas, ...partes.bracos, ...partes.maos].forEach(([a,b,ra,rb,,,al]) => { if(al < 1) return; seg(g, a, b, ra + cont, rb + cont); pinta(E.corContorno); });
    caminhoTronco(g, P, u, k, cont); pinta(E.corContorno);
    if(pescoco){ seg(g, pescoco[0], pescoco[1], pescoco[2] + cont, pescoco[3] + cont); pinta(E.corContorno); }
    cabecaForma(cont); pinta(E.corContorno);
  }
  partes.pernas.forEach(([a,b,ra,rb,cor,,al]) => { g.globalAlpha = al; seg(g, a, b, ra, rb); pinta(cor); });
  g.globalAlpha = 1;
  caminhoTronco(g, P, u, k, 0); pinta(E.corTronco);
  acessoriosRoupa(g, P, o, u, ac, h);
  acessoriosCabelo(g, H, ac);
  if(pescoco){ seg(g, ...pescoco); pinta(E.corCabeca); }
  cabecaForma(0); pinta(E.corCabeca);
  acessoriosFrente(g, H, ac);
  // braços na frente do tronco, com uma linha fina separando
  const sep = E.corSeparacao || E.corContorno;
  [[11,13,E.corE],[12,14,E.corD]].forEach(([s1,e,cor]) => {        // braço inteiro de um lado: contorno, ombro arredondado, depois cor
    const lado = [...partes.bracos, ...partes.maos].filter(([a]) => a === P[s1] || a === P[e] || a === P[s1 === 11 ? 15 : 16]);
    if(!lado.length) return;
    if(sep) lado.forEach(([a,b,ra,rb]) => { seg(g, a, b, ra + cont*0.7, rb + cont*0.7); pinta(sep); });
    if(ok(P,s1,0.4)){ seg(g, P[s1], P[s1], 0.16*u*k, 0.16*u*k); pinta(cor); }
    lado.forEach(([a,b,ra,rb]) => { seg(g, a, b, ra, rb); pinta(cor); });
  });
  if(ac.has('luvas')) luvas(g, P, u);
  if(cfg.visArticulacoes){
    [11,12,13,14,15,16,23,24,25,26,27,28].forEach(i => { if(ok(P,i,0.5) && (i < 23 || pernaOk(P, i, i, o))){ bola(g, P[i], 0.05*u, 'rgba(20,24,32,.75)'); bola(g, P[i], 0.035*u, '#ffffff'); } });
  }
}

/* ---------- pontos (como era), em qualquer fundo ---------- */
function pontos(g, P, o){
  const s = Math.max(o.W,o.H)/900;
  g.lineCap = 'round'; g.lineWidth = 6*s; g.strokeStyle = semVideo() ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.55)';
  [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]].forEach(([a,b]) => { if(ok(P,a,0.4) && ok(P,b,0.4)){ g.beginPath(); g.moveTo(P[a].x,P[a].y); g.lineTo(P[b].x,P[b].y); g.stroke(); } });
  [0,11,12,13,14,15,16,23,24,25,26,27,28].forEach(i => { if(ok(P,i,0.4)) bola(g, P[i], (i===15||i===16?11:8)*s, i===0?'#ffd166':'#ff7a59'); });
}

/* ---------- personagens ---------- */
function personagem(g, P, o){
  const id = bonecoId(), ch = PERSONAGENS[id] || PERSONAGENS.flor;
  const u = escala(P), lin = 'rgba(40,28,24,.55)', c = 0.035*u;
  const at = ativosDe(o), H = cabeca(P, u), h = quadril(P, u);
  const halo = (a,b,w) => { if(at.ossos.has(a+'-'+b)) cap(g, P[a], P[b], w + 0.2*u, 'rgba(255,255,255,.75)'); };
  const parte = (a,b,w,cor,fim) => { const B = fim || P[b]; halo(a,b,w); cap(g, P[a], B, w + 2*c, lin); cap(g, P[a], B, w, cor); };
  const om = mid(P[11],P[12]), qm = mid(h[0],h[1]);
  // atrás do corpo: capa, rabo, cabelo comprido
  if(id === 'maga'){
    const a = estender(P[11],P[12],0.25), b = estender(P[12],P[11],0.25), joel = ok(P,25,0.4) && ok(P,26,0.4) ? mid(P[25],P[26]) : {x:qm.x, y:qm.y + 0.8*u};
    const baixo = lerp(qm, joel, 0.9), v = {x:(b.x-a.x), y:(b.y-a.y)};
    poligono(g, [a, b, {x:baixo.x + v.x*0.8, y:baixo.y + v.y*0.8}, {x:baixo.x - v.x*0.8, y:baixo.y - v.y*0.8}]); g.fillStyle = '#2b2d6e'; g.fill();
    if(H) local(g, H, r => { g.fillStyle = ch.cabelo; g.beginPath(); g.moveTo(-1.05*r, -0.2*r); g.quadraticCurveTo(-1.4*r, 1.6*r, -0.8*r, 2.6*r); g.lineTo(0.8*r, 2.6*r); g.quadraticCurveTo(1.4*r, 1.6*r, 1.05*r, -0.2*r); g.arc(0, -0.2*r, 1.05*r, 0, Math.PI, true); g.fill(); });
  }
  if(id === 'dino'){
    const lado = (P[12].x < P[11].x) ? -1 : 1, base = qm, ponta = {x:qm.x + lado*1.6*u, y:qm.y + 0.55*u}, meio = {x:qm.x + lado*1.0*u, y:qm.y + 0.15*u};
    g.beginPath(); g.moveTo(base.x, base.y - 0.25*u); g.quadraticCurveTo(meio.x, meio.y - 0.2*u, ponta.x, ponta.y); g.quadraticCurveTo(meio.x, meio.y + 0.25*u, base.x, base.y + 0.25*u); g.closePath();
    g.fillStyle = lin; g.lineWidth = 2*c; g.strokeStyle = lin; g.stroke(); g.fillStyle = ch.pele; g.fill();
    for(let i=1;i<=3;i++){ const p = lerp(base, ponta, i/4); poligono(g, [{x:p.x - 0.1*u, y:p.y - 0.12*u}, {x:p.x + 0.1*u, y:p.y - 0.12*u}, {x:p.x, y:p.y - 0.35*u}]); g.fillStyle = ch.cabelo; g.fill(); }
  }
  // pernas
  [[23,25,27,31],[24,26,28,32]].forEach(([q,j,t,pe]) => {
    if(pernaOk(P,q,j,o)) parte(q, j, 0.36*u, ch.calca);
    if(pernaOk(P,j,t,o)){
      parte(j, t, 0.32*u, ch.canela);
      if(id === 'robo') bola(g, P[j], 0.16*u, '#7d8b96');
      const dir = ok(P,pe,0.4) ? P[pe] : {x:P[t].x, y:P[t].y + 0.15*u};
      cap(g, P[t], lerp(P[t], dir, 1.2), id === 'maga' || id === 'elfo' ? 0.3*u : 0.24*u, ch.sapato);
    }
  });
  // saia / vestido por cima das coxas
  if(ch.vestido){
    const joel = [ok(P,25,0.4) ? P[25] : {x:h[0].x, y:h[0].y + 0.6*u}, ok(P,26,0.4) ? P[26] : {x:h[1].x, y:h[1].y + 0.6*u}];
    const curto = id === 'maga' ? 0.55 : 0.9;
    const ka = estender(lerp(h[0], joel[0], curto), lerp(h[1], joel[1], curto), 0.35), kb = estender(lerp(h[1], joel[1], curto), lerp(h[0], joel[0], curto), 0.35);
    poligono(g, [estender(h[0],h[1],0.15), estender(h[1],h[0],0.15), kb, ka]); g.lineJoin = 'round'; g.lineWidth = 2*c; g.strokeStyle = lin; g.stroke(); g.fillStyle = ch.vestido; g.fill();
  }
  // tronco (camisa)
  const pts = [estender(P[11],P[12],0.1), estender(P[12],P[11],0.1), estender(h[1],h[0],0.12), estender(h[0],h[1],0.12)];
  g.lineJoin = 'round';
  if(at.tronco){ poligono(g, pts); g.lineWidth = 0.42*u; g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke(); }
  poligono(g, pts); g.lineWidth = 0.22*u + 2*c; g.strokeStyle = lin; g.stroke();
  poligono(g, pts); g.fillStyle = ch.camisa; g.fill(); g.lineWidth = 0.22*u; g.strokeStyle = ch.camisa; g.stroke();
  const tc = lerp(om, qm, 0.5);
  if(id === 'robo'){ g.fillStyle = '#7d8b96'; g.fillRect(tc.x-0.28*u, tc.y-0.22*u, 0.56*u, 0.44*u); bola(g, tc, 0.1*u, '#3ddc97'); }
  if(id === 'dino'){ g.fillStyle = '#cdeaa0'; g.beginPath(); g.ellipse(tc.x, tc.y + 0.05*u, 0.32*u, 0.5*u, Math.atan2(qm.x-om.x, qm.y-om.y)*-1, 0, Math.PI*2); g.fill(); }
  if(id === 'elfo'){ cap(g, lerp(h[0], P[11], 0.25), lerp(h[1], P[12], 0.25), 0.12*u, '#5b3a1e'); bola(g, lerp(lerp(h[0], P[11], 0.25), lerp(h[1], P[12], 0.25), 0.5), 0.08*u, '#e9c46a'); }
  if(id === 'vovo_ursa'){ for(let i=0;i<7;i++){ const p = lerp(lerp(P[11], om, 0.5), lerp(P[12], om, 0.5), i/6); bola(g, {x:p.x, y:p.y + 0.18*u + Math.sin(i/6*Math.PI)*0.12*u}, 0.05*u, '#fdfdfd'); } }
  if(id === 'orelhudo'){ bola(g, lerp(P[11], tc, 0.35), 0.07*u, '#e9c46a'); }
  // pescoço e cabeça
  if(H){
    cap(g, om, H.c, id === 'robo' ? 0.14*u : 0.24*u, id === 'robo' ? '#7d8b96' : ch.pele);
    local(g, H, (r, dx) => {
      if(ch.urso){ [-1,1].forEach(sx => { bola(g, {x:sx*0.72*r, y:-0.78*r}, 0.34*r, ch.pele); bola(g, {x:sx*0.72*r, y:-0.78*r}, 0.18*r, '#e7c39b'); }); }
      if(id === 'elfo' || id === 'orelhudo'){ [-1,1].forEach(sx => { poligono(g, [{x:sx*0.85*r, y:-0.2*r}, {x:sx*0.9*r, y:0.25*r}, {x:sx*(id === 'elfo' ? 1.75 : 1.45)*r, y:-0.75*r}]); g.fillStyle = ch.pele; g.fill(); g.lineWidth = Math.max(1, 0.05*r); g.strokeStyle = lin; g.stroke(); }); }
      if(id === 'robo'){
        g.strokeStyle = '#7d8b96'; g.lineWidth = 0.08*r; g.beginPath(); g.moveTo(0,-r); g.lineTo(0,-1.4*r); g.stroke(); bola(g, {x:0,y:-1.45*r}, 0.14*r, '#ff5d5d');
        g.fillStyle = lin; g.fillRect(-1.05*r, -0.95*r, 2.1*r, 1.9*r); g.fillStyle = ch.pele; g.fillRect(-r, -0.9*r, 2*r, 1.8*r);
        g.fillStyle = '#1d2b36'; g.fillRect(-0.78*r+dx*0.5, -0.55*r, 1.56*r, 1.05*r);
        g.fillStyle = '#5ff0ff'; g.fillRect(dx-0.5*r, -0.3*r, 0.28*r, 0.22*r); g.fillRect(dx+0.22*r, -0.3*r, 0.28*r, 0.22*r); g.fillRect(dx-0.3*r, 0.18*r, 0.6*r, 0.08*r);
        return;
      }
      if(id === 'dino'){
        for(let i=-2;i<=2;i++){ const x = i*0.38*r; poligono(g, [{x:x-0.2*r, y:-0.85*r + Math.abs(i)*0.15*r}, {x:x+0.2*r, y:-0.85*r + Math.abs(i)*0.15*r}, {x, y:-1.4*r + Math.abs(i)*0.2*r}]); g.fillStyle = ch.cabelo; g.fill(); }
        bola(g, {x:0,y:0}, r + c, lin); bola(g, {x:0,y:0}, r, ch.pele);
        g.fillStyle = lin; g.beginPath(); g.ellipse(dx*1.6, 0.35*r, 0.85*r + c, 0.52*r + c, 0, 0, Math.PI*2); g.fill();
        g.fillStyle = ch.pele; g.beginPath(); g.ellipse(dx*1.6, 0.35*r, 0.85*r, 0.52*r, 0, 0, Math.PI*2); g.fill();
        bola(g, {x:dx*1.6-0.25*r, y:0.25*r}, 0.06*r, '#2b4a2d'); bola(g, {x:dx*1.6+0.25*r, y:0.25*r}, 0.06*r, '#2b4a2d');
        bola(g, {x:dx-0.38*r, y:-0.3*r}, 0.2*r, '#ffffff'); bola(g, {x:dx+0.38*r, y:-0.3*r}, 0.2*r, '#ffffff');
        bola(g, {x:dx*1.2-0.36*r, y:-0.28*r}, 0.1*r, '#1b1b1b'); bola(g, {x:dx*1.2+0.4*r, y:-0.28*r}, 0.1*r, '#1b1b1b');
        g.beginPath(); g.moveTo(dx*1.6-0.5*r, 0.55*r); g.quadraticCurveTo(dx*1.6, 0.8*r, dx*1.6+0.5*r, 0.55*r); g.lineWidth = Math.max(1.2, 0.06*r); g.strokeStyle = '#2b4a2d'; g.stroke();
        for(let i=-2;i<=2;i++){ poligono(g, [{x:dx*1.6+i*0.17*r-0.06*r, y:0.6*r + Math.abs(i)*-0.03*r}, {x:dx*1.6+i*0.17*r+0.06*r, y:0.6*r + Math.abs(i)*-0.03*r}, {x:dx*1.6+i*0.17*r, y:0.72*r}]); g.fillStyle = '#ffffff'; g.fill(); }
        return;
      }
      bola(g, {x:0,y:0}, r + c, lin); bola(g, {x:0,y:0}, r, ch.pele);
      if(id === 'flor'){
        g.fillStyle = ch.cabelo; g.beginPath(); g.arc(0, 0, r*1.04, Math.PI*1.02, Math.PI*1.98); g.quadraticCurveTo(r*0.4, -r*0.55, 0, -r*0.62); g.quadraticCurveTo(-r*0.4, -r*0.55, -r*1.03, -0.05*r); g.fill();
        bola(g, {x:0, y:-1.08*r}, 0.4*r, ch.cabelo);
      }
      if(id === 'ze'){
        g.fillStyle = ch.cabelo; [-1,1].forEach(sx => { g.beginPath(); g.ellipse(sx*0.9*r, -0.05*r, 0.16*r, 0.34*r, 0, 0, Math.PI*2); g.fill(); });
        g.fillStyle = '#6f6f6f'; g.beginPath(); g.ellipse(dx, 0.24*r, 0.3*r, 0.1*r, 0, 0, Math.PI*2); g.fill();
      }
      if(id === 'elfo'){
        g.fillStyle = ch.cabelo; g.beginPath(); g.arc(0, -0.05*r, 1.03*r, Math.PI*1.0, Math.PI*2.0); g.quadraticCurveTo(0.5*r, -0.35*r, 0, -0.45*r); g.quadraticCurveTo(-0.5*r, -0.35*r, -1.03*r, -0.05*r); g.fill();
        for(let i=-3;i<=3;i++){ const a = Math.PI*1.5 + i*0.32; const p = {x:Math.cos(a)*1.0*r, y:Math.sin(a)*1.0*r - 0.05*r};
          g.save(); g.translate(p.x, p.y); g.rotate(a + Math.PI/2); g.fillStyle = i % 2 ? '#4f9a45' : '#6cc04a'; g.beginPath(); g.ellipse(0, -0.12*r, 0.12*r, 0.26*r, 0, 0, Math.PI*2); g.fill(); g.restore(); }
      }
      if(id === 'orelhudo'){
        g.fillStyle = ch.cabelo; g.beginPath(); g.arc(0, -0.02*r, 1.04*r, Math.PI*1.0, Math.PI*2.0); g.lineTo(1.04*r, -0.3*r); g.lineTo(-1.04*r, -0.3*r); g.closePath(); g.fill();
        g.fillRect(-1.04*r, -0.32*r, 2.08*r, 0.12*r);
        g.strokeStyle = '#151515'; g.lineWidth = Math.max(1.2, 0.07*r); [-1,1].forEach(sx => { g.beginPath(); g.moveTo(dx+sx*0.18*r, -0.12*r); g.lineTo(dx+sx*0.52*r, -0.3*r); g.stroke(); });
      }
      if(ch.urso){ g.fillStyle = '#e7c39b'; g.beginPath(); g.ellipse(dx, 0.32*r, 0.42*r, 0.3*r, 0, 0, Math.PI*2); g.fill(); g.fillStyle = '#3a2416'; g.beginPath(); g.ellipse(dx, 0.2*r, 0.13*r, 0.09*r, 0, 0, Math.PI*2); g.fill(); }
      if(id === 'vovo_ursa'){ bola(g, {x:0.55*r, y:-0.95*r}, 0.22*r, '#e8e8f0'); }
      if(id === 'maga'){
        [-1,1].forEach(sx => { const e = {x:dx+sx*0.36*r, y:-0.02*r}; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(e.x, e.y, 0.2*r, 0.26*r, 0, 0, Math.PI*2); g.fill();
          g.fillStyle = '#3a7bd5'; g.beginPath(); g.ellipse(e.x, e.y + 0.03*r, 0.15*r, 0.21*r, 0, 0, Math.PI*2); g.fill(); bola(g, {x:e.x - 0.05*r, y:e.y - 0.07*r}, 0.06*r, '#ffffff'); });
        bola(g, {x:dx-0.55*r, y:0.28*r}, 0.1*r, '#ffb3c1'); bola(g, {x:dx+0.55*r, y:0.28*r}, 0.1*r, '#ffb3c1');
        g.fillStyle = ch.cabelo; g.beginPath(); g.arc(0, -0.05*r, 1.05*r, Math.PI*1.0, Math.PI*2.0); g.lineTo(0.7*r, -0.25*r); g.lineTo(0.35*r, -0.5*r); g.lineTo(0.05*r, -0.22*r); g.lineTo(-0.3*r, -0.5*r); g.lineTo(-0.65*r, -0.25*r); g.closePath(); g.fill();
        g.fillStyle = '#2b2d6e'; g.beginPath(); g.ellipse(0, -0.8*r, 1.5*r, 0.28*r, 0, 0, Math.PI*2); g.fill();
        g.beginPath(); g.moveTo(-0.8*r, -0.85*r); g.quadraticCurveTo(-0.2*r, -1.4*r, 0.5*r, -2.3*r); g.quadraticCurveTo(0.45*r, -1.4*r, 0.8*r, -0.85*r); g.closePath(); g.fill();
        g.fillStyle = '#ffd23f'; poligono(g, Array.from({length:10}, (_,i) => { const a = i*Math.PI/5 - Math.PI/2, rr = i%2 ? 0.08*r : 0.18*r; return {x:0.1*r + Math.cos(a)*rr, y:-1.25*r + Math.sin(a)*rr}; })); g.fill();
      } else {
        bola(g, {x:dx-0.34*r, y:-0.08*r}, 0.1*r, '#2b2b2b'); bola(g, {x:dx+0.34*r, y:-0.08*r}, 0.1*r, '#2b2b2b');
      }
      if(id === 'flor' || id === 'vovo_ursa'){ g.strokeStyle = '#4a3b5c'; g.lineWidth = Math.max(1.2, 0.06*r); [-1,1].forEach(sx => { g.beginPath(); g.arc(dx+sx*0.34*r, -0.08*r, 0.22*r, 0, Math.PI*2); g.stroke(); }); g.beginPath(); g.moveTo(dx-0.12*r,-0.08*r); g.lineTo(dx+0.12*r,-0.08*r); g.stroke(); }
      const yb = ch.urso ? 0.42*r : 0.4*r;
      g.beginPath(); g.moveTo(dx-0.2*r, yb); g.quadraticCurveTo(dx, yb + 0.16*r, dx+0.2*r, yb);
      g.lineWidth = Math.max(1.2, 0.06*r); g.lineCap = 'round'; g.strokeStyle = '#5a2a2a'; g.stroke();
    });
    if(at.cabeca) local(g, H, r => { g.beginPath(); g.arc(0, 0, r*1.25, 0, Math.PI*2); g.lineWidth = 0.1*r; g.strokeStyle = 'rgba(255,255,255,.8)'; g.stroke(); });
  }
  // braços
  [[11,13,15,19],[12,14,16,20]].forEach(([o1,e,p,d], lado) => {
    const manga = id === 'robo' ? ch.pele : id === 'dino' ? ch.pele : ch.camisa;
    if(ok(P,o1,0.4) && ok(P,e,0.4)) parte(o1, e, 0.3*u, manga);
    if(ok(P,e,0.4) && ok(P,p,0.4)){
      parte(e, p, 0.22*u, id === 'elfo' ? '#6a8f3a' : ch.pele);
      if(id === 'robo') bola(g, P[e], 0.15*u, '#7d8b96');
      const m = maoCentro(P,p,d); bola(g, m, 0.15*u + c, lin); bola(g, m, 0.15*u, id === 'robo' ? '#7d8b96' : ch.pele);
      if(id === 'maga' && lado === 1){
        const dir = {x:m.x - P[e].x, y:m.y - P[e].y}, L = Math.hypot(dir.x, dir.y) || 1, ponta = {x:m.x + dir.x/L*0.7*u, y:m.y + dir.y/L*0.7*u};
        cap(g, m, ponta, 0.06*u, '#6b4226');
        g.fillStyle = '#ffd23f'; poligono(g, Array.from({length:10}, (_,i) => { const a = i*Math.PI/5 - Math.PI/2, rr = i%2 ? 0.07*u : 0.17*u; return {x:ponta.x + Math.cos(a)*rr, y:ponta.y + Math.sin(a)*rr}; })); g.fill();
      }
      if(id === 'dino'){ for(let i=-1;i<=1;i++) bola(g, {x:m.x + i*0.08*u, y:m.y + 0.12*u}, 0.035*u, '#ffffff'); }
    }
  });
}

/* ---------- fundos (desenhados uma vez e guardados) ---------- */
function gradV(g, H, cores){ const gr = g.createLinearGradient(0,0,0,H); cores.forEach(([p,c]) => gr.addColorStop(p,c)); return gr; }
function aleatorio(semente){ let s = semente; return () => (s = (s*9301 + 49297) % 233280) / 233280; }
function fundoPalco(g, W, H, azul){
  g.fillStyle = gradV(g, H, azul ? [[0,'#08243d'],[1,'#17557d']] : [[0,'#170b36'],[1,'#4a1f8c']]); g.fillRect(0,0,W,H);
  [[0.2,'#ffffff'],[0.8,'#ffffff'],[0.5,azul ? '#7fe7ff' : '#ffd23f']].forEach(([x,c]) => {
    const gr = g.createRadialGradient(W*x, 0, 0, W*x, 0, H*0.9); gr.addColorStop(0, c + '33'); gr.addColorStop(1, c + '00');
    g.fillStyle = gr; g.beginPath(); g.moveTo(W*x - W*0.04, 0); g.lineTo(W*x + W*0.04, 0); g.lineTo(W*x + W*0.32, H); g.lineTo(W*x - W*0.32, H); g.closePath(); g.fill();
  });
  g.fillStyle = azul ? '#1f6f9e' : '#6d3fc4'; g.beginPath(); g.ellipse(W/2, H*0.97, W*0.62, H*0.13, 0, 0, Math.PI*2); g.fill();
  g.strokeStyle = azul ? '#7fe7ff55' : '#ffd23f55'; g.lineWidth = Math.max(2, W*0.006); g.stroke();
  const rnd = aleatorio(7);
  for(let i=0;i<40;i++){ bola(g, {x:rnd()*W, y:rnd()*H*0.75}, Math.max(1, W*0.003*(0.5+rnd())), ['#ffd23f','#ff5d8f','#19c3b9','#ffffff'][i%4] + '99'); }
}
function fundoJardim(g, W, H, suave){
  g.fillStyle = gradV(g, H, suave ? [[0,'#cfe9f7'],[0.6,'#eef7fb']] : [[0,'#8fd3ff'],[0.6,'#d8f1ff']]); g.fillRect(0,0,W,H);
  bola(g, {x:W*0.8, y:H*0.12}, Math.min(W,H)*0.07, suave ? '#ffe9a8' : '#ffd25a');
  g.fillStyle = suave ? '#bfe0b8' : '#9bd48f'; g.beginPath(); g.ellipse(W*0.2, H*0.78, W*0.7, H*0.2, 0, 0, Math.PI*2); g.fill();
  g.fillStyle = suave ? '#a8d5a2' : '#7cc46e'; g.beginPath(); g.ellipse(W*0.85, H*0.82, W*0.7, H*0.2, 0, 0, Math.PI*2); g.fill();
  g.fillStyle = suave ? '#94c98d' : '#5fae54'; g.fillRect(0, H*0.86, W, H*0.14);
  const rnd = aleatorio(3);
  for(let i=0;i<26;i++){ const p = {x:rnd()*W, y:H*(0.84 + rnd()*0.15)}; bola(g, p, W*0.012, ['#ff8fb1','#ffd25a','#ffffff','#c99cff'][i%4]); bola(g, p, W*0.004, '#ffb300'); }
}
function fundoFloresta(g, W, H){
  g.fillStyle = gradV(g, H, [[0,'#9fd3a6'],[0.55,'#e2f3d6']]); g.fillRect(0,0,W,H);
  const rnd = aleatorio(11), q = Math.max(6, Math.round(Math.min(W,H)*0.03));
  for(let i=0;i<9;i++){ const x = (i/8)*W + (rnd()-0.5)*W*0.08, hgt = H*(0.25 + rnd()*0.15), base = H*0.7;
    g.fillStyle = '#7fb48a'; for(let k=0;k<5;k++){ const lw = (5-k)*q*1.6; g.fillRect(x - lw/2, base - hgt + k*hgt/5 - hgt*0.1, lw, hgt/5 + 1); } }
  for(let i=0;i<6;i++){
    const x = (i + 0.5)/6*W + (rnd()-0.5)*W*0.06, base = H*0.8, tronco = H*(0.14 + rnd()*0.06);
    g.fillStyle = '#6b4a2b'; g.fillRect(x - q*0.9, base - tronco, q*1.8, tronco);
    const cores = ['#2f6b34','#3f7d3a','#4f9a45'];
    for(let k=0;k<4;k++){ const lw = (4-k)*q*2.3, y = base - tronco - (k+1)*q*1.8; for(let bx = x - lw/2; bx < x + lw/2 - 1; bx += q){ g.fillStyle = cores[(k + Math.floor(bx/q)) % 3]; g.fillRect(bx, y, q+0.5, q*1.8+0.5); } }
  }
  g.fillStyle = '#4e8a3a'; g.fillRect(0, H*0.8, W, H*0.2);
  for(let i=0;i<40;i++){ g.fillStyle = i%2 ? '#62a84a' : '#447d33'; g.fillRect(rnd()*W, H*(0.8 + rnd()*0.19), q, q*0.6); }
  for(let i=0;i<5;i++){ const p = {x:rnd()*W, y:H*(0.86 + rnd()*0.1)}; g.fillStyle = '#f2e8cf'; g.fillRect(p.x - q*0.3, p.y, q*0.6, q); g.fillStyle = '#d64545'; g.fillRect(p.x - q*0.9, p.y - q*0.6, q*1.8, q*0.7); g.fillStyle = '#ffffff'; g.fillRect(p.x - q*0.4, p.y - q*0.45, q*0.3, q*0.25); }
}
function fundoEspaco(g, W, H){
  g.fillStyle = gradV(g, H, [[0,'#030314'],[1,'#17174a']]); g.fillRect(0,0,W,H);
  [[0.25,0.3,'#7b2ff7'],[0.8,0.6,'#00b4c8'],[0.5,0.15,'#e040fb']].forEach(([x,y,c]) => { const gr = g.createRadialGradient(W*x, H*y, 0, W*x, H*y, Math.max(W,H)*0.4); gr.addColorStop(0, c + '30'); gr.addColorStop(1, c + '00'); g.fillStyle = gr; g.fillRect(0,0,W,H); });
  const rnd = aleatorio(5);
  for(let i=0;i<160;i++) bola(g, {x:rnd()*W, y:rnd()*H}, Math.max(0.6, W*0.0022*rnd()), rnd() > 0.85 ? '#ffe9a8' : '#ffffff');
  const pr = Math.min(W,H)*0.26, pc = {x:W*0.12, y:H*0.9};
  const gp = g.createRadialGradient(pc.x - pr*0.3, pc.y - pr*0.3, pr*0.1, pc.x, pc.y, pr); gp.addColorStop(0, '#f6c27a'); gp.addColorStop(1, '#a8541f');
  g.fillStyle = gp; bola(g, pc, pr, gp);
  g.save(); g.translate(pc.x, pc.y); g.rotate(-0.35); g.strokeStyle = '#f5d6a0aa'; g.lineWidth = Math.max(3, pr*0.08); g.beginPath(); g.ellipse(0, 0, pr*1.6, pr*0.35, 0, Math.PI*1.05, Math.PI*1.95); g.stroke(); g.restore();
  const mr = Math.min(W,H)*0.05, mc = {x:W*0.85, y:H*0.12}; bola(g, mc, mr, '#cfd8e3'); bola(g, {x:mc.x - mr*0.3, y:mc.y - mr*0.2}, mr*0.22, '#aab6c4'); bola(g, {x:mc.x + mr*0.35, y:mc.y + mr*0.25}, mr*0.15, '#aab6c4');
}
function fundoPraia(g, W, H){
  g.fillStyle = gradV(g, H, [[0,'#7fcaff'],[0.55,'#d8f1ff']]); g.fillRect(0,0,W,H);
  bola(g, {x:W*0.2, y:H*0.13}, Math.min(W,H)*0.07, '#ffd25a');
  g.fillStyle = '#2f8fd1'; g.fillRect(0, H*0.6, W, H*0.16);
  g.strokeStyle = '#bfe6ff'; g.lineWidth = Math.max(2, W*0.004);
  for(let y=0; y<3; y++){ g.beginPath(); for(let x=0; x<=W; x+=W/12){ const yy = H*(0.64 + y*0.04) + Math.sin(x/W*12)*H*0.006; x ? g.lineTo(x,yy) : g.moveTo(x,yy); } g.stroke(); }
  g.fillStyle = '#f2d59b'; g.fillRect(0, H*0.76, W, H*0.24);
  for(let i=0;i<30;i++) bola(g, {x:(i*97)%W, y:H*(0.8 + ((i*37)%19)/100)}, W*0.004, '#e0b56a');
}
function fundoSala(g, W, H){
  g.fillStyle = '#f3e3c9'; g.fillRect(0,0,W,H);
  g.fillStyle = '#ead3b0'; for(let x=0; x<W; x+=W/10) g.fillRect(x, 0, W/40, H*0.72);
  g.fillStyle = '#ffffff'; g.fillRect(W*0.08, H*0.12, W*0.3, H*0.24); g.fillStyle = '#9fd8f5'; g.fillRect(W*0.1, H*0.135, W*0.26, H*0.21);
  g.fillStyle = '#ffffff'; g.fillRect(W*0.225, H*0.135, W*0.01, H*0.21);
  g.fillStyle = '#7a5c3e'; g.fillRect(W*0.68, H*0.16, W*0.22, H*0.15); g.fillStyle = '#f7b267'; g.fillRect(W*0.7, H*0.175, W*0.18, H*0.12);
  bola(g, {x:W*0.79, y:H*0.235}, W*0.035, '#f25c54');
  g.fillStyle = '#c79a6a'; g.fillRect(0, H*0.72, W, H*0.28);
  g.strokeStyle = '#b5885a'; g.lineWidth = Math.max(1, W*0.003); for(let y=H*0.76; y<H; y+=H*0.05){ g.beginPath(); g.moveTo(0,y); g.lineTo(W,y); g.stroke(); }
  g.fillStyle = '#b9643f'; g.fillRect(W*0.86, H*0.62, W*0.1, H*0.12);
  [[0.91,0.55,0.07],[0.87,0.5,0.05],[0.95,0.5,0.05]].forEach(([x,y,r]) => bola(g, {x:W*x, y:H*y}, W*r, '#4f9a4a'));
}
function fundoVinheta(g, W, H){
  const gr = g.createRadialGradient(W/2, H*0.5, Math.min(W,H)*0.3, W/2, H*0.5, Math.max(W,H)*0.75);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = gr; g.fillRect(0,0,W,H);
}
function fundoGuardado(nome, W, H, fn){
  const chave = nome + W + 'x' + H;
  if(!st.cache[chave]){ st.cache = {[chave]: novoCanvas(W,H)}; fn(st.cache[chave].getContext('2d'), W, H); }
  return st.cache[chave];
}
function nuvens(g, W, H, t){
  [[0.15,0.18],[0.55,0.1],[0.9,0.25]].forEach(([x,y],i) => {
    const cx = ((x*W + t*0.006*W/100*(1+i*0.3)) % (W*1.3)) - W*0.15, cy = y*H, r = Math.min(W,H)*0.045;
    [[0,0,1],[r*0.9,r*0.15,0.8],[-r*0.9,r*0.2,0.75]].forEach(([dx,dy,k]) => bola(g, {x:cx+dx, y:cy+dy}, r*k, 'rgba(255,255,255,.85)'));
  });
}
function pintarFundo(g, o){
  const W = o.W, H = o.H, t = o.t || 0, F = fundoInfo().id;
  const usa = (nome, fn) => g.drawImage(fundoGuardado(nome, W, H, fn), 0, 0);
  if(F === 'liso'){ g.fillStyle = coresBoneco().fundo; g.fillRect(0,0,W,H); return; }
  if(F === 'palco') return usa('palco', (k,w,h) => fundoPalco(k,w,h,false));
  if(F === 'palco_azul') return usa('palcoAzul', (k,w,h) => fundoPalco(k,w,h,true));
  if(F === 'jardim'){ usa('jardim', (k,w,h) => fundoJardim(k,w,h,false)); return nuvens(g, W, H, t); }
  if(F === 'jardim_suave'){ usa('jardimS', (k,w,h) => fundoJardim(k,w,h,true)); return nuvens(g, W, H, t); }
  if(F === 'floresta'){
    usa('floresta', fundoFloresta);
    for(let i=0;i<10;i++){ const a = t/1500 + i*1.7, p = {x:W*(0.08 + 0.09*i) + Math.sin(a)*W*0.02, y:H*(0.55 + 0.2*Math.sin(i*2.3)) + Math.cos(a*0.8)*H*0.02};
      g.globalAlpha = 0.35 + 0.35*Math.sin(a*2)**2; bola(g, p, Math.min(W,H)*0.006, '#fff7a8'); }
    g.globalAlpha = 1; return;
  }
  if(F === 'espaco'){
    usa('espaco', fundoEspaco);
    const rnd = aleatorio(17);
    for(let i=0;i<14;i++){ const p = {x:rnd()*W, y:rnd()*H}; g.globalAlpha = 0.3 + 0.7*Math.abs(Math.sin(t/900 + i)); bola(g, p, Math.min(W,H)*0.004, '#ffffff'); }
    g.globalAlpha = 1; return;
  }
  if(F === 'praia') return usa('praia', fundoPraia);
  if(F === 'sala') return usa('sala', fundoSala);
}
function chaoPista(g, o){
  const W = o.W, H = o.H, t = (o.t || 0)/1000, y0 = H*0.8;
  g.save(); g.globalAlpha = 0.45; g.lineWidth = Math.max(2, W*0.004);
  for(let i=-6; i<=6; i++){ const hue = (200 + i*25 + t*12) % 360; g.strokeStyle = `hsl(${hue} 100% 60%)`; g.beginPath(); g.moveTo(W/2 + i*W*0.05, y0); g.lineTo(W/2 + i*W*0.22, H); g.stroke(); }
  for(let j=0; j<5; j++){ const y = y0 + (H-y0)*Math.pow(j/4, 1.6); g.strokeStyle = `hsl(${(300 + t*12 + j*20) % 360} 100% 60%)`; g.beginPath(); g.moveTo(0,y); g.lineTo(W,y); g.stroke(); }
  g.restore();
}

/* ---------- recorte do corpo (segmentação do MediaPipe, opcional) ---------- */
function mascaraParaCanvas(m){
  if(!m || st.falhaMascara) return null;
  try{
    const mw = m.width, mh = m.height, d = m.getAsFloat32Array();
    const passo = Math.max(1, Math.round(mw/200)), w = Math.floor(mw/passo), h = Math.floor(mh/passo);
    if(!st.mc || st.mc.width !== w || st.mc.height !== h){ st.mc = novoCanvas(w,h); st.mg = st.mc.getContext('2d'); st.mi = st.mg.createImageData(w,h); }
    const px = st.mi.data;
    for(let y=0; y<h; y++){ const lin = y*passo*mw; for(let x=0; x<w; x++){ const v = d[lin + x*passo], i = (y*w + x)*4;
      px[i] = px[i+1] = px[i+2] = 255; px[i+3] = v < 0.25 ? 0 : v > 0.75 ? 255 : (v - 0.25)*510; } }
    st.mg.putImageData(st.mi, 0, 0);
    return st.mc;
  }catch(e){ st.falhaMascara = true; console.warn('recorte indisponível', e); return null; }
}
function silhuetaReal(g, mc, o, cor, contorno){
  if(!st.sc || st.sc.width !== mc.width || st.sc.height !== mc.height){ st.sc = novoCanvas(mc.width, mc.height); st.sg = st.sc.getContext('2d'); }
  const sg = st.sg; sg.globalCompositeOperation = 'source-over'; sg.clearRect(0,0,mc.width,mc.height); sg.drawImage(mc,0,0);
  sg.globalCompositeOperation = 'source-in'; sg.fillStyle = cor; sg.fillRect(0,0,mc.width,mc.height);
  g.imageSmoothingEnabled = true; g.save(); g.shadowColor = contorno; g.shadowBlur = Math.max(o.W,o.H)*0.012;
  g.drawImage(st.sc, 0, 0, o.W, o.H); g.restore(); g.drawImage(st.sc, 0, 0, o.W, o.H);
}
function pessoaNitida(g, mc, o){
  if(!video || video.readyState < 2) return;
  if(!st.pc || st.pc.width !== o.W || st.pc.height !== o.H){ st.pc = novoCanvas(o.W, o.H); st.pg = st.pc.getContext('2d'); }
  const pg = st.pg; pg.globalCompositeOperation = 'source-over'; pg.clearRect(0,0,o.W,o.H); pg.drawImage(video, 0, 0, o.W, o.H);
  pg.globalCompositeOperation = 'destination-in'; pg.imageSmoothingEnabled = true; pg.drawImage(mc, 0, 0, o.W, o.H);
  g.drawImage(st.pc, 0, 0);
}

/* ---------- parte do quadro que aparece na tela (object-fit: cover corta) ---------- */
function areaVisivel(o){
  const r = palco && palco.getBoundingClientRect ? palco.getBoundingClientRect() : null;
  if(!r || !r.width || !r.height || o.previa) return {x:0, y:0, w:o.W, h:o.H};
  const aT = r.width/r.height, aC = o.W/o.H;
  if(aC > aT){ const w = o.H*aT; return {x:(o.W-w)/2, y:0, w, h:o.H}; }
  const h = o.W/aT; return {x:0, y:(o.H-h)/2, w:o.W, h};
}
/* ---------- boneco grande no centro (zoom suave) ---------- */
function calcularZoom(P, o){
  if(!(ok(P,11,0.4) || ok(P,12,0.4))) return;
  const sw = escala(P), om = mid(P[11],P[12]);
  const qm = mid(...quadril(P, sw));
  const t = Math.max(dist(om,qm), sw*0.8);
  const bracos = [];
  if(ok(P,13) && ok(P,15)) bracos.push(dist(P[11],P[13]) + dist(P[13],P[15]));
  if(ok(P,14) && ok(P,16)) bracos.push(dist(P[12],P[14]) + dist(P[14],P[16]));
  const b = bracos.length ? Math.max(...bracos) : sw*1.2;
  st.braco = st.braco == null ? b : st.braco + (b - st.braco)*0.05;
  const br = Math.max(st.braco, sw*1.0);
  let x0 = om.x - sw/2 - br*1.1 - 0.25*sw, x1 = om.x + sw/2 + br*1.1 + 0.25*sw, y0 = om.y - br - 0.15*t, y1 = qm.y + 0.25*t;
  if(o.ex && o.ex.tipo === 'alvos'){ x0 = Math.min(x0, om.x - 2.8*sw); x1 = Math.max(x1, om.x + 2.8*sw); y0 = Math.min(y0, om.y - 2.9*sw); }
  // tudo o que está sendo desenhado (de lado, deitado ou em pé) precisa caber
  [0,11,12,13,14,15,16,23,24].forEach(i => { if(ok(P,i,0.5)){ x0 = Math.min(x0, P[i].x - 0.35*sw); x1 = Math.max(x1, P[i].x + 0.35*sw); y0 = Math.min(y0, P[i].y - 0.6*sw); y1 = Math.max(y1, P[i].y + 0.3*sw); } });
  [[23,25],[25,27],[24,26],[26,28]].forEach(([a,bb]) => { if(pernaOk(P,a,bb,o)) for(const i of [a,bb]){ x0 = Math.min(x0, P[i].x - 0.3*sw); x1 = Math.max(x1, P[i].x + 0.3*sw); y1 = Math.max(y1, P[i].y + 0.2*t); } });
  const A = o.area || areaVisivel(o); st.area = A;
  const k = clamp(Math.min(0.94*A.w/(x1-x0), 0.78*A.h/(y1-y0)), 0.4, 2.4), cx = (x0+x1)/2, cy = (y0+y1)/2;
  if(st.cx == null){ st.k = k; st.cx = cx; st.cy = cy; }
  else { const a = 0.06; st.k += (k - st.k)*a; st.cx += (cx - st.cx)*a; st.cy += (cy - st.cy)*a; }
}
function aplicarZoom(g, o){ const A = st.area || {x:0,y:0,w:o.W,h:o.H}; g.setTransform(st.k, 0, 0, st.k, A.x + A.w/2 - st.k*st.cx, A.y + 0.56*A.h - st.k*st.cy); }

/* ---------- pose de demonstração (prévia e boneco fantasma) ---------- */
function poseDemo(W, H, t){
  const u = Math.min(W*0.3, H*0.2), cx = W/2, sy = H*0.42 + Math.sin(t/1700)*0.01*H, sway = Math.sin(t/2300)*0.05*u;
  const ciclo = Math.floor(t/3000), fase = (t % 3000)/3000, ele = 0.5 - 0.5*Math.cos(fase*Math.PI*2);
  const ladoE = ciclo % 2 === 0, giro = Math.sin(t/2100)*0.22;
  const P = Array.from({length:33}, () => ({x:cx, y:sy, v:0.99}));
  const S = (i, x, y) => { P[i] = {x, y, v:0.99}; };
  // lado esquerdo da pessoa fica à direita na imagem da câmera (o espelho da tela inverte)
  S(0, cx + sway + giro*u*0.35, sy - 0.62*u);
  S(7, cx + sway + 0.27*u, sy - 0.66*u); S(8, cx + sway - 0.27*u, sy - 0.66*u);
  S(2, cx + sway + 0.12*u + giro*u*0.3, sy - 0.72*u); S(5, cx + sway - 0.12*u + giro*u*0.3, sy - 0.72*u);
  S(9, cx + sway + 0.08*u + giro*u*0.3, sy - 0.5*u); S(10, cx + sway - 0.08*u + giro*u*0.3, sy - 0.5*u);
  S(11, cx + sway + 0.5*u, sy); S(12, cx + sway - 0.5*u, sy);
  [[11,13,15,19,1,ladoE],[12,14,16,20,-1,!ladoE]].forEach(([o1,e,p,d,sx,sobe]) => {
    const th = sobe ? 0.15 + ele*2.75 : 0.15, th2 = th*1.04;
    const E = {x:P[o1].x + sx*Math.sin(th)*0.62*u, y:P[o1].y + Math.cos(th)*0.62*u};
    const W2 = {x:E.x + sx*Math.sin(th2)*0.56*u, y:E.y + Math.cos(th2)*0.56*u};
    S(e, E.x, E.y); S(p, W2.x, W2.y); S(d, W2.x + sx*Math.sin(th2)*0.16*u, W2.y + Math.cos(th2)*0.16*u);
  });
  const hy = sy + 1.15*u;
  S(23, cx + 0.33*u, hy); S(24, cx - 0.33*u, hy);
  S(25, cx + 0.43*u, hy + 0.28*u); S(26, cx - 0.43*u, hy + 0.28*u);
  S(27, cx + 0.41*u, hy + 1.05*u); S(28, cx - 0.41*u, hy + 1.05*u);
  S(31, cx + 0.47*u, hy + 1.15*u); S(32, cx - 0.47*u, hy + 1.15*u);
  return { P, lado: ladoE ? 'L' : 'R' };
}

/* ---------- posição de referência antes de cada exercício ---------- */
// pose em unidades u, com origem no meio dos ombros (de frente) ou no quadril (de lado); lado esquerdo da pessoa em +x
function poseBase(tipo){
  const P = Array.from({length:33}, () => ({x:0, y:0, v:0.99}));
  const S = (i, x, y, v=0.99) => { P[i] = {x, y, v}; };
  const cabecaFrente = (cx, cy) => { S(0,cx,cy-0.62); S(7,cx+0.27,cy-0.66); S(8,cx-0.27,cy-0.66); S(2,cx+0.12,cy-0.72); S(5,cx-0.12,cy-0.72); S(9,cx+0.08,cy-0.5); S(10,cx-0.08,cy-0.5); };
  const lado = pares => pares.forEach(([l,r,x,y]) => { S(l,x,y); S(r,x+0.03,y-0.02,0.3); });
  if(tipo === 'flexao'){       // de lado, braços esticados, corpo reto
    lado([[11,12,0.9,-0.25],[13,14,0.92,0.4],[15,16,0.95,1.02],[19,20,1.05,1.05],[23,24,0,0],[25,26,-0.9,0.3],[27,28,-1.75,0.55],[31,32,-1.85,0.62],[7,8,1.15,-0.5],[2,5,1.3,-0.55],[9,10,1.3,-0.42]]); S(0,1.38,-0.48);
  } else if(tipo === 'prancha'){
    lado([[11,12,0.95,-0.35],[13,14,0.98,0.3],[15,16,1.55,0.32],[19,20,1.68,0.32],[23,24,0,-0.05],[25,26,-0.9,0.18],[27,28,-1.75,0.38],[31,32,-1.85,0.45],[7,8,1.2,-0.55],[2,5,1.35,-0.6],[9,10,1.35,-0.47]]); S(0,1.42,-0.52);
  } else if(tipo === 'abdominal'){    // deitada de costas, joelhos dobrados
    lado([[11,12,1.45,-0.05],[13,14,1.0,-0.1],[15,16,0.55,-0.1],[19,20,0.42,-0.1],[23,24,0,0],[25,26,-0.55,-0.7],[27,28,-1.05,0],[31,32,-1.25,0],[7,8,1.85,-0.12],[2,5,1.95,-0.25],[9,10,2.0,-0.1]]); S(0,2.05,-0.2);
  } else if(tipo === 'agachamento' || tipo === 'em_pe_lado'){
    lado([[11,12,0.02,-1.45],[13,14,0.05,-0.8],[15,16,0.12,-0.2],[19,20,0.15,-0.1],[23,24,0,0],[25,26,0.03,0.85],[27,28,0,1.7],[31,32,0.3,1.75],[7,8,0,-2.05],[2,5,0.15,-2.15],[9,10,0.16,-1.95]]); S(0,0.2,-2.05);
  } else {                      // de frente: sentada, em pé ou posição do cavalo
    cabecaFrente(0, 0);
    S(11,0.5,0); S(12,-0.5,0); S(13,0.6,0.6); S(14,-0.6,0.6); S(15,0.58,1.15); S(16,-0.58,1.15); S(19,0.58,1.3); S(20,-0.58,1.3);
    S(23,0.33,1.3); S(24,-0.33,1.3);
    if(tipo === 'em_pe'){ S(25,0.32,2.15); S(26,-0.32,2.15); S(27,0.32,3.0); S(28,-0.32,3.0); S(31,0.38,3.1); S(32,-0.38,3.1); }
    else if(tipo === 'cavalo'){ S(25,0.95,1.75); S(26,-0.95,1.75); S(27,1.0,2.45); S(28,-1.0,2.45); S(31,1.15,2.5); S(32,-1.15,2.5); }
    else { S(25,0.43,1.58); S(26,-0.43,1.58); S(27,0.41,2.35); S(28,-0.41,2.35); S(31,0.47,2.45); S(32,-0.47,2.45); }
  }
  return P;
}
function tipoReferencia(ex){
  if(!ex) return 'sentada';
  if(['flexao','prancha','abdominal','agachamento'].includes(ex.id)) return ex.id;
  if(ex.id === 'cavalo') return 'cavalo';
  if(ex.id === 'marcha_em_pe' || ex.id === 'em_pe_reta') return 'em_pe';
  return 'sentada';
}
function referencia(g, ex, P, o, certo){
  const tipo = tipoReferencia(ex), lateral = ['flexao','prancha','abdominal','agachamento'].includes(tipo);
  const B = poseBase(tipo), A = o.area || {x:0, y:0, w:o.W, h:o.H};
  let u, ox, oy, esp = 1;
  const temP = P && (ok(P,11,0.4) || ok(P,12,0.4));
  if(temP){
    if(lateral){
      const l = (P[11].v||0) + (P[23].v||0) >= (P[12].v||0) + (P[24].v||0) ? [11,23] : [12,24];
      const o2 = P[l[0]], q = ok(P,l[1],0.4) ? P[l[1]] : {x:o2.x, y:o2.y + escala(P)};
      ox = q.x; oy = q.y; u = Math.max(dist(o2, q), 8)/Math.max(dist(B[11], B[23]), 0.1);
      if((o2.x - q.x)*(B[11].x - B[23].x) < 0) esp = -1;
    } else { const om = mid(P[11],P[12]); ox = om.x; oy = om.y; u = Math.max(dist(P[11],P[12]), escala(P)*0.8); }
  } else {
    u = A.h*(lateral ? 0.11 : 0.13); ox = A.x + A.w/2; oy = A.y + A.h*(lateral ? 0.62 : 0.32);
  }
  const R = B.map(p => ({x:ox + p.x*u*esp, y:oy + p.y*u, v:p.v}));
  // desenha o corpo de referência inteiro numa camada e depois aplica transparência uniforme
  if(!st.rc || st.rc.width !== o.W || st.rc.height !== o.H){ st.rc = novoCanvas(o.W, o.H); st.rg = st.rc.getContext('2d'); }
  const rg = st.rg; rg.setTransform(g.getTransform()); rg.clearRect(-1e5,-1e5,2e5,2e5);
  const salvo = { r:st.r, tilt:st.tilt }; st.r = null;
  const cor = '#ffffff';
  const keep = cfg.visPernas; cfg.visPernas = 'sempre';
  corpoHumano(rg, R, {W:o.W, H:o.H, area:A}, { corE:cor, corD:cor, corTronco:cor, corCabeca:cor, corContorno:null, contorno:0 });
  cfg.visPernas = keep; Object.assign(st, salvo);
  g.save(); g.setTransform(1,0,0,1,0,0);
  g.shadowColor = certo ? '#3ddc97' : '#123a66'; g.shadowBlur = Math.max(o.W,o.H)*0.025; g.globalAlpha = certo ? 0.6 : 0.5;
  g.drawImage(st.rc, 0, 0); g.shadowBlur = 0; g.globalAlpha = certo ? 0.25 : 0.2; g.drawImage(st.rc, 0, 0); g.restore();
}

/* ---------- estilo de cada boneco de linhas ---------- */
function estilo(B){
  const cb = coresBoneco();
  if(B === 'boneco')   return { corE:cb.cor, corD:cb.cor, corTronco:cb.cor, corCabeca:cb.cor, corRosto:cb.fundo, corContorno:null, contorno:0.035, corSeparacao:cb.fundo, corAtivo:cb.destaque, corLado:cb.destaque };
  if(B === 'colorido') return { corE:'#ff5d8f', corD:'#19c3b9', corTronco:'#ffd23f', corCabeca:'#ffd23f', corRosto:'#2a1458', corContorno:'#ffffff', corAtivo:'rgba(255,255,255,.45)' };
  if(B === 'suave')    return { corE:'#7aa7e0', corD:'#e79ab8', corTronco:'#f4c46b', corCabeca:'#f4c46b', corRosto:'#5b4636', corContorno:'#ffffff', corAtivo:'rgba(255,255,255,.6)' };
  if(B === 'neon')     return { neon:true, corE:'#00e5ff', corD:'#ff3df2', corTronco:'#ffe600', corCabeca:'#ffe600' };
  if(B === 'silhueta') return { corE:cb.cor, corD:cb.cor, corTronco:cb.cor, corCabeca:cb.cor, corRosto:null, corContorno:'#ffffff', contorno:0.05, troncoCheio:true, corAtivo:null, corLado:cb.destaque };
  return null;
}
const COR_LADO = { colorido:['#ff5d8f','#19c3b9'], suave:['#7aa7e0','#e79ab8'], neon:['#00e5ff','#ff3df2'] };

function destaque(g, P, o){
  const at = ativosDe(o), sw = escala(P), w = Math.max(espessura()*sw*0.7, 4);
  g.globalAlpha = 0.9;
  for(const chave of at.ossos){ const [a,b] = chave.split('-').map(Number); if(ok(P,a,0.4) && ok(P,b,0.4)){ cap(g, P[a], P[b], w + 6, 'rgba(255,255,255,.9)'); cap(g, P[a], P[b], w, '#3ddc97'); } }
  if(at.tronco && ok(P,23,0.4) && ok(P,24,0.4)){ poligono(g, [P[11],P[12],P[24],P[23]]); g.lineJoin = 'round'; g.lineWidth = w*0.6; g.strokeStyle = '#3ddc97'; g.stroke(); }
  if(at.cabeca){ const H = cabeca(P, sw); if(H){ g.beginPath(); g.arc(H.c.x, H.c.y, H.r*1.15, 0, Math.PI*2); g.lineWidth = w*0.6; g.strokeStyle = '#3ddc97'; g.stroke(); } }
  g.globalAlpha = 1;
}
function desenharBoneco(g, P, o){
  const B = bonecoId();
  if(B === 'pontos') return pontos(g, P, o);
  if(B === 'destaque') return destaque(g, P, o);
  if(PERSONAGENS[B]) return personagem(g, P, o);
  if(B === 'silhueta' && o.mascaraCanvas && !st.camVisivel){
    silhuetaReal(g, o.mascaraCanvas, o, coresBoneco().cor, '#ffffff');
    const ac = acessorios(), u = escala(P), H = cabeca(P, u);
    if(ac.size){ acessoriosRoupa(g, P, o, u, ac, quadril(P, u)); acessoriosCabelo(g, H, ac); acessoriosFrente(g, H, ac); if(ac.has('luvas')) luvas(g, P, u); }
    return;
  }
  const E = estilo(B); if(!E) return;
  if(CORPOS.has(B)) corpoHumano(g, P, o, E); else figura(g, P, o, E);
}

/* ---------- desenho de um quadro ---------- */
function desenharTema(g, P, o, fundoA){
  const F = fundoInfo(), B = bonecoId();
  if(!F.video && fundoA > 0.01){ g.globalAlpha = fundoA; pintarFundo(g, o); g.globalAlpha = 1; }
  if(F.id === 'pista') chaoPista(g, o);
  if(F.id === 'camera_desfocada' && o.mascaraCanvas) pessoaNitida(g, o.mascaraCanvas, o);
  if(F.video && B === 'destaque' && F.id === 'camera') g.drawImage(fundoGuardado('vinheta', o.W, o.H, fundoVinheta), 0, 0);
  const zoom = !F.video && cfg.visAmpliar !== false && !st.camVisivel && P;
  if(zoom){ calcularZoom(P, o); if(st.cx != null) aplicarZoom(g, o); }
  if(o.prep){ /* preparação: só a câmera, sem nada se mexendo por cima */ }
  else if(o.fase === 'pose' || o.fase === 'intro'){ referencia(g, o.ex, P, o, o.fase === 'pose' && o.naPosicao); if(P && o.fase === 'pose'){ g.globalAlpha = 0.75; pontos(g, P, o); g.globalAlpha = 1; } }
  else if(P) desenharBoneco(g, P, o);
  else if(!F.video && !st.camVisivel){
    const d = poseDemo(o.W, o.H, o.t || 0);
    g.save(); g.globalAlpha = 0.25; g.setTransform(1,0,0,1,0,0);
    desenharBoneco(g, d.P, {W:o.W, H:o.H});
    g.restore();
  }
}
function avisosBorda(g, P, o){
  const ids = [0,11,12,15,16,23,24].filter(i => ok(P,i));
  if(!ids.length) return;
  const A = o.area || areaVisivel(o), xs = ids.map(i => P[i].x), larg = A.w*0.07;
  const barra = (x0,y0,x1,y1,rx,ry,rw,rh) => { const gr = g.createLinearGradient(x0,y0,x1,y1); gr.addColorStop(0,'rgba(255,80,80,.6)'); gr.addColorStop(1,'rgba(255,80,80,0)'); g.fillStyle = gr; g.fillRect(rx,ry,rw,rh); };
  const e = A.x, d = A.x + A.w, t = A.y;
  if(Math.min(...xs) < e + A.w*0.04) barra(e,0,e+larg,0, e,0,larg,o.H);
  if(Math.max(...xs) > d - A.w*0.04) barra(d,0,d-larg,0, d-larg,0,larg,o.H);
  if(ok(P,0) && P[0].y < t + A.h*0.04) barra(0,t,0,t+larg, 0,t,o.W,larg);
}
function marcarClasses(){
  const F = fundoInfo(), sem = !F.video && !st.camVisivel, desf = F.id === 'camera_desfocada' && !st.falhaMascara;
  const cls = [sem, F.id === 'pista' || F.id === 'camera_escura', desf].join();
  if(cls !== st.classes && palco){
    palco.classList.toggle('sem-video', sem);
    palco.classList.toggle('video-escuro', F.id === 'pista' || F.id === 'camera_escura');
    palco.classList.toggle('video-desfocado', desf);
    st.classes = cls;
  }
}

/* ---------- configuração antiga (um "tema" só) vira boneco + fundo ---------- */
const DE_TEMA = { atual:['pontos','camera'], boneco:['boneco','liso'], palco:['colorido','palco'], pista:['neon','pista'],
  silhueta:['silhueta','palco_azul'], espelho:['destaque','camera'], jardim:['suave','jardim_suave'] };
function migrar(c){
  if(!c.visBoneco){
    let [b, f] = DE_TEMA[c.tema] || DE_TEMA.atual;
    if(c.tema === 'avatar'){ b = c.visPersonagem in PERSONAGENS ? c.visPersonagem : 'flor'; f = ['jardim','praia','sala'].includes(c.visCenario) ? c.visCenario : 'jardim'; }
    if(c.tema === 'espelho' && c.visRecorte) f = 'camera_desfocada';
    c.visBoneco = b; c.visFundo = f;
  }
  if(!c.visFundo) c.visFundo = 'camera';
  if(!Array.isArray(c.visAcessorios)) c.visAcessorios = [];
  return c;
}

/* ---------- API usada pelo app ---------- */
const Visual = {
  BONECOS, FUNDOS, ACESSORIOS, CORES, FIGURAS, CORPOS, PERSONAGENS,
  migrar,
  referencia(g, ex, P, o, certo){ referencia(g, ex, P, Object.assign({area:areaVisivel(o)}, o), certo); },
  ativo(c){ return !!c && !(((c.visBoneco || 'pontos') === 'pontos') && ((c.visFundo || 'camera') === 'camera')); },
  precisaMascara(c){ return !!c && (c.visFundo === 'camera_desfocada' || (c.visBoneco === 'silhueta' && !!c.visRecorte)); },
  semVideo(c){ const f = FUNDOS.find(x => x.id === c.visFundo); return !!f && !f.video; },
  iniciar(c, palcoEl, telaEl, videoEl){
    cfg = c; palco = palcoEl; tela = telaEl; video = videoEl; zerar();
    tela.classList.toggle('vis-novo', Visual.ativo(cfg));
    st.camVisivel = semVideo() && cfg.visCamInicio !== false;
    st.fundoA = st.camVisivel ? 0 : 1;
    marcarClasses();
  },
  limpar(palcoEl, telaEl){
    (palcoEl || palco)?.classList.remove('sem-video','video-escuro','video-desfocado');
    (telaEl || tela)?.classList.remove('vis-novo');
    st.classes = '';
  },
  // o = { W, H, t (relógio do treino em ms), ex, lado, fase, mascara }
  quadro(g, P, o){
    const agora = performance.now(), dt = Math.min(200, agora - st.ultQuadro); st.ultQuadro = agora;
    st.semPessoa = P ? 0 : st.semPessoa + dt;
    if(semVideo()){
      st.camVisivel = !!o.prep || (cfg.visCamInicio !== false && st.semPessoa > 2500);
      st.fundoA += ((st.camVisivel ? 0 : 1) - st.fundoA)*0.12;
    }
    marcarClasses();
    o.area = areaVisivel(o);
    o.mascaraCanvas = Visual.precisaMascara(cfg) && o.mascara ? mascaraParaCanvas(o.mascara) : null;
    desenharTema(g, P, o, st.fundoA);
    const B = bonecoId(), cores = COR_LADO[B], E = estilo(B), cor = cores ? (o.lado === 'R' ? cores[1] : cores[0]) : (E && E.corLado) || '';
    if(tela && cor !== st.corLado){ tela.style.setProperty('--cor-lado', cor || 'var(--menta)'); st.corLado = cor; }
  },
  fimQuadro(g, P, o){
    g.setTransform(1,0,0,1,0,0); g.globalAlpha = 1; g.shadowBlur = 0;
    if(P) avisosBorda(g, P, o);
  },
  // prévia animada nas Configurações (sem câmera)
  previa(canvasEl, c){
    const g = canvasEl.getContext('2d');
    const salaFalsa = novoCanvas(canvasEl.width, canvasEl.height);
    (k => { const W = salaFalsa.width, H = salaFalsa.height;
      k.fillStyle = '#d9cbb5'; k.fillRect(0,0,W,H); k.fillStyle = '#c4b49b'; k.fillRect(0, H*0.55, W, H*0.45);
      k.fillStyle = '#8f7d68'; k.fillRect(W*0.05, H*0.5, W*0.9, H*0.22); k.fillStyle = '#a8957d'; k.fillRect(W*0.08, H*0.42, W*0.84, H*0.12);
      k.fillStyle = '#e7a85c'; k.fillRect(W*0.62, H*0.12, W*0.22, H*0.14); })(salaFalsa.getContext('2d'));
    const ex = { tipo:'reps', metrica:'elevacao_braco', modo:'alternado' };
    const ini = performance.now();
    const passo = () => {
      if(!canvasEl.isConnected) return;
      if(canvasEl.offsetParent === null){ setTimeout(passo, 500); return; }
      requestAnimationFrame(passo);
      const salvo = cfg; cfg = c;
      const W = canvasEl.width, H = canvasEl.height, t = performance.now() - ini, F = fundoInfo();
      const d = poseDemo(W, H, t), o = { W, H, t: 10000 + t, ex, lado: d.lado, fase:'ativo', previa:true };
      g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,W,H);
      if(F.video){
        if(F.id === 'camera_desfocada'){ g.filter = 'blur(5px)'; g.drawImage(salaFalsa,0,0); g.filter = 'none'; } else g.drawImage(salaFalsa,0,0);
        if(F.id === 'pista' || F.id === 'camera_escura'){ g.fillStyle = 'rgba(0,0,0,.62)'; g.fillRect(0,0,W,H); }
      }
      const guardado = { camVisivel:st.camVisivel, k:st.k, cx:st.cx, cy:st.cy, r:st.r, tilt:st.tilt, braco:st.braco };
      st.camVisivel = false; st.cx = null; st.r = null; st.braco = null;
      desenharTema(g, d.P, o, 1);
      Object.assign(st, guardado);
      g.setTransform(1,0,0,1,0,0);
      cfg = salvo;
    };
    passo();
  }
};
Visual._poseDemo = poseDemo; // pose de demonstração (prévia e testes)
window.Visual = Visual;
})();
