---
source: 6957acc4393f
---

模型 API 让你可以从自己的代码中，通过 OpenAI 或 Anthropic 的格式直接调用 Motir 目录中的模型。每次调用按该模型提供方自己对该模型和这些 token 的价格，以美元计费。本页面面向从未使用过 Motir 的开发者：无需 Motir 账户、无需 Motir AI 套餐，也无需与任何人沟通，就能从零走到一次可用的调用。

## 快速开始 {#quickstart}

共四步。前三步在网关的网站上完成。

1. **登录。** 打开[网关的网站]({{value:gatewaySite}})，点击 **Continue with Motir**。如果你还没有账户，会在此过程中创建一个。
2. **购买 API 余额。** 打开[余额页面]({{value:gatewayBalanceUrl}})，购买美元计价的 API 余额。你不需要 Motir AI 套餐。购买手续费会在付款前以单独一行显示。
3. **创建密钥。** 打开[密钥页面]({{value:gatewayKeysUrl}})并创建一个密钥。密钥的内容只显示一次，请在离开页面前复制。
4. **发起第一次调用。** 带上你的密钥，向下面的基础 URL 发送请求。下面的示例可以直接复制使用。

## 另一个入口：Motir 设置 {#motir-settings}

如果你已经在使用 Motir，[Motir 设置中的 API 密钥页面]({{value:appApiKeysUrl}})是完成同样操作的另一个入口。它显示的余额和密钥与网关的网站完全相同，因此在一处创建的密钥在另一处同样可用，在一处完成的购买也可在另一处花费。在这两处，登录的人都必须是该组织的所有者或管理员。

## 基础 URL 与路由 {#base-url-and-routes}

基础 URL 是 {{value:modelApiBaseUrl}}。只提供四个路由，没有其他路由：

- `POST /v1/chat/completions` — 与 OpenAI 兼容的聊天补全。
- `POST /v1/messages` — 与 Anthropic 兼容的消息。
- `GET /v1/models` — 你可以调用的模型列表。
- `GET /v1/models/:model` — 单个模型。

请在 `Authorization` 请求头中以 Bearer 令牌的形式发送密钥；在 `POST /v1/messages` 上，也可以使用 Anthropic SDK 所用的 `x-api-key` 请求头。

## 示例 {#examples}

### curl {#example-curl}

{{slot:exampleCurl}}

### OpenAI SDK {#example-openai-sdk}

{{slot:exampleOpenAiSdk}}

### Anthropic SDK {#example-anthropic-sdk}

{{slot:exampleAnthropicSdk}}

## 拒绝 {#refusals}

无法处理的调用会在运行任何模型之前被拒绝。以下是每种拒绝及应对方式。

| 状态 | 代码                           | 应对方式                                                                                                                                 |
| ---- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 401  | —                              | 密钥未知、已被撤销或已过期。请确认你完整复制了密钥，或创建一个新密钥。                                                                   |
| 402  | `selfserve_no_balance`         | 余额不足以支付此次调用。请在[网关的网站]({{value:gatewayBalanceUrl}})或 [Motir 设置]({{value:appApiKeysUrl}})中购买 API 余额，然后重试。 |
| 403  | `selfserve_model_not_allowed`  | 该密钥被限制在一份模型列表内，而此模型不在其中。请调用允许的模型，或使用没有此限制的密钥。                                               |
| 403  | `selfserve_key_quota_exceeded` | 该密钥已用完自己的美元额度。请提高额度或创建另一个密钥。                                                                                 |
| 400  | `selfserve_model_unavailable`  | 该模型没有提供方价格，因此无法在此调用。请从 `GET /v1/models` 中选择其他模型。                                                           |
| 503  | `motir_credit_unavailable`     | 此刻无法读取余额。没有产生任何扣费。请稍后重试。                                                                                         |
| 429  | —                              | 你已超出速率限制。请放慢速度后重试。                                                                                                     |
| 405  | —                              | 该路由存在，但不支持此方法。请使用上文为它列出的方法。                                                                                   |
| 404  | —                              | 没有这个路径。只提供上面的四个路由。                                                                                                     |

## 定价 {#pricing}

每次调用按该模型提供方自己对该模型和这些 token 的价格，以美元计费。推理不加价，Motir 也不按调用、按 token 或按模型收取任何费用。

Motir 只在你购买余额时收费：金额的 5.5%，最低 $0.80，在付款前以单独一行显示。最小购买额为 $5。余额只能用于此 API，没有免费余额。Motir AI 套餐或其额度不能用来支付 API 费用。

每个模型的提供方价格见下表。

{{slot:priceTable}}

## 使用条款 {#terms}

使用模型 API 即表示你同意[模型 API 使用条款](/legal/api-terms)。
