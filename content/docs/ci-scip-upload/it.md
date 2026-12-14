---
source: 7d725629a8e5
---

Il grafo del codice di Motir indicizza ogni repository con tree-sitter e, per i linguaggi che sa compilare, esegue anche un indicizzatore SCIP nella propria sandbox. Questo dà un «vai alla definizione» e un «trova riferimenti» precisi. Quando la sandbox non riesce a installare o compilare il tuo codice (un registry privato, una toolchain che non include, una build che richiede segreti), può essere la tua CI a eseguire l’indicizzatore e a caricare il file SCIP. Questa pagina spiega come.

## Perché caricare il tuo indice SCIP {#why}

- **Navigazione precisa dove la sandbox non arriva.** La tua CI installa e compila già il codice, quindi il suo indice è preciso quanto la tua build.
- **Solo il branch predefinito.** Un caricamento viene conservato solo per un commit sul branch predefinito del repository, il branch che il grafo del codice di Motir segue. Qualsiasi altra esecuzione viene saltata prima di indicizzare qualcosa.
- **Nient’altro cambia.** I dati di tree-sitter restano per ogni file che il caricamento non copre, e il file va direttamente all’host del grafo del codice, `{{value:uploadHost}}`, mai attraverso Motir.

## Due tipi di repository {#which-path}

Apri le impostazioni del progetto e scegli _Repository_. Un repository elencato in _Ospitati da Motir_ è ospitato da Motir: Motir gestisce la sua credenziale di caricamento e tu aggiungi solo il workflow ([Un repository ospitato da Motir](#hosted)). Un repository elencato in _Dalla tua organizzazione_ è importato: la sua credenziale la crei tu ([Un repository importato](#mint)).

## Un repository ospitato da Motir {#hosted}

Non devi creare, copiare né conservare nulla. Non appena il grafo del codice ha registrato il repository, Motir crea una credenziale di caricamento e la installa nelle GitHub Actions del repository come segreto `{{value:tokenSecret}}` e come variabili `{{value:repositoryIdVariable}}` e `{{value:uploadUrlVariable}}`. Nessun token viene mai mostrato a nessuno.

Motir li mantiene anche funzionanti. A ogni passaggio di manutenzione, e dopo ogni indicizzazione del repository, controlla il segreto ed entrambe le variabili: una variabile mancante o modificata viene riscritta, e un segreto eliminato viene sostituito da una nuova credenziale mentre la vecchia viene revocata. Nessuno può creare, elencare o revocare le credenziali di un repository ospitato, e la pagina dei repository non offre alcun comando per esse.

Il tuo unico passo è aggiungere un workflow che richiama la ricetta, con il tuo indicizzatore e il suo comando:

{{slot:hostedWorkflow}}

Il workflow legge da solo le due variabili e riceve il segreto tramite `secrets: inherit`. Se la prima esecuzione dice che il token non è impostato, Motir non l’ha ancora installato, di solito perché il grafo del codice non ha ancora registrato il repository: riesegui il job dopo la prima indicizzazione del repository.

## Un repository importato: crea una credenziale {#mint}

Chiunque possa gestire i repository del progetto può crearne una:

1. In _Repository_, trova il repository in _Dalla tua organizzazione_ e scegli _Credenziali di caricamento_.
2. Dai un nome alla credenziale, ad esempio la CI in cui verrà usata, e scegli _Crea credenziale_.
3. La finestra mostra _Copia la tua credenziale di caricamento_: il _Token_, l’_ID del repository_ e l’_Host di caricamento_, ciascuno con _Copia_. È l’unica volta in cui il token viene mostrato. Copia ciò che ti serve, spunta _Ho copiato ciò che mi serve. Questo token non verrà mostrato di nuovo._ e scegli _Fatto_.

Motir non conserva alcuna copia del token e non scrive nulla in un repository importato. Un repository può avere cinque credenziali attive alla volta.

## Conservala nella tua CI {#imported}

Nelle impostazioni GitHub del repository, salva il token come segreto `{{value:tokenSecret}}` e l’ID del repository come variabile `{{value:repositoryIdVariable}}`, gli stessi nomi che Motir usa su un repository ospitato. L’host di caricamento può restare non impostato: la ricetta usa `{{value:uploadHost}}` a meno che `{{value:uploadUrlVariable}}` non indichi altro. Poi aggiungi il workflow, che passa entrambi per nome:

{{slot:importedWorkflow}}

## Elencare e revocare {#list-and-revoke}

_Credenziali di caricamento_ elenca le credenziali del repository con le colonne _Nome_, _Prefisso_, _Creata_ e _Revocata_. Per ritirarne una, scegli _Revoca_ sulla sua riga e conferma con _Revoca credenziale_. Il caricamento successivo con quella credenziale viene rifiutato, quindi rimuovila anche dall’archivio dei segreti della tua CI, e creane una nuova se la CI deve ancora caricare. Una credenziale revocata resta nell’elenco con la sua data.

## Qualsiasi altra CI: la forma shell {#shell}

Il workflow esegue un semplice script shell, e qualsiasi CI può eseguire lo stesso file. Servono `bash`, `curl`, `jq` e `docker` su un host x86-64. Eccolo come job di GitLab CI, con il token e l’ID del repository salvati come variabili CI/CD mascherate con gli stessi nomi:

{{slot:shellForm}}

Eseguilo solo sul branch predefinito. Legge queste variabili:

| Variabile                       | Cosa contiene                                                                                                  |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `MOTIR_SCIP_UPLOAD_TOKEN`       | Il token della credenziale di caricamento.                                                                     |
| `MOTIR_CODEGRAPH_REPOSITORY_ID` | L’ID del repository mostrato quando la credenziale è stata creata.                                             |
| `MOTIR_CODEGRAPH_UPLOAD_URL`    | L’host di caricamento. Facoltativo; il predefinito è l’host pubblico.                                          |
| `MOTIR_SCIP_COMMIT`             | Il commit completo dell’esecuzione, 40 caratteri esadecimali minuscoli.                                        |
| `MOTIR_SCIP_BRANCH`             | Il branch dell’esecuzione.                                                                                     |
| `MOTIR_SCIP_DEFAULT_BRANCH`     | Il branch predefinito del repository. Un’esecuzione su qualsiasi altro branch stampa `skipped:` ed esce con 0. |
| `MOTIR_SCIP_EVENT`              | Facoltativo. `pull_request` o `pull_request_target` stampa `skipped:` ed esce con 0.                           |
| `MOTIR_SCIP_INDEXER`            | Il nome dell’indicizzatore, ad esempio `scip-typescript` o `scip-go`.                                          |
| `MOTIR_SCIP_ROOT`               | Facoltativo. La radice del progetto da indicizzare; la predefinita è la radice del repository.                 |
| `MOTIR_SCIP_INSTALL_COMMAND`    | Facoltativo. Un’installazione eseguita al posto di quella scelta dal code graph di Motir per la radice.        |
| `MOTIR_SCIP_WAIT_SECONDS`       | Facoltativo. Quanto attendere che il caricamento venga acquisito; il predefinito è 1800.                       |

Su un altro stack, cambia solo l’indicizzatore: `indexer` nel workflow, oppure `MOTIR_SCIP_INDEXER` nella forma shell, più le variabili di commit, branch e branch predefinito fornite dalla tua CI. Non scrivi alcun comando di indicizzazione né versione della toolchain: lo script costruisce l’indice come il code graph di Motir, nell’immagine dell’indicizzatore del code graph stesso, così il workflow contiene solo `indexer` e `root`. Imposta `install-command` (`MOTIR_SCIP_INSTALL_COMMAND`) solo quando l’installazione del code graph per la tua radice non riesce a installare il progetto.

Esce con uno di questi codici:

- `0` — acquisito, sostituito da un caricamento più recente dello stesso commit, oppure saltato.
- `1` — rifiutato, dal caricamento (vengono stampati il suo stato HTTP e il codice) o dall’acquisizione (viene stampato il motivo).
- `2` — manca un’impostazione o l’installazione, la build o l’indicizzazione è fallita, prima di qualsiasi richiesta.
- `3` — ancora in acquisizione quando l’attesa è scaduta; l’acquisizione può ancora concludersi.
- `4` — il grafo del codice non è stato raggiungibile dopo i tentativi.

## Cosa riporta il caricamento {#states}

Lo script carica il file una volta e poi legge lo stato del caricamento finché non si stabilizza, stampando una riga per ogni passo: `indexing:`, `uploading:`, `uploaded:`, poi `ingested:` quando i dati sono acquisiti, `superseded:` quando un caricamento più recente dello stesso commit, indicizzatore e radice lo ha sostituito (conta quello), oppure `refused:` con il motivo. `retrying:` significa che il grafo del codice era occupato o irraggiungibile e la richiesta viene ritentata.

## Rifiuti e cosa fare {#refusals}

| Cosa vedi                                                                                                                                                            | Cosa fare                                                                                                                                                                                      |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Una chiamata per creare, elencare o revocare su un repository ospitato risponde che _Motir gestisce internamente la credenziale di caricamento di questo repository_ | Niente. Motir gestisce quella credenziale; aggiungi il workflow e lascialo girare.                                                                                                             |
| `error: MOTIR_SCIP_UPLOAD_TOKEN is not set`                                                                                                                          | Ospitato: Motir non ha ancora installato la credenziale; riesegui dopo la prima indicizzazione del repository. Importato: salva il token come segreto `{{value:tokenSecret}}`.                 |
| `refused: the upload answered HTTP 401`                                                                                                                              | Importato: la credenziale è stata revocata o digitata male; creane una nuova e sostituisci il segreto. Ospitato: il job è partito prima che Motir sostituisse la credenziale; riesegui il job. |
| `refused: … not_default_branch`                                                                                                                                      | Il commit non è sul branch predefinito. Carica solo da un’esecuzione sul branch predefinito.                                                                                                   |
| `refused: … commit_not_indexed`                                                                                                                                      | Il grafo del codice non ha indicizzato quel commit. Assicurati che sia stato inviato al branch predefinito, attendi la sua indicizzazione e riesegui.                                          |
| `timeout:` (uscita 3)                                                                                                                                                | L’acquisizione è ancora in corso e può concludersi da sola. Aumenta l’attesa, o riesegui più tardi se al commit mancano ancora dati precisi.                                                   |
| `unreachable:` (uscita 4)                                                                                                                                            | Il grafo del codice non è stato raggiungibile dopo i tentativi. Riesegui il job.                                                                                                               |
| _Credenziali di caricamento_ dice che il repository _non è ancora registrato nel grafo del codice di Motir, quindi non è stata creata alcuna credenziale._           | Il repository non è ancora stato indicizzato. Attendi la sua prima indicizzazione, poi creala di nuovo.                                                                                        |
| _Credenziali di caricamento_ dice che il repository _ha già 5 credenziali attive, quindi non ne è stata creata una nuova. Revocane prima una._                       | Revoca una credenziale che non usi più, poi creane una nuova.                                                                                                                                  |
| _Credenziali di caricamento_ dice _Motir non è riuscito a raggiungere il grafo del codice, quindi non è stato creato nulla._                                         | Scegli _Riprova_.                                                                                                                                                                              |
