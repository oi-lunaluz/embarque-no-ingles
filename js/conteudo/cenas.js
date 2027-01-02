"use strict";
/* ---------- cenas de séries ----------
   Trechos que tocam direto do canal oficial no YouTube; aqui fica só uma frase curta de cada um.
   v = código do vídeo, de e ate = segundos, frase = o que é dito (com a parte que se aprende entre [ ]) */
const CENAS = [
  {id: "hotel", serie: "Hotel Assombrado", t: "Abaddon não aceita data", canal: "Netflix", v: "hXhrjlwL4vw", de: 29, ate: 37, frase: "I decide [when] I return.", pt: "Eu decido quando eu volto.", pal: "quando", a: "dia", tipo: "Conectivo", nota: "Junta duas partes da frase. Aqui não é pergunta, então a ordem é normal: when I return.", outras: ["because", "but"]},
  {id: "steven", serie: "Steven Universo", t: "Steven e a Peridot no sofá", canal: "Steven Universe", v: "FEXDXfPUxiM", de: 24, ate: 32, frase: "I'm so [glad] you're here.", pt: "Que bom que você está aqui.", pal: "feliz, contente", a: "dia", tipo: "Palavra do dia a dia", nota: "É o jeito mais comum de dizer “que bom que…”: I'm glad you came, I'm glad you like it.", outras: ["tired", "sorry"]},
  {id: "aventura", serie: "Hora de Aventura", t: "Marceline termina com o Ash", canal: "Adventure Time", v: "vKQJudOX5K0", de: 7, ate: 14, frase: "That's the [last straw], Ash!", pt: "Essa foi a gota d'água, Ash!", pal: "gota d'água", a: "gir", tipo: "Expressão", nota: "Ao pé da letra é “a última palha”. Serve para quando a paciência acaba.", outras: ["last train", "last name"]},
  {id: "friends", serie: "Friends", t: "A briga mais famosa da TV", canal: "TBS", v: "6OHTvBhwHdo", de: 46, ate: 57, frase: "We were [on a break]!", pt: "A gente estava dando um tempo!", pal: "dando um tempo", a: "gir", tipo: "Expressão", nota: "Em namoro é “dar um tempo”. No trabalho, on a break é estar no intervalo.", outras: ["on a bus", "on a diet"]}
];
