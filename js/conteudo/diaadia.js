"use strict";
/* ---------- dia a dia ----------
   INICIO: os cinco primeiros níveis, só com coisas do cotidiano e frases curtinhas.
   MAIS_DIA: mais dois níveis de dia a dia, que entram no meio dos outros leves (js/conteudo/trilha.js).
   Cada bloco: #assunto e uma palavra por linha: inglês=português|frase=tradução. O "apr" é a frase de conversa do nível. */
const INICIO = [
`#cas
house=casa|My house is small.=Minha casa é pequena.
door=porta|Close the door, please.=Feche a porta, por favor.
key=chave|Where is my key?=Cadê a minha chave?
bed=cama|My bed is big.=Minha cama é grande.
#com
water=água|I want water, please.=Eu quero água, por favor.
bread=pão|I like bread.=Eu gosto de pão.
coffee=café|The coffee is hot.=O café está quente.
egg=ovo|I eat an egg every day.=Eu como um ovo todo dia.
#ele
light bulb=lâmpada|I need a light bulb.=Eu preciso de uma lâmpada.
fan=ventilador|Turn on the fan.=Ligue o ventilador.
charger=carregador|Where is my charger?=Cadê o meu carregador?
remote control=controle remoto|The remote control is here.=O controle remoto está aqui.
#apr
Hi! My name is Ana.=Oi! Meu nome é Ana.`,
`#fam
mother=mãe|My mother is funny.=Minha mãe é engraçada.
father=pai|My father is at home.=Meu pai está em casa.
sister=irmã|I have a sister.=Eu tenho uma irmã.
friend=amigo, amiga|She is my friend.=Ela é minha amiga.
#rou
shirt=camisa|I like your shirt.=Gostei da sua camisa.
pants=calça|My pants are black.=Minha calça é preta.
shoes=sapatos|My shoes are new.=Meus sapatos são novos.
dress=vestido|The dress is blue.=O vestido é azul.
#ele
shower=chuveiro|The shower is cold.=O chuveiro está frio.
iron=ferro de passar|The iron is hot.=O ferro de passar está quente.
blender=liquidificador|The blender is loud.=O liquidificador é barulhento.
flashlight=lanterna|I have a flashlight.=Eu tenho uma lanterna.
#apr
I'm from Brazil.=Eu sou do Brasil.`,
`#com
rice=arroz|I want rice.=Eu quero arroz.
beans=feijão|I love beans.=Eu amo feijão.
chicken=frango|The chicken is good.=O frango está bom.
milk=leite|The milk is cold.=O leite está gelado.
#cop
hand=mão|Give me your hand.=Me dá a sua mão.
head=cabeça|My head hurts.=Minha cabeça está doendo.
foot=pé|My foot is cold.=Meu pé está gelado.
eye=olho|Close one eye.=Feche um olho.
#dia
wake up=acordar|I wake up early.=Eu acordo cedo.
sleep=dormir|I sleep a lot.=Eu durmo muito.
eat=comer|Let's eat!=Vamos comer!
drink=beber|I drink water.=Eu bebo água.
#apr
How are you?=Como você está?`,
`#lug
street=rua|The street is quiet.=A rua está quieta.
school=escola|The school is near.=A escola fica perto.
store=loja|The store is open.=A loja está aberta.
bus=ônibus|The bus is late.=O ônibus está atrasado.
#cas
kitchen=cozinha|She is in the kitchen.=Ela está na cozinha.
bathroom=banheiro|Where is the bathroom?=Onde fica o banheiro?
window=janela|Open the window.=Abra a janela.
table=mesa|The key is on the table.=A chave está na mesa.
#ele
stove=fogão|The stove is hot.=O fogão está quente.
microwave=micro-ondas|The microwave is new.=O micro-ondas é novo.
washing machine=máquina de lavar|The washing machine is old.=A máquina de lavar é velha.
air conditioner=ar-condicionado|I love my air conditioner.=Eu amo o meu ar-condicionado.
#apr
Where do you live?=Onde você mora?`,
`#hor
today=hoje|Today is Monday.=Hoje é segunda-feira.
tomorrow=amanhã|See you tomorrow!=Até amanhã!
morning=manhã|Good morning!=Bom dia!
night=noite|Good night!=Boa noite!
#dia
buy=comprar|I need to buy bread.=Eu preciso comprar pão.
open=abrir|Can you open this?=Você pode abrir isto?
help=ajudar|Can you help me?=Você pode me ajudar?
clean=limpar|I clean my room.=Eu limpo o meu quarto.
#sen
happy=feliz|I'm happy today.=Estou feliz hoje.
sad=triste|Why are you sad?=Por que você está triste?
tired=cansado|I'm so tired.=Estou tão cansada.
hungry=com fome|I'm hungry!=Estou com fome!
#apr
What do you like to do?=O que você gosta de fazer?`
];
const MAIS_DIA = [
`#dia
take a shower=tomar banho|I take a shower at night.=Eu tomo banho à noite.
brush your teeth=escovar os dentes|Brush your teeth before bed.=Escove os dentes antes de dormir.
do the dishes=lavar a louça|It's your turn to do the dishes.=É a sua vez de lavar a louça.
get dressed=se vestir|Get dressed, we are late!=Se veste, a gente está atrasada!
#coz
plate=prato|Put the rice on your plate.=Coloque o arroz no seu prato.
knife=faca|Be careful with the knife.=Cuidado com a faca.
pan=panela|The pan is still hot.=A panela ainda está quente.
cup=xícara, caneca|I broke my favorite cup.=Quebrei a minha caneca preferida.
#com
breakfast=café da manhã|I never skip breakfast.=Eu nunca pulo o café da manhã.
lunch=almoço|What's for lunch?=O que tem para o almoço?
dinner=jantar|Dinner is ready!=O jantar está pronto!
dessert=sobremesa|I always want dessert.=Eu sempre quero sobremesa.`,
`#cas
trash=lixo|Take out the trash, please.=Leve o lixo para fora, por favor.
broom=vassoura|The broom is behind the door.=A vassoura está atrás da porta.
towel=toalha|I forgot my towel again.=Esqueci a minha toalha de novo.
blanket=cobertor|She stole my blanket last night.=Ela roubou o meu cobertor ontem à noite.
#lug
pharmacy=farmácia|Is there a pharmacy near here?=Tem uma farmácia aqui perto?
traffic=trânsito|The traffic is terrible today.=O trânsito está terrível hoje.
sidewalk=calçada|A cat is sleeping on the sidewalk.=Um gato está dormindo na calçada.
corner=esquina|The bakery is on the corner.=A padaria fica na esquina.
#cop
headache=dor de cabeça|I have a headache.=Estou com dor de cabeça.
cough=tosse|That cough sounds bad.=Essa tosse parece feia.
fever=febre|He has a fever.=Ele está com febre.
medicine=remédio|Take your medicine after lunch.=Tome o seu remédio depois do almoço.`
];
