"use strict";
/* ---------- séries e desenhos ----------
   Da fala mais simples para a mais rápida. Cada fase abre com o nível do curso, mas ninguém fica de fora: dá para ver qualquer uma.
   ate = último nível da fase. Título: [id, nome, nome original, minutos por episódio, tipo, onde costuma passar no Brasil, por que ver, tema] */
const FASES = [
  {t: "Para começar", ate: 5, dica: "Áudio em inglês e legenda em português. Um episódio por vez já está ótimo.", l: [
    ["steven", "Steven Universo", "Steven Universe", 11, "desenho", "HBO Max", "Curtinho, com fala clara, sentimento de sobra e muito casal de mulheres. Chore à vontade.", "lgbt"],
    ["guardioes", "Guardiões da Mansão do Terror", "Dead End: Paranormal Park", 26, "desenho", "Netflix", "Um garoto trans e gay, uma amiga bi e um cachorro que fala caçam demônios em um parque assombrado. É a cara de quem gosta de Hotel Assombrado.", "lgbt"],
    ["aventura", "Hora de Aventura", "Adventure Time", 11, "desenho", "HBO Max", "Episódios de 11 minutos, bem malucos. É onde nascem a Jujuba e a Marceline."]]},
  {t: "Pegando o ritmo", ate: 10, dica: "Áudio em inglês e legenda em português. Repita em voz alta uma frase de cada episódio.", l: [
    ["shera", "She-Ra e as Princesas do Poder", "She-Ra and the Princesses of Power", 24, "desenho", "Netflix, se ainda estiver lá", "Adora e Felina: inimigas, ex-melhores amigas e um dos romances mais sofridos dos desenhos.", "lgbt"],
    ["kipo", "Kipo e os Animonstros", "Kipo and the Age of Wonderbeasts", 24, "desenho", "Netflix", "Fim do mundo colorido, com bichos gigantes, música boa e um dos protagonistas gay."],
    ["carol", "Carol e o Fim do Mundo", "Carol & the End of the World", 30, "desenho", "Netflix", "Desenho adulto com fala calma e devagar, sobre uma mulher que só quer uma rotina enquanto o mundo acaba."]]},
  {t: "Já dá para rir sem legenda em português", ate: 16, dica: "Comece com legenda em português e reveja uma cena com legenda em inglês.", l: [
    ["hotel", "Hotel Assombrado", "Haunted Hotel", 25, "desenho", "Netflix", "Fantasmas, família e piada rápida. Rever em inglês algo que você já conhece ajuda muito."],
    ["fionna", "Hora de Aventura com Fionna e Cake", "Adventure Time: Fionna and Cake", 24, "desenho", "HBO Max", "O lado adulto de Hora de Aventura: boleto, crise e romance entre garotos.", "lgbt"],
    ["desencanto", "(Des)encanto", "Disenchantment", 28, "desenho", "Netflix", "Do criador dos Simpsons: uma princesa bissexual que prefere beber a casar."],
    ["heartstopper", "Heartstopper", "", 30, "serie", "Netflix", "Diálogos curtos e naturais de escola. O sotaque é britânico.", "lgbt"]]},
  {t: "Mais adulto, mais conversa", ate: 24, dica: "Áudio e legenda em inglês. Pause quando quiser e anote 3 expressões.", l: [
    ["arlequina", "Arlequina", "Harley Quinn", 23, "desenho", "HBO Max", "Arlequina larga o Coringa e se apaixona pela Hera Venenosa. Para adultos: muito palavrão e sangue.", "lgbt"],
    ["arcane", "Arcane", "", 41, "desenho", "Netflix", "Lindo e pesado. Duas irmãs em lados opostos, e o romance da Vi com a Caitlyn."],
    ["bojack", "BoJack Horseman", "", 25, "desenho", "Netflix", "Humor triste sobre fama, para adultos. Trata de depressão e vício."],
    ["friends", "Friends", "", 22, "serie", "Netflix e HBO Max", "Conversa de apartamento e café, com expressões que se usam até hoje."]]},
  {t: "Fala rápida e sem dó", ate: 99, dica: "Legenda em inglês, e uma cena de 5 minutos sem legenda.", l: [
    ["hazbin", "Hazbin Hotel", "", 25, "desenho", "Prime Video", "Outro hotel, agora no inferno: a princesa e a namorada tentam salvar pecadores, cantando. Para adultos.", "lgbt"],
    ["helluva", "Helluva Boss", "", 20, "desenho", "Prime Video e YouTube", "Do mesmo universo de Hazbin Hotel, com mais romance gay, gíria e palavrão. Para adultos.", "lgbt"],
    ["invencivel", "Invencível", "Invincible", 45, "desenho", "Prime Video", "Super-heróis para adultos, com episódios longos e bem violentos."]]}
];
const CATALOGO = FASES.flatMap((f, n) => f.l.map(([id, t, en, m, tipo, onde, por_, tema]) => ({id, t, en, m, tipo, onde, pq: por_, tema, f: n})));
