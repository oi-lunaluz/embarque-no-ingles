"use strict";
/* ---------- o que a carinha fala ----------
   Incentivo duvidoso, sempre na brincadeira. Para mudar ou pôr mais, é só mexer nas listas. */
const ZOEIRA = {
  certo: ["Parabéns, fez a sua obrigação.", "Não fez mais que o básico.", "Até que enfim, hein?", "Acertou. Vou fingir que não foi chute.", "Olha só, tem alguém aí dentro!", "Tá, essa até eu sabia.", "Boa. Não se acostuma.", "Milagre de hoje: concluído.", "Certo! Quem te passou a cola?", "Uau. Quase me impressionou.", "Acertou e nem precisou chorar.", "Foi bem. Não conta pra ninguém que eu elogiei."],
  seguidas: ["Calma, deixa um pouco pros outros.", "Tá se achando já, né?", "Quem é você e o que fez com a pessoa que errava?", "Sequência suspeita. Estou de olho.", "Shakespeare que se cuide. Mentira.", "Vai, se exibe mesmo."],
  quase: ["Quase! Mas quase não paga boleto.", "Passou raspando. No poste.", "Tão perto e tão errado.", "Bateu na trave e voltou na sua cara.", "Foi por pouco. Mas não foi."],
  errado: ["Confiante. Errado, mas confiante.", "Isso aí é inglês de qual planeta?", "Errou com estilo, pelo menos.", "O importante é competir, dizem.", "Nem o tradutor entendeu essa.", "Calma, piora antes de melhorar.", "Vou fingir que não vi.", "Foi o dedo que escorregou, né? Né?", "Criativo! Não existe, mas é criativo.", "Respira. Finge que foi o corretor."],
  fala: ["Era inglês isso?", "O microfone pediu demissão.", "Falou bonito. Só não sei o quê.", "Até o celular ficou com dúvida.", "Fala de novo, mas agora com fé.", "Sotaque de onde? Me conta.", "Eu ouvi. Preferia não ter ouvido."],
  vazio: ["Nem tentou, né?", "Nem um chute? Um chutinho?", "A honestidade é linda. A nota, não.", "Desistiu em tempo recorde.", "Não sei também é resposta. Só que errada."],
  perfeito: ["100%? Vou pedir exame antidoping.", "Gabaritou. Agora vai querer troféu, né?", "Tudo certo. Que falta do que fazer, hein?"],
  fimbom: ["Foi bem! Dá pra contar pra sua mãe.", "Nada mal pra quem quase não abriu o app.", "Passou. Com emoção, mas passou."],
  fimruim: ["Já vi piores. Poucos, mas já vi.", "O que vale é a saúde.", "Bom, pelo menos você apareceu.", "Amanhã a gente finge que isso não aconteceu."]
};
const ditas = [];
/* sorteia uma frase sem repetir as últimas */
function zoar(tipo) { const l = ZOEIRA[tipo].filter(f => !ditas.includes(f)), f = umDe(l.length ? l : ZOEIRA[tipo]); ditas.push(f); if (ditas.length > 8) ditas.shift(); return f; }
