/* ====================================================================
   Movimento — temas visuais do treino (só aparência).
   Este arquivo só DESENHA: lê os 33 pontos do MediaPipe e pinta a tela.
   Não muda detecção, contagem, notas nem dados.
   ==================================================================== */
(function(){
'use strict';

const TEMAS = [
  {id:'atual',    nome:'Como era (câmera e pontos)',     video:true,  desc:'A câmera com os pontos do corpo por cima, como sempre foi.'},
  {id:'boneco',   nome:'Só o boneco (alto contraste)',   video:false, desc:'Não mostra a câmera. Só um boneco grosso num fundo liso, com cores fortes. Bom para quem enxerga pouco.'},
  {id:'palco',    nome:'Boneco no palco',                video:false, desc:'Boneco colorido num palco com luzes. Cada lado do corpo tem uma cor.'},
  {id:'pista',    nome:'Pista de dança',                 video:true,  desc:'A câmera fica escura e o boneco aparece em cores de neon, com o chão iluminado.'},
  {id:'avatar',   nome:'Personagem',                     video:false, desc:'Um personagem desenhado imita os movimentos, num cenário à sua escolha.'},
  {id:'silhueta', nome:'Silhueta',                       video:false, desc:'O corpo vira uma sombra de uma cor só, com contorno, sobre um palco.'},
  {id:'espelho',  nome:'Espelho suave',                  video:true,  desc:'A câmera normal, só com a parte do corpo do exercício destacada. Com "formato real", o fundo fica desfocado.'},
  {id:'jardim',   nome:'Jardim calmo',                   video:false, desc:'Cenário de jardim com cores suaves, para alongar com calma.'}
];
const CORES = {
  amarelo: {nome:'Amarelo no azul-marinho', fundo:'#0b1f3a', cor:'#ffd400', destaque:'#ffffff'},
  branco:  {nome:'Branco no preto',         fundo:'#000000', cor:'#ffffff', destaque:'#ffd400'},
  ciano:   {nome:'Azul-claro no preto',     fundo:'#000000', cor:'#00e5ff', destaque:'#ffd400'},
  laranja: {nome:'Laranja no azul-marinho', fundo:'#0b1f3a', cor:'#ff9d2e', destaque:'#ffffff'},
  preto:   {nome:'Preto no amarelo',        fundo:'#ffd400', cor:'#111111', destaque:'#c4005f'}
};
const PERSONAGENS = {
  flor: {nome:'Dona Flor', pele:'#f1c7a3', camisa:'#c86bb0', calca:'#3b4a6b', sapato:'#5a3e36', cabelo:'#dcdce4'},
  ze:   {nome:'Seu Zé',    pele:'#c98e64', camisa:'#3f9a62', calca:'#c8b48a', sapato:'#3a2a20', cabelo:'#9a9a9a'},
  urso: {nome:'Ursinho',   pele:'#a8703f', camisa:'#ff9f43', calca:'#a8703f', sapato:'#6e4524', cabelo:'#a8703f'},
  robo: {nome:'Robô',      pele:'#b8c4cc', camisa:'#9fb0bb', calca:'#b8c4cc', sapato:'#5f6d78', cabelo:'#7d8b96'}
};
const CENARIOS = { jardim:'Jardim', praia:'Praia', sala:'Sala' };
const ESPESSURA = {1:0.13, 2:0.19, 3:0.26, 4:0.34};
const SEM_VIDEO = new Set(TEMAS.filter(t => !t.video).map(t => t.id));

/* ---------- utilidades ---------- */
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const mid = (a,b) => ({x:(a.x+b.x)/2, y:(a.y+b.y)/2});
const dist = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
const novoCanvas = (w,h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ok = (P,i,m=0.5) => !!(P && P[i] && P[i].v > m);

function cap(g, a, b, w, cor){ g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = cor; g.beginPath(); g.moveTo(a.x,a.y); g.lineTo(b.x,b.y); g.stroke(); }
function bola(g, p, r, cor){ g.beginPath(); g.arc(p.x, p.y, Math.max(r,0.5), 0, Math.PI*2); g.fillStyle = cor; g.fill(); }
function poligono(g, pts){ g.beginPath(); pts.forEach((p,i) => i ? g.lineTo(p.x,p.y) : g.moveTo(p.x,p.y)); g.closePath(); }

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
  if(ex.tipo === 'segurar') return ex.condicao === 'bracos_frente' ? ['bracos'] : ['tronco','cabeca'];
  switch(ex.metrica){
    case 'elevacao_braco': case 'flexao_cotovelo': return ['bracos'];
    case 'elevacao_joelho': case 'extensao_joelho': return ['pernas'];
    case 'inclinacao_tronco': case 'giro_tronco': return ['tronco'];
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

const tema = () => TEMAS.some(t => t.id === cfg.tema) ? cfg.tema : 'atual';
const coresBoneco = () => CORES[cfg.visCores] || CORES.amarelo;
const espessura = () => ESPESSURA[cfg.visEsp] || ESPESSURA[3];

/* ---------- cabeça: tamanho pelas orelhas, inclinação e giro pelo rosto ---------- */
function cabeca(P, sw){
  let c, r;
  if(ok(P,7) && ok(P,8)){ const e = mid(P[7],P[8]); r = clamp(dist(P[7],P[8])*0.62, sw*0.22, sw*0.42); c = {x:e.x, y:e.y - 0.12*r}; }
  else if(ok(P,0,0.3)){ r = sw*0.3; c = {x:P[0].x, y:P[0].y - 0.15*r}; }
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
function rosto(g, H, cor, sorriso=true){
  g.save(); g.translate(H.c.x, H.c.y); g.rotate(H.tilt);
  const dx = H.giro*0.45*H.r, r = H.r;
  bola(g, {x:dx-0.34*r, y:-0.06*r}, 0.11*r, cor); bola(g, {x:dx+0.34*r, y:-0.06*r}, 0.11*r, cor);
  if(sorriso){ g.beginPath(); g.moveTo(dx-0.22*r, 0.33*r); g.quadraticCurveTo(dx, 0.52*r, dx+0.22*r, 0.33*r);
    g.lineWidth = Math.max(1.5, 0.07*r); g.lineCap = 'round'; g.strokeStyle = cor; g.stroke(); }
  g.restore();
}

/* ---------- pernas: sempre / nunca / automático ---------- */
function pernasCruzadas(P){
  return ok(P,27) && ok(P,28) && ok(P,23) && ok(P,24) && Math.sign(P[27].x-P[28].x) !== Math.sign(P[23].x-P[24].x);
}
function pernaOk(P, a, b, o){
  const modo = cfg.visPernas || 'auto';
  if(modo === 'nunca') return false;
  if(modo === 'sempre') return ok(P,a,0.3) && ok(P,b,0.3);
  const A = o.area || {x:0, y:0, w:o.W, h:o.H};
  const dentro = p => p.x > A.x + A.w*0.02 && p.x < A.x + A.w*0.98 && p.y > A.y && p.y < A.y + A.h*0.985;
  return ok(P,a,0.65) && ok(P,b,0.65) && dentro(P[a]) && dentro(P[b]);
}
function maoCentro(P, w, d){ return ok(P,d,0.4) ? {x:P[w].x + (P[d].x-P[w].x)*0.45, y:P[w].y + (P[d].y-P[w].y)*0.45} : P[w]; }

/* ---------- boneco genérico (boneco, palco, jardim, silhueta, pista, espelho) ---------- */
function figura(g, P, o, E){
  const sw = Math.max(dist(P[11],P[12]), 8), s = Math.max(o.W,o.H)/900;
  const w = Math.max(espessura()*sw, 5*s), c = E.contorno != null ? E.contorno*sw : 0.07*sw;
  const at = ativosDe(o), halo = 0.11*sw;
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
  const corE = E.corE, corD = E.corD;
  // pernas (atrás do tronco)
  const cruz = pernasCruzadas(P) && (cfg.visPernas || 'auto') === 'auto';
  [[23,25,corE],[24,26,corD]].forEach(([a,b,cor]) => { if(pernaOk(P,a,b,o)) desenhaOsso(a,b,cor,w*1.15); });
  [[25,27,corE,31],[26,28,corD,32]].forEach(([a,b,cor,pe]) => {
    if(!pernaOk(P,a,b,o)) return;
    desenhaOsso(a, b, cor, w*1.1, cruz ? 0.35 : 1);
    if(!cruz && !E.neon && ok(P,pe,0.5)){ if(c > 0 && E.corContorno) cap(g, P[b], P[pe], w + 2*c, E.corContorno); cap(g, P[b], P[pe], w, cor); }
  });
  // tronco
  const ex = (p, q, k) => ({x:p.x + (p.x-q.x)*k, y:p.y + (p.y-q.y)*k});
  const qOk = ok(P,23,0.4) && ok(P,24,0.4);
  const h23 = qOk ? P[23] : {x:P[11].x, y:P[11].y + 1.3*sw}, h24 = qOk ? P[24] : {x:P[12].x, y:P[12].y + 1.3*sw};
  const k = E.troncoCheio ? 0.12 : 0.04;
  const pts = [ex(P[11],P[12],k), ex(P[12],P[11],k), ex(h24,h23,k*0.6), ex(h23,h24,k*0.6)];
  g.lineJoin = 'round';
  if(E.neon){
    g.shadowColor = E.corTronco; g.shadowBlur = 22*s; poligono(g, pts); g.lineWidth = w*(at.tronco ? 0.9 : 0.6); g.strokeStyle = E.corTronco; g.stroke(); g.shadowBlur = 0;
  } else {
    if(at.tronco && E.corAtivo){ poligono(g, pts); g.lineWidth = w*0.7 + 2*c + 2*halo; g.strokeStyle = E.corAtivo; g.stroke(); }
    if(c > 0 && E.corContorno){ poligono(g, pts); g.lineWidth = w*0.7 + 2*c; g.strokeStyle = E.corContorno; g.stroke(); }
    poligono(g, pts); g.fillStyle = E.corTronco; g.fill(); g.lineWidth = w*0.7; g.strokeStyle = E.corTronco; g.stroke();
  }
  // pescoço e cabeça
  const H = cabeca(P, sw);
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
  // braços (na frente de tudo)
  [[11,13,15,19,corE],[12,14,16,20,corD]].forEach(([o1,e,p,d,cor]) => {
    if(ok(P,o1,0.4) && ok(P,e,0.4)) desenhaOsso(o1, e, cor, w);
    if(ok(P,e,0.4) && ok(P,p,0.4)){
      desenhaOsso(e, p, cor, w*0.92);
      if(E.maos !== false && !E.neon){ const m = maoCentro(P,p,d); if(c > 0 && E.corContorno) bola(g, m, w*0.72 + c, E.corContorno); bola(g, m, w*0.72, cor); }
    }
  });
}

/* ---------- personagem ---------- */
function personagem(g, P, o){
  const ch = PERSONAGENS[cfg.visPersonagem] || PERSONAGENS.flor, id = cfg.visPersonagem in PERSONAGENS ? cfg.visPersonagem : 'flor';
  const u = Math.max(dist(P[11],P[12]), 8), lin = 'rgba(40,28,24,.55)', c = 0.035*u;
  const at = ativosDe(o), halo = (a,b,w) => { if(at.ossos.has(a+'-'+b)) cap(g, P[a], P[b], w + 0.2*u, 'rgba(255,255,255,.75)'); };
  const parte = (a,b,w,cor) => { halo(a,b,w); cap(g, P[a], P[b], w + 2*c, lin); cap(g, P[a], P[b], w, cor); };
  // pernas
  [[23,25,27,31],[24,26,28,32]].forEach(([q,j,t,pe]) => {
    if(pernaOk(P,q,j,o)) parte(q, j, 0.36*u, ch.calca);
    if(pernaOk(P,j,t,o)){
      parte(j, t, 0.32*u, id === 'flor' || id === 'ze' ? ch.calca : ch.pele);
      if(id === 'robo') bola(g, P[j], 0.16*u, '#7d8b96');
      const dir = ok(P,pe,0.4) ? P[pe] : {x:P[t].x, y:P[t].y + 0.15*u};
      cap(g, P[t], {x:P[t].x + (dir.x-P[t].x)*1.2, y:P[t].y + (dir.y-P[t].y)*1.2}, 0.24*u, ch.sapato);
    }
  });
  // tronco (camisa)
  const qOk = ok(P,23,0.4) && ok(P,24,0.4);
  const h23 = qOk ? P[23] : {x:P[11].x, y:P[11].y + 1.3*u}, h24 = qOk ? P[24] : {x:P[12].x, y:P[12].y + 1.3*u};
  const ex = (p, q, k) => ({x:p.x + (p.x-q.x)*k, y:p.y + (p.y-q.y)*k});
  const pts = [ex(P[11],P[12],0.1), ex(P[12],P[11],0.1), ex(h24,h23,0.12), ex(h23,h24,0.12)];
  g.lineJoin = 'round';
  if(at.tronco){ poligono(g, pts); g.lineWidth = 0.42*u; g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke(); }
  poligono(g, pts); g.lineWidth = 0.22*u + 2*c; g.strokeStyle = lin; g.stroke();
  poligono(g, pts); g.fillStyle = ch.camisa; g.fill(); g.lineWidth = 0.22*u; g.strokeStyle = ch.camisa; g.stroke();
  const tc = mid(mid(P[11],P[12]), mid(h23,h24));
  if(id === 'robo'){ g.fillStyle = '#7d8b96'; g.fillRect(tc.x-0.28*u, tc.y-0.22*u, 0.56*u, 0.44*u); bola(g, tc, 0.1*u, '#3ddc97'); }
  if(id === 'flor'){ bola(g, {x:tc.x, y:tc.y-0.25*u}, 0.05*u, '#fff2'); bola(g, {x:tc.x, y:tc.y}, 0.05*u, '#fff3'); }
  // pescoço e cabeça
  const H = cabeca(P, u);
  if(H){
    const om = mid(P[11],P[12]);
    if(id !== 'robo') cap(g, om, H.c, 0.24*u, ch.pele);
    else cap(g, om, H.c, 0.14*u, '#7d8b96');
    g.save(); g.translate(H.c.x, H.c.y); g.rotate(H.tilt);
    const r = H.r, dx = H.giro*0.45*r;
    if(id === 'urso'){ [-1,1].forEach(sx => { bola(g, {x:sx*0.72*r, y:-0.78*r}, 0.34*r, ch.pele); bola(g, {x:sx*0.72*r, y:-0.78*r}, 0.18*r, '#e7c39b'); }); }
    if(id === 'robo'){
      g.strokeStyle = '#7d8b96'; g.lineWidth = 0.08*r; g.beginPath(); g.moveTo(0,-r); g.lineTo(0,-1.4*r); g.stroke(); bola(g, {x:0,y:-1.45*r}, 0.14*r, '#ff5d5d');
      g.fillStyle = lin; g.fillRect(-1.05*r, -0.95*r, 2.1*r, 1.9*r);
      g.fillStyle = ch.pele; g.fillRect(-r, -0.9*r, 2*r, 1.8*r);
      g.fillStyle = '#1d2b36'; g.fillRect(-0.78*r+dx*0.5, -0.55*r, 1.56*r, 1.05*r);
      g.fillStyle = '#5ff0ff'; g.fillRect(dx-0.5*r, -0.3*r, 0.28*r, 0.22*r); g.fillRect(dx+0.22*r, -0.3*r, 0.28*r, 0.22*r);
      g.fillRect(dx-0.3*r, 0.18*r, 0.6*r, 0.08*r);
    } else {
      bola(g, {x:0,y:0}, r + c, lin); bola(g, {x:0,y:0}, r, ch.pele);
      if(id === 'flor'){
        g.fillStyle = ch.cabelo; g.beginPath(); g.arc(0, 0, r*1.04, Math.PI*1.02, Math.PI*1.98); g.quadraticCurveTo(r*0.4, -r*0.55, 0, -r*0.62); g.quadraticCurveTo(-r*0.4, -r*0.55, -r*1.03, -0.05*r); g.fill();
        bola(g, {x:0, y:-1.08*r}, 0.4*r, ch.cabelo);
      }
      if(id === 'ze'){
        g.fillStyle = ch.cabelo; [-1,1].forEach(sx => { g.beginPath(); g.ellipse(sx*0.9*r, -0.05*r, 0.16*r, 0.34*r, 0, 0, Math.PI*2); g.fill(); });
        g.fillStyle = '#6f6f6f'; g.beginPath(); g.ellipse(dx, 0.24*r, 0.3*r, 0.1*r, 0, 0, Math.PI*2); g.fill();
      }
      if(id === 'urso'){ g.fillStyle = '#e7c39b'; g.beginPath(); g.ellipse(dx, 0.32*r, 0.42*r, 0.3*r, 0, 0, Math.PI*2); g.fill(); g.fillStyle = '#3a2416'; g.beginPath(); g.ellipse(dx, 0.2*r, 0.13*r, 0.09*r, 0, 0, Math.PI*2); g.fill(); }
      bola(g, {x:dx-0.34*r, y:-0.08*r}, 0.1*r, '#2b2b2b'); bola(g, {x:dx+0.34*r, y:-0.08*r}, 0.1*r, '#2b2b2b');
      if(id === 'flor'){ g.strokeStyle = '#4a3b5c'; g.lineWidth = Math.max(1.2, 0.06*r); [-1,1].forEach(sx => { g.beginPath(); g.arc(dx+sx*0.34*r, -0.08*r, 0.22*r, 0, Math.PI*2); g.stroke(); }); g.beginPath(); g.moveTo(dx-0.12*r,-0.08*r); g.lineTo(dx+0.12*r,-0.08*r); g.stroke(); }
      g.beginPath(); g.moveTo(dx-0.2*r, id === 'urso' ? 0.42*r : 0.4*r); g.quadraticCurveTo(dx, 0.56*r, dx+0.2*r, id === 'urso' ? 0.42*r : 0.4*r);
      g.lineWidth = Math.max(1.2, 0.06*r); g.lineCap = 'round'; g.strokeStyle = '#5a2a2a'; g.stroke();
    }
    if(at.cabeca){ g.beginPath(); g.arc(0, 0, r*1.25, 0, Math.PI*2); g.lineWidth = 0.1*r; g.strokeStyle = 'rgba(255,255,255,.8)'; g.stroke(); }
    g.restore();
  }
  // braços
  [[11,13,15,19],[12,14,16,20]].forEach(([o1,e,p,d]) => {
    if(ok(P,o1,0.4) && ok(P,e,0.4)){ parte(o1, e, 0.3*u, id === 'robo' ? ch.pele : ch.camisa); }
    if(ok(P,e,0.4) && ok(P,p,0.4)){
      parte(e, p, 0.22*u, ch.pele);
      if(id === 'robo') bola(g, P[e], 0.15*u, '#7d8b96');
      const m = maoCentro(P,p,d); bola(g, m, 0.15*u + c, lin); bola(g, m, 0.15*u, id === 'robo' ? '#7d8b96' : ch.pele);
    }
  });
}

/* ---------- fundos (desenhados uma vez e guardados) ---------- */
function gradV(g, H, cores){ const gr = g.createLinearGradient(0,0,0,H); cores.forEach(([p,c]) => gr.addColorStop(p,c)); return gr; }
function fundoPalco(g, W, H, azul){
  g.fillStyle = gradV(g, H, azul ? [[0,'#08243d'],[1,'#17557d']] : [[0,'#170b36'],[1,'#4a1f8c']]); g.fillRect(0,0,W,H);
  [[0.2,'#ffffff'],[0.8,'#ffffff'],[0.5,azul ? '#7fe7ff' : '#ffd23f']].forEach(([x,c]) => {
    const gr = g.createRadialGradient(W*x, 0, 0, W*x, 0, H*0.9); gr.addColorStop(0, c + '33'); gr.addColorStop(1, c + '00');
    g.fillStyle = gr; g.beginPath(); g.moveTo(W*x - W*0.04, 0); g.lineTo(W*x + W*0.04, 0); g.lineTo(W*x + W*0.32, H); g.lineTo(W*x - W*0.32, H); g.closePath(); g.fill();
  });
  g.fillStyle = azul ? '#1f6f9e' : '#6d3fc4'; g.beginPath(); g.ellipse(W/2, H*0.97, W*0.62, H*0.13, 0, 0, Math.PI*2); g.fill();
  g.strokeStyle = azul ? '#7fe7ff55' : '#ffd23f55'; g.lineWidth = Math.max(2, W*0.006); g.stroke();
  let sem = 7; const rnd = () => (sem = (sem*9301 + 49297) % 233280) / 233280;
  for(let i=0;i<40;i++){ bola(g, {x:rnd()*W, y:rnd()*H*0.75}, Math.max(1, W*0.003*(0.5+rnd())), ['#ffd23f','#ff5d8f','#19c3b9','#ffffff'][i%4] + '99'); }
}
function fundoJardim(g, W, H, suave){
  g.fillStyle = gradV(g, H, suave ? [[0,'#cfe9f7'],[0.6,'#eef7fb']] : [[0,'#8fd3ff'],[0.6,'#d8f1ff']]); g.fillRect(0,0,W,H);
  bola(g, {x:W*0.8, y:H*0.12}, Math.min(W,H)*0.07, suave ? '#ffe9a8' : '#ffd25a');
  g.fillStyle = suave ? '#bfe0b8' : '#9bd48f'; g.beginPath(); g.ellipse(W*0.2, H*0.78, W*0.7, H*0.2, 0, 0, Math.PI*2); g.fill();
  g.fillStyle = suave ? '#a8d5a2' : '#7cc46e'; g.beginPath(); g.ellipse(W*0.85, H*0.82, W*0.7, H*0.2, 0, 0, Math.PI*2); g.fill();
  g.fillStyle = suave ? '#94c98d' : '#5fae54'; g.fillRect(0, H*0.86, W, H*0.14);
  let sem = 3; const rnd = () => (sem = (sem*9301 + 49297) % 233280) / 233280;
  for(let i=0;i<26;i++){ const p = {x:rnd()*W, y:H*(0.84 + rnd()*0.15)}; bola(g, p, W*0.012, ['#ff8fb1','#ffd25a','#ffffff','#c99cff'][i%4]); bola(g, p, W*0.004, '#ffb300'); }
}
function fundoPraia(g, W, H){
  g.fillStyle = gradV(g, H, [[0,'#7fcaff'],[0.55,'#d8f1ff']]); g.fillRect(0,0,W,H);
  bola(g, {x:W*0.2, y:H*0.13}, Math.min(W,H)*0.07, '#ffd25a');
  g.fillStyle = '#2f8fd1'; g.fillRect(0, H*0.6, W, H*0.16);
  g.strokeStyle = '#bfe6ff'; g.lineWidth = Math.max(2, W*0.004);
  for(let y=0; y<3; y++){ g.beginPath(); for(let x=0; x<=W; x+=W/12){ const yy = H*(0.64 + y*0.04) + Math.sin(x/W*12)*H*0.006; x ? g.lineTo(x,yy) : g.moveTo(x,yy); } g.stroke(); }
  g.fillStyle = '#f2d59b'; g.fillRect(0, H*0.76, W, H*0.24);
  g.fillStyle = '#e8c27e'; for(let i=0;i<30;i++) bola(g, {x:(i*97)%W, y:H*(0.8 + ((i*37)%19)/100)}, W*0.004, '#e0b56a');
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
  g.fillStyle = '#4f9a4a'; [[0.91,0.55,0.07],[0.87,0.5,0.05],[0.95,0.5,0.05]].forEach(([x,y,r]) => bola(g, {x:W*x, y:H*y}, W*r, '#4f9a4a'));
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
function pintarFundo(g, o){
  const W = o.W, H = o.H, t = o.t || 0, T = tema();
  if(T === 'boneco'){ g.fillStyle = coresBoneco().fundo; g.fillRect(0,0,W,H); return; }
  if(T === 'palco') return g.drawImage(fundoGuardado('palco', W, H, (k,w,h) => fundoPalco(k,w,h,false)), 0, 0);
  if(T === 'silhueta') return g.drawImage(fundoGuardado('silh', W, H, (k,w,h) => fundoPalco(k,w,h,true)), 0, 0);
  if(T === 'jardim' || (T === 'avatar' && (cfg.visCenario || 'jardim') === 'jardim')){
    const suave = T === 'jardim';
    g.drawImage(fundoGuardado(suave ? 'jardimS' : 'jardim', W, H, (k,w,h) => fundoJardim(k,w,h,suave)), 0, 0);
    g.fillStyle = 'rgba(255,255,255,.85)';
    [[0.15,0.18],[0.55,0.1],[0.9,0.25]].forEach(([x,y],i) => {
      const cx = ((x*W + t*0.006*W/100*(1+i*0.3)) % (W*1.3)) - W*0.15, cy = y*H, r = Math.min(W,H)*0.045;
      [[0,0,1],[r*0.9,r*0.15,0.8],[-r*0.9,r*0.2,0.75]].forEach(([dx,dy,k]) => bola(g, {x:cx+dx, y:cy+dy}, r*k, 'rgba(255,255,255,.85)'));
    });
    return;
  }
  if(T === 'avatar' && cfg.visCenario === 'praia') return g.drawImage(fundoGuardado('praia', W, H, fundoPraia), 0, 0);
  if(T === 'avatar') return g.drawImage(fundoGuardado('sala', W, H, fundoSala), 0, 0);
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
  if(!(ok(P,11) && ok(P,12))) return;
  const sw = dist(P[11],P[12]), om = mid(P[11],P[12]);
  const qm = ok(P,23,0.4) && ok(P,24,0.4) ? mid(P[23],P[24]) : {x:om.x, y:om.y + 1.3*sw};
  const t = Math.max(dist(om,qm), sw*0.8);
  const bracos = [];
  if(ok(P,13) && ok(P,15)) bracos.push(dist(P[11],P[13]) + dist(P[13],P[15]));
  if(ok(P,14) && ok(P,16)) bracos.push(dist(P[12],P[14]) + dist(P[14],P[16]));
  const b = bracos.length ? Math.max(...bracos) : sw*1.2;
  st.braco = st.braco == null ? b : st.braco + (b - st.braco)*0.05;
  const br = Math.max(st.braco, sw*1.0);
  let x0 = om.x - sw/2 - br*1.1 - 0.25*sw, x1 = om.x + sw/2 + br*1.1 + 0.25*sw, y0 = om.y - br - 0.15*t, y1 = qm.y + 0.25*t;
  if(o.ex && o.ex.tipo === 'alvos'){ x0 = Math.min(x0, om.x - 2.8*sw); x1 = Math.max(x1, om.x + 2.8*sw); y0 = Math.min(y0, om.y - 2.9*sw); }
  [[23,25],[25,27],[24,26],[26,28]].forEach(([a,bb]) => { if(pernaOk(P,a,bb,o)) for(const i of [a,bb]){ x0 = Math.min(x0, P[i].x - 0.2*sw); x1 = Math.max(x1, P[i].x + 0.2*sw); y1 = Math.max(y1, P[i].y + 0.15*t); } });
  const A = o.area || areaVisivel(o); st.area = A;
  const k = clamp(Math.min(0.94*A.w/(x1-x0), 0.78*A.h/(y1-y0)), 0.4, 2.4), cx = (x0+x1)/2, cy = (y0+y1)/2;
  if(st.cx == null){ st.k = k; st.cx = cx; st.cy = cy; }
  else { const a = 0.06; st.k += (k - st.k)*a; st.cx += (cx - st.cx)*a; st.cy += (cy - st.cy)*a; }
}
function aplicarZoom(g, o){ const A = st.area || {x:0,y:0,w:o.W,h:o.H}; g.setTransform(st.k, 0, 0, st.k, A.x + A.w/2 - st.k*st.cx, A.y + 0.56*A.h - st.k*st.cy); }

/* ---------- boneco fantasma quando ninguém aparece ---------- */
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

/* ---------- estilo de cada tema ---------- */
function estilo(T){
  const cb = coresBoneco();
  if(T === 'boneco')   return { corE:cb.cor, corD:cb.cor, corTronco:cb.cor, corCabeca:cb.cor, corRosto:cb.fundo, corContorno:null, contorno:0, corAtivo:cb.destaque, corLado:cb.destaque };
  if(T === 'palco')    return { corE:'#ff5d8f', corD:'#19c3b9', corTronco:'#ffd23f', corCabeca:'#ffd23f', corRosto:'#2a1458', corContorno:'#ffffff', corAtivo:'rgba(255,255,255,.45)', corLado:null };
  if(T === 'jardim')   return { corE:'#7aa7e0', corD:'#e79ab8', corTronco:'#f4c46b', corCabeca:'#f4c46b', corRosto:'#5b4636', corContorno:'#ffffff', corAtivo:'rgba(255,255,255,.6)', corLado:null };
  if(T === 'pista')    return { neon:true, corE:'#00e5ff', corD:'#ff3df2', corTronco:'#ffe600', corCabeca:'#ffe600', corLado:null };
  if(T === 'silhueta') return { corE:cb.cor, corD:cb.cor, corTronco:cb.cor, corCabeca:cb.cor, corRosto:null, corContorno:'#ffffff', contorno:0.05, troncoCheio:true, corAtivo:null, corLado:cb.destaque };
  return null;
}
const COR_LADO = { palco:['#ff5d8f','#19c3b9'], jardim:['#7aa7e0','#e79ab8'], pista:['#00e5ff','#ff3df2'] };

function destaqueEspelho(g, P, o){
  const at = ativosDe(o), sw = Math.max(dist(P[11],P[12]), 8), w = Math.max(espessura()*sw*0.7, 4);
  g.globalAlpha = 0.85;
  for(const chave of at.ossos){ const [a,b] = chave.split('-').map(Number); if(ok(P,a,0.4) && ok(P,b,0.4)){ cap(g, P[a], P[b], w + 6, 'rgba(255,255,255,.9)'); cap(g, P[a], P[b], w, '#3ddc97'); } }
  if(at.tronco && ok(P,23,0.4) && ok(P,24,0.4)){ poligono(g, [P[11],P[12],P[24],P[23]]); g.lineJoin = 'round'; g.lineWidth = w*0.6; g.strokeStyle = '#3ddc97'; g.stroke(); }
  if(at.cabeca){ const H = cabeca(P, sw); if(H){ g.beginPath(); g.arc(H.c.x, H.c.y, H.r*1.15, 0, Math.PI*2); g.lineWidth = w*0.6; g.strokeStyle = '#3ddc97'; g.stroke(); } }
  g.globalAlpha = 1;
}

/* ---------- desenho de um quadro ---------- */
function desenharTema(g, P, o, fundoA){
  const T = tema();
  if(SEM_VIDEO.has(T) && fundoA > 0.01){ g.globalAlpha = fundoA; pintarFundo(g, o); g.globalAlpha = 1; }
  if(T === 'pista') chaoPista(g, o);
  if(T === 'espelho' && !o.mascaraCanvas){ g.drawImage(fundoGuardado('vinheta', o.W, o.H, fundoVinheta), 0, 0); }
  if(T === 'espelho' && o.mascaraCanvas) pessoaNitida(g, o.mascaraCanvas, o);
  const zoom = SEM_VIDEO.has(T) && cfg.visAmpliar !== false && !st.camVisivel && P;
  if(zoom){ calcularZoom(P, o); if(st.cx != null) aplicarZoom(g, o); }
  if(P){
    if(T === 'avatar') personagem(g, P, o);
    else if(T === 'espelho') destaqueEspelho(g, P, o);
    else if(T === 'silhueta' && o.mascaraCanvas && !st.camVisivel){ silhuetaReal(g, o.mascaraCanvas, o, coresBoneco().cor, '#ffffff'); }
    else { const E = estilo(T); if(E) figura(g, P, o, E); }
  } else if(SEM_VIDEO.has(T) && !st.camVisivel){
    const d = poseDemo(o.W, o.H, o.t || 0);
    g.save(); g.globalAlpha = 0.25; g.setTransform(1,0,0,1,0,0);
    if(T === 'avatar') personagem(g, d.P, {W:o.W, H:o.H}); else { const E = estilo(T); if(E) figura(g, d.P, {W:o.W, H:o.H}, E); }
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
  const T = tema(), sem = SEM_VIDEO.has(T) && !st.camVisivel;
  const cls = [sem ? 'sem-video' : '', T === 'pista' ? 'video-escuro' : '', T === 'espelho' && cfg.visRecorte && !st.falhaMascara ? 'video-desfocado' : ''].join(' ');
  if(cls !== st.classes && palco){
    palco.classList.toggle('sem-video', sem);
    palco.classList.toggle('video-escuro', T === 'pista');
    palco.classList.toggle('video-desfocado', T === 'espelho' && !!cfg.visRecorte && !st.falhaMascara);
    st.classes = cls;
  }
}

/* ---------- API usada pelo app ---------- */
const Visual = {
  TEMAS, CORES, PERSONAGENS, CENARIOS,
  ativo(c){ return !!c && c.tema && c.tema !== 'atual' && TEMAS.some(t => t.id === c.tema); },
  precisaMascara(c){ return !!c && !!c.visRecorte && (c.tema === 'silhueta' || c.tema === 'espelho'); },
  iniciar(c, palcoEl, telaEl, videoEl){
    cfg = c; palco = palcoEl; tela = telaEl; video = videoEl; zerar();
    tela.classList.toggle('vis-novo', Visual.ativo(cfg));
    st.camVisivel = SEM_VIDEO.has(tema()) && cfg.visCamInicio !== false;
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
    const T = tema();
    if(SEM_VIDEO.has(T)){
      st.camVisivel = cfg.visCamInicio !== false && ((o.t || 0) < 7000 || st.semPessoa > 2500);
      st.fundoA += ((st.camVisivel ? 0 : 1) - st.fundoA)*0.12;
    }
    marcarClasses();
    o.area = areaVisivel(o);
    o.mascaraCanvas = Visual.precisaMascara(cfg) && o.mascara ? mascaraParaCanvas(o.mascara) : null;
    desenharTema(g, P, o, st.fundoA);
    const cores = COR_LADO[T], E = estilo(T), cor = cores ? (o.lado === 'R' ? cores[1] : cores[0]) : (E && E.corLado) || '';
    if(tela && cor !== st.corLado){ tela.style.setProperty('--cor-lado', cor || 'var(--ceu)'); st.corLado = cor; }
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
    let ini = performance.now();
    const passo = () => {
      if(!canvasEl.isConnected) return;
      if(canvasEl.offsetParent === null){ setTimeout(passo, 500); return; }
      requestAnimationFrame(passo);
      const salvo = cfg; cfg = c;
      const W = canvasEl.width, H = canvasEl.height, t = performance.now() - ini, T = tema();
      const d = poseDemo(W, H, t), o = { W, H, t: 10000 + t, ex, lado: d.lado, fase:'ativo', previa:true };
      g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,W,H);
      if(!SEM_VIDEO.has(T)){
        if(T === 'espelho' && c.visRecorte){ g.filter = 'blur(5px)'; g.drawImage(salaFalsa,0,0); g.filter = 'none'; } else g.drawImage(salaFalsa,0,0);
        if(T === 'pista'){ g.fillStyle = 'rgba(0,0,0,.62)'; g.fillRect(0,0,W,H); }
      }
      const guardado = { camVisivel:st.camVisivel, k:st.k, cx:st.cx, cy:st.cy, r:st.r, tilt:st.tilt, braco:st.braco };
      st.camVisivel = false; st.cx = null; st.r = null; st.braco = null;
      if(T === 'atual'){
        const s = Math.max(W,H)/900; g.lineCap = 'round'; g.lineWidth = 6*s; g.strokeStyle = 'rgba(255,255,255,.55)';
        [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]].forEach(([a,b]) => { g.beginPath(); g.moveTo(d.P[a].x,d.P[a].y); g.lineTo(d.P[b].x,d.P[b].y); g.stroke(); });
        [0,11,12,13,14,15,16,23,24,25,26,27,28].forEach(i => bola(g, d.P[i], (i===15||i===16?11:8)*s, i===0?'#ffd166':'#ff7a59'));
      } else desenharTema(g, d.P, o, 1);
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
