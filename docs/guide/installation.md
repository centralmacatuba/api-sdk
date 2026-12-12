# Instalação

::: warning Publicação inicial pendente
A versão de bootstrap `0.0.1` ainda não foi publicada. Os comandos de instalação pelos registries só funcionarão depois dessa publicação; a primeira versão estável prevista é `0.1.0`.
:::

## npm Registry

Por padrão, o escopo `@centralmacatuba` utiliza o npm Registry:

```bash
pnpm add @centralmacatuba/api
```

Também é possível instalar com npm:

```bash
npm install @centralmacatuba/api
```

Ou com Yarn:

```bash
yarn add @centralmacatuba/api
```

## GitHub Packages

A publicação no GitHub Packages está planejada para ocorrer após a primeira publicação no npm. Até que essa publicação seja confirmada, o pacote não pode ser instalado por esse registry. Quando estiver disponível, configure o `.npmrc` do projeto da seguinte forma:

```ini
@centralmacatuba:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GH_PACKAGES_TOKEN}
```

Defina `GH_PACKAGES_TOKEN` como variável de ambiente com um Personal Access Token (classic) que tenha a permissão `read:packages` e acesso ao pacote. Em CI, armazene o token em um secret e injete-o no ambiente; não grave tokens diretamente no `.npmrc` versionado.

Para voltar ao npm Registry, remova a configuração de escopo ou altere o destino para `https://registry.npmjs.org`.

## Requisitos

- Node.js 18 ou superior para consumo do pacote.
- Navegador com suporte à Fetch API.
- TypeScript é opcional; as declarações de tipos são distribuídas com o pacote.

A suíte completa de desenvolvimento usa Node.js 20 ou superior devido à versão do Vitest. Isso não altera o requisito de runtime da SDK.

## Uso durante o desenvolvimento

Clone o repositório e instale as dependências de desenvolvimento:

```bash
git clone https://github.com/centralmacatuba/api-sdk.git
cd api-sdk
pnpm install --frozen-lockfile
pnpm build
```

A saída compilada fica em `dist/`. Para consumir uma cópia local em outro projeto, utilize o tarball gerado por `pnpm pack` ou um link local conforme o gerenciador de pacotes.
