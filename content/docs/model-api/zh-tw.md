---
source: 6957acc4393f
---

模型 API 讓你可以從自己的程式碼中，透過 OpenAI 或 Anthropic 的格式直接呼叫 Motir 目錄中的模型。每次呼叫會依該模型供應商自己對該模型與這些 token 的價格，以美元計費。本頁面適合從未使用過 Motir 的開發者：不需要 Motir 帳號、不需要 Motir AI 方案，也不必與任何人聯絡，就能從零走到一次可用的呼叫。

## 快速開始 {#quickstart}

共四個步驟。前三個步驟在閘道的網站上完成。

1. **登入。** 開啟[閘道的網站]({{value:gatewaySite}})，點選 **Continue with Motir**。如果你還沒有帳號，會在過程中建立一個。
2. **購買 API 餘額。** 開啟[餘額頁面]({{value:gatewayBalanceUrl}})，購買以美元計價的 API 餘額。你不需要 Motir AI 方案。購買手續費會在付款前以獨立一行顯示。
3. **建立金鑰。** 開啟[金鑰頁面]({{value:gatewayKeysUrl}})並建立一組金鑰。金鑰內容只會顯示一次，請在離開頁面前複製。
4. **發出第一次呼叫。** 帶上你的金鑰，向下方的基礎 URL 傳送請求。下方的範例可以直接複製使用。

## 另一個入口：Motir 設定 {#motir-settings}

如果你已經在使用 Motir，[Motir 設定中的 API 金鑰頁面]({{value:appApiKeysUrl}})是進行相同操作的另一個入口。它顯示的餘額與金鑰和閘道的網站完全相同，因此在一處建立的金鑰在另一處同樣可用，在一處完成的購買也能在另一處花用。在這兩處，登入的人都必須是該組織的擁有者或管理員。

## 基礎 URL 與路由 {#base-url-and-routes}

基礎 URL 是 {{value:modelApiBaseUrl}}。只提供四個路由，沒有其他路由：

- `POST /v1/chat/completions` — 與 OpenAI 相容的聊天補全。
- `POST /v1/messages` — 與 Anthropic 相容的訊息。
- `GET /v1/models` — 你可以呼叫的模型清單。
- `GET /v1/models/:model` — 單一模型。

請在 `Authorization` 標頭中以 Bearer 權杖的形式傳送金鑰；在 `POST /v1/messages` 上，也可以使用 Anthropic SDK 所用的 `x-api-key` 標頭。

## 範例 {#examples}

### curl {#example-curl}

{{slot:exampleCurl}}

### OpenAI SDK {#example-openai-sdk}

{{slot:exampleOpenAiSdk}}

### Anthropic SDK {#example-anthropic-sdk}

{{slot:exampleAnthropicSdk}}

## 拒絕 {#refusals}

無法處理的呼叫會在執行任何模型之前被拒絕。以下是每種拒絕及處理方式。

| 狀態 | 代碼                           | 處理方式                                                                                                                                 |
| ---- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 401  | —                              | 金鑰不明、已被撤銷或已過期。請確認你完整複製了金鑰，或建立一組新金鑰。                                                                   |
| 402  | `selfserve_no_balance`         | 餘額不足以支付此次呼叫。請在[閘道的網站]({{value:gatewayBalanceUrl}})或 [Motir 設定]({{value:appApiKeysUrl}})中購買 API 餘額，然後重試。 |
| 403  | `selfserve_model_not_allowed`  | 該金鑰被限制在一份模型清單內，而此模型不在其中。請呼叫允許的模型，或使用沒有此限制的金鑰。                                               |
| 403  | `selfserve_key_quota_exceeded` | 該金鑰已用完自己的美元額度。請提高額度或建立另一組金鑰。                                                                                 |
| 400  | `selfserve_model_unavailable`  | 該模型沒有供應商價格，因此無法在此呼叫。請從 `GET /v1/models` 中選擇其他模型。                                                           |
| 503  | `motir_credit_unavailable`     | 此刻無法讀取餘額。沒有產生任何扣款。請稍後重試。                                                                                         |
| 429  | —                              | 你已超出速率限制。請放慢速度後重試。                                                                                                     |
| 405  | —                              | 該路由存在，但不支援此方法。請使用上文為它列出的方法。                                                                                   |
| 404  | —                              | 沒有這個路徑。只提供上面的四個路由。                                                                                                     |

## 定價 {#pricing}

每次呼叫會依該模型供應商自己對該模型與這些 token 的價格，以美元計費。推論不加價，Motir 也不按呼叫、按 token 或按模型收取任何費用。

Motir 只在你購買餘額時收費：金額的 5.5%，最低 $0.80，在付款前以獨立一行顯示。最小購買額為 $5。餘額只能用於此 API，沒有免費餘額。Motir AI 方案或其額度不能用來支付 API 費用。

每個模型的供應商價格見下表。

{{slot:priceTable}}

## 使用條款 {#terms}

使用模型 API 即表示你同意[模型 API 使用條款](/legal/api-terms)。
