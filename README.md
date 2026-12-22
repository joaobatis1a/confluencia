# Confluência

**Plataforma cívica do Recife: do relato no mapa à obra entregue** · React · TypeScript · Supabase · MapLibre

[![Site no ar](https://img.shields.io/badge/site-online-FBBF24?style=flat-square)](https://confluencia-liart.vercel.app)
[![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-3675B8?style=flat-square)](LICENSE)

> **Projeto acadêmico desenvolvido em equipe (3 pessoas), 4º período.**
> Minha atuação: liderança do time e revisão dos pull requests, base do projeto, Feed com o mapa 3D e a interface do sistema (landing, entrar, perfil, notificações, área do órgão e PWA).
> Repositório da equipe: este mesmo, [joaobatis1a/confluencia](https://github.com/joaobatis1a/confluencia).

O Confluência liga quem mora no Recife ao órgão público que pode resolver o problema. O morador relata no mapa, a vizinhança apoia, o órgão responde em público, transforma o relato em projeto, abre uma consulta com voto secreto e mostra a obra numa linha do tempo com prazos previstos e reais.

🔗 **Site no ar:** [confluencia-liart.vercel.app](https://confluencia-liart.vercel.app)

![Landing nova do Confluência no computador e no celular: o título "Sua cidade tem voz." sobre o mapa 3D do centro do Recife com os relatos reais](docs/img/preview.png)

## Sobre

- **Feed:** mapa 3D do Recife com os relatos e colunas que sobem onde a repercussão é maior. O mapa fica preso à cidade e aceita relatos só dentro dela.
- **Relatar:** ponto no mapa, 8 categorias, foto e bairro escolhido entre os 94 bairros oficiais. Relato anônimo é possível (em Segurança, sempre anônimo).
- **Repercussão:** cada relato ganha peso pela recorrência na área e pelos apoios. Dá para apoiar, comentar e seguir bairros.
- **Projetos:** 5 etapas públicas (proposto, consulta, aprovado, execução, concluído), com custo, fotos e linha do tempo que mostra o atraso de cada marco em dias.
- **Consulta pública:** voto secreto, com comprovante que qualquer pessoa pode conferir. O órgão não vota.
- **Área do órgão:** fila de relatos por urgência com resposta oficial, quadro dos projetos do órgão, criação de projeto ligado a um relato e atualização guiada da obra.
- **Notificações:** tela própria, com filtros, grupos por dia e marcar como lida.
- **App instalável (PWA):** abre sem internet, guarda os blocos do mapa já vistos e avisa quando há versão nova. No celular, a navegação fica numa barra de abas embaixo.

## Contas de demonstração

O cadastro está fechado no MVP. A tela **Entrar** tem um botão para cada conta:

| Conta | Papel |
|---|---|
| Marina (moradora) | Relata, apoia, comenta, segue bairros e vota |
| Secretaria de Mobilidade (órgão) | Responde relatos, cria projetos, abre consulta e publica atualizações |

## O que ficou fora do MVP

| Fora | Por quê | Consequência hoje |
|---|---|---|
| Login com CPF ou gov.br | Exige credenciamento | A identidade é e-mail e senha. O voto é consultivo e a tela diz isso |
| Cadastro aberto | Sem identidade oficial, cada conta nova seria um voto a mais | Só as contas de demonstração e as criadas pelo time |
| Modelo preditivo de impacto | Não há dados nem modelo | A simulação de antes e depois é marcada como ilustrativa |
| Moderação automatizada | Fora do escopo | Relato ofensivo ou falso sai só apagando no banco |

Detalhes em [Limitações e próximos passos](docs/limitacoes-e-proximos-passos.md).

## Decisões de design

- **O mapa do topo da landing é uma imagem.** O Recife em 3D é desenhado uma vez pelo script `scripts/gerar-mapa-hero.mjs`, e os relatos reais entram por cima, na posição certa, com uma conta de projeção. A landing não baixa o MapLibre.
- **O mapa do Feed se ajusta ao aparelho.** Em celular simples ou com economia de dados, o mapa usa menos resolução, prédios só de perto e nada de animação contínua.
- **As regras ficam no banco.** Voto, resposta oficial e anonimato são garantidos por funções e Row Level Security no Supabase, não só pela tela. No modo de demonstração não há banco, então essas regras não valem ali; ligar o Supabase as reativa.
- **Uma visão por papel.** O mesmo endereço mostra o Feed para a moradora e a fila de relatos para o órgão.

## Stack

- **[React 19](https://react.dev) e [TypeScript](https://www.typescriptlang.org)**: interface e tipos do contrato de dados.
- **[Vite 8](https://vite.dev)**: build, com cada página carregada sob demanda.
- **[Tailwind CSS v4](https://tailwindcss.com)**: estilos, com os tokens do design system em `src/index.css`.
- **[MapLibre GL](https://maplibre.org) e [deck.gl](https://deck.gl)**: mapa 3D do Feed, com o estilo do [OpenFreeMap](https://openfreemap.org) (sem chave de API).
- **[Framer Motion](https://motion.dev) e [GSAP](https://gsap.com)**: animações da interface e da landing.
- **[Supabase](https://supabase.com)**: Postgres, autenticação, Row Level Security e tempo real.
- **[vite-plugin-pwa](https://vite-pwa-org.netlify.app)**: service worker e cache offline.
- **[Playwright](https://playwright.dev)**: testes de ponta a ponta, com checagem de acessibilidade pelo axe.

## Requisitos

- Node.js 24.16 e npm 11.13 (versões testadas)
- Nenhum para a demonstração. Com o Supabase (opcional), um projeto gratuito

## Como rodar localmente

Modo de demonstração (padrão, sem banco):

```bash
git clone https://github.com/joaobatis1a/confluencia.git
cd confluencia
npm install
npm run dev
```

Acesse `http://localhost:5173`. Na tela Entrar, escolha a conta da moradora ou a do órgão. Os dados são de demonstração e voltam ao estado inicial ao recarregar a página.

### Conectar ao Supabase (opcional)

Crie um projeto no Supabase e aplique as migrations de `supabase/migrations/` em ordem (0001 a 0016), depois os seeds `seed-social-demo.sql` e `seed_projetos.sql`. O passo a passo está em [supabase/README.md](supabase/README.md). Depois, copie `.env.example` para `.env.local` e preencha:

```bash
VITE_DATA_SOURCE=supabase
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima
```

Sem `VITE_DATA_SOURCE=supabase`, o app fica no modo de demonstração.

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor local |
| `npm run lint` | Verificação com oxlint |
| `npm run e2e` | Build e testes de ponta a ponta com Playwright |
| `npm run test:rls` | Tenta burlar as regras do banco pela API, como moradora e como órgão (precisa do Supabase) |
| `node scripts/gerar-mapa-hero.mjs` | Gera de novo as imagens do mapa da landing |

## Build / deploy

```bash
npm run build
```

O resultado fica em `dist/`. O deploy é feito pela [Vercel](https://vercel.com) a cada merge na `main`, com preview por pull request. O `vercel.json` manda toda rota para o `index.html` e define os cabeçalhos de segurança e do service worker. Para o site de demonstração, a Vercel não precisa de variável. Com o Supabase, defina `VITE_DATA_SOURCE=supabase` e as duas `VITE_SUPABASE_*`. Ficam fora do Git: `node_modules/`, `dist/`, `.env.local`, `test-results/` e `playwright-report/`.

## Estrutura

```
confluencia/
├── src/
│   ├── pages/              # landing, entrar, notificações e 404
│   ├── features/feed/      # Feed: mapa, relatos, relatar, perfil público
│   ├── features/projetos/  # Projetos: lista, detalhe, votação, criar projeto
│   ├── features/gestor/    # área do órgão: fila de relatos e quadro de projetos
│   ├── components/         # barra do topo, barra de abas do celular, sino e peças comuns
│   ├── pwa/                # aviso de versão nova e de sem conexão
│   ├── lib/                # cliente Supabase, bairros, estilo do mapa, desempenho
│   └── types/database.ts   # contrato de dados
├── supabase/migrations/    # esquema, RLS e funções (0001 a 0016)
├── scripts/                # teste de RLS, de cabeçalhos e gerador do mapa da landing
├── e2e/                    # testes de ponta a ponta (Playwright)
├── public/                 # ícones, manifesto do app e imagens do mapa
└── docs/                   # documentação do projeto
```

## Status do desenvolvimento

- ✅ Feed, relatar, apoios, comentários e bairros seguidos
- ✅ Projetos, consulta pública e verificação de comprovante
- ✅ Área do órgão e notificações
- ✅ App instalável e uso sem internet
- ✅ 53 testes de ponta a ponta passando

A documentação completa está em [docs/README.md](docs/README.md), com a [visão do produto](docs/visao-produto.md), o [guia de uso](docs/guia-de-uso.md), a [arquitetura](docs/arquitetura.md) e o [banco de dados](docs/banco-de-dados.md).

## Créditos

- **João Batista Neto** ([@joaobatis1a](https://github.com/joaobatis1a)): líder do time, Feed e geolocalização, interface do sistema.
- **Ana Beatriz** ([@anabeatrizlsf](https://github.com/anabeatrizlsf)): front-end de Projetos, votação e apoio ao banco.
- **Guilherme Araújo** ([@guiaraujoo](https://github.com/guiaraujoo)): Supabase, autenticação, RLS, regras de votação e deploy.
- **Mapa:** dados do [OpenStreetMap](https://www.openstreetmap.org/copyright) e estilo do [OpenFreeMap](https://openfreemap.org).
- **Fotos dos bairros e dos projetos:** [Wikimedia Commons](https://commons.wikimedia.org), com licenças livres. O autor e a licença aparecem em cada foto.

Quem fez o quê, com evidência no histórico, está em [docs/contribuicoes.md](docs/contribuicoes.md).

## Autor

**João Batista Neto**, desenvolvedor front-end.

- GitHub: [@joaobatis1a](https://github.com/joaobatis1a)
- LinkedIn: [joao-batista-silva-neto](https://linkedin.com/in/joao-batista-silva-neto)
- E-mail: [profissionalba1is1a@gmail.com](mailto:profissionalba1is1a@gmail.com)

## Licença

Distribuído sob a licença MIT. Veja [LICENSE](LICENSE).
