"use strict";
/* ---------- séries e desenhos ----------
   Da fala mais simples para a mais rápida. Cada fase abre com o nível do curso, mas ninguém fica de fora: dá para ver qualquer uma.
   ate = último nível da fase. Título: [id, nome, nome original, minutos por episódio, tipo, onde costuma passar no Brasil, por que ver, tema] */
const FASES = [
  {t: "Bem curtinhos", ate: 5, dica: "Áudio em inglês e legenda em português. Um episódio por vez já está ótimo.", l: [
    ["peppa", "Peppa Pig", "", 5, "desenho", "Netflix, Prime Video e HBO Max", "Frases curtas e muito vocabulário de casa e família. O sotaque é britânico."],
    ["bluey", "Bluey", "", 7, "desenho", "Disney+", "Conversa de família do dia a dia, e adulto também ri. O sotaque é australiano."],
    ["ben-holly", "O Pequeno Reino de Ben e Holly", "Ben & Holly's Little Kingdom", 11, "desenho", "", "Dos criadores de Peppa Pig, com fadas, elfos e a mesma fala clara."]]},
  {t: "Curtos e engraçados", ate: 10, dica: "Áudio em inglês e legenda em português. Repita em voz alta uma frase de cada episódio.", l: [
    ["ursos", "Ursos sem Curso", "We Bare Bears", 11, "desenho", "HBO Max", "Três ursos tentando viver na cidade. Inglês atual, com celular, comida e amizade."],
    ["snoopy", "O Show do Snoopy", "The Snoopy Show", 8, "desenho", "Apple TV", "Histórias bem curtas, com pouca fala e bem clara."],
    ["esponja", "Bob Esponja", "SpongeBob SquarePants", 11, "desenho", "Netflix, Paramount+ e HBO Max", "Dá para entender muita coisa só pela cena, o que ajuda nas falas rápidas."]]},
  {t: "Já dá para seguir a história", ate: 16, dica: "Comece com legenda em português e reveja uma cena com legenda em inglês.", l: [
    ["hilda", "Hilda", "", 24, "desenho", "Netflix", "Criaturas mágicas e uma menina corajosa, com fala calma e bem pronunciada."],
    ["steven", "Steven Universo", "Steven Universe", 11, "desenho", "HBO Max", "Episódios curtos sobre amizade e sentimentos, com casais de mulheres na história.", "lgbt"],
    ["carmen", "Carmen Sandiego", "", 24, "desenho", "Netflix", "Uma ladra que rouba de ladrões. Cada episódio passa em um lugar do mundo, bom para quem quer viajar."],
    ["phineas", "Phineas e Ferb", "Phineas and Ferb", 11, "desenho", "Disney+", "Toda história segue o mesmo caminho, então fica mais fácil acompanhar."]]},
  {t: "Mistério, magia e mais conversa", ate: 24, dica: "Áudio e legenda em inglês. Pause quando quiser e anote 3 expressões.", l: [
    ["gravity", "Gravity Falls", "", 23, "desenho", "Disney+", "Mistério, monstros e piada. Combina com quem gosta de Hotel Assombrado."],
    ["coruja", "A Casa Coruja", "The Owl House", 22, "desenho", "Disney+", "Uma menina aprende magia em outro mundo e se apaixona por outra bruxinha.", "lgbt"],
    ["aventura", "Hora de Aventura", "Adventure Time", 11, "desenho", "HBO Max", "Curtinho, mas cheio de gíria e palavra inventada."],
    ["shera", "She-Ra e as Princesas do Poder", "She-Ra and the Princesses of Power", 24, "desenho", "Netflix", "Aventura com muita conversa sobre amizade, e um romance entre mulheres no centro.", "lgbt"],
    ["heartstopper", "Heartstopper", "", 30, "serie", "Netflix", "Diálogos curtos e naturais de escola. O sotaque é britânico.", "lgbt"],
    ["friends", "Friends", "", 22, "serie", "Netflix e HBO Max", "Conversa de apartamento e café, com expressões que se usam até hoje."]]},
  {t: "Fala rápida, piada de adulto", ate: 99, dica: "Legenda em inglês, e uma cena de 5 minutos sem legenda.", l: [
    ["hotel", "Hotel Assombrado", "Haunted Hotel", 25, "desenho", "Netflix", "Fantasmas, família e piada rápida. Rever em inglês algo que você já conhece ajuda muito."],
    ["burgers", "Bob's Burgers", "", 22, "desenho", "Disney+", "Família falando ao mesmo tempo: ótimo treino para conversa de verdade."],
    ["simpsons", "Os Simpsons", "The Simpsons", 22, "desenho", "Disney+", "Vocabulário de tudo um pouco: trabalho, escola, cidade e notícia."],
    ["arcane", "Arcane", "", 41, "desenho", "Netflix", "Episódios longos e história pesada, para quando o ouvido estiver afiado."],
    ["modern", "Modern Family", "", 22, "serie", "Disney+", "Três famílias, sotaques diferentes e fala bem natural."]]}
];
const CATALOGO = FASES.flatMap((f, n) => f.l.map(([id, t, en, m, tipo, onde, por_, tema]) => ({id, t, en, m, tipo, onde, pq: por_, tema, f: n})));
