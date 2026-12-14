---
source: 7d725629a8e5
---

Graf kodu Motir indeksuje każde repozytorium za pomocą tree-sitter, a dla języków, które potrafi zbudować, uruchamia też indekser SCIP we własnej piaskownicy. Daje to precyzyjne „przejdź do definicji” i „znajdź odwołania”. Gdy piaskownica nie może zainstalować ani zbudować kodu (prywatny rejestr, łańcuch narzędzi, którego nie ma, build wymagający sekretów), indekser może zamiast niej uruchomić własne CI i przesłać plik SCIP. Ta strona pokazuje, jak to zrobić.

## Po co przesyłać własny indeks SCIP {#why}

- **Precyzyjna nawigacja tam, gdzie piaskownica nie sięga.** CI i tak instaluje i buduje kod, więc jego indeks jest tak precyzyjny jak build.
- **Tylko gałąź domyślna.** Przesłanie jest zachowywane tylko dla commita na gałęzi domyślnej repozytorium, gałęzi, którą śledzi graf kodu Motir. Każde inne uruchomienie jest pomijane, zanim cokolwiek zostanie zindeksowane.
- **Nic innego się nie zmienia.** Dane tree-sitter zostają dla każdego pliku, którego przesłanie nie obejmuje, a plik trafia prosto do hosta grafu kodu, `{{value:uploadHost}}`, nigdy przez Motir.

## Dwa rodzaje repozytoriów {#which-path}

Otwórz ustawienia projektu i wybierz _Repozytoria_. Repozytorium w sekcji _Hostowane przez Motir_ jest hostowane przez Motir: Motir zarządza jego danymi uwierzytelniającymi przesyłania, a wystarczy dodać workflow ([Repozytorium hostowane przez Motir](#hosted)). Repozytorium w sekcji _Z Twojej organizacji_ jest zaimportowane: jego dane uwierzytelniające tworzy się samodzielnie ([Repozytorium zaimportowane](#mint)).

## Repozytorium hostowane przez Motir {#hosted}

Niczego nie trzeba tworzyć, kopiować ani przechowywać. Gdy tylko graf kodu zarejestruje repozytorium, Motir tworzy dla niego dane uwierzytelniające przesyłania i instaluje je w GitHub Actions repozytorium jako sekret `{{value:tokenSecret}}` oraz zmienne `{{value:repositoryIdVariable}}` i `{{value:uploadUrlVariable}}`. Token nigdy nie jest nikomu pokazywany.

Motir dba też o to, by działały. Przy każdym przebiegu konserwacji i po każdym indeksowaniu repozytorium sprawdza sekret i obie zmienne: brakująca lub zmieniona zmienna jest zapisywana ponownie, a usunięty sekret zostaje zastąpiony nowymi danymi uwierzytelniającymi, podczas gdy stare są unieważniane. Nikt nie może tworzyć, wyświetlać ani unieważniać danych uwierzytelniających repozytorium hostowanego, a strona repozytoriów nie oferuje dla nich żadnej kontrolki.

Jedynym krokiem jest dodanie workflow, który wywołuje przepis z wybranym indekserem i jego poleceniem:

{{slot:hostedWorkflow}}

Workflow sam odczytuje obie zmienne i dostaje sekret przez `secrets: inherit`. Jeśli pierwsze uruchomienie zgłasza, że token nie jest ustawiony, Motir jeszcze go nie zainstalował, zwykle dlatego, że graf kodu nie zarejestrował jeszcze repozytorium: uruchom zadanie ponownie po pierwszym indeksowaniu repozytorium.

## Repozytorium zaimportowane: utwórz dane uwierzytelniające {#mint}

Może je utworzyć każdy, kto ma uprawnienia do zarządzania repozytoriami projektu:

1. W _Repozytoria_ znajdź repozytorium w sekcji _Z Twojej organizacji_ i wybierz _Dane uwierzytelniające przesyłania_.
2. Nadaj danym uwierzytelniającym nazwę, na przykład CI, w którym będą używane, i wybierz _Utwórz dane uwierzytelniające_.
3. Okno pokazuje _Skopiuj dane uwierzytelniające przesyłania_: _Token_, _ID repozytorium_ i _Host przesyłania_, każde z przyciskiem _Kopiuj_. Token jest pokazywany tylko ten jeden raz. Skopiuj, co potrzebne, zaznacz _Wszystko, czego potrzebuję, jest skopiowane. Ten token nie zostanie pokazany ponownie._ i wybierz _Gotowe_.

Motir nie przechowuje kopii tokenu i niczego nie zapisuje w repozytorium zaimportowanym. Repozytorium może mieć jednocześnie pięć aktywnych danych uwierzytelniających.

## Zapisz je w CI {#imported}

W ustawieniach GitHub repozytorium zapisz token jako sekret `{{value:tokenSecret}}`, a ID repozytorium jako zmienną `{{value:repositoryIdVariable}}`, pod tymi samymi nazwami, których Motir używa w repozytorium hostowanym. Host przesyłania może pozostać nieustawiony: przepis używa `{{value:uploadHost}}`, chyba że `{{value:uploadUrlVariable}}` wskazuje inaczej. Następnie dodaj workflow, który przekazuje oba po nazwie:

{{slot:importedWorkflow}}

## Wyświetlanie i unieważnianie {#list-and-revoke}

_Dane uwierzytelniające przesyłania_ wyświetla dane uwierzytelniające repozytorium z kolumnami _Nazwa_, _Prefiks_, _Utworzono_ i _Unieważniono_. Aby wycofać jedne z nich, wybierz _Unieważnij_ w ich wierszu i potwierdź przyciskiem _Unieważnij dane uwierzytelniające_. Następne przesłanie z ich użyciem zostanie odrzucone, więc usuń je też z magazynu sekretów CI i utwórz nowe, jeśli CI nadal ma przesyłać. Unieważnione dane uwierzytelniające pozostają na liście z datą.

## Dowolne inne CI: wersja powłoki {#shell}

Workflow uruchamia zwykły skrypt powłoki, a ten sam plik może uruchomić dowolne CI. Potrzebuje `bash`, `curl`, `jq` i `docker` na hoście x86-64. Oto on jako zadanie GitLab CI, z tokenem i ID repozytorium zapisanymi jako maskowane zmienne CI/CD pod tymi samymi nazwami:

{{slot:shellForm}}

Uruchamiaj go tylko na gałęzi domyślnej. Odczytuje te zmienne:

| Zmienna                         | Co zawiera                                                                                                 |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `MOTIR_SCIP_UPLOAD_TOKEN`       | Token danych uwierzytelniających przesyłania.                                                              |
| `MOTIR_CODEGRAPH_REPOSITORY_ID` | ID repozytorium pokazane przy tworzeniu danych uwierzytelniających.                                        |
| `MOTIR_CODEGRAPH_UPLOAD_URL`    | Host przesyłania. Opcjonalna; domyślnie host publiczny.                                                    |
| `MOTIR_SCIP_COMMIT`             | Pełny commit uruchomienia, 40 małych znaków szesnastkowych.                                                |
| `MOTIR_SCIP_BRANCH`             | Gałąź uruchomienia.                                                                                        |
| `MOTIR_SCIP_DEFAULT_BRANCH`     | Gałąź domyślna repozytorium. Uruchomienie na każdej innej gałęzi wypisuje `skipped:` i kończy się kodem 0. |
| `MOTIR_SCIP_EVENT`              | Opcjonalna. `pull_request` lub `pull_request_target` wypisuje `skipped:` i kończy się kodem 0.             |
| `MOTIR_SCIP_INDEXER`            | Nazwa indeksera, na przykład `scip-typescript` lub `scip-go`.                                              |
| `MOTIR_SCIP_ROOT`               | Opcjonalna. Katalog główny projektu do zindeksowania; domyślnie katalog główny repozytorium.               |
| `MOTIR_SCIP_INSTALL_COMMAND`    | Opcjonalna. Instalacja uruchamiana zamiast tej, którą graf kodu Motir wybiera dla katalogu głównego.       |
| `MOTIR_SCIP_WAIT_SECONDS`       | Opcjonalna. Jak długo czekać na przyjęcie przesłania; domyślnie 1800.                                      |

Na innym stosie zmień tylko indekser: `indexer` w workflow albo `MOTIR_SCIP_INDEXER` w wersji powłoki, a do tego zmienne commita, gałęzi i gałęzi domyślnej, które udostępnia CI. Nie piszesz polecenia indeksowania ani wersji łańcucha narzędzi: skrypt buduje indeks tak jak graf kodu Motir, w obrazie indeksera samego grafu kodu, więc workflow zawiera tylko `indexer` i `root`. Ustaw `install-command` (`MOTIR_SCIP_INSTALL_COMMAND`) tylko wtedy, gdy instalacja grafu kodu dla Twojego katalogu głównego nie potrafi zainstalować projektu.

Kończy się jednym z tych kodów:

- `0` — przyjęte, zastąpione nowszym przesłaniem tego samego commita lub pominięte.
- `1` — odrzucone przez przesyłanie (wypisywany jest status HTTP i kod) lub przez przyjmowanie (wypisywany jest powód).
- `2` — brakuje ustawienia lub instalacja, kompilacja lub indeksowanie nie powiodło się, przed jakimkolwiek żądaniem.
- `3` — nadal przyjmowane, gdy skończył się czas oczekiwania; przyjmowanie może się jeszcze zakończyć.
- `4` — nie udało się połączyć z grafem kodu mimo ponownych prób.

## Co zgłasza przesyłanie {#states}

Skrypt przesyła plik raz, a potem odczytuje stan przesłania, aż się ustali, wypisując wiersz dla każdego kroku: `indexing:`, `uploading:`, `uploaded:`, potem `ingested:`, gdy dane są przyjęte, `superseded:`, gdy zastąpiło je nowsze przesłanie tego samego commita, indeksera i katalogu głównego (liczy się tamto), albo `refused:` z powodem. `retrying:` oznacza, że graf kodu był zajęty lub nieosiągalny i żądanie jest ponawiane.

## Odmowy i co zrobić {#refusals}

| Co widać                                                                                                                                                                             | Co zrobić                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Wywołanie tworzenia, wyświetlania lub unieważniania dla repozytorium hostowanego odpowiada, że _Motir wewnętrznie zarządza danymi uwierzytelniającymi przesyłania tego repozytorium_ | Nic. Motir zarządza tymi danymi uwierzytelniającymi; dodaj workflow i pozwól mu działać.                                                                                                                             |
| `error: MOTIR_SCIP_UPLOAD_TOKEN is not set`                                                                                                                                          | Hostowane: Motir jeszcze nie zainstalował danych uwierzytelniających; uruchom ponownie po pierwszym indeksowaniu repozytorium. Zaimportowane: zapisz token jako sekret `{{value:tokenSecret}}`.                      |
| `refused: the upload answered HTTP 401`                                                                                                                                              | Zaimportowane: dane uwierzytelniające zostały unieważnione lub błędnie wpisane; utwórz nowe i zastąp sekret. Hostowane: zadanie wystartowało, zanim Motir zastąpił dane uwierzytelniające; uruchom zadanie ponownie. |
| `refused: … not_default_branch`                                                                                                                                                      | Commit nie jest na gałęzi domyślnej. Przesyłaj tylko z uruchomienia na gałęzi domyślnej.                                                                                                                             |
| `refused: … commit_not_indexed`                                                                                                                                                      | Graf kodu nie zindeksował tego commita. Upewnij się, że jest wypchnięty na gałąź domyślną, poczekaj na jego indeksowanie i uruchom ponownie.                                                                         |
| `timeout:` (kod 3)                                                                                                                                                                   | Przyjmowanie nadal trwa i może zakończyć się samo. Wydłuż czas oczekiwania albo uruchom ponownie później, jeśli commitowi nadal brakuje precyzyjnych danych.                                                         |
| `unreachable:` (kod 4)                                                                                                                                                               | Nie udało się połączyć z grafem kodu mimo ponownych prób. Uruchom zadanie ponownie.                                                                                                                                  |
| _Dane uwierzytelniające przesyłania_ zgłaszają, że repozytorium _nie jest jeszcze zarejestrowane w grafie kodu Motir, więc nie utworzono danych uwierzytelniających._                | Repozytorium nie zostało jeszcze zindeksowane. Poczekaj na pierwsze indeksowanie, a potem utwórz je ponownie.                                                                                                        |
| _Dane uwierzytelniające przesyłania_ zgłaszają, że repozytorium _ma już 5 aktywnych danych uwierzytelniających, więc nie utworzono nowych. Najpierw unieważnij jedne z nich._        | Unieważnij dane uwierzytelniające, których już nie używasz, a potem utwórz nowe.                                                                                                                                     |
| _Dane uwierzytelniające przesyłania_ zgłaszają _Motir nie mógł połączyć się z grafem kodu, więc nic nie utworzono._                                                                  | Wybierz _Ponów_.                                                                                                                                                                                                     |
