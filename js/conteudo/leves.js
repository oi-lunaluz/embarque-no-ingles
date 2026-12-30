"use strict";
/* ---------- níveis leves ----------
   Entram no meio dos níveis de faculdade, elétrica, programação e viagem, para variar.
   Cada bloco: assunto, e depois uma palavra por linha: inglês=português|frase=tradução */
const LEVES = [
`#num
eleven=onze|There are eleven players on the team.=Tem onze jogadoras no time.
twelve=doze|A year has twelve months.=Um ano tem doze meses.
fifteen=quinze|I'll be there in fifteen minutes.=Chego aí em quinze minutos.
twenty=vinte|She has twenty plants at home.=Ela tem vinte plantas em casa.
#cor
purple=roxo|My favorite color is purple.=Minha cor preferida é roxo.
yellow=amarelo|He drives a yellow car.=Ele dirige um carro amarelo.
gray=cinza|The sky is gray today.=O céu está cinza hoje.
pink=rosa|She painted the wall pink.=Ela pintou a parede de rosa.
#ani
squirrel=esquilo|A squirrel stole my cookie.=Um esquilo roubou o meu biscoito.
frog=sapo|The frog jumped into the pond.=O sapo pulou no laguinho.
duck=pato|The duck is swimming with her babies.=A pata está nadando com os filhotes.
bee=abelha|A bee landed on my hand.=Uma abelha pousou na minha mão.`,
`#flo
sunflower=girassol|This sunflower is taller than me.=Esse girassol é mais alto que eu.
rose=rosa, a flor|He gave her a red rose.=Ele deu uma rosa vermelha para ela.
daisy=margarida|She put a daisy in her hair.=Ela colocou uma margarida no cabelo.
leaf=folha|A leaf fell on my book.=Uma folha caiu no meu livro.
#com
strawberry=morango|I put strawberry jam on my bread.=Passei geleia de morango no pão.
cheese=queijo|I want extra cheese on my pizza.=Quero queijo extra na minha pizza.
spicy=apimentado|This sauce is too spicy for me.=Esse molho é apimentado demais para mim.
snack=lanchinho|Let's get a snack before the movie.=Vamos pegar um lanchinho antes do filme.
#cli
rainy=chuvoso|I love reading on rainy days.=Amo ler em dias chuvosos.
storm=tempestade|The storm knocked down a tree.=A tempestade derrubou uma árvore.
hot=quente|It's too hot to sleep.=Está quente demais para dormir.
rainbow=arco-íris|Look, there's a rainbow!=Olha, tem um arco-íris!`,
`#ser
season=temporada|The new season comes out on Friday.=A temporada nova sai na sexta.
episode=episódio|Just one more episode, please!=Só mais um episódio, por favor!
plot twist=reviravolta|I didn't see that plot twist coming.=Eu não esperava essa reviravolta.
character=personagem|My favorite character died.=Minha personagem preferida morreu.
#jog
level up=subir de nível|I need more points to level up.=Preciso de mais pontos para subir de nível.
boss=chefão|The last boss is really hard.=O último chefão é muito difícil.
board game=jogo de tabuleiro|We play a board game every Sunday.=A gente joga um jogo de tabuleiro todo domingo.
your turn=sua vez|Roll the dice, it's your turn.=Jogue o dado, é a sua vez.
#mus
lyrics=letra de música|I know all the lyrics by heart.=Eu sei a letra toda de cor.
band=banda|My cousin plays in a band.=Minha prima toca em uma banda.
sing along=cantar junto|Everybody started to sing along.=Todo mundo começou a cantar junto.
headphones=fones de ouvido|I can't study without my headphones.=Não consigo estudar sem os meus fones de ouvido.`,
`#num
hundred=cem|I walked a hundred steps.=Eu andei cem passos.
thousand=mil|A thousand people came to the show.=Mil pessoas foram ao show.
half=metade|I ate half of the cake.=Eu comi metade do bolo.
twice=duas vezes|I called you twice.=Eu te liguei duas vezes.
#hor
first=primeiro|This is my first day here.=Esse é o meu primeiro dia aqui.
quarter=quinze minutos, um quarto|It's a quarter past nine.=São nove e quinze.
noon=meio-dia|Let's meet at noon.=Vamos nos encontrar ao meio-dia.
midnight=meia-noite|The party ended at midnight.=A festa acabou à meia-noite.
#din
change=troco|Keep the change.=Pode ficar com o troco.
cheap=barato|This shirt was really cheap.=Essa camisa foi bem barata.
price=preço|What's the price of this bag?=Qual é o preço dessa bolsa?
coin=moeda|I found a coin on the street.=Achei uma moeda na rua.`,
`#ani
butterfly=borboleta|A blue butterfly landed on the flower.=Uma borboleta azul pousou na flor.
ladybug=joaninha|There's a ladybug on your shirt.=Tem uma joaninha na sua camisa.
ant=formiga|An ant can carry a big leaf.=Uma formiga consegue carregar uma folha grande.
snail=caracol|The snail is slower than the turtle.=O caracol é mais lento que a tartaruga.
#mar
whale=baleia|We saw a whale from the boat.=A gente viu uma baleia do barco.
shark=tubarão|The shark swam next to the boat.=O tubarão nadou do lado do barco.
octopus=polvo|An octopus has eight arms.=Um polvo tem oito braços.
shell=concha|I keep this shell as a souvenir.=Guardo essa concha de lembrança.
#nat
waterfall=cachoeira|We swam under the waterfall.=A gente nadou embaixo da cachoeira.
sunset=pôr do sol|The sunset by the river is beautiful.=O pôr do sol no rio é lindo.
rainforest=floresta tropical|I live near the rainforest.=Eu moro perto da floresta tropical.
moon=lua|The moon is full tonight.=A lua está cheia hoje.`,
`#cas
pillow=travesseiro|I can't sleep without my pillow.=Não consigo dormir sem o meu travesseiro.
fridge=geladeira|The cake is in the fridge.=O bolo está na geladeira.
couch=sofá|The cat took my place on the couch.=O gato pegou o meu lugar no sofá.
messy=bagunçado|My room is so messy right now.=Meu quarto está muito bagunçado agora.
#rou
hoodie=moletom com capuz|This hoodie is so comfortable.=Esse moletom é muito confortável.
sneakers=tênis|I bought new sneakers for the trip.=Comprei um tênis novo para a viagem.
glasses=óculos|I can't find my glasses.=Não estou achando os meus óculos.
backpack=mochila|My laptop is in my backpack.=Meu notebook está na minha mochila.
#coz
fork=garfo|Can you pass me a fork?=Pode me passar um garfo?
spoon=colher|Add one spoon of sugar.=Coloque uma colher de açúcar.
bake=assar|Let's bake a chocolate cake.=Vamos assar um bolo de chocolate.
recipe=receita|This is my grandmother's recipe.=Essa é a receita da minha avó.`,
`#sen
proud=orgulhoso|I'm so proud of you.=Tenho muito orgulho de você.
nervous=nervoso|I get nervous before a test.=Fico nervosa antes de uma prova.
excited=animado|We are excited about the trip.=Estamos animadas com a viagem.
bored=entediado|I'm bored, let's do something.=Estou entediada, vamos fazer alguma coisa.
#cop
shoulder=ombro|My shoulder hurts after the gym.=Meu ombro dói depois da academia.
knee=joelho|I fell and hurt my knee.=Eu caí e machuquei o joelho.
eyebrow=sobrancelha|She has a scar on her eyebrow.=Ela tem uma cicatriz na sobrancelha.
stomach=barriga, estômago|My stomach is making noises.=Minha barriga está fazendo barulho.
#esp
workout=treino|My workout takes one hour.=Meu treino leva uma hora.
bike=bicicleta|I ride my bike to school.=Vou de bicicleta para a escola.
score=marcar, fazer ponto|I want to score in every game.=Quero marcar em todo jogo.
stretch=alongar|Don't forget to stretch before you run.=Não esqueça de alongar antes de correr.`,
`#fes
gift=presente|I made this gift for you.=Eu fiz esse presente para você.
surprise=surpresa|Don't ruin the surprise!=Não estrague a surpresa!
candle=vela|Blow out the candle and make a wish.=Apague a vela e faça um pedido.
guest=convidado|The first guest is already here.=A primeira convidada já chegou.
#fam
aunt=tia|My aunt makes the best coffee.=Minha tia faz o melhor café.
nephew=sobrinho|My nephew is learning to walk.=Meu sobrinho está aprendendo a andar.
twins=gêmeos|The twins look exactly the same.=As gêmeas são idênticas.
grow up=crescer|I want to be a scientist when I grow up.=Quero ser cientista quando crescer.
#art
paintbrush=pincel|Wash the paintbrush after you use it.=Lave o pincel depois de usar.
clay=argila|I made a cup out of clay.=Fiz uma caneca de argila.
yarn=lã, novelo|The cat is playing with my yarn.=O gato está brincando com o meu novelo.
draw=desenhar|I like to draw little animals.=Gosto de desenhar bichinhos.`,
`#net
follow=seguir|Do you follow her on Instagram?=Você segue ela no Instagram?
subscribe=se inscrever|Subscribe to the channel for more videos.=Se inscreva no canal para mais vídeos.
go viral=viralizar|Some videos go viral in one day.=Alguns vídeos viralizam em um dia.
link in bio=link na descrição do perfil|The link in bio has the whole recipe.=O link na descrição do perfil tem a receita toda.
#cin
subtitles=legendas|I watch it with English subtitles.=Eu assisto com legendas em inglês.
trailer=trailer|The trailer shows too much.=O trailer mostra demais.
scary=assustador|That movie was really scary.=Aquele filme foi bem assustador.
popcorn=pipoca|A movie without popcorn is not the same.=Filme sem pipoca não é a mesma coisa.
#lug
bookstore=livraria|I could live in this bookstore.=Eu moraria nessa livraria.
bakery=padaria|The bakery opens at six.=A padaria abre às seis.
crosswalk=faixa de pedestres|Wait for me at the crosswalk.=Me espere na faixa de pedestres.
downtown=no centro da cidade|We had lunch downtown.=A gente almoçou no centro da cidade.`,
`#esc
planet=planeta|Saturn is the prettiest planet.=Saturno é o planeta mais bonito.
star=estrela|I saw a shooting star last night.=Vi uma estrela cadente ontem à noite.
spaceship=nave espacial|The spaceship landed on the moon.=A nave espacial pousou na lua.
telescope=telescópio|We looked at Mars through the telescope.=A gente olhou Marte pelo telescópio.
#sel
owl=coruja|An owl lives in that tree.=Uma coruja mora naquela árvore.
fox=raposa|The fox ran across the road.=A raposa atravessou a estrada correndo.
sloth=bicho-preguiça|The sloth sleeps almost all day.=O bicho-preguiça dorme quase o dia todo.
otter=lontra|The otter holds hands to sleep.=A lontra dá as mãos para dormir.
#his
once upon a time=era uma vez|Once upon a time, there was a brave girl.=Era uma vez uma menina corajosa.
dragon=dragão|The dragon was afraid of the dark.=O dragão tinha medo do escuro.
witch=bruxa|The witch turned him into a frog.=A bruxa transformou ele em um sapo.
brave=corajoso|You were very brave today.=Você foi muito corajosa hoje.`
];
