"use strict";
/* ---------- níveis das atividades ----------
   Os dez primeiros são só de dia a dia (js/conteudo/diaadia.js). Depois, um leve (js/conteudo/leves.js)
   vem sempre antes de um de viagem, faculdade ou trabalho. */
const ASSUNTOS = {fac: "Faculdade", ele: "Elétrica", pro: "Programação", via: "Viagem", dia: "Dia a dia", gir: "Gíria", apr: "Apresentação",
  num: "Números", cor: "Cores", ani: "Bichos", flo: "Flores e plantas", com: "Comida", cli: "Clima", ser: "Séries", jog: "Jogos", mus: "Música", hor: "Horas e ordem", din: "Dinheiro", mar: "Fundo do mar", nat: "Natureza", cas: "Casa", rou: "Roupas", coz: "Cozinha",
  sen: "Sentimentos", cop: "Corpo", esp: "Esporte", fes: "Festa", fam: "Família", art: "Arte e artesanato", net: "Internet", cin: "Cinema", lug: "Pela cidade", esc: "Espaço", sel: "Bichos da mata", his: "Contos de fada"};
const NOMES_NIVEL = ["Fazendo as malas", "Check-in", "No portão", "Embarque", "Decolagem", "Primeiras nuvens", "Acima das nuvens", "Altitude de cruzeiro", "Lanche a bordo", "Cochilo na poltrona", "Fone no ouvido", "Janta no ar", "Vista da janela", "Filme a bordo", "Turbulência", "Céu limpo", "Fuso novo", "Luzes da cidade", "Pouso", "Fila da imigração", "Esteira de malas", "Carimbo no passaporte", "Táxi para o centro", "Chave do quarto", "Primeiros passos lá fora", "Mapa na mão", "Primeiro café na esquina", "Atalhos do bairro", "Novas amizades", "Conversa sem medo", "Sotaque próprio", "Em casa no mundo"];
const PONTOS_NIVEL = 250;
const BASE = [
  `college=faculdade|major=curso da faculdade|wire=fio|switch=interruptor|code=código|bug=erro no código|boarding pass=cartão de embarque|luggage=bagagem|errand=tarefa na rua|borrow=pegar emprestado|no big deal=nada demais|hang out=passar um tempo junto
Nice to meet you! I'm from Brazil.=Prazer em te conhecer! Eu sou do Brasil.|I want to study engineering in college.=Eu quero estudar engenharia na faculdade.|Turn off the switch before you touch the wire.=Desligue o interruptor antes de tocar no fio.|There is a bug in my code.=Tem um erro no meu código.|Here is my boarding pass.=Aqui está o meu cartão de embarque.|Can I borrow your charger?=Posso pegar o seu carregador emprestado?|Do you want to hang out tonight?=Quer fazer alguma coisa hoje à noite?`,
  `degree=diploma|assignment=trabalho da faculdade|outlet=tomada|extension cord=extensão|file=arquivo|run=executar|gate=portão de embarque|flight=voo|grocery store=mercado|laundry=roupa para lavar|what's up=e aí|my bad=foi mal
What do you do for a living?=Com o que você trabalha?|I have to finish my assignment today.=Eu tenho que terminar o meu trabalho hoje.|The light bulb is not working.=A lâmpada não está funcionando.|Save the file and run it again.=Salve o arquivo e execute de novo.|Our flight leaves from gate ten.=O nosso voo sai do portão dez.|I need to do the laundry.=Eu preciso lavar a roupa.|My bad, I forgot to call you.=Foi mal, esqueci de te ligar.`,
  `deadline=prazo|lecture=aula expositiva|plug in=ligar na tomada|battery=bateria|loop=laço de repetição|variable=variável|customs=alfândega|aisle seat=assento do corredor|appointment=horário marcado|neighbor=vizinha|chill=de boa|awesome=incrível
How long have you been studying English?=Há quanto tempo você estuda inglês?|The deadline is on Friday.=O prazo é na sexta.|My battery is low, can I plug in my phone?=Minha bateria está fraca, posso ligar o celular na tomada?|This loop never stops.=Esse laço nunca para.|I would like an aisle seat, please.=Eu queria um assento no corredor, por favor.|I have an appointment at nine.=Eu tenho um horário marcado às nove.|That sounds awesome!=Isso parece incrível!`,
  `scholarship=bolsa de estudos|grade=nota|voltage=tensão|current=corrente|function=função|screen=tela|delayed=atrasado|layover=escala do voo|rent=aluguel|bill=conta para pagar|I'm down=eu topo|for real=sério mesmo
Tell me a little bit about yourself.=Me fala um pouco sobre você.|She won a scholarship to study abroad.=Ela ganhou uma bolsa para estudar fora.|Check the voltage first.=Confira a tensão primeiro.|This function returns a number.=Essa função devolve um número.|Our flight is delayed.=O nosso voo está atrasado.|We split the rent and the bills.=A gente divide o aluguel e as contas.|Pizza tonight? I'm down!=Pizza hoje? Eu topo!`,
  `tuition=mensalidade|classmate=colega de turma|circuit breaker=disjuntor|power outage=queda de energia|database=banco de dados|update=atualizar|carry-on=bagagem de mão|security check=revista de segurança|running late=atrasada|leftovers=sobras de comida|bail=furar um compromisso|kind of=meio que
What are you into?=Do que você gosta?|Tuition is expensive, so I need a scholarship.=A mensalidade é cara, então preciso de uma bolsa.|The circuit breaker tripped again.=O disjuntor desarmou de novo.|I need to update the database.=Eu preciso atualizar o banco de dados.|Is this bag okay as a carry-on?=Essa bolsa pode ir como bagagem de mão?|Sorry, I'm running late!=Desculpa, estou atrasada!|Please don't bail on me.=Por favor, não fura comigo.`,
  `internship=estágio|research=pesquisa|screwdriver=chave de fenda|pliers=alicate|debug=achar e corrigir erros|password=senha|round trip=ida e volta|exchange rate=cotação do câmbio|fix=consertar|afford=ter dinheiro para|ghost someone=sumir e não responder|cringe=vergonha alheia
I have been working with technology for two years.=Eu trabalho com tecnologia há dois anos.|I'm looking for an internship.=Estou procurando um estágio.|Hand me the pliers, please.=Me passa o alicate, por favor.|I spent the whole night debugging.=Passei a noite inteira corrigindo erros.|How much is a round trip ticket?=Quanto custa a passagem de ida e volta?|We can't afford that right now.=A gente não tem dinheiro para isso agora.|That video is so cringe.=Esse vídeo dá muita vergonha alheia.`,
  `graduate school=pós-graduação|advisor=orientadora|ground wire=fio terra|short circuit=curto-circuito|server=servidor|deploy=colocar o sistema no ar|window seat=assento da janela|passport control=controle de passaporte|get along=se dar bem|look forward to=esperar com vontade|spill the tea=contar a fofoca|hit the sack=ir dormir
What brings you here?=O que te traz aqui?|I'm applying to graduate school.=Estou me candidatando para a pós-graduação.|A short circuit can start a fire.=Um curto-circuito pode começar um incêndio.|The server is down.=O servidor está fora do ar.|I'm here to study for six months.=Estou aqui para estudar por seis meses.|I'm looking forward to seeing you.=Estou com muita vontade de te ver.|Come on, spill the tea!=Vai, conta a fofoca!`,
  `essay=redação|group project=trabalho em grupo|wiring=fiação|load=carga|user=usuário|feature=funcionalidade|lost and found=achados e perdidos|shuttle=ônibus de traslado|complain=reclamar|remind=lembrar alguém|salty=ressentida|vibe=clima
I grew up in the north of Brazil.=Eu cresci no norte do Brasil.|Who is in charge of the group project?=Quem é a responsável pelo trabalho em grupo?|The old wiring can't handle this load.=A fiação antiga não aguenta essa carga.|Users asked for this feature.=Os usuários pediram essa funcionalidade.|Is there a shuttle to the city center?=Tem um ônibus de traslado para o centro?|Remind me to buy milk.=Me lembra de comprar leite.|This café has a good vibe.=Esse café tem um clima bom.`,
  `thesis=tese|schedule=cronograma|power supply=fonte de alimentação|resistor=resistor|requirement=requisito|release=lançamento de versão|itinerary=roteiro de viagem|jet lag=cansaço do fuso horário|raise=aumento de salário|catch up=colocar o papo em dia|broke=sem dinheiro|show off=se exibir
What do you want to do after you graduate?=O que você quer fazer depois de se formar?|I'm falling behind on my thesis.=Estou atrasada com a minha tese.|The power supply is burning hot.=A fonte de alimentação está pelando.|Did we meet all the requirements?=A gente cumpriu todos os requisitos?|I still have jet lag from the trip.=Ainda estou cansada do fuso da viagem.|Let's grab a coffee and catch up.=Vamos tomar um café e colocar o papo em dia.|I can't go out, I'm broke.=Não posso sair, estou sem dinheiro.`,
  `transcript=histórico escolar|enroll=se matricular|transformer=transformador|gauge=bitola do fio|error message=mensagem de erro|backup=cópia de segurança|exchange student=intercambista|host family=família anfitriã|deal with=lidar com|make up your mind=se decidir|sketchy=suspeito|call it a day=encerrar por hoje
I'm an exchange student from Brazil.=Eu sou intercambista e vim do Brasil.|I need my transcript to enroll.=Preciso do meu histórico para me matricular.|What gauge should I use for this wire?=Que bitola devo usar para esse fio?|What does this error message mean?=O que essa mensagem de erro quer dizer?|My host family is very kind.=A minha família anfitriã é muito gentil.|Have you made up your mind yet?=Você já se decidiu?|I'm tired, let's call it a day.=Estou cansada, vamos encerrar por hoje.`,
  `recommendation letter=carta de recomendação|application=inscrição|power plant=usina de energia|solar panel=painel solar|code review=revisão de código|teammate=colega de equipe|proof of address=comprovante de endereço|lease=contrato de aluguel|figure out=descobrir como|achieve=conquistar|under the weather=meio doente|a piece of cake=moleza
My best friend and I moved here together.=Minha melhor amiga e eu nos mudamos para cá juntas.|Could you write me a recommendation letter?=Você poderia me escrever uma carta de recomendação?|Solar panels turn sunlight into electricity.=Painéis solares transformam luz do sol em eletricidade.|My teammate left comments in the code review.=Minha colega deixou comentários na revisão de código.|We just signed the lease.=A gente acabou de assinar o contrato de aluguel.|We will figure it out together.=A gente vai dar um jeito juntas.|The test was a piece of cake.=A prova foi moleza.`,
  `dissertation=dissertação|defend=defender|efficiency=eficiência|renewable energy=energia renovável|machine learning=aprendizado de máquina|open source=código aberto|settle in=se adaptar|homesick=com saudade de casa|milestone=marco importante|look back=olhar para trás|nail it=mandar muito bem|the best of both worlds=o melhor dos dois mundos
I feel at home here now.=Agora eu me sinto em casa aqui.|I'm defending my dissertation next month.=Vou defender a minha dissertação no mês que vem.|Renewable energy is my field of research.=Energia renovável é a minha área de pesquisa.|She contributes to open source projects.=Ela contribui com projetos de código aberto.|It took me a while to settle in.=Demorei um tempo para me adaptar.|Look back and see how far we came.=Olha para trás e vê até onde a gente chegou.|You nailed it!=Você mandou muito bem!`
].map(bloco => {
  const [w, f] = bloco.split("\n"), par = x => x.split("="), as = ["fac", "fac", "ele", "ele", "pro", "pro", "via", "via", "dia", "dia", "gir", "gir"];
  return {palavras: w.split("|").map((x, i) => ({en: par(x)[0], pt: par(x)[1], a: as[i]})), frases: f.split("|").map((x, i) => [...par(x), ["apr", "fac", "ele", "pro", "via", "dia", "gir"][i]])};
});
/* as frases do plano também ficam misturadas */
CURSO.forEach((c, i) => c.frases = [BASE[i].frases[6], BASE[i].frases[0], BASE[i].frases[1 + i % 4], BASE[i].frases[5], ...BASE[i].frases.slice(1, 5).filter((_, k) => k !== i % 4)]);

/* lê um bloco de js/conteudo/diaadia.js ou leves.js */
function lerBloco(bloco) {
  const palavras = [], frases = []; let a = "";
  for (const l of bloco.split("\n")) { if (l[0] === "#") { a = l.slice(1); continue; } const [w, f] = l.split("|").map(x => x.split("=")); if (!f) { frases.unshift([...w, a]); continue; } palavras.push({en: w[0], pt: w[1], a, ex: f[0], exPt: f[1]}); frases.push([...f, a]); }
  return {palavras, frases};
}
/* a trilha: dez níveis de dia a dia; depois, um leve e um mais puxado, revezando */
const FACEIS = INICIO.length, TRILHA = INICIO.map(lerBloco);
BASE.forEach((_, k) => {
  if (LEVES[k]) TRILHA.push(lerBloco(LEVES[k]));
  /* dois blocos de base viram dois níveis: um de viagem, dia a dia e gíria; outro de faculdade, elétrica e programação */
  const dupla = BASE.slice(2 * Math.floor(k / 2), 2 + 2 * Math.floor(k / 2)), do_ = k % 2 ? ["fac", "ele", "pro"] : ["via", "dia", "gir"];
  TRILHA.push({palavras: do_.flatMap(x => dupla.flatMap(b => b.palavras.filter(w => w.a === x))), frases: dupla.flatMap(b => b.frases.filter(f => f[2] === "apr" || do_.includes(f[2])))});
});
/* nas primeiras semanas do plano, as frases para falar também são as curtinhas */
CURSO.slice(0, FACEIS).forEach((c, i) => { const f = TRILHA[i].frases; c.frases = [f[1], f[0], f[9], f[5], f[2], f[6], f[10]]; });

/* cada palavra tem uma frase de exemplo: a própria ou uma das frases do nível */
const EXEMPLOS = Object.fromEntries(`major|My major is electrical engineering.=Meu curso é engenharia elétrica.
luggage|My luggage is too heavy.=Minha bagagem está pesada demais.
errand|I have to run an errand before lunch.=Tenho que resolver uma coisa na rua antes do almoço.
no big deal|You're late, but it's no big deal.=Você se atrasou, mas não é nada demais.
degree|She has a degree in computer science.=Ela tem diploma em ciência da computação.
extension cord|I need an extension cord for the fan.=Preciso de uma extensão para o ventilador.
outlet|Is there an outlet near the bed?=Tem uma tomada perto da cama?
grocery store|I'll stop by the grocery store.=Vou passar no mercado.
what's up|Hey, what's up?=Oi, e aí?
lecture|The lecture starts at eight.=A aula começa às oito.
variable|Give this variable a clear name.=Dê um nome claro para essa variável.
customs|We went through customs quickly.=Passamos rápido pela alfândega.
neighbor|My neighbor has three dogs.=Minha vizinha tem três cachorros.
chill|Let's just chill at home today.=Vamos só ficar de boa em casa hoje.
grade|I got a good grade in math.=Tirei uma nota boa em matemática.
current|The current flows through the wire.=A corrente passa pelo fio.
screen|My phone screen is broken.=A tela do meu celular está quebrada.
layover|We have a three-hour layover in Miami.=Temos uma escala de três horas em Miami.
bill|The electricity bill is due today.=A conta de luz vence hoje.
for real|Are you moving to Canada for real?=Você vai se mudar para o Canadá, sério mesmo?
classmate|A classmate lent me her notes.=Uma colega de turma me emprestou as anotações dela.
power outage|There was a power outage last night.=Teve uma queda de energia ontem à noite.
security check|Take off your belt at the security check.=Tire o cinto na revista de segurança.
leftovers|We had leftovers for dinner.=Jantamos as sobras de comida.
kind of|I'm kind of tired today.=Estou meio que cansada hoje.
research|Her research is about solar energy.=A pesquisa dela é sobre energia solar.
screwdriver|I need a small screwdriver.=Preciso de uma chave de fenda pequena.
debug|Can you help me debug this?=Você me ajuda a achar o erro disso?
password|I forgot my password again.=Esqueci minha senha de novo.
exchange rate|The exchange rate is better today.=A cotação do câmbio está melhor hoje.
fix|Can you fix the shower?=Você consegue consertar o chuveiro?
ghost someone|It's not nice to ghost someone.=Não é legal sumir e não responder alguém.
advisor|My advisor liked my idea.=Minha orientadora gostou da minha ideia.
ground wire|The ground wire keeps you safe.=O fio terra protege você.
deploy|We deploy the app every Friday.=A gente coloca o app no ar toda sexta.
window seat|Can I have the window seat?=Posso ficar com o assento da janela?
passport control|The line at passport control was long.=A fila no controle de passaporte estava grande.
get along|My cats don't get along.=Meus gatos não se dão bem.
look forward to|I look forward to our trip.=Espero a nossa viagem com muita vontade.
hit the sack|It's late, let's hit the sack.=Está tarde, vamos dormir.
essay|I wrote an essay about my city.=Escrevi uma redação sobre a minha cidade.
user|Each user has an account.=Cada usuário tem uma conta.
lost and found|Your jacket is at the lost and found.=Sua jaqueta está nos achados e perdidos.
complain|The guests complain about the noise.=Os hóspedes reclamam do barulho.
salty|Don't be salty, it was just a game.=Não fica ressentida, foi só um jogo.
schedule|My schedule is full this week.=Meu cronograma está cheio esta semana.
resistor|This resistor limits the current.=Esse resistor limita a corrente.
requirement|English is a requirement for this course.=Inglês é um requisito para esse curso.
release|The new release comes out in May.=A nova versão sai em maio.
itinerary|I put the museum on our itinerary.=Coloquei o museu no nosso roteiro.
raise|I asked my boss for a raise.=Pedi um aumento para a minha chefe.
show off|He bought that car to show off.=Ele comprou aquele carro para se exibir.
transformer|The transformer on our street exploded.=O transformador da nossa rua explodiu.
backup|Make a backup of your files.=Faça uma cópia de segurança dos seus arquivos.
deal with|I can deal with this problem.=Eu consigo lidar com esse problema.
make up your mind|Make up your mind, tea or coffee?=Se decide, chá ou café?
sketchy|That website looks sketchy.=Esse site parece suspeito.
application|I sent my application yesterday.=Enviei a minha inscrição ontem.
power plant|There is a big power plant on the river.=Tem uma usina de energia grande no rio.
solar panel|We put a solar panel on the roof.=Colocamos um painel solar no telhado.
proof of address|You need a proof of address.=Você precisa de um comprovante de endereço.
achieve|We can achieve our goals together.=A gente pode conquistar nossas metas juntas.
under the weather|I'm feeling a little under the weather.=Estou me sentindo meio doente.
defend|She will defend her work tomorrow.=Ela vai defender o trabalho dela amanhã.
efficiency|LED lamps have better efficiency.=Lâmpadas de LED têm eficiência melhor.
machine learning|I'm taking a class on machine learning.=Estou fazendo uma matéria de aprendizado de máquina.
figure out|I can't figure out this problem.=Não consigo descobrir como resolver esse problema.
homesick|I get homesick on Sundays.=Fico com saudade de casa aos domingos.
milestone|Our first apartment was a milestone.=Nosso primeiro apartamento foi um marco importante.
nail it|You're going to nail it!=Você vai mandar muito bem!
the best of both worlds|Working from home gives me the best of both worlds.=Trabalhar em casa me dá o melhor dos dois mundos.`.split("\n").map(l => { const [w, f] = l.split("|"); return [w, f.split("=")]; }));
const achaNaFrase = (en, frase) => new RegExp(`(?<![A-Za-z])${en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-z])`, "i").exec(frase || "");
for (const x of TRILHA) for (const w of x.palavras) { if (w.ex) continue; const f = EXEMPLOS[w.en] || x.frases.find(y => achaNaFrase(w.en, y[0])); if (f) { w.ex = f[0]; w.exPt = f[1]; } }
const daTrilha = en => TRILHA.flatMap(x => x.palavras).find(w => limpo(w.en) === limpo(en));
