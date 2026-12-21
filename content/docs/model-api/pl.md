---
source: 6957acc4393f
---

API modeli pozwala wywoływać modele z katalogu Motir bezpośrednio z własnego kodu, w formacie OpenAI lub Anthropic. Każde wywołanie jest rozliczane w dolarach amerykańskich według własnej ceny dostawcy modelu za ten model i te tokeny. Ta strona jest dla programisty, który nigdy nie używał Motir: od zera do działającego wywołania dojdziesz bez konta Motir, bez planu AI Motir i bez rozmowy z kimkolwiek.

## Szybki start {#quickstart}

Cztery kroki. Pierwsze trzy wykonujesz na stronie internetowej bramy.

1. **Zaloguj się.** Otwórz [stronę internetową bramy]({{value:gatewaySite}}) i naciśnij **Continue with Motir**. Jeśli nie masz jeszcze konta, zostanie ono przy okazji utworzone.
2. **Kup saldo API.** Otwórz [stronę salda]({{value:gatewayBalanceUrl}}) i kup saldo API w dolarach amerykańskich. Nie potrzebujesz planu AI Motir. Opłata za zakup jest pokazana w osobnym wierszu przed zapłatą.
3. **Utwórz klucz.** Otwórz [stronę kluczy]({{value:gatewayKeysUrl}}) i utwórz klucz. Jego sekret jest pokazywany tylko raz, więc skopiuj go, zanim opuścisz stronę.
4. **Wykonaj pierwsze wywołanie.** Wyślij żądanie na poniższy bazowy adres URL ze swoim kluczem. Przykłady poniżej są gotowe do skopiowania.

## Drugie miejsce: ustawienia Motir {#motir-settings}

Jeśli już używasz Motir, [strona kluczy API w ustawieniach Motir]({{value:appApiKeysUrl}}) to drugie miejsce, w którym zrobisz to samo. Pokazuje to samo saldo i te same klucze co strona internetowa bramy, więc klucz utworzony w jednym miejscu działa z drugiego, a zakup dokonany w jednym miejscu jest wydawany z drugiego. W obu miejscach zalogowana osoba musi być właścicielem lub administratorem organizacji.

## Bazowy adres URL i trasy {#base-url-and-routes}

Bazowy adres URL to {{value:modelApiBaseUrl}}. Udostępnione są cztery trasy i nic poza nimi:

- `POST /v1/chat/completions` — uzupełnienia czatu zgodne z OpenAI.
- `POST /v1/messages` — wiadomości zgodne z Anthropic.
- `GET /v1/models` — lista modeli, które możesz wywołać.
- `GET /v1/models/:model` — jeden model.

Wyślij klucz jako token okaziciela w nagłówku `Authorization` albo, w `POST /v1/messages`, w nagłówku `x-api-key`, którego używa SDK Anthropic.

## Przykłady {#examples}

### curl {#example-curl}

{{slot:exampleCurl}}

### SDK OpenAI {#example-openai-sdk}

{{slot:exampleOpenAiSdk}}

### SDK Anthropic {#example-anthropic-sdk}

{{slot:exampleAnthropicSdk}}

## Odmowy {#refusals}

Wywołanie, którego nie można obsłużyć, jest odrzucane, zanim uruchomi się jakikolwiek model. Oto każda odmowa i co zrobić.

| Status | Kod                            | Co zrobić                                                                                                                                                                                     |
| ------ | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 401    | —                              | Klucz jest nieznany, unieważniony lub wygasł. Sprawdź, czy skopiowano go w całości, albo utwórz nowy klucz.                                                                                   |
| 402    | `selfserve_no_balance`         | Saldo nie pokrywa kosztu wywołania. Kup saldo API na [stronie internetowej bramy]({{value:gatewayBalanceUrl}}) lub w [ustawieniach Motir]({{value:appApiKeysUrl}}), a potem spróbuj ponownie. |
| 403    | `selfserve_model_not_allowed`  | Klucz jest ograniczony do listy modeli, a tego na niej nie ma. Wywołaj dozwolony model albo użyj klucza bez tego ograniczenia.                                                                |
| 403    | `selfserve_key_quota_exceeded` | Klucz wykorzystał własny limit w dolarach. Podnieś limit albo utwórz inny klucz.                                                                                                              |
| 400    | `selfserve_model_unavailable`  | Model nie ma ceny dostawcy, więc nie można go tu wywołać. Wybierz inny model z `GET /v1/models`.                                                                                              |
| 503    | `motir_credit_unavailable`     | Nie udało się teraz odczytać salda. Nic nie zostało pobrane. Spróbuj ponownie za chwilę.                                                                                                      |
| 429    | —                              | Przekroczono limity szybkości. Zwolnij i spróbuj ponownie.                                                                                                                                    |
| 405    | —                              | Trasa istnieje, ale nie dla tej metody. Użyj metody wymienionej dla niej powyżej.                                                                                                             |
| 404    | —                              | Nie ma takiej ścieżki. Udostępnione są tylko cztery trasy powyżej.                                                                                                                            |

## Cennik {#pricing}

Każde wywołanie jest rozliczane według własnej ceny dostawcy modelu za ten model i te tokeny, w dolarach amerykańskich. Nie ma marży na inferencję ani opłaty Motir za wywołanie, za token czy za model.

Motir pobiera opłatę tylko wtedy, gdy kupujesz saldo: 5.5% kwoty, minimum $0.80, pokazane w osobnym wierszu przed zapłatą. Najmniejszy zakup to $5. Saldo jest wydawane tylko na to API i nie ma darmowego salda. Plan AI Motir ani jego kredyty nie są sposobem płacenia za API.

Cena dostawcy każdego modelu znajduje się poniżej.

{{slot:priceTable}}

## Warunki korzystania {#terms}

Korzystanie z API modeli oznacza zgodę na [warunki korzystania z API modeli](/legal/api-terms).
