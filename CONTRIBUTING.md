# Como contribuir

Obrigado pelo interesse em contribuir com o SDK `@centralmacatuba/api`, cliente
JavaScript e TypeScript da API pública da Central Macatuba — projeto
independente desenvolvido por Desenvolvedor EE (DevEE), sem vínculo com a
Prefeitura Municipal de Macatuba.

Para vulnerabilidades, não abra uma issue pública: siga a
[política de segurança](SECURITY.md).

## Pré-requisitos

- Node.js 18 ou superior (o desenvolvimento usa a versão 22);
- pnpm 12.12.1, a versão fixada em `packageManager` no `package.json`
  (por exemplo, via Corepack: `corepack enable`).

## Preparando o ambiente

```bash
git clone https://github.com/centralmacatuba/api-sdk.git
cd api-sdk
pnpm install --frozen-lockfile
```

## Comandos principais

| Comando | O que faz |
| --- | --- |
| `pnpm test` | Testes unitários, de recursos e de documentação (Vitest) |
| `pnpm typecheck` | Verificação de tipos, incluindo os testes de tipos em `test/types.test-types.ts` |
| `pnpm build` | Gera os tipos do OpenAPI e compila ESM, CommonJS e declarações |
| `pnpm docs:dev` | Documentação VitePress em modo de desenvolvimento |
| `pnpm docs:build` | Build da documentação |
| `pnpm test:browser` | Compatibilidade do pacote ESM em Chromium real |
| `pnpm test:integration` | Integração com a API pública ao vivo (opt-in, requer `CM_API_INTEGRATION=1`) |

Antes de abrir um pull request, rode pelo menos `pnpm typecheck` e `pnpm test`.

## Contrato OpenAPI e arquivos gerados

O contrato público vive em `openapi/openapi.json` e é sincronizado a partir do
repositório da API pelos workflows de sincronização. Não edite manualmente:

- `openapi/openapi.json` (contrato sincronizado);
- `src/generated/schema.d.ts` (gerado por `pnpm generate:types`);
- `docs/reference/openapi-endpoints.md` (gerado por `pnpm docs:generate`).

Se um endpoint, parâmetro ou tipo estiver errado, o problema provavelmente
está no contrato da API — abra uma issue descrevendo a divergência em vez de
corrigir o arquivo gerado.

A allowlist de endpoints públicos em `src/client.ts` (`PUBLIC_ENDPOINTS`) e os
namespaces em `src/resources.ts` devem acompanhar o contrato: ao adicionar um
endpoint público, inclua-o nos dois lugares e cubra-o com testes.

## Mudanças que afetam quem usa o pacote

Toda mudança visível para consumidores (novo recurso, correção de
comportamento, quebra de compatibilidade) precisa de um changeset:

```bash
pnpm changeset
```

Escolha o tipo de versão (`patch`, `minor` ou `major`) e descreva a mudança em
português, pensando em quem lê o changelog. Mudanças internas (testes, CI,
documentação) não precisam de changeset.

## Pull requests

- Abra o pull request contra a branch `principal`.
- Use mensagens de commit no padrão Conventional Commits
  (por exemplo, `fix: ...`, `feat: ...`, `docs: ...`, `test: ...`).
- Descreva o que muda, por que muda e como foi validado.
- O CI valida Node.js 18, 20, 22 e 24, tipos gerados, build, consumo do
  pacote em ESM/CommonJS/TypeScript e a documentação.

## Publicação

A publicação no npm é automatizada pelo workflow `release.yml` com Changesets
e Trusted Publishing (OIDC), a partir da branch `principal`. Não publique
versões manualmente nem grave tokens ou códigos no repositório.
