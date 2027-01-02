# Embarque no inglês

Curso de inglês com plano de 12 semanas, níveis, palavras, jogos, séries, vídeos e cartas. Cada pessoa tem a própria conta e pode estudar sozinha ou em dupla.

HTML, CSS e JavaScript puros, sem etapa de build. Banco e login no Supabase, site no Vercel (cada push na `main` publica).

| Pasta | O que tem |
| --- | --- |
| `index.html` | todas as telas |
| `css/` | `base.css` (geral) e `curso.css` (telas do curso) |
| `js/conteudo/` | plano, palavras de cada nível, séries, vídeos, fotos, ideias e dicionário |
| `js/telas/` | uma tela por arquivo |
| `js/jogos/` | exercícios, escrita com ajuda, caça-palavras e come-letras |
| `js/base.js` | utilidades, perfil e dados guardados no aparelho |
| `js/nuvem.js` | envio e leitura no Supabase |
| `js/conta.js` | entrar, convites, dupla e colegas |
| `js/app.js` | navegação e botões |
| `supabase/` | tabelas, regras de acesso e a função `conta` |
| `testes/` | `python3 testes/curso.py` (precisa do Playwright) |

## Contas

Só entra quem tem convite. A responsável pelo curso cria os convites em Ajustes, Colegas, e também o código para quem esquecer a senha. Os códigos não ficam salvos em lugar nenhum: o banco guarda só o hash.

Cada pessoa vê o que é dela. Quem forma dupla vê também o progresso, as palavras e as cartas da outra pessoa, e as duas dividem o plano da semana.
