"use strict";
/* ---------- dia a dia ----------
   INICIO: os dez primeiros níveis, só com coisas do cotidiano e frases curtinhas.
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
What do you like to do?=O que você gosta de fazer?`,
`#cor
red=vermelho|My bag is red.=Minha bolsa é vermelha.
blue=azul|I like blue.=Eu gosto de azul.
green=verde|The door is green.=A porta é verde.
black=preto|The cat is black.=O gato é preto.
#num
one=um|I have one key.=Eu tenho uma chave.
two=dois|I have two sisters.=Eu tenho duas irmãs.
three=três|I want three eggs.=Eu quero três ovos.
ten=dez|It's ten o'clock.=São dez horas.
#ani
dog=cachorro|The dog is big.=O cachorro é grande.
cat=gato|I have a cat.=Eu tenho um gato.
bird=pássaro|The bird is small.=O pássaro é pequeno.
fish=peixe|The fish is in the water.=O peixe está na água.
#apr
How old are you?=Quantos anos você tem?`,
`#com
apple=maçã|I eat an apple every day.=Eu como uma maçã todo dia.
meat=carne|I don't eat meat.=Eu não como carne.
salt=sal|I need salt.=Eu preciso de sal.
sugar=açúcar|No sugar, please.=Sem açúcar, por favor.
#cas
chair=cadeira|This chair is old.=Esta cadeira é velha.
wall=parede|The wall is white.=A parede é branca.
mirror=espelho|The mirror is in the bathroom.=O espelho está no banheiro.
soap=sabonete|Where is the soap?=Cadê o sabonete?
#hor
Monday=segunda-feira|I work on Monday.=Eu trabalho na segunda-feira.
Friday=sexta-feira|Today is Friday!=Hoje é sexta-feira!
Saturday=sábado|I sleep a lot on Saturday.=Eu durmo muito no sábado.
Sunday=domingo|We rest on Sunday.=A gente descansa no domingo.
#apr
What day is today?=Que dia é hoje?`,
`#fam
brother=irmão|My brother is tall.=Meu irmão é alto.
daughter=filha|She has a daughter.=Ela tem uma filha.
baby=bebê|The baby is sleeping.=O bebê está dormindo.
grandmother=avó|I love my grandmother.=Eu amo a minha avó.
#rou
jacket=jaqueta|I need a jacket.=Eu preciso de uma jaqueta.
hat=chapéu|I like your hat.=Gostei do seu chapéu.
socks=meias|My socks are wet.=Minhas meias estão molhadas.
bag=bolsa|My phone is in my bag.=Meu celular está na minha bolsa.
#dia
work=trabalhar|I work every day.=Eu trabalho todo dia.
study=estudar|I study at night.=Eu estudo à noite.
cook=cozinhar|I cook on Sunday.=Eu cozinho no domingo.
walk=andar, caminhar|I walk to school.=Eu vou a pé para a escola.
#apr
Do you have any brothers or sisters?=Você tem irmãos ou irmãs?`,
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
dessert=sobremesa|I always want dessert.=Eu sempre quero sobremesa.
#apr
What time do you wake up?=Que horas você acorda?`,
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
medicine=remédio|Take your medicine after lunch.=Tome o seu remédio depois do almoço.
#apr
Can you repeat that, please?=Pode repetir, por favor?`
];
