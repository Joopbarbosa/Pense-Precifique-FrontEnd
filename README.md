# Pense & Precifique: frontend

Telas do Pense & Precifique. Consome a API do [backend](https://github.com/Joopbarbosa/Pense-Precifique-BackEnd); regra de negócio e cálculo ficam lá.

README do projeto: `../README.md`, na pasta local do Pense & Precifique. Documentação: [Docs-PensePrecifique](https://github.com/Joopbarbosa/Docs-PensePrecifique).

## Tecnologia

React 18, TypeScript, Vite, React Router 7, Zustand, Axios e Tailwind.

## Como rodar

Com o sistema inteiro, pelo `docker-compose.yml` da pasta do projeto: http://localhost:3000.

Só as telas, em desenvolvimento, com o backend no ar:

```
npm ci
npm run dev
```

Abre em http://localhost:5173.

## Como testar

```
npm run lint
npm run build
npm run test:unit
npm run test:e2e
```

Atenção ao `test:e2e`: ele apaga os dados do banco para onde estiver apontado. Só rode contra um ambiente de teste (`test_*`), informando juntas as variáveis `E2E_BASE_URL`, `E2E_API_URL`, `DB_CONTAINER` e `DB_NAME`.

## Regras para mexer no código

[CLAUDE.md](CLAUDE.md): convenções, onde cada coisa vai e o que não fazer.
