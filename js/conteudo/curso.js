"use strict";
/* ---------- curso de inglês: 12 semanas, 5 dias por semana ----------
   Aulas: Curso em Vídeo (Módulos 1 e 2). Conversação: BBC Learning English. Cada vídeo é [id do YouTube, assunto, minutos]. */
const CURSO = [
  {tema: "Se apresentar", seg: [["QoTfOVYXmUc", "Comece aqui o curso", 15], ["nlwvT88kTiM", "Como se apresentar em inglês", 28]], qua: [["oGjtSwR2jxg", "Por que aprender inglês", 16], ["ukv_PaJ2yLQ", "Idade, sobrenome e profissão", 22]],
   ter: ["I_tRSrPru94", "Como se apresentar", 3], frases: [["Hi, I'm… What's your name?", "Oi, eu sou… Qual é o seu nome?"], ["Nice to meet you!", "Prazer em te conhecer!"], ["What do you do?", "O que você faz da vida?"], ["I'm a student.", "Eu sou estudante."]],
   carta: ["Introduce yourself as if we had never met.", "Se apresente como se a gente nunca tivesse se visto.", "Hello! My name is… I am … years old. I like…"]},
  {tema: "Família e o verbo to be", seg: [["MuKsMgOkTuw", "Como manter uma conversa", 20], ["EyoZc0-3Kuk", "Exercícios com o verbo to be", 17]], qua: [["Ap1pn4Ri_lg", "Falar da família", 27], ["WwNhqqnoYaA", "Exercícios com what's e it's", 15]],
   ter: ["v9EU41cuhHY", "Como descrever a família", 7], frases: [["Do you have any brothers or sisters?", "Você tem irmãos ou irmãs?"], ["This is my mother.", "Esta é a minha mãe."], ["She is very funny.", "Ela é muito engraçada."], ["How old is he?", "Quantos anos ele tem?"]],
   carta: ["Write about someone in your family.", "Escreva sobre alguém da sua família.", "My … is … He/She is very… I love when we…"]},
  {tema: "Pessoas e datas", seg: [["RfBehdHMepU", "Descrever pessoas", 25], ["iz4GUSwDNKg", "Perguntas com is e are", 22]], qua: [["-cIYn3gZEFM", "Aniversários e datas", 22], ["Eb_u5ZFDOjo", "Aniversários e idades, parte 2", 28]],
   ter: ["9OzIMC6XCiE", "Como descrever pessoas", 8], frases: [["What does she look like?", "Como ela é fisicamente?"], ["She has long hair.", "Ela tem cabelo comprido."], ["When is your birthday?", "Quando é o seu aniversário?"], ["My birthday is in May.", "Meu aniversário é em maio."]],
   carta: ["Describe me: how I look and how I am.", "Me descreva: como eu pareço e como eu sou.", "You have… eyes. Your smile is… You are always…"]},
  {tema: "Perguntar e responder", seg: [["HO8Nijsra4M", "Verbo to be na negativa", 20], ["61sih140zLo", "Fazer perguntas", 23]], qua: [["uT_dPkL2J1E", "Preposições de lugar", 18], ["B540EMXToBU", "Comparar pessoas", 14]],
   ter: ["31y2Bq1RYQA", "Dizer de onde você é", 5], frases: [["Where are you from?", "De onde você é?"], ["I'm from Brazil.", "Eu sou do Brasil."], ["I'm not from here.", "Eu não sou daqui."], ["It's a big and beautiful country.", "É um país grande e bonito."]],
   carta: ["Tell someone abroad about the place where you live.", "Conte para alguém de fora sobre o lugar onde você mora.", "I am from… It is… There is a… I like it because…"]},
  {tema: "Do, does e as coisas do dia a dia", seg: [["qIO7Wzo6jQ8", "Do, don't, does e doesn't", 10], ["9EePDou0uWk", "Falar dos seus aparelhos", 18]], qua: [["ZM3w3c8_wsY", "Artigos a, an e the", 21], ["TGio4whDuGk", "Usar a tecnologia", 15]],
   ter: ["ceOhxZjDt-g", "Como descrever as coisas", 6], frases: [["What is it for?", "Para que serve?"], ["It's small and blue.", "É pequeno e azul."], ["Do you use it every day?", "Você usa todo dia?"], ["No, I don't.", "Não, não uso."]],
   carta: ["Write about an object that is special to you.", "Escreva sobre um objeto especial para você.", "I have a… It is… I got it from… I love it because…"]},
  {tema: "Nossa casa", seg: [["EYBoJ19jEAg", "Descrever aparelhos", 19], ["RI8L-TOHVlM", "Fechamento do módulo 1", 17]], qua: [["F2yXSFqlTUA", "Falar da casa", 30], ["yJ11SHg-XGg", "My, your, his, her", 20]],
   ter: ["Te-UyphkKRk", "Descrever a sua casa", 6], frases: [["There are two bedrooms.", "Tem dois quartos."], ["Where is the kitchen?", "Onde fica a cozinha?"], ["It's next to the living room.", "Fica ao lado da sala."], ["I love our home.", "Eu amo a nossa casa."]],
   carta: ["Describe the home you want to have with me.", "Descreva a casa que você quer ter comigo.", "Our home has… In the living room there is… My favorite place is…"]},
  {tema: "Gostos e convites", seg: [["T_S6pxn_ADk", "Móveis", 17], ["bK7R9AR5fgY", "Perguntas de informação com be", 15]], qua: [["sDRnglalZ9I", "Oferecer e aceitar bebidas e lanches", 16], ["iUtYUAEiWvk", "Presente simples", 23]],
   ter: ["wUF33157hYI", "Do que você gosta e não gosta", 4], frases: [["Would you like some coffee?", "Você quer um café?"], ["Yes, please.", "Sim, por favor."], ["I really like chocolate.", "Eu gosto muito de chocolate."], ["I don't like cold weather.", "Eu não gosto de frio."]],
   carta: ["Invite me on a date.", "Me convide para um encontro.", "Would you like to…? We can… I think you will love…"]},
  {tema: "Rotina e horas", seg: [["GnCJDp218EU", "Rotina da semana e do fim de semana", 21], ["anPB-1SzMYU", "Always, sometimes, never", 17]], qua: [["GKqfKNQT5HU", "Que horas são", 18], ["PvwN5s6TrhE", "Lugares da cidade", 16]],
   ter: ["bq6GBbh3uhU", "Falar da sua rotina", 5], frases: [["What time do you wake up?", "Que horas você acorda?"], ["I usually wake up at seven.", "Eu geralmente acordo às sete."], ["What do you do at night?", "O que você faz à noite?"], ["I never drink coffee at night.", "Eu nunca tomo café à noite."]],
   carta: ["Write about your day today, from morning to night.", "Escreva sobre o seu dia, da manhã até a noite.", "In the morning I… At noon… In the evening… Before bed I…"]},
  {tema: "Nossa cidade", seg: [["X_doLx_1Ffs", "Concordar com alguém", 12], ["PTI4CrOIZ_I", "Atividades do dia a dia", 18]], qua: [["1XZWORoDEoo", "Revisão do verbo to be", 16], ["qOS9Bi9iZtI", "Recomendar lugares", 27]],
   ter: ["on_1sS6Ii8M", "Falar da sua cidade", 5], frases: [["What is there to do in your town?", "O que tem para fazer na sua cidade?"], ["You should visit the river.", "Você deveria visitar o rio."], ["Is there a good restaurant?", "Tem um restaurante bom?"], ["I agree with you.", "Eu concordo com você."]],
   carta: ["Recommend three places to a visitor.", "Recomende três lugares para uma visita.", "You should visit… It is a good place to… Don't miss…"]},
  {tema: "Se virar na rua", seg: [["W7AXs_LjdCk", "Revisão: conversa de boas-vindas", 12], ["F_PIAVeq4B4", "Falar da natureza", 24]], qua: [["6yD7qfnBgac", "Revisão: conversa no café", 11], ["mWap0RKrkXU", "Pedir informações de caminho", 16]],
   ter: ["SHXPpsIJTb0", "Pedir e dar direções", 4], frases: [["Excuse me, where is the station?", "Com licença, onde fica a estação?"], ["Go straight and turn left.", "Siga reto e vire à esquerda."], ["Is it far?", "É longe?"], ["Can you repeat that, please?", "Pode repetir, por favor?"]],
   carta: ["Imagine our first day abroad.", "Imagine o nosso primeiro dia lá fora.", "Today we are in… First we… The city is… We feel…"]},
  {tema: "Hábitos e quantidades", seg: [["1OnQnSZvBfI", "Contáveis e incontáveis", 16], ["2PwMyjWc3MI", "Frases úteis para casa", 14]], qua: [["lfBVSdNBUVE", "Frases úteis do dia a dia", 15], ["Af-fXUebo9U", "Revisão do verbo to do", 21]],
   ter: ["gCs4knrlnD4", "Falar dos seus hábitos", 5], frases: [["How often do you exercise?", "Com que frequência você se exercita?"], ["Twice a week.", "Duas vezes por semana."], ["How much water do you drink?", "Quanta água você bebe?"], ["We always study together.", "A gente sempre estuda juntas."]],
   carta: ["Write about a habit you want us to have.", "Escreva sobre um hábito que você quer que a gente tenha.", "I want us to… every… It is good because… We can start…"]},
  {tema: "Estudar fora", seg: [["LwWSu5Fn5No", "Revisão: palavras de ligação", 11], ["pK9w_THOEH8", "Revisão do vocabulário", 15]], qua: [["uD2r9HCjs-8", "Studying abroad: estudar fora", 35], ["IEC1ywKn-eM", "Fechamento do módulo 2", 15]],
   ter: ["kTf0V4HyFtM", "Contar o que fez no fim de semana", 5], frases: [["What did you do last weekend?", "O que você fez no fim de semana?"], ["I stayed home and studied.", "Fiquei em casa e estudei."], ["I want to study abroad.", "Eu quero estudar fora."], ["We are saving money for our trip.", "Estamos juntando dinheiro para a nossa viagem."]],
   carta: ["Write to us, one year from now.", "Escreva para nós duas daqui a um ano.", "Dear us, one year ago… Now we… I am proud because…"]}
];
const SERIES = ["Heartstopper", "One Day at a Time", "Modern Family", "The Owl House", "Friends"];
const FASES_SERIE = [["Áudio em inglês e legenda em português.", "Anote 5 palavras que apareceram mais de uma vez."], ["Áudio e legenda em inglês.", "Pause em 3 frases e repita em voz alta, imitando o jeito de falar."], ["Veja uma cena de 5 minutos sem legenda e depois com legenda em inglês.", "Conte em inglês, em voz alta, o que aconteceu na cena."]];



/* Pedidos de carta do plano. Os pedidos românticos só aparecem para duplas que marcarem "somos um casal". */
const CARTAS_AMIZADE = {
  2: ["Describe a person you like: how they look and how they are.", "Descreva uma pessoa de quem você gosta: como ela parece e como ela é.", "This person has… eyes. The smile is… This person is always…"],
  5: ["Describe the home you want to have one day.", "Descreva a casa que você quer ter um dia.", "My home has… In the living room there is… My favorite place is…"],
  6: ["Invite a friend to do something fun.", "Convide alguém para fazer uma coisa divertida.", "Would you like to…? We can… I think you will love…"],
  9: ["Imagine your first day abroad.", "Imagine o seu primeiro dia lá fora.", "Today I am in… First I… The city is… I feel…"],
  10: ["Write about a habit you want to have.", "Escreva sobre um hábito que você quer ter.", "I want to… every… It is good because… I can start…"],
  11: ["Write to yourself, one year from now.", "Escreva para você daqui a um ano.", "Dear me, one year ago… Now I… I am proud because…"]
};
