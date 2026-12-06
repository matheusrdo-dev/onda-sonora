# 🌊 Onda Sonora — servidor próprio

Aplicativo de música estilo Spotify, com servidor próprio em Node.js.
Qualquer artista pode enviar músicas, e todo mundo que acessa o site vê o
mesmo acervo — diferente da versão só-navegador, onde cada pessoa via só as
próprias músicas.

## O que tem aqui

```
onda-sonora-servidor/
├── server.js          # Servidor Node.js (sem dependências externas)
├── package.json       # Configuração do projeto
├── .gitignore         # Ignora node_modules/, uploads/ e data.json
├── data.json          # Banco de dados (criado na primeira execução)
├── uploads/           # Músicas enviadas pelos artistas
├── public/
│   ├── index.html     # Interface do aplicativo
│   ├── style.css      # Visual neon do app
│   └── app.js         # Player, busca, curtidas, upload e playlists
└── README.md          # Este guia
```

## Planos e monetização

O app já tem a tela **Planos** com registro de interesse (sem cobrança real
ainda — os pagamentos entram no passo 2 dos próximos passos):

| Plano | Preço | O que inclui |
|---|---|---|
| **Grátis** | R$ 0 | Ouvir músicas com anúncios |
| **Premium** | R$ 9,90/mês | Sem anúncios, download offline, qualidade de som maior |
| **Destaque** | R$ 19,90/7 dias | Música do artista em destaque na página inicial |
| **Artista Pro** | R$ 14,90/mês | Upload ilimitado e estatísticas de ouvintes |
| **Gorjetas** | R$ 5 / 10 / 20 / 50 | Apoio direto ao artista (comissão de 15%) |

Também dá para buscar **parcerias locais** (comércios e eventos da região).

## Como rodar no seu computador

1. Instale o **Node.js LTS** em https://nodejs.org (versão 18 ou superior)
2. Abra o terminal nesta pasta e rode:
   ```
   node server.js
   ```
3. Abra o navegador em **http://localhost:3000**

Pronto: o aplicativo já abre com 3 músicas de demonstração. Envie uma música
pelo formulário e ela fica salva na pasta `uploads/` e no `data.json`.

## Como colocar no ar (servidor próprio)

### Opção 1 — Railway (mais fácil, recomendado para começar)

1. Crie uma conta em https://railway.app
2. Suba este projeto para um repositório no GitHub
3. No Railway: **New Project → Deploy from GitHub repo** e escolha o repositório
4. O Railway detecta o Node.js e roda `npm start` sozinho
5. Ele gera um endereço público (ex: `onda-sonora.up.railway.app`)
6. Pronto: qualquer pessoa no mundo acessa pelo link

Custo: plano gratuito para começar; depois, cerca de US$ 5/mês conforme o uso.

### Opção 2 — Render (também simples)

1. Crie uma conta em https://render.com
2. **New → Web Service → Build from GitHub repo**
3. Build Command: `npm install` · Start Command: `npm start`
4. O Render gera o endereço público

Custo: plano gratuito para começar (o servidor "dorme" sem uso e demora uns
segundos para acordar); plano pago a partir de US$ 7/mês.

### Opção 3 — VPS (mais controle, para crescer)

1. Contrate uma VPS (Hostinger, Contabo ou DigitalOcean — a partir de ~R$ 20/mês)
2. Instale o Node.js no servidor e copie o projeto
3. Rode com PM2 para o servidor nunca cair: `pm2 start server.js`
4. Configure o Nginx como proxy reverso e o HTTPS gratuito com Certbot
5. Aponte seu domínio (ex: `ondasonora.com.br`) para o IP da VPS

## Domínio (opcional, mas recomendado)

- Registre em https://registro.br — cerca de R$ 40 por ano para `.com.br`
- Aponte o domínio para o endereço do Railway/Render ou para a VPS

## Custos resumidos

| Item | Custo |
|---|---|
| Hospedagem (Railway/Render, início) | Grátis |
| Hospedagem (depois) | ~US$ 5–7/mês |
| Domínio `.com.br` | ~R$ 40/ano |
| VPS (quando crescer) | ~R$ 20–40/mês |

## Atenção — direitos das músicas

- Só publique músicas com autorização do artista. O formulário já avisa
  quem envia que ele é responsável pela música.
- Músicas de demonstração usam amostras gratuitas (SoundHelix).
- Se alguém enviar música sem autorização, remova: apague o arquivo da
  pasta `uploads/` e o item correspondente do `data.json`.

## Próximos passos

1. Login de artistas (cada um gerencia só as próprias músicas)
2. Pagamentos reais: Premium, Destaque, Artista Pro e gorjetas com Mercado Pago ou Stripe (a tela Planos já existe no app)
3. Upload em partes (para músicas grandes, sem limite de 60 MB)
4. Banco de dados PostgreSQL no lugar do `data.json`
