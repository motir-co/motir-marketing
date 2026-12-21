---
source: 6957acc4393f
---

L'API dei modelli ti permette di chiamare direttamente i modelli del catalogo di Motir, dal tuo codice, con il formato di OpenAI o di Anthropic. Ogni chiamata viene addebitata in dollari statunitensi al prezzo proprio del fornitore del modello per quel modello e quei token. Questa pagina è per chi sviluppa e non ha mai usato Motir: puoi passare da zero a una chiamata funzionante senza un account Motir, senza un piano IA di Motir e senza parlare con nessuno.

## Guida rapida {#quickstart}

Quattro passaggi. I primi tre si fanno sul sito web del gateway.

1. **Accedi.** Apri [il sito web del gateway]({{value:gatewaySite}}) e premi **Continue with Motir**. Se non hai ancora un account, ne viene creato uno lungo il percorso.
2. **Acquista credito API.** Apri [la pagina del credito]({{value:gatewayBalanceUrl}}) e acquista credito API in dollari statunitensi. Non ti serve un piano IA di Motir. La commissione di acquisto è mostrata su una riga a parte prima del pagamento.
3. **Crea una chiave.** Apri [la pagina delle chiavi]({{value:gatewayKeysUrl}}) e crea una chiave. Il suo segreto viene mostrato una sola volta, quindi copialo prima di lasciare la pagina.
4. **Fai la tua prima chiamata.** Invia una richiesta all'URL di base qui sotto con la tua chiave. Gli esempi più avanti sono pronti da copiare.

## L'altro posto: le impostazioni di Motir {#motir-settings}

Se usi già Motir, [la pagina delle chiavi API nelle impostazioni di Motir]({{value:appApiKeysUrl}}) è l'altro posto in cui fare le stesse cose. Mostra lo stesso credito e le stesse chiavi del sito web del gateway: una chiave creata in un posto funziona dall'altro e un acquisto fatto in un posto si spende dall'altro. In entrambi i posti la persona che ha effettuato l'accesso deve essere proprietaria o amministratrice dell'organizzazione.

## URL di base e route {#base-url-and-routes}

L'URL di base è {{value:modelApiBaseUrl}}. Vengono servite quattro route, e nient'altro:

- `POST /v1/chat/completions` — completamenti di chat compatibili con OpenAI.
- `POST /v1/messages` — messaggi compatibili con Anthropic.
- `GET /v1/models` — l'elenco dei modelli che puoi chiamare.
- `GET /v1/models/:model` — un solo modello.

Invia la tua chiave come token bearer nell'intestazione `Authorization` oppure, su `POST /v1/messages`, nell'intestazione `x-api-key` usata dall'SDK di Anthropic.

## Esempi {#examples}

### curl {#example-curl}

{{slot:exampleCurl}}

### L'SDK di OpenAI {#example-openai-sdk}

{{slot:exampleOpenAiSdk}}

### L'SDK di Anthropic {#example-anthropic-sdk}

{{slot:exampleAnthropicSdk}}

## Rifiuti {#refusals}

Una chiamata che non può essere servita viene rifiutata prima che venga eseguito qualsiasi modello. Ecco ogni rifiuto e cosa fare.

| Stato | Codice                         | Cosa fare                                                                                                                                                                                  |
| ----- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 401   | —                              | La chiave è sconosciuta, revocata o scaduta. Controlla di averla copiata per intero oppure crea una nuova chiave.                                                                          |
| 402   | `selfserve_no_balance`         | Il credito non può pagare la chiamata. Acquista credito API sul [sito web del gateway]({{value:gatewayBalanceUrl}}) o nelle [impostazioni di Motir]({{value:appApiKeysUrl}}), poi riprova. |
| 403   | `selfserve_model_not_allowed`  | La chiave è limitata a un elenco di modelli e questo non ne fa parte. Chiama un modello consentito oppure usa una chiave senza il limite.                                                  |
| 403   | `selfserve_key_quota_exceeded` | La chiave ha speso il proprio limite in dollari. Alza il limite o crea un'altra chiave.                                                                                                    |
| 400   | `selfserve_model_unavailable`  | Il modello non ha un prezzo del fornitore, quindi non può essere chiamato qui. Scegli un altro modello da `GET /v1/models`.                                                                |
| 503   | `motir_credit_unavailable`     | Al momento non è stato possibile leggere il credito. Non è stato addebitato nulla. Riprova tra un momento.                                                                                 |
| 429   | —                              | Hai superato i limiti di frequenza. Rallenta e riprova.                                                                                                                                    |
| 405   | —                              | La route esiste, ma non per questo metodo. Usa il metodo indicato sopra per quella route.                                                                                                  |
| 404   | —                              | Questo percorso non esiste. Vengono servite solo le quattro route qui sopra.                                                                                                               |

## Prezzi {#pricing}

Ogni chiamata viene addebitata al prezzo proprio del fornitore del modello per quel modello e quei token, in dollari statunitensi. Non c'è alcun ricarico sull'inferenza né alcuna tariffa di Motir per chiamata, per token o per modello.

Motir addebita solo quando acquisti credito: il 5.5 % dell'importo, con un minimo di $0.80, mostrato su una riga a parte prima del pagamento. L'acquisto minimo è di $5. Il credito si spende solo su questa API e non esiste credito gratuito. Un piano IA di Motir o i suoi crediti non sono un modo per pagare l'API.

Il prezzo del fornitore di ogni modello è qui sotto.

{{slot:priceTable}}

## Termini d'uso {#terms}

Usare l'API dei modelli significa accettare [i termini d'uso dell'API dei modelli](/legal/api-terms).
