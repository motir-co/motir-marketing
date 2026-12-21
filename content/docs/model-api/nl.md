---
source: 6957acc4393f
---

Met de model-API roep je de catalogusmodellen van Motir rechtstreeks aan, vanuit je eigen code, via het OpenAI- of het Anthropic-formaat. Elke aanroep wordt in Amerikaanse dollars in rekening gebracht tegen de eigen prijs van de modelaanbieder voor dat model en die tokens. Deze pagina is voor een ontwikkelaar die Motir nog nooit heeft gebruikt: je komt van niets naar een werkende aanroep zonder Motir-account, zonder Motir-AI-abonnement en zonder met iemand te praten.

## Snel aan de slag {#quickstart}

Vier stappen. De eerste drie gebeuren op de website van de gateway.

1. **Meld je aan.** Open [de website van de gateway]({{value:gatewaySite}}) en druk op **Continue with Motir**. Heb je nog geen account, dan wordt er onderweg een aangemaakt.
2. **Koop API-saldo.** Open [de saldopagina]({{value:gatewayBalanceUrl}}) en koop API-saldo in Amerikaanse dollars. Je hebt geen Motir-AI-abonnement nodig. De aankoopkosten staan op een eigen regel voordat je betaalt.
3. **Maak een sleutel.** Open [de sleutelpagina]({{value:gatewayKeysUrl}}) en maak een sleutel. Het geheim wordt maar één keer getoond, dus kopieer het voordat je de pagina verlaat.
4. **Doe je eerste aanroep.** Stuur met je sleutel een verzoek naar de basis-URL hieronder. De voorbeelden verderop zijn klaar om te kopiëren.

## De andere plek: Motir-instellingen {#motir-settings}

Gebruik je Motir al, dan is [de pagina met API-sleutels in de Motir-instellingen]({{value:appApiKeysUrl}}) de andere plek om hetzelfde te doen. Ze toont hetzelfde saldo en dezelfde sleutels als de website van de gateway, dus een sleutel die op de ene plek is gemaakt werkt vanaf de andere en een aankoop op de ene plek wordt vanaf de andere uitgegeven. Op beide plekken moet de aangemelde persoon eigenaar of beheerder van de organisatie zijn.

## Basis-URL en routes {#base-url-and-routes}

De basis-URL is {{value:modelApiBaseUrl}}. Er worden vier routes aangeboden, en niets anders:

- `POST /v1/chat/completions` — OpenAI-compatibele chatvoltooiingen.
- `POST /v1/messages` — Anthropic-compatibele berichten.
- `GET /v1/models` — de lijst met modellen die je kunt aanroepen.
- `GET /v1/models/:model` — één model.

Stuur je sleutel als bearer-token in de `Authorization`-header of, bij `POST /v1/messages`, in de `x-api-key`-header die de Anthropic-SDK gebruikt.

## Voorbeelden {#examples}

### curl {#example-curl}

{{slot:exampleCurl}}

### De OpenAI-SDK {#example-openai-sdk}

{{slot:exampleOpenAiSdk}}

### De Anthropic-SDK {#example-anthropic-sdk}

{{slot:exampleAnthropicSdk}}

## Weigeringen {#refusals}

Een aanroep die niet kan worden bediend, wordt geweigerd voordat er een model draait. Hier staat elke weigering en wat je ermee doet.

| Status | Code                           | Wat te doen                                                                                                                                                                                      |
| ------ | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 401    | —                              | De sleutel is onbekend, ingetrokken of verlopen. Controleer of je hem helemaal hebt gekopieerd, of maak een nieuwe sleutel.                                                                      |
| 402    | `selfserve_no_balance`         | Het saldo kan de aanroep niet betalen. Koop API-saldo op [de website van de gateway]({{value:gatewayBalanceUrl}}) of in [de Motir-instellingen]({{value:appApiKeysUrl}}) en probeer het opnieuw. |
| 403    | `selfserve_model_not_allowed`  | De sleutel is beperkt tot een lijst met modellen en dit model staat er niet op. Roep een toegestaan model aan of gebruik een sleutel zonder die beperking.                                       |
| 403    | `selfserve_key_quota_exceeded` | De sleutel heeft zijn eigen dollarlimiet opgemaakt. Verhoog de limiet of maak een andere sleutel.                                                                                                |
| 400    | `selfserve_model_unavailable`  | Het model heeft geen aanbiedersprijs en kan hier dus niet worden aangeroepen. Kies een ander model uit `GET /v1/models`.                                                                         |
| 503    | `motir_credit_unavailable`     | Het saldo kon nu niet worden gelezen. Er is niets in rekening gebracht. Probeer het zo meteen opnieuw.                                                                                           |
| 429    | —                              | Je zit boven de limieten. Ga langzamer en probeer het opnieuw.                                                                                                                                   |
| 405    | —                              | De route bestaat, maar niet voor deze methode. Gebruik de hierboven genoemde methode.                                                                                                            |
| 404    | —                              | Dit pad bestaat niet. Alleen de vier routes hierboven worden aangeboden.                                                                                                                         |

## Prijzen {#pricing}

Elke aanroep wordt in rekening gebracht tegen de eigen prijs van de modelaanbieder voor dat model en die tokens, in Amerikaanse dollars. Er is geen opslag op inferentie en geen kosten van Motir per aanroep, per token of per model.

Motir rekent alleen iets wanneer je saldo koopt: 5.5% van het bedrag, met een minimum van $0.80, op een eigen regel getoond voordat je betaalt. De kleinste aankoop is $5. Het saldo wordt alleen aan deze API uitgegeven en er is geen gratis saldo. Een Motir-AI-abonnement of de bijbehorende credits zijn geen manier om de API te betalen.

De aanbiedersprijs van elk model staat hieronder.

{{slot:priceTable}}

## Gebruiksvoorwaarden {#terms}

Het gebruik van de model-API betekent dat je akkoord gaat met [de gebruiksvoorwaarden van de model-API](/legal/api-terms).
