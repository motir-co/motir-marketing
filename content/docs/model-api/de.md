---
source: 6957acc4393f
---

Mit der Modell-API rufen Sie die Katalogmodelle von Motir direkt aus Ihrem eigenen Code auf, über das OpenAI- oder das Anthropic-Format. Jeder Aufruf wird in US-Dollar zum eigenen Preis des Modellanbieters für dieses Modell und diese Tokens abgerechnet. Diese Seite richtet sich an Entwicklerinnen und Entwickler, die Motir noch nie benutzt haben: Sie kommen von null zu einem funktionierenden Aufruf, ohne Motir-Konto, ohne Motir-KI-Tarif und ohne mit jemandem zu sprechen.

## Schnellstart {#quickstart}

Vier Schritte. Die ersten drei erfolgen auf der Website des Gateways.

1. **Anmelden.** Öffnen Sie [die Website des Gateways]({{value:gatewaySite}}) und drücken Sie **Continue with Motir**. Wenn Sie noch kein Konto haben, wird dabei eines angelegt.
2. **API-Guthaben kaufen.** Öffnen Sie [die Guthabenseite]({{value:gatewayBalanceUrl}}) und kaufen Sie API-Guthaben in US-Dollar. Einen Motir-KI-Tarif brauchen Sie nicht. Die Kaufgebühr wird vor der Zahlung als eigene Zeile angezeigt.
3. **Einen Schlüssel erstellen.** Öffnen Sie [die Schlüsselseite]({{value:gatewayKeysUrl}}) und legen Sie einen Schlüssel an. Sein Geheimnis wird nur einmal angezeigt, kopieren Sie es also, bevor Sie die Seite verlassen.
4. **Den ersten Aufruf senden.** Senden Sie mit Ihrem Schlüssel eine Anfrage an die unten genannte Basis-URL. Die Beispiele weiter unten sind zum Kopieren bereit.

## Der andere Ort: Motir-Einstellungen {#motir-settings}

Wenn Sie Motir bereits nutzen, ist [die Seite für API-Schlüssel in den Motir-Einstellungen]({{value:appApiKeysUrl}}) der andere Ort für dasselbe. Sie zeigt dasselbe Guthaben und dieselben Schlüssel wie die Website des Gateways: Ein an einem Ort erstellter Schlüssel funktioniert auch am anderen, und ein an einem Ort getätigter Kauf wird am anderen verbraucht. An beiden Orten muss die angemeldete Person Inhaber oder Administrator der Organisation sein.

## Basis-URL und Routen {#base-url-and-routes}

Die Basis-URL lautet {{value:modelApiBaseUrl}}. Es werden vier Routen bereitgestellt, sonst nichts:

- `POST /v1/chat/completions` — OpenAI-kompatible Chat-Completions.
- `POST /v1/messages` — Anthropic-kompatible Nachrichten.
- `GET /v1/models` — die Liste der Modelle, die Sie aufrufen können.
- `GET /v1/models/:model` — ein einzelnes Modell.

Senden Sie Ihren Schlüssel als Bearer-Token im Header `Authorization` oder, bei `POST /v1/messages`, im Header `x-api-key`, den das Anthropic-SDK verwendet.

## Beispiele {#examples}

### curl {#example-curl}

{{slot:exampleCurl}}

### Das OpenAI-SDK {#example-openai-sdk}

{{slot:exampleOpenAiSdk}}

### Das Anthropic-SDK {#example-anthropic-sdk}

{{slot:exampleAnthropicSdk}}

## Ablehnungen {#refusals}

Ein Aufruf, der nicht bedient werden kann, wird abgelehnt, bevor ein Modell läuft. Hier ist jede Ablehnung und was zu tun ist.

| Status | Code                           | Was zu tun ist                                                                                                                                                                                                            |
| ------ | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 401    | —                              | Der Schlüssel ist unbekannt, widerrufen oder abgelaufen. Prüfen Sie, ob Sie ihn vollständig kopiert haben, oder erstellen Sie einen neuen Schlüssel.                                                                      |
| 402    | `selfserve_no_balance`         | Das Guthaben reicht für den Aufruf nicht aus. Kaufen Sie API-Guthaben auf [der Website des Gateways]({{value:gatewayBalanceUrl}}) oder in [den Motir-Einstellungen]({{value:appApiKeysUrl}}) und versuchen Sie es erneut. |
| 403    | `selfserve_model_not_allowed`  | Der Schlüssel ist auf eine Liste von Modellen beschränkt, und dieses steht nicht darauf. Rufen Sie ein erlaubtes Modell auf oder verwenden Sie einen Schlüssel ohne Beschränkung.                                         |
| 403    | `selfserve_key_quota_exceeded` | Der Schlüssel hat sein eigenes Dollar-Limit ausgeschöpft. Erhöhen Sie das Limit oder erstellen Sie einen weiteren Schlüssel.                                                                                              |
| 400    | `selfserve_model_unavailable`  | Das Modell hat keinen Anbieterpreis und kann hier daher nicht aufgerufen werden. Wählen Sie ein anderes Modell aus `GET /v1/models`.                                                                                      |
| 503    | `motir_credit_unavailable`     | Das Guthaben konnte gerade nicht gelesen werden. Es wurde nichts berechnet. Versuchen Sie es gleich noch einmal.                                                                                                          |
| 429    | —                              | Sie haben die Ratenlimits überschritten. Senden Sie langsamer und versuchen Sie es erneut.                                                                                                                                |
| 405    | —                              | Die Route existiert, aber nicht für diese Methode. Verwenden Sie die oben dafür genannte Methode.                                                                                                                         |
| 404    | —                              | Es gibt diesen Pfad nicht. Nur die vier oben genannten Routen werden bereitgestellt.                                                                                                                                      |

## Preise {#pricing}

Jeder Aufruf wird zum eigenen Preis des Modellanbieters für dieses Modell und diese Tokens in US-Dollar abgerechnet. Auf die Inferenz gibt es keinen Aufschlag und von Motir keine Gebühr pro Aufruf, pro Token oder pro Modell.

Motir berechnet nur dann etwas, wenn Sie Guthaben kaufen: 5.5 % des Betrags, mindestens $0.80, vor der Zahlung als eigene Zeile angezeigt. Der kleinste Kauf beträgt $5. Das Guthaben wird nur für diese API ausgegeben, und es gibt kein kostenloses Guthaben. Ein Motir-KI-Tarif oder dessen Credits sind kein Weg, die API zu bezahlen.

Der Anbieterpreis jedes Modells steht unten.

{{slot:priceTable}}

## Nutzungsbedingungen {#terms}

Die Nutzung der Modell-API bedeutet, dass Sie [den Nutzungsbedingungen der Modell-API](/legal/api-terms) zustimmen.
