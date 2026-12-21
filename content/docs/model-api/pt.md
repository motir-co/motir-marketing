---
source: 6957acc4393f
---

A API de modelos permite chamar diretamente os modelos do catálogo da Motir, a partir do seu próprio código, no formato da OpenAI ou da Anthropic. Cada chamada é cobrada em dólares americanos ao preço próprio do fornecedor do modelo para esse modelo e esses tokens. Esta página é para quem desenvolve e nunca usou a Motir: você vai de zero a uma chamada funcionando sem uma conta Motir, sem um plano de IA da Motir e sem falar com ninguém.

## Início rápido {#quickstart}

Quatro passos. Os três primeiros acontecem no site do gateway.

1. **Entre.** Abra [o site do gateway]({{value:gatewaySite}}) e pressione **Continue with Motir**. Se você ainda não tem conta, uma é criada pelo caminho.
2. **Compre saldo de API.** Abra [a página de saldo]({{value:gatewayBalanceUrl}}) e compre saldo de API em dólares americanos. Você não precisa de um plano de IA da Motir. A taxa de compra aparece em uma linha própria antes do pagamento.
3. **Crie uma chave.** Abra [a página de chaves]({{value:gatewayKeysUrl}}) e crie uma chave. O segredo dela é mostrado uma única vez, então copie-o antes de sair da página.
4. **Faça sua primeira chamada.** Envie uma requisição para a URL base abaixo com a sua chave. Os exemplos mais adiante estão prontos para copiar.

## O outro lugar: as configurações da Motir {#motir-settings}

Se você já usa a Motir, [a página de chaves de API nas configurações da Motir]({{value:appApiKeysUrl}}) é o outro lugar para fazer o mesmo. Ela mostra o mesmo saldo e as mesmas chaves do site do gateway, então uma chave criada em um lugar funciona a partir do outro e uma compra feita em um lugar é gasta a partir do outro. Nos dois lugares, a pessoa conectada precisa ser proprietária ou administradora da organização.

## URL base e rotas {#base-url-and-routes}

A URL base é {{value:modelApiBaseUrl}}. Quatro rotas são servidas, e nada além delas:

- `POST /v1/chat/completions` — conclusões de chat compatíveis com a OpenAI.
- `POST /v1/messages` — mensagens compatíveis com a Anthropic.
- `GET /v1/models` — a lista de modelos que você pode chamar.
- `GET /v1/models/:model` — um modelo.

Envie sua chave como token de portador no cabeçalho `Authorization` ou, em `POST /v1/messages`, no cabeçalho `x-api-key` que o SDK da Anthropic usa.

## Exemplos {#examples}

### curl {#example-curl}

{{slot:exampleCurl}}

### O SDK da OpenAI {#example-openai-sdk}

{{slot:exampleOpenAiSdk}}

### O SDK da Anthropic {#example-anthropic-sdk}

{{slot:exampleAnthropicSdk}}

## Recusas {#refusals}

Uma chamada que não pode ser atendida é recusada antes de qualquer modelo ser executado. Aqui está cada recusa e o que fazer.

| Status | Código                         | O que fazer                                                                                                                                                                             |
| ------ | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 401    | —                              | A chave é desconhecida, foi revogada ou expirou. Confira se você a copiou inteira ou crie uma nova chave.                                                                               |
| 402    | `selfserve_no_balance`         | O saldo não consegue pagar a chamada. Compre saldo de API no [site do gateway]({{value:gatewayBalanceUrl}}) ou nas [configurações da Motir]({{value:appApiKeysUrl}}) e tente novamente. |
| 403    | `selfserve_model_not_allowed`  | A chave está limitada a uma lista de modelos e este não está nela. Chame um modelo permitido ou use uma chave sem o limite.                                                             |
| 403    | `selfserve_key_quota_exceeded` | A chave gastou o próprio limite em dólares. Aumente o limite ou crie outra chave.                                                                                                       |
| 400    | `selfserve_model_unavailable`  | O modelo não tem preço de fornecedor, então não pode ser chamado aqui. Escolha outro modelo em `GET /v1/models`.                                                                        |
| 503    | `motir_credit_unavailable`     | Não foi possível ler o saldo agora. Nada foi cobrado. Tente novamente em instantes.                                                                                                     |
| 429    | —                              | Você passou dos limites de taxa. Diminua o ritmo e tente novamente.                                                                                                                     |
| 405    | —                              | A rota existe, mas não para este método. Use o método indicado para ela acima.                                                                                                          |
| 404    | —                              | Não existe esse caminho. Apenas as quatro rotas acima são servidas.                                                                                                                     |

## Preços {#pricing}

Cada chamada é cobrada ao preço próprio do fornecedor do modelo para esse modelo e esses tokens, em dólares americanos. Não há acréscimo sobre a inferência nem tarifa da Motir por chamada, por token ou por modelo.

A Motir só cobra quando você compra saldo: 5.5% do valor, com mínimo de $0.80, mostrado em uma linha própria antes do pagamento. A menor compra é de $5. O saldo é gasto apenas nesta API e não existe saldo gratuito. Um plano de IA da Motir ou seus créditos não são uma forma de pagar a API.

O preço de fornecedor de cada modelo está abaixo.

{{slot:priceTable}}

## Termos de uso {#terms}

Usar a API de modelos significa concordar com [os termos de uso da API de modelos](/legal/api-terms).
