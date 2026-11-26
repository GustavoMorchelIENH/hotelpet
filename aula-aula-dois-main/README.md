<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Banco de dados

A persistência usa Prisma com PostgreSQL. O banco é o Neon, provisionado pelo Marketplace da Vercel.

### Configuração local

Copie o `.env.example` para `.env` e preencha com as connection strings do Neon:

```bash
$ cp .env.example .env
```

- `DATABASE_URL` é a string com pooling (PgBouncer), usada pela aplicação em tempo de execução
- `DATABASE_URL_UNPOOLED` é a conexão direta, usada pelo Prisma Migrate
- `JWT_SECRET` é a chave secreta dos tokens JWT e deve ter pelo menos 32 caracteres. Gere uma chave com `openssl rand -base64 32` e configure a mesma variável no ambiente de produção.
- `ADMIN_EMAIL` é o email (ou emails, separados por vírgula) que vira ADM. Veja o alerta em [Perfis de acesso](#perfis-de-acesso).

Depois crie as tabelas:

```bash
$ npm run prisma:migrate
```

Outros comandos disponíveis:

```bash
# regenerar o Prisma Client
$ npm run prisma:generate

# aplicar migrations já existentes (produção)
$ npm run prisma:deploy

# abrir o Prisma Studio
$ npm run prisma:studio
```

## Funcionalidades do HotelPet

### Perfis de acesso

| Perfil | Como obter | Acesso |
| --- | --- | --- |
| **Tutor** (`CLIENTE`) | Cadastro com "Sou tutor de pet" | Loja, carrinho, pedidos e **Meus pets** (`/meus-pets`) |
| **Dono de hotel** (`DONO_HOTEL`) | Cadastro com "Sou dono de hotel" | Tudo do tutor + **Meus hotéis** (`/painel`): cadastra e edita os próprios hotéis, fotos, descrição, mapa e vê as reservas recebidas |
| **ADM** (`ADMIN`) | Email listado em `ADMIN_EMAIL`, ou promovido por outro ADM | Tudo + **Painel ADM** (`/admin`): resumo, troca de perfil dos usuários, todos os hotéis (editar, ocultar, excluir, trocar dono) e todos os pedidos |

> ⚠️ **Cadastre a conta de ADM logo após o primeiro deploy.** O sistema não confirma o email: quem se cadastrar primeiro com o endereço listado em `ADMIN_EMAIL` vira ADM. Depois que a conta existe, ninguém mais consegue se cadastrar com esse email.

O login devolve um JWT (`accessToken`, válido por 1h) que o front envia em `Authorization: Bearer`. As senhas são guardadas com bcrypt. Carrinho e pedidos usam o `JwtAuthGuard`, que só deixa o usuário acessar os próprios dados. As rotas de pets, hotéis e ADM usam o `AuthGuard`, que valida o mesmo JWT e confere o perfil no banco a cada requisição, então uma troca de perfil feita pelo ADM vale na hora.

#### Limitações conhecidas

- **Token no `localStorage`.** O front guarda o JWT no `localStorage`, que pode ser lido por qualquer script da página. Se houvesse uma falha de XSS, o token poderia ser roubado. Para um projeto acadêmico isso é aceitável, e o risco é reduzido porque o token expira em 1h e os textos vindos do usuário são escapados antes de ir para o HTML. Em produção de verdade, o ideal seria um cookie `HttpOnly` + `Secure` + `SameSite`.
- **Email não é verificado.** Não há confirmação de email no cadastro (por isso o alerta sobre o `ADMIN_EMAIL` acima).

### APIs externas (todas gratuitas e sem chave)

- **[Dog CEO](https://dog.ceo/dog-api/)**: lista de raças (usada para validar a raça no cadastro do cachorro) e fotos de cada raça. Como a Dog CEO só traz nome e foto, `src/breeds/fichas.ts` tem as características (porte, peso, temperamento, energia, expectativa de vida e cuidados) das raças mais comuns. *A TheDogAPI exige chave de API, por isso não foi usada.*
- **[ViaCEP](https://viacep.com.br)**: preenche rua, bairro, cidade e UF a partir do CEP no cadastro de usuário e de hotel.
- **[Nominatim / OpenStreetMap](https://nominatim.org)**: converte o endereço do hotel em latitude/longitude. O dono também pode arrastar o marcador no mapa.
- **[Leaflet](https://leafletjs.com) + OpenStreetMap**: mapas na página do hotel, na home e no formulário de cadastro.

### Fotos dos hotéis

As fotos enviadas pelo dono são reduzidas no navegador (até 1600px, JPEG) e guardadas no Postgres (tabela `hotel_fotos`), porque o disco da Vercel não é persistente. Elas são servidas em `/fotos/:id`. Também é possível adicionar uma foto por link (https). A primeira foto é a capa.

### Variáveis de ambiente

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `DATABASE_URL` / `DATABASE_URL_UNPOOLED` | Sim | Conexões do Neon (veja acima) |
| `JWT_SECRET` | **Sim** | Chave dos tokens JWT, com pelo menos 32 caracteres (sem ela o app não inicia). Gere com `openssl rand -base64 32` |
| `ADMIN_EMAIL` | Não | Email(s) separados por vírgula que viram ADM ao se cadastrar ou entrar |

## Deploy na Vercel

A Vercel tem suporte zero-config a NestJS: ela detecta o `src/main.ts` como entrypoint e transforma a aplicação em uma Vercel Function com Fluid compute. Não é necessário `vercel.json` nem um handler em `api/`.

1. Instale a integração do [Neon](https://vercel.com/marketplace/neon) no projeto da Vercel. Ela injeta `DATABASE_URL` e `DATABASE_URL_UNPOOLED` automaticamente nas variáveis de ambiente.
2. Em Settings → Environment Variables, crie `JWT_SECRET` e `ADMIN_EMAIL`.
3. Conecte o repositório em [vercel.com/new](https://vercel.com/new), ou rode `vc deploy`. Cada push na `main` gera um novo deploy.
4. Logo após o primeiro deploy, cadastre no site a conta do `ADMIN_EMAIL`.

O que acontece em cada deploy:

- `postinstall`: `prisma generate` gera o Prisma Client.
- `build`: `prisma migrate deploy && nest build && node dist/scripts/hash-senhas-antigas`
  1. **As migrations são aplicadas automaticamente** no banco de produção. Basta fazer commit da pasta `prisma/migrations`; não é preciso rodar `prisma:deploy` à mão.
  2. O NestJS é compilado.
  3. O script `src/scripts/hash-senhas-antigas.ts` converte para bcrypt as senhas de contas antigas que ainda estiverem em texto puro. Ele pode rodar várias vezes e não mexe em senhas que já estão em bcrypt.

Para criar uma migration nova durante o desenvolvimento, use `npm run prisma:migrate` com o `.env` apontando para um banco de desenvolvimento.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
