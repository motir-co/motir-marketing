The model API lets you call Motir's catalog models directly, from your own code, over the OpenAI or the Anthropic wire format. Each call is charged in US dollars at the model provider's own price for that model and those tokens. This page is for a developer who has never used Motir: you can go from nothing to a working call without a Motir account, a Motir AI plan or a conversation with anyone.

## Quickstart {#quickstart}

Four steps. The first three happen on the gateway's website.

1. **Sign in.** Open [the gateway's website]({{value:gatewaySite}}) and press **Continue with Motir**. If you have no account yet, this creates one on the way.
2. **Buy API balance.** Open [the balance page]({{value:gatewayBalanceUrl}}) and buy US-dollar API balance. You do not need a Motir AI plan. The purchase fee is shown as its own line before you pay.
3. **Mint a key.** Open [the keys page]({{value:gatewayKeysUrl}}) and create a key. Its secret is shown once, so copy it before you leave the page.
4. **Make your first call.** Send a request to the base URL below with your key. The examples further down are ready to copy.

## The other place: Motir settings {#motir-settings}

If you already use Motir, [the API keys page in Motir settings]({{value:appApiKeysUrl}}) is the other place to do the same things. It shows the same balance and the same keys as the gateway's website, so a key minted in one place works from the other and a purchase made in one place is spent from the other. In either place the person signed in must be an owner or an admin of the organization.

## Base URL and routes {#base-url-and-routes}

The base URL is {{value:modelApiBaseUrl}}. Four routes are served, and nothing else:

- `POST /v1/chat/completions` — OpenAI-compatible chat completions.
- `POST /v1/messages` — Anthropic-compatible messages.
- `GET /v1/models` — the list of models you can call.
- `GET /v1/models/:model` — one model.

Send your key as a bearer token in the `Authorization` header, or, on `POST /v1/messages`, in the `x-api-key` header the Anthropic SDK uses.

## Examples {#examples}

### curl {#example-curl}

{{slot:exampleCurl}}

### The OpenAI SDK {#example-openai-sdk}

{{slot:exampleOpenAiSdk}}

### The Anthropic SDK {#example-anthropic-sdk}

{{slot:exampleAnthropicSdk}}

## Refusals {#refusals}

A call that cannot be served is refused before any model is run. Here is each refusal and what to do.

| Status | Code                           | What to do                                                                                                                                                                |
| ------ | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 401    | —                              | The key is unknown, revoked or expired. Check you copied it whole, or mint a new key.                                                                                     |
| 402    | `selfserve_no_balance`         | The balance cannot pay for the call. Buy API balance on [the gateway's website]({{value:gatewayBalanceUrl}}) or in [Motir settings]({{value:appApiKeysUrl}}), then retry. |
| 403    | `selfserve_model_not_allowed`  | The key is limited to a list of models and this one is not on it. Call an allowed model, or use a key without the limit.                                                  |
| 403    | `selfserve_key_quota_exceeded` | The key has spent its own dollar limit. Raise the limit or mint another key.                                                                                              |
| 400    | `selfserve_model_unavailable`  | The model has no provider price, so it cannot be called here. Choose another model from `GET /v1/models`.                                                                 |
| 503    | `motir_credit_unavailable`     | The balance could not be read just now. Nothing was charged. Retry in a moment.                                                                                           |
| 429    | —                              | You are past the rate limits. Slow down and retry.                                                                                                                        |
| 405    | —                              | The route exists but not for this method. Use the method listed for it above.                                                                                             |
| 404    | —                              | There is no such path. Only the four routes above are served.                                                                                                             |

## Pricing {#pricing}

Each call is charged at the model provider's own price for that model and those tokens, in US dollars. There is no markup on inference and no per-call, per-token or per-model fee from Motir.

Motir charges only when you buy balance: 5.5% of the amount, with a minimum of $0.80, shown as its own line before you pay. The smallest purchase is $5. The balance is spent only on this API, and there is no free balance. A Motir AI plan or its credits are not a way to pay for the API.

Each model's provider price is below.

{{slot:priceTable}}

## Terms of use {#terms}

Using the model API means agreeing to [the model API terms of use](/legal/api-terms).
