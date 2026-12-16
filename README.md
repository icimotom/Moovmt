<p align="center">
  <img src="icone-512.png" width="120" alt="Ícone do Movimento">
</p>

<h1 align="center">Movimento</h1>

<p align="center">
  <b>Exercícios guiados pela câmera do celular, com voz, metas visuais e notas.</b><br>
  Feito para idosos e pessoas com Parkinson se exercitarem em casa, com segurança e motivação.
</p>

<p align="center">
  <a href="https://icimotom.github.io/Moovmt/"><b>▶ Abrir o app</b></a> ·
  <a href="#como-instalar">Instalar</a> ·
  <a href="#exercícios">Exercícios</a> ·
  <a href="#como-funciona">Como funciona</a>
</p>

<p align="center">
  <img alt="PWA" src="https://img.shields.io/badge/PWA-instalável-3ddc97">
  <img alt="Offline" src="https://img.shields.io/badge/funciona-offline-6cc6ff">
  <img alt="Privacidade" src="https://img.shields.io/badge/vídeo-não%20sai%20do%20celular-ffd166">
  <img alt="Licença" src="https://img.shields.io/badge/licença-MIT-ff7a59">
</p>

---

## Outros apps

- **[Monitor de sono](https://icimotom.github.io/Moovmt/sono/)** — outro app deste repositório, em `sono/index.html`.

## O que é

**Movimento** transforma o celular em um treinador pessoal. A câmera reconhece 33 pontos do corpo (ombros, cotovelos, punhos, quadril, joelhos, cabeça) **sem marcadores nem roupas especiais**, e o app:

- mostra **alvos na tela** que indicam até onde a mão deve chegar;
- **conta as repetições** sozinho e fala o número em voz alta;
- dá uma **nota de 0 a 100** para cada exercício, combinando amplitude, simetria entre os lados e postura;
- corrige com a voz: *"Um pouquinho mais!"*, *"Endireite o tronco"*, *"Agora volte devagar"*;
- tem o **Jogo das estrelas**, no estilo Just Dance: estrelas aparecem em volta do corpo para serem tocadas com as mãos;
- guarda o **histórico** com gráfico de evolução.

## Para quem

Pensado inicialmente para **pessoas com Parkinson e idosos**, em exercícios leves e sentados:

- movimentos **amplos** dos braços e do tronco;
- **metrônomo opcional**, porque um ritmo marcado ajuda a iniciar e manter o movimento;
- letras grandes, alto contraste e instruções faladas em português;
- **calibração automática**: antes de cada exercício o app observa a posição de descanso da pessoa e se adapta ao corpo dela.

A rotina é totalmente editável, então o mesmo app pode crescer para reabilitação, academia ou artes marciais.

## Como instalar

**Android (Chrome)**
1. Abra **https://icimotom.github.io/Moovmt/** no Chrome.
2. Espere aparecer *"✓ Pronto para usar sem internet"*.
3. Toque em **⋮ › Instalar app** (ou *Adicionar à tela inicial*).

**iPhone (Safari)**
1. Abra o endereço no Safari.
2. Toque em **Compartilhar › Adicionar à Tela de Início**.

Depois disso o app abre pelo ícone, em tela cheia, **mesmo sem internet**.

### Posicionando o celular
- Em pé, apoiado, a uns **2 metros**, na altura do peito de quem vai se exercitar.
- Precisam aparecer: cabeça, ombros, braços abertos e quadril.
- Luz vindo da **frente** da pessoa, não de uma janela atrás dela.
- Use uma cadeira firme, sem rodinhas, e tenha alguém por perto.

## Exercícios

| Exercício | Tipo | Como conta |
|---|---|---|
| Postura reta | segurar | segundos com tronco reto e ombros nivelados |
| Braços para o céu | repetições | os dois braços chegam acima da cabeça |
| Abrir os braços | repetições | braços na altura dos ombros, para os lados |
| Dobrar os cotovelos | repetições | mãos chegam perto dos ombros |
| Inclinação lateral | alternado | tronco inclina para um lado e depois para o outro |
| Olhar para os lados | alternado | cabeça gira para cada ombro |
| Marcha sentada | alternado | um joelho de cada vez sobe |
| Braços à frente | segurar | braços esticados à frente; mede também a firmeza |
| Alcance as estrelas | jogo | toque as estrelas com as mãos; pontos pela rapidez |
| Sentar e levantar | repetições | desligado por padrão; exige corpo inteiro e acompanhante |

Na tela **Montar rotina** dá para ligar e desligar exercícios, mudar a ordem, ajustar repetições e criar novos, inclusive por JSON.

## Como funciona

```
Câmera do celular ──► MediaPipe Pose (no próprio aparelho) ──► 33 pontos do corpo
                                                               │
               ângulos, alturas e simetria ◄───────────────────┘
                              │
     barra de progresso · alvos na tela · voz · contagem · nota
```

- **Detecção de pose:** [MediaPipe Pose Landmarker](https://developers.google.com/mediapipe/solutions/vision/pose_landmarker) rodando no navegador (WebAssembly + GPU).
- **Repetição:** a barra enche conforme o movimento; ao passar da linha branca (85% da meta) conta 1; voltar abaixo da metade libera a próxima.
- **Nota:** 60% amplitude + 25% simetria entre os lados + 15% postura do tronco.
- **Offline:** um *service worker* guarda o app e o detector no celular depois do primeiro acesso.

## Privacidade

- **O vídeo nunca sai do celular.** Toda a análise acontece no aparelho; nada é gravado nem enviado.
- O histórico de treinos fica salvo **só no próprio celular**.

## Estrutura

```
index.html            o app inteiro (interface, detecção, exercícios, notas)
sw.js                 funcionamento offline
manifest.webmanifest  nome, ícones e cores do app instalado
icone-*.png           ícones
sono/index.html       Monitor de sono (outro app)
```

## Aviso

O Movimento é uma ferramenta de **motivação e acompanhamento de treino em casa**. **Não é um dispositivo médico**, não faz diagnóstico e não substitui fisioterapeuta ou médico. Converse com o profissional que acompanha a pessoa antes de começar uma rotina nova.

## Licença

[MIT](LICENSE) © 2026 icimotom
