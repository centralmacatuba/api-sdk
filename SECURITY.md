# Política de segurança

Este repositório contém o SDK JavaScript e TypeScript `@centralmacatuba/api`,
cliente da **API pública** da Central Macatuba, projeto independente
desenvolvido por Desenvolvedor EE (DevEE), sem vínculo com a Prefeitura
Municipal de Macatuba.

O SDK não contém chaves privadas nem acessa rotas administrativas ou privadas:
ele só chama os endpoints públicos da allowlist documentada no contrato
OpenAPI versionado neste repositório.

## Versões suportadas

| Versão | Suporte |
| --- | --- |
| Última versão publicada no npm | Sim |
| Versões anteriores | Não |

Enquanto a primeira versão estável não for publicada, correções de segurança
são feitas na branch de desenvolvimento e incluídas na publicação seguinte.

## Como relatar uma vulnerabilidade

Não abra uma issue pública para relatar uma vulnerabilidade.

Use um destes canais privados:

- [GitHub Security Advisories](https://github.com/centralmacatuba/api-sdk/security/advisories/new)
  (relato privado de vulnerabilidade), ou
- e-mail para `centralmacatuba@centralmacatuba.qzz.io`, com o assunto
  começando por `[segurança] api-sdk`.

Inclua, se possível:

- descrição do problema e do impacto;
- versão do SDK e ambiente (Node.js, navegador, bundler);
- passos ou código mínimo para reproduzir;
- qualquer sugestão de correção.

Você receberá uma confirmação de recebimento assim que o relato for lido.
Pedimos que não divulgue publicamente os detalhes até que uma correção esteja
publicada ou até combinarmos uma data de divulgação.

## Escopo

Estão no escopo deste repositório, por exemplo:

- vazamento de dados ou de cabeçalhos pelo cliente;
- contorno da allowlist de endpoints públicos;
- comportamento inseguro de timeout, cancelamento ou tratamento de respostas;
- problemas na cadeia de publicação do pacote (workflows de release).

Vulnerabilidades na API em si, no site ou em outros serviços da Central
Macatuba devem ser relatadas pelos mesmos canais, indicando o serviço
afetado, para serem encaminhadas ao repositório correspondente.

## Emergências

O módulo SOS da Central Macatuba não é um serviço de atendimento ou despacho
de emergência e não recebe chamadas emergenciais. Em uma emergência, ligue
para **190** (Polícia Militar), **193** (Corpo de Bombeiros) ou **192** (SAMU).
