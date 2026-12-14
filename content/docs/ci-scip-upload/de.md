---
source: 7d725629a8e5
---

Der Code-Graph von Motir indexiert jedes Repository mit tree-sitter und führt für die Sprachen, die er bauen kann, zusätzlich in seiner eigenen Sandbox einen SCIP-Indexer aus. Das ergibt präzises „Gehe zu Definition“ und „Referenzen finden“. Wenn die Sandbox Ihren Code nicht installieren oder bauen kann (eine private Registry, eine Toolchain, die sie nicht mitbringt, ein Build, der Secrets braucht), kann stattdessen Ihre eigene CI den Indexer ausführen und die SCIP-Datei hochladen. Diese Seite zeigt, wie.

## Warum Sie Ihren eigenen SCIP-Index hochladen {#why}

- **Präzise Navigation, wo die Sandbox nicht hinkommt.** Ihre CI installiert und baut den Code ohnehin, daher ist ihr Index so präzise wie Ihr Build.
- **Nur der Standard-Branch.** Ein Upload wird nur für einen Commit auf dem Standard-Branch des Repositorys behalten, dem Branch, dem der Code-Graph von Motir folgt. Jeder andere Lauf wird übersprungen, bevor etwas indexiert wird.
- **Sonst ändert sich nichts.** Die tree-sitter-Fakten bleiben für jede Datei, die der Upload nicht abdeckt, und die Datei geht direkt an den Code-Graph-Host, `{{value:uploadHost}}`, nie über Motir.

## Zwei Arten von Repository {#which-path}

Öffnen Sie die Einstellungen des Projekts und wählen Sie _Repositorys_. Ein Repository unter _Von Motir gehostet_ wird von Motir gehostet: Motir verwaltet seine Upload-Zugangsdaten, und Sie fügen nur den Workflow hinzu ([Ein von Motir gehostetes Repository](#hosted)). Ein Repository unter _Aus Ihrer Organisation_ ist importiert: Sie erstellen seine Zugangsdaten selbst ([Ein importiertes Repository](#mint)).

## Ein von Motir gehostetes Repository {#hosted}

Sie erstellen, kopieren und speichern nichts. Sobald der Code-Graph das Repository registriert hat, erstellt Motir Upload-Zugangsdaten dafür und installiert sie in den GitHub Actions des Repositorys als Secret `{{value:tokenSecret}}` und als Variablen `{{value:repositoryIdVariable}}` und `{{value:uploadUrlVariable}}`. Ein Token wird niemandem je angezeigt.

Motir hält sie auch funktionsfähig. Bei jedem Wartungsdurchlauf und nach jeder Indexierung des Repositorys prüft Motir das Secret und beide Variablen: Eine fehlende oder geänderte Variable wird zurückgeschrieben, und ein gelöschtes Secret wird durch neue Zugangsdaten ersetzt, während die alten widerrufen werden. Niemand kann die Zugangsdaten eines gehosteten Repositorys erstellen, auflisten oder widerrufen, und die Repository-Seite bietet dafür kein Bedienelement.

Ihr einziger Schritt ist ein Workflow, der das Rezept mit Ihrem Indexer und dessen Befehl aufruft:

{{slot:hostedWorkflow}}

Der Workflow liest die beiden Variablen selbst und erhält das Secret über `secrets: inherit`. Meldet der erste Lauf, dass das Token nicht gesetzt ist, hat Motir es noch nicht installiert, meist weil der Code-Graph das Repository noch nicht registriert hat: Führen Sie den Job nach der ersten Indexierung des Repositorys erneut aus.

## Ein importiertes Repository: Zugangsdaten erstellen {#mint}

Jede Person, die die Repositorys des Projekts verwalten darf, kann sie erstellen:

1. Suchen Sie unter _Repositorys_ das Repository unter _Aus Ihrer Organisation_ und wählen Sie _Upload-Zugangsdaten_.
2. Geben Sie den Zugangsdaten einen Namen, etwa die CI, in der sie eingesetzt werden, und wählen Sie _Zugangsdaten erstellen_.
3. Der Dialog zeigt _Kopieren Sie Ihre Upload-Zugangsdaten_: _Token_, _Repository-ID_ und _Upload-Host_, jeweils mit _Kopieren_. Nur jetzt wird das Token angezeigt. Kopieren Sie, was Sie brauchen, aktivieren Sie _Ich habe kopiert, was ich brauche. Dieses Token wird nicht erneut angezeigt._ und wählen Sie _Fertig_.

Motir behält keine Kopie des Tokens und schreibt nichts in ein importiertes Repository. Ein Repository kann gleichzeitig fünf aktive Zugangsdaten haben.

## In Ihrer CI speichern {#imported}

Speichern Sie in den GitHub-Einstellungen des Repositorys das Token als Secret `{{value:tokenSecret}}` und die Repository-ID als Variable `{{value:repositoryIdVariable}}`, unter denselben Namen, die Motir bei einem gehosteten Repository verwendet. Der Upload-Host kann ungesetzt bleiben: Das Rezept verwendet `{{value:uploadHost}}`, sofern `{{value:uploadUrlVariable}}` nichts anderes angibt. Fügen Sie dann den Workflow hinzu, der beide namentlich übergibt:

{{slot:importedWorkflow}}

## Auflisten und widerrufen {#list-and-revoke}

_Upload-Zugangsdaten_ listet die Zugangsdaten des Repositorys mit den Spalten _Name_, _Präfix_, _Erstellt_ und _Widerrufen_. Um welche außer Dienst zu stellen, wählen Sie in ihrer Zeile _Widerrufen_ und bestätigen mit _Zugangsdaten widerrufen_. Der nächste Upload damit wird abgelehnt, entfernen Sie sie also auch aus dem Secret-Speicher Ihrer CI, und erstellen Sie neue, wenn die CI weiter hochladen soll. Widerrufene Zugangsdaten bleiben mit ihrem Datum in der Liste.

## Jede andere CI: die Shell-Form {#shell}

Der Workflow führt ein einfaches Shell-Skript aus, und jede CI kann dieselbe Datei ausführen. Es braucht `bash`, `curl`, `jq` und `docker` auf einem x86-64-Host. Hier als GitLab-CI-Job, mit Token und Repository-ID als maskierte CI/CD-Variablen unter denselben Namen:

{{slot:shellForm}}

Führen Sie es nur auf dem Standard-Branch aus. Es liest diese Variablen:

| Variable                        | Inhalt                                                                                                      |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `MOTIR_SCIP_UPLOAD_TOKEN`       | Das Token der Upload-Zugangsdaten.                                                                          |
| `MOTIR_CODEGRAPH_REPOSITORY_ID` | Die Repository-ID, die beim Erstellen der Zugangsdaten angezeigt wurde.                                     |
| `MOTIR_CODEGRAPH_UPLOAD_URL`    | Der Upload-Host. Optional; Standard ist der öffentliche Host.                                               |
| `MOTIR_SCIP_COMMIT`             | Der vollständige Commit des Laufs, 40 hexadezimale Kleinbuchstaben.                                         |
| `MOTIR_SCIP_BRANCH`             | Der Branch des Laufs.                                                                                       |
| `MOTIR_SCIP_DEFAULT_BRANCH`     | Der Standard-Branch des Repositorys. Ein Lauf auf jedem anderen Branch gibt `skipped:` aus und endet mit 0. |
| `MOTIR_SCIP_EVENT`              | Optional. `pull_request` oder `pull_request_target` gibt `skipped:` aus und endet mit 0.                    |
| `MOTIR_SCIP_INDEXER`            | Der Name des Indexers, etwa `scip-typescript` oder `scip-go`.                                               |
| `MOTIR_SCIP_ROOT`               | Optional. Das zu indexierende Projektverzeichnis; Standard ist das Repository-Stammverzeichnis.             |
| `MOTIR_SCIP_INSTALL_COMMAND`    | Optional. Eine Installation, die anstelle der vom Code Graph von Motir gewählten für das Verzeichnis läuft. |
| `MOTIR_SCIP_WAIT_SECONDS`       | Optional. Wie lange auf die Aufnahme des Uploads gewartet wird; Standard ist 1800.                          |

Auf einem anderen Stack ändern Sie nur den Indexer: `indexer` im Workflow oder `MOTIR_SCIP_INDEXER` in der Shell-Form, dazu die Commit-, Branch- und Standard-Branch-Variablen, die Ihre CI bereitstellt. Sie schreiben weder einen Indexbefehl noch eine Toolchain-Version: Das Skript baut den Index so wie der Code Graph von Motir, im eigenen Indexer-Image des Code Graph, sodass der Workflow nur `indexer` und `root` enthält. Setzen Sie `install-command` (`MOTIR_SCIP_INSTALL_COMMAND`) nur, wenn die Installation des Code Graph für Ihr Verzeichnis Ihr Projekt nicht installieren kann.

Es endet mit einem dieser Codes:

- `0` — aufgenommen, durch einen neueren Upload desselben Commits ersetzt oder übersprungen.
- `1` — abgelehnt, vom Upload (HTTP-Status und Code werden ausgegeben) oder von der Aufnahme (der Grund wird ausgegeben).
- `2` — eine Einstellung fehlt oder die Installation, der Build oder die Indexierung ist fehlgeschlagen, vor jeder Anfrage.
- `3` — wird noch aufgenommen, als die Wartezeit ablief; die Aufnahme kann noch abschließen.
- `4` — der Code-Graph war nach Wiederholungen nicht erreichbar.

## Was der Upload meldet {#states}

Das Skript lädt die Datei einmal hoch und liest dann den Zustand des Uploads, bis er feststeht, und gibt für jeden Schritt eine Zeile aus: `indexing:`, `uploading:`, `uploaded:`, dann `ingested:`, wenn die Fakten aufgenommen sind, `superseded:`, wenn ein neuerer Upload desselben Commits, Indexers und Stammverzeichnisses ihn ersetzt hat (der zählt), oder `refused:` mit dem Grund. `retrying:` bedeutet, dass der Code-Graph ausgelastet oder nicht erreichbar war und die Anfrage erneut versucht wird.

## Ablehnungen und was zu tun ist {#refusals}

| Was Sie sehen                                                                                                                                           | Was zu tun ist                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ein Aufruf zum Erstellen, Auflisten oder Widerrufen bei einem gehosteten Repository antwortet, dass Motir dessen Upload-Zugangsdaten intern verwaltet   | Nichts. Motir verwaltet diese Zugangsdaten; fügen Sie den Workflow hinzu und lassen Sie ihn laufen.                                                                                                                         |
| `error: MOTIR_SCIP_UPLOAD_TOKEN is not set`                                                                                                             | Gehostet: Motir hat die Zugangsdaten noch nicht installiert; führen Sie den Job nach der ersten Indexierung des Repositorys erneut aus. Importiert: Speichern Sie das Token als Secret `{{value:tokenSecret}}`.             |
| `refused: the upload answered HTTP 401`                                                                                                                 | Importiert: Die Zugangsdaten wurden widerrufen oder falsch eingegeben; erstellen Sie neue und ersetzen Sie das Secret. Gehostet: Der Job startete, bevor Motir die Zugangsdaten ersetzt hat; führen Sie den Job erneut aus. |
| `refused: … not_default_branch`                                                                                                                         | Der Commit liegt nicht auf dem Standard-Branch. Laden Sie nur aus einem Lauf auf dem Standard-Branch hoch.                                                                                                                  |
| `refused: … commit_not_indexed`                                                                                                                         | Der Code-Graph hat diesen Commit nicht indexiert. Stellen Sie sicher, dass er auf den Standard-Branch gepusht ist, warten Sie auf seine Indexierung und führen Sie den Job erneut aus.                                      |
| `timeout:` (Exit 3)                                                                                                                                     | Die Aufnahme läuft noch und kann von selbst abschließen. Erhöhen Sie die Wartezeit, oder führen Sie den Job später erneut aus, wenn dem Commit noch präzise Fakten fehlen.                                                  |
| `unreachable:` (Exit 4)                                                                                                                                 | Der Code-Graph war nach Wiederholungen nicht erreichbar. Führen Sie den Job erneut aus.                                                                                                                                     |
| _Upload-Zugangsdaten_ meldet, dass das Repository _noch nicht beim Code-Graphen von Motir registriert ist, daher wurden keine Zugangsdaten erstellt._   | Das Repository wurde noch nicht indexiert. Warten Sie auf seine erste Indexierung und erstellen Sie die Zugangsdaten dann erneut.                                                                                           |
| _Upload-Zugangsdaten_ meldet, dass das Repository _bereits 5 aktive Zugangsdaten hat, daher wurden keine neuen erstellt. Widerrufen Sie zuerst welche._ | Widerrufen Sie Zugangsdaten, die Sie nicht mehr verwenden, und erstellen Sie dann neue.                                                                                                                                     |
| _Upload-Zugangsdaten_ meldet _Motir konnte den Code-Graphen nicht erreichen, daher wurde nichts erstellt._                                              | Wählen Sie _Wiederholen_.                                                                                                                                                                                                   |
