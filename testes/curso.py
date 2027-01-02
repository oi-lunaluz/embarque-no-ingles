"""Testa o site inteiro com um Supabase de mentira. Rodar na raiz do projeto: python3 testes/curso.py"""
import asyncio, datetime, functools, http.server, json, os, threading, uuid
from playwright.async_api import async_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOCK = """self.supabase={createClient(){let ev=()=>{};const S=x=>srv(x,localStorage.t||'');self.__mudou=()=>cb();let cb=()=>{};
const q=(t,o)=>({o,eq(c,v){o.w={...o.w,[c]:v};return q(t,o)},order(){return q(t,o)},range(a,b){return S({op:'select',t})},then(r,e){return S({op:o.op,t,d:o.d,w:o.w}).then(r,e)}});
const ses=()=>localStorage.t?{user:{email:localStorage.t}}:null;
return {auth:{getSession:async()=>({data:{session:ses()}}),onAuthStateChange(f){ev=f},signOut:async()=>{delete localStorage.t},updateUser:async()=>({}),
signInWithPassword:async c=>{const r=await S({op:'login',...c});if(r.error)return r;localStorage.t=c.email;return {data:{session:ses()}}}},
functions:{invoke:async(n,{body})=>{const r=await S({op:'conta',...body});return r.erro?{error:{context:{json:async()=>r}}}:{data:r}}},
rpc:(f,a)=>S({op:'rpc',f,a}),removeChannel(){},channel(){const c={on(a,b,f){cb=f;return c},subscribe(){return c}};return c},
from:t=>({select:()=>q(t,{op:'select'}),upsert:d=>q(t,{op:'upsert',d}),delete:()=>q(t,{op:'delete'}),update:d=>q(t,{op:'update',d})})}}}"""
class Banco:
    def __init__(s): s.p, s.it, s.conv, s.pag, s.fora = {}, {}, {}, [], False
    def novo(s, email, nome, **k): s.p[email] = dict(id=str(uuid.uuid4()), nome=nome, cor='lilas', avatar=None, temas=[], grupo=str(uuid.uuid4()), dona=False, senha='senha boa 1', **{}) | k; return s.p[email]
    def par(s, eu): return next((x for x in s.p.values() if x['grupo'] == eu['grupo'] and x['id'] != eu['id']), None)
    async def __call__(s, x, t):
        if s.fora: return {'error': {'message': 'Failed to fetch'}}
        eu, op = s.p.get(t), x['op']; pub = lambda p: {k: p[k] for k in ('id', 'nome', 'cor', 'avatar', 'temas')}
        if op == 'login': return {} if s.p.get(x['email'], {}).get('senha') == x['password'] else {'error': {'code': 'invalid_credentials', 'message': 'x'}}
        if op == 'conta':
            c = s.conv.get(x['codigo'])
            if not c: return {'erro': 'convite'}
            if x['email'] in s.p: return {'erro': 'existe'}
            s.novo(x['email'], x['nome'], senha=x['senha']); c['n'] -= 1
            if not c['n']: del s.conv[x['codigo']]
            return {'email': x['email']}
        if op == 'rpc':
            f = x['f']
            if f == 'meu_perfil': return {'data': eu and {'grupo': eu['grupo'], 'dona': eu['dona'], 'eu': pub(eu), 'par': s.par(eu) and pub(s.par(eu))}}
            if f == 'criar_convite': c = uuid.uuid4().hex[:12].upper().replace('0', 'Z').replace('1', 'Y'); s.conv[c] = {'n': x['a']['p_maximo'], 't': x['a']['p_tipo'], 'de': t}; return {'data': c}
            if f == 'entrar_dupla':
                c = s.conv.pop(x['a']['p_codigo'], None)
                if not c: return {'error': {'message': 'convite'}}
                eu['grupo'] = s.p[c['de']]['grupo']; s.avisa(); return {'data': s.p[c['de']]['nome']}
            if f == 'sair_dupla': eu['grupo'] = str(uuid.uuid4()); s.avisa(); return {}
            if f == 'colegas': return {'data': [{'id': p['id'], 'nome': p['nome'], 'email': e, 'vista': None, 'eu': e == t} for e, p in s.p.items()]}
            return {}
        if x['t'] == 'pessoas': eu.update(x['d']); s.avisa(); return {}
        if op == 'select': q = [eu['id'], eu['grupo'], (s.par(eu) or {}).get('id')]; return {'data': [{'dono': d, 'id': i, 'dados': v} for (d, i), v in s.it.items() if d in q]}
        if op == 'upsert':
            assert x['d']['dono'] in (eu['id'], eu['grupo']), x; s.it[(x['d']['dono'], x['d']['id'])] = x['d']['dados']
        if op == 'delete': s.it.pop((x['w']['dono'], x['w']['id']), None)
        s.avisa(); return {}
    def avisa(s):
        for g in s.pag: asyncio.ensure_future(g.evaluate('self.__mudou&&__mudou()'))
falhas = 0
def ck(nome, a, e=True):
    global falhas; falhas += a != e; print('ok   ' if a == e else 'FALHA', nome, '' if a == e else f'{a!r} x {e!r}')
async def main():
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=RAIZ)); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{srv.server_port}/'
    B = Banco()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        async def nova(w=375, h=740):
            c = await b.new_context(viewport={'width': w, 'height': h}, timezone_id='America/Porto_Velho', locale='pt-BR', has_touch=True); await c.expose_function('srv', B); g = await c.new_page(); g.set_default_timeout(6000)
            g.on('pageerror', lambda e: ck('erro na página', str(e), '')); await g.clock.set_fixed_time(datetime.datetime(2027, 1, 5, 16, tzinfo=datetime.timezone.utc)); await g.route('**/vendor/supabase.js', lambda r: r.fulfill(body=MOCK, content_type='text/javascript')); await g.route('https://**', lambda r: r.abort()); B.pag.append(g); return g
        async def foto(g, n):
            if os.environ.get('FOTOS'): await g.evaluate("document.getElementById('aviso').hidden=true;document.querySelector('.menu').style.position='static'"); await g.screenshot(path=f"{os.environ['FOTOS']}/{n}.png", full_page=True); await g.evaluate("document.querySelector('.menu').style.position=''")
        aviso = lambda g: g.inner_text('#aviso-texto')
        async def aba(g, t):
            if await g.locator(f'#menu a[href="#{t}"]').count(): return await g.click(f'#menu a[href="#{t}"]')
            await g.click('#abrir-mais'); await g.click(f'#mais a[href="#{t}"]')
        # conta nova por convite
        g = await nova(); B.conv['ABCDEFGH2345'] = {'n': 1, 't': 'conta', 'de': None}; await g.goto(U); ck('pede para entrar', await g.inner_text('#en-titulo'), 'Entrar no curso'); await foto(g, 'c1-entrar')
        await g.fill('#en-email', 'x@x.com'); await g.fill('#en-senha', 'errada00'); await g.click('#en-botao'); await g.wait_for_function("document.getElementById('en-erro').textContent"); ck('senha errada', await g.inner_text('#en-erro'), 'O e-mail ou a senha não conferem.')
        await g.goto(U + '#convite-ABCDEFGH2345'); await g.wait_for_selector('#en-nome'); ck('código some do endereço', '#' in g.url, False); await foto(g, 'c2-criar')
        await g.fill('#en-nome', 'Ana'); await g.fill('#en-email', 'Ana@x.com'); await g.fill('#en-senha', 'frase boa 1'); await g.fill('#en-repete', 'frase boa'); await g.click('#en-botao'); ck('repete diferente', await g.inner_text('#en-erro'), 'As duas senhas estão diferentes.')
        await g.fill('#en-repete', 'frase boa 1'); await g.click('#en-botao'); await g.wait_for_selector('#hoje-titulo'); ck('entrou', await g.inner_text('#hoje-titulo'), 'Oi, Ana!'); ck('convite gasto', B.conv, {})
        # sozinha
        await foto(g, 's1-hoje'); ck('sem linha da dupla', await g.locator('.par').count(), 0); await g.click('[id^=rfiz-]'); ck('marcou', await aviso(g), '1 h de inglês ✓')
        for t in ('plano', 'palavras', 'series', 'videos', 'cartas', 'ideias'): await aba(g, t); await foto(g, 's-' + t); ck(f'{t}: só ela', await g.locator(f'#tela-{t} .par').count(), 0); ck(f'{t}: cabe', await g.evaluate('document.documentElement.scrollWidth'), 375)
        ck('sem tema LGBT', 'sáfic' in await g.evaluate("(filtroVideo='todos',abrirTela('videos'),document.getElementById('videos').innerText)"), False)
        await aba(g, 'palavras'); await g.click('#aprender-ir'); await g.wait_for_selector('.exemplo .pl')
        for _ in range(6): await g.click('#nova-vista')
        await g.click('[data-acao=parar-jogo] >> nth=0'); ck('aprendeu 6', await g.inner_text('.aprender-topo b'), '6 de 12')
        await g.click('#treino-escrever'); ck('com ajuda', await g.locator('#casas').count(), 1); await g.fill('#jogo-r', await g.evaluate('jogo.certa')); await g.press('#jogo-r', 'Enter'); ck('acertou', 'Isso' in await g.inner_text('.volta')); await g.click('[data-acao=parar-jogo]')
        await g.click('#treino-come'); await g.wait_for_timeout(300); await foto(g, 's-come'); await g.click('[data-acao=parar-jogo]'); await g.click('#treino-caca'); await foto(g, 's-caca'); await g.click('[data-acao=parar-jogo]')
        await aba(g, 'cartas'); await g.fill('#carta', 'Hello, my name is Ana.'); await g.click('#salvar-carta'); ck('carta', await aviso(g), 'Carta guardada ✓'); await g.wait_for_timeout(1300)
        ana = B.p['ana@x.com']; ck('salvou no dono certo', (ana['id'], 'carta-s01') in B.it and (ana['id'], 's01d2') in B.it); ck('nada no grupo', [k for k in B.it if k[0] == ana['grupo']], [])
        await g.reload(); await g.wait_for_selector('#carta'); await g.wait_for_timeout(300); ck('recarregou', await g.input_value('#carta'), 'Hello, my name is Ana.')
        # falar, personagens e medalhas (com um reconhecimento de voz de mentira: devolve o que estiver em self.dito)
        VOZ = """self.SpeechRecognition=class{start(){self.lingua=this.lang;setTimeout(()=>{const l=[].concat(self.dito||[]);if(self.vozErro){this.onerror({error:self.vozErro});return this.onend()}if(l.length)this.onresult({results:[Object.assign(l.map(t=>({transcript:t})),{isFinal:true})]});this.onend()},60)}stop(){}abort(){}}"""
        await g.context.add_init_script(VOZ); await g.reload(); await g.wait_for_selector('#carta'); await aba(g, 'palavras'); await g.wait_for_selector('#falas button'); await foto(g, 'f0-palavras')
        async def diz(t): await g.evaluate('t=>{self.dito=t}', t); await g.click('#mic'); await g.wait_for_selector('.volta')
        await g.click('#treino-fala-le'); await foto(g, 'f1-ler'); w = await g.evaluate('jogo.fila[0].en'); await diz(['banana split', w.upper()]); ck('fala certa', await g.evaluate('jogo.resp.tipo'), 'certo'); ck('em inglês', await g.evaluate('lingua'), 'en-US'); await foto(g, 'f2-certo')
        await g.click('#fala-proxima'); await diz(['purple monkey']); ck('fala errada', await g.evaluate('jogo.resp.tipo'), 'errado'); await foto(g, 'f3-errado'); await diz([await g.evaluate('jogo.fila[1].en')]); ck('consertou', await g.evaluate('jogo.certos'), 2)
        await g.evaluate("self.vozErro='not-allowed'"); await g.click('#fala-proxima'); await g.click('#mic'); await g.wait_for_function("document.getElementById('voz-diz').textContent.includes('bloqueado')"); await g.evaluate("self.vozErro=''")
        for _ in range(await g.evaluate('jogo.total-jogo.i')): await g.click('#fala-proxima')
        ck('resultado', 'saíram claras' in await g.inner_text('#jogo-fim')); await foto(g, 'f4-fim'); await g.click('[data-acao=parar-jogo] >> nth=0'); ck('resumo', '2 de ' in await g.inner_text('#falas-resumo'))
        await g.click('#treino-fala-frase'); f = await g.evaluate('jogo.fila[0].en'); ps = f.split(); await diz([' '.join(ps[:-1])]); await foto(g, 'f5-frase'); ck('mostra a que faltou', await g.locator('.nao-foi').count(), 1); await g.click('[data-acao=parar-jogo] >> nth=0')
        await g.click('#treino-fala-pt'); pt = await g.evaluate('jogo.fila[0].pt'); await diz([pt]); ck('português', [await g.evaluate('jogo.resp.tipo'), await g.evaluate('lingua')], ['certo', 'pt-BR']); await g.click('#fala-proxima'); await diz(['abacaxi']); await g.click('#fala-valeu'); ck('eu falei certo', await g.evaluate('jogo.certos'), 2); await g.click('[data-acao=parar-jogo] >> nth=0')
        A = lambda c, d: g.evaluate('([c,d])=>avaliarIngles(c,[d]).tipo', [c, d]); P = lambda c, d: g.evaluate('([c,d])=>avaliarPortugues(c,[d]).tipo', [c, d])
        ck('ouvido', [await A("I'm from Brazil.", 'I am from Brazil'), await A('eleven', '11'), await A('sunflower', 'sun flower'), await A("My bad, I forgot to call you.", 'my bed I forgot to call you'), await A('ship', 'sheep'), await A("It's a quarter past nine.", "it's a quarter past 9")], ['certo', 'certo', 'certo', 'certo', 'errado', 'certo'])
        ck('traduzido', [await P('atrasado', 'atrasada'), await P('barriga, estômago', 'estômago'), await P('doze', '12'), await P('pegar emprestado', 'pegar emprestado'), await P('fio', 'filho'), await P('pôr do sol', 'por do sol'), await P('quinze minutos, um quarto', '15 minutos')], ['certo', 'certo', 'certo', 'certo', 'errado', 'certo', 'certo'])
        # 100%: medalha e minijogo
        await g.click('#treino-pares')
        for i in range(await g.evaluate('jogo.total')): await g.click(f'[data-par=e{i}]'); await g.click(f'[data-par=d{i}]')
        await g.wait_for_selector('#premio'); ck('medalha nova', 'Abelha certeira' in await g.inner_text('.medalhas-novas')); await foto(g, 'f6-premio'); await g.click('#premio'); await g.wait_for_timeout(200); await g.evaluate("jogo.frutas=[{t:'laranja',x:jogo.x,y:330,v:0},{t:'ouro',x:200,y:200,v:0},{t:'pedra',x:80,y:150,v:0}]"); await g.wait_for_timeout(150); ck('pegou laranja', int(await g.inner_text('#lar-pontos')) >= 1); await foto(g, 'f7-laranjas')
        await g.evaluate('jogo.falta=.01'); await g.wait_for_selector('#jogo-fim'); ck('recorde', await g.inner_text('#jogo-fim'), 'Recorde novo!'); await foto(g, 'f8-recorde'); await g.click('[data-acao=parar-jogo] >> nth=0'); ck('gastou o prêmio', await g.locator('#premio-guardado').count(), 0)
        await g.click('#abrir-ajustes'); await foto(g, 'f9-medalhas'); ck('coleção', await g.locator('#medalhas li').count(), 8); ck('medalhas: cabe', await g.evaluate('document.documentElement.scrollWidth'), 375)
        # erro e acerto escrevendo, com a personagem; subir de nível
        await aba(g, 'palavras'); await g.click('#treino-escrever'); await g.fill('#jogo-r', 'zzz'); await g.press('#jogo-r', 'Enter'); ck('personagem no erro', await g.locator('.cena.errado .pers').count(), 1); await foto(g, 'f10-erro'); await g.click('[data-acao=parar-jogo] >> nth=0')
        await g.click('#fazer-teste'); 
        for _ in range(10):
            await g.evaluate("responder(jogo.certa)" ) if await g.locator('#jogo-r').count() else await g.evaluate("(()=>{const j=jogo;j.certa=j.fila[j.i].en;responder(j.certa)})()"); await g.click('#jogo-ir')
        ck('subiu', await g.evaluate('nivelDe(eu)'), 2); ck('medalha do nível', 'Nível 1' in await g.inner_text('.medalhas-novas')); await foto(g, 'f11-nivel'); await g.click('[data-acao=parar-jogo] >> nth=0')
        await g.evaluate("por('aula:nivel:eu',{n:3,b:0})"); await g.click('#aprender-ir'); await foto(g, 'f12-tema'); await g.click('[data-acao=parar-jogo] >> nth=0'); await g.evaluate("por('aula:nivel:eu',{n:2,b:0})")
        # conteúdo: 12 palavras por nível, nenhuma repetida, começo curtinho e toda palavra das frases com tradução
        ck('níveis', await g.evaluate("[TRILHA.length===NOMES_NIVEL.length,TRILHA.every(x=>x.palavras.length===12)].join()"), 'true,true')
        ck('repetidas', await g.evaluate("TRILHA.flatMap(x=>x.palavras.map(w=>limpo(w.en))).filter((w,i,l)=>l.indexOf(w)!==i)"), [])
        ck('sem exemplo', await g.evaluate("TRILHA.flatMap(x=>x.palavras).filter(w=>!w.ex||!w.exPt).map(w=>w.en)"), [])
        ck('exemplo sem a palavra', await g.evaluate("INICIO.map(lerBloco).flatMap(x=>x.palavras).filter(w=>!achaNaFrase(w.en,w.ex)).map(w=>w.en)"), [])
        ck('começo curto', await g.evaluate("TRILHA.slice(0,FACEIS).flatMap(x=>x.palavras).filter(w=>w.ex.length>40).map(w=>w.en)"), [])
        ck('sem tradução', await g.evaluate("[...new Set(INICIO.map(lerBloco).flatMap(x=>x.frases).flatMap(f=>f[0].match(RE_PALAVRA)).filter(p=>!significado(p)))]"), [])
        # a carinha fala uma frase inteira, e o "não sei" tem as dele
        await g.click('#treino-escrever'); await g.click('[data-acao=nao-sei]'); ck('nem tentou', await g.evaluate("ZOEIRA.vazio.includes(document.querySelector('.cena .fala-balao').textContent)")); await foto(g, 'z1-vazio'); await g.click('#jogo-ir'); await g.evaluate("responder(jogo.certa)"); ck('obrigação', await g.evaluate("ZOEIRA.certo.includes(document.querySelector('.cena .fala-balao').textContent)")); await foto(g, 'z2-certo')
        await g.set_viewport_size({'width': 320, 'height': 640})
        ck('balões cabem', await g.evaluate("Object.values(ZOEIRA).flat().filter(f=>{document.querySelector('.cena .fala-balao').textContent=f;return document.documentElement.scrollWidth>320})"), []); await g.set_viewport_size({'width': 375, 'height': 740}); await g.click('[data-acao=parar-jogo] >> nth=0')
        # séries: começar, avançar, terminar e receber a próxima; adicionar a própria; o botão Mais
        await aba(g, 'series'); ck('indica a primeira', await g.inner_text('#series-indica h2'), 'Hora de Aventura'); await foto(g, 'q1-series'); ck('esconde tema LGBT', await g.locator('#s-ver-steven').count(), 0)
        await g.click('#indica-ver'); ck('vendo', 'Temporada 1, episódio 1' in await g.inner_text('#vendo-aventura')); await g.click('#mais-ep-aventura'); ck('avançou', 'episódio 2' in await g.inner_text('#vendo-aventura')); ck('próxima', await g.inner_text('#series-indica h2'), 'Kipo e os Animonstros')
        await g.click('#nova-serie'); await g.fill('#f-serie', 'haunted hotel'); await g.fill('#f-te', '2'); await g.fill('#f-ep', '3'); await g.click('#formulario .bt-cheio'); ck('reconhece a do catálogo', 'Temporada 2, episódio 3' in await g.inner_text('#vendo-hotel'))
        await g.click('#nova-serie'); await g.fill('#f-serie', 'Minha <b>série</b>'); await g.click('#formulario .bt-cheio'); ck('série própria', await g.locator('.serie-vendo').count(), 3); await foto(g, 'q2-vendo'); ck('séries: cabe', await g.evaluate('document.documentElement.scrollWidth'), 375)
        await g.click('#fim-serie-aventura'); ck('terminou', await aviso(g), 'Próxima indicação: Kipo e os Animonstros'); await g.click('#indica-vi'); await g.click('#indica-vi'); ck('subiu de fase', await g.inner_text('#series-indica h2'), '(Des)encanto')
        await g.click('#abrir-mais'); await g.wait_for_timeout(200); await g.screenshot(path=(os.environ.get('FOTOS') or '/tmp') + '/q3-mais.png'); await g.click('#mais a[href="#plano"]'); ck('mais fecha', [await g.evaluate("document.getElementById('mais').open"), await g.get_attribute('#abrir-mais', 'aria-current')], [False, 'page'])
        await g.evaluate("abertos.add(dataAula(0,4)),desenhar()"); ck('plano mostra a série', 'Hotel Assombrado' in await g.inner_text('#plano-dias') or 'Minha' in await g.inner_text('#plano-dias'))
        # cenas: os quatro passos, com erro no meio, e a palavra no caderno
        ck('cena tem as opções certas', await g.evaluate("CENAS.every(c=>/\\[.+\\]/.test(c.frase)&&c.ate>c.de&&c.ate-c.de<=40&&!c.outras.includes(alvoCena(c))&&textoCena(c).split(' ').length<15)"))
        await aba(g, 'series'); await g.click('#cena-aventura'); ck('cena: destaque', await g.inner_text('#cena-corpo mark'), 'last straw'); ck('cena: trecho', 'start=7&end=14' in await g.get_attribute('#cena-video iframe', 'src')); await g.wait_for_timeout(300); await g.screenshot(path=(os.environ.get('FOTOS') or '/tmp') + '/c1.png')
        await g.click('#cena-adiante'); ck('cena: esconde a resposta', await g.locator('#cena-corpo mark').count(), 0); await g.click('.cena-ops button:text-is("last train")'); ck('cena: erro', 'Não é essa' in await g.inner_text('#cena-corpo')); await g.click('.cena-ops button:text-is("last straw")'); await g.wait_for_timeout(900); await g.screenshot(path=(os.environ.get('FOTOS') or '/tmp') + '/c2.png'); await g.click('#cena-adiante')
        await g.press('#cena-campo', 'Enter'); ck('cena: vazio', await g.evaluate("ZOEIRA.vazio.includes(document.querySelector('#cena-corpo .fala-balao').textContent)")); await g.click('#cena-tentar'); await g.fill('#cena-campo', 'Last Straw'); await g.press('#cena-campo', 'Enter'); await g.click('#cena-adiante')
        await g.wait_for_timeout(200); await g.screenshot(path=(os.environ.get('FOTOS') or '/tmp') + '/c3.png'); ck('cena: cabe', await g.evaluate("[document.getElementById('cena-janela').scrollWidth<=document.getElementById('cena-janela').clientWidth,document.documentElement.scrollWidth]"), [True, 375])
        await g.click('#cena-adiante'); ck('cena: no caderno', await g.evaluate("!!minhaPalavra('last straw')&&cenaFeita('aventura')")); await g.click('#cena-sair'); await g.wait_for_timeout(200); ck('cena: vídeo desligado', await g.locator('#cena-video iframe').count(), 0)
        # sem internet
        B.fora = True; await aba(g, 'palavras'); await g.fill('#np-en', 'river'); await g.fill('#np-pt', 'rio'); await g.press('#np-pt', 'Enter'); await g.wait_for_timeout(1200); ck('avisa sem conexão', 'Sem conexão' in await g.inner_text('#estado-texto')); await g.reload(); await g.wait_for_timeout(500); ck('abre sem internet', await g.is_visible('#conteudo')); B.fora = False; await g.evaluate("dispatchEvent(new Event('online'))"); await g.wait_for_timeout(1500); ck('mandou depois', any(v.get('en') == 'river' for v in B.it.values()))
        # dupla
        B.novo('dona@x.com', 'Dona', dona=True, cor='verde', temas=['lgbt']); d = await nova(); await d.goto(U); await d.fill('#en-email', 'dona@x.com'); await d.fill('#en-senha', 'senha boa 1'); await d.click('#en-botao'); await d.wait_for_selector('#hoje-titulo')
        await d.click('#abrir-ajustes'); await d.wait_for_selector('.colega'); await foto(d, 'd1-ajustes'); ck('vê colegas', await d.locator('.colega').count(), 2); ck('Ana não vê', await g.evaluate("abrirTela('ajustes'),document.getElementById('aj-colegas').hidden"))
        await d.click('[data-acao=convidar] >> nth=0'); await d.wait_for_selector('.codigo'); ck('link do convite', '/#convite-' in await d.input_value('#f-link-convite')); await foto(d, 'd2-convite'); await d.click('[data-acao=fechar]')
        await d.click('[data-acao=convidar-dupla]'); await d.wait_for_selector('.codigo'); link = await d.input_value('#f-link-convite'); await d.click('[data-acao=fechar]')
        await g.goto(link); await g.wait_for_selector('#janela[open]'); await g.click('#formulario .bt-cheio'); await g.wait_for_function("document.getElementById('aviso-texto').textContent.includes('Agora')"); ck('formou dupla', await aviso(g), 'Agora você estuda com Dona ✓'); await d.wait_for_timeout(900)
        for q, n in ((g, 'ana'), (d, 'dona')):
            for t in ('hoje', 'plano', 'palavras', 'cartas'): await aba(q, t); await foto(q, f'dupla-{n}-{t}'); ck(f'{n} {t}: cabe', await q.evaluate('document.documentElement.scrollWidth'), 375)
        ck('Dona vê a carta lacrada', 'Mande a sua' in await d.inner_text('#carta-dela')); await d.fill('#carta', 'Hi Ana'); await d.click('#salvar-carta'); await d.click('#abrir-envelope'); ck('abriu', 'my name is Ana' in await d.inner_text('#carta-dela'))
        ck('cores', [await q.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--eu-texto').trim()") for q in (g, d)], ['#5E4392', '#2F6424'])
        await d.evaluate("por('aula:semana',{dias:[['videos',60],['conversa',60],['videos',60],['carta',60],['serie',30],['folga',0],['livre',30]]})"); await g.wait_for_timeout(1500); ck('plano é dos dois', await g.evaluate("semanaNossa()[5][0]"), 'folga')
        await g.evaluate("por('aula:nivel:par',{n:9})"); ck('não mexe na outra pessoa', await g.evaluate("nivelDe('par')"), 1)
        await aba(d, 'series'); await d.wait_for_timeout(4000); ck('indicação com tema', await d.inner_text('#series-indica h2'), 'Steven Universo'); await foto(d, 'q4-lgbt')
        ck('tema LGBT só para Dona', [await q.evaluate("videosDoCurso().length") for q in (g, d)] == [await g.evaluate('VIDEOS.filter(v=>!v.lgbt).length'), await d.evaluate('VIDEOS.length')])
        await d.click('#abrir-ajustes'); await foto(d, 'd3-ajustes-dupla'); await d.click('[data-acao=sair-dupla]'); await d.click('#formulario .bt-cheio'); await d.wait_for_timeout(900); ck('desfez', await d.evaluate('temDupla()'), False); await d.click('[data-acao=sair]'); await d.wait_for_selector('#en-email'); ck('saiu e limpou', await d.evaluate("[localStorage.getItem('ingles:dados'),Object.keys(itens).length].join()"), ',0')
        await g.set_viewport_size({'width': 1200, 'height': 800}); await aba(g, 'plano'); await foto(g, 'largo-plano'); await g.set_viewport_size({'width': 320, 'height': 640})
        for t in ('hoje', 'plano', 'palavras', 'videos', 'cartas', 'ideias'): await aba(g, t); ck(f'320 {t}', await g.evaluate('document.documentElement.scrollWidth'), 320)
        await b.close()
    print('falhas:', falhas)
asyncio.run(main())
