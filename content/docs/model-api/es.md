---
source: 6957acc4393f
---

La API de modelos te permite llamar directamente a los modelos del catálogo de Motir, desde tu propio código, con el formato de OpenAI o el de Anthropic. Cada llamada se cobra en dólares estadounidenses al precio propio del proveedor del modelo para ese modelo y esos tokens. Esta página es para quien desarrolla y nunca ha usado Motir: puedes pasar de cero a una llamada que funciona sin una cuenta de Motir, sin un plan de IA de Motir y sin hablar con nadie.

## Inicio rápido {#quickstart}

Cuatro pasos. Los tres primeros se hacen en el sitio web de la pasarela.

1. **Inicia sesión.** Abre [el sitio web de la pasarela]({{value:gatewaySite}}) y pulsa **Continue with Motir**. Si aún no tienes cuenta, se crea una por el camino.
2. **Compra saldo de API.** Abre [la página de saldo]({{value:gatewayBalanceUrl}}) y compra saldo de API en dólares estadounidenses. No necesitas un plan de IA de Motir. La comisión de compra se muestra en su propia línea antes de pagar.
3. **Crea una clave.** Abre [la página de claves]({{value:gatewayKeysUrl}}) y crea una clave. Su secreto se muestra una sola vez, así que cópialo antes de salir de la página.
4. **Haz tu primera llamada.** Envía una solicitud a la URL base de abajo con tu clave. Los ejemplos más abajo están listos para copiar.

## El otro lugar: los ajustes de Motir {#motir-settings}

Si ya usas Motir, [la página de claves de API en los ajustes de Motir]({{value:appApiKeysUrl}}) es el otro lugar donde hacer lo mismo. Muestra el mismo saldo y las mismas claves que el sitio web de la pasarela, así que una clave creada en un lugar funciona desde el otro y una compra hecha en un lugar se gasta desde el otro. En ambos lugares, la persona que ha iniciado sesión debe ser propietaria o administradora de la organización.

## URL base y rutas {#base-url-and-routes}

La URL base es {{value:modelApiBaseUrl}}. Se sirven cuatro rutas y nada más:

- `POST /v1/chat/completions` — completaciones de chat compatibles con OpenAI.
- `POST /v1/messages` — mensajes compatibles con Anthropic.
- `GET /v1/models` — la lista de modelos a los que puedes llamar.
- `GET /v1/models/:model` — un modelo.

Envía tu clave como token de portador en la cabecera `Authorization` o, en `POST /v1/messages`, en la cabecera `x-api-key` que usa el SDK de Anthropic.

## Ejemplos {#examples}

### curl {#example-curl}

{{slot:exampleCurl}}

### El SDK de OpenAI {#example-openai-sdk}

{{slot:exampleOpenAiSdk}}

### El SDK de Anthropic {#example-anthropic-sdk}

{{slot:exampleAnthropicSdk}}

## Rechazos {#refusals}

Una llamada que no se puede atender se rechaza antes de ejecutar ningún modelo. Aquí está cada rechazo y qué hacer.

| Estado | Código                         | Qué hacer                                                                                                                                                                                         |
| ------ | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 401    | —                              | La clave es desconocida, ha sido revocada o ha caducado. Comprueba que la copiaste entera o crea una clave nueva.                                                                                 |
| 402    | `selfserve_no_balance`         | El saldo no puede pagar la llamada. Compra saldo de API en [el sitio web de la pasarela]({{value:gatewayBalanceUrl}}) o en [los ajustes de Motir]({{value:appApiKeysUrl}}) y vuelve a intentarlo. |
| 403    | `selfserve_model_not_allowed`  | La clave está limitada a una lista de modelos y este no figura en ella. Llama a un modelo permitido o usa una clave sin ese límite.                                                               |
| 403    | `selfserve_key_quota_exceeded` | La clave ha gastado su propio límite en dólares. Sube el límite o crea otra clave.                                                                                                                |
| 400    | `selfserve_model_unavailable`  | El modelo no tiene precio de proveedor, por lo que no se puede llamar aquí. Elige otro modelo de `GET /v1/models`.                                                                                |
| 503    | `motir_credit_unavailable`     | No se pudo leer el saldo en este momento. No se cobró nada. Vuelve a intentarlo en un momento.                                                                                                    |
| 429    | —                              | Has superado los límites de frecuencia. Reduce el ritmo y vuelve a intentarlo.                                                                                                                    |
| 405    | —                              | La ruta existe, pero no para este método. Usa el método indicado arriba para ella.                                                                                                                |
| 404    | —                              | No existe esa ruta. Solo se sirven las cuatro rutas de arriba.                                                                                                                                    |

## Precios {#pricing}

Cada llamada se cobra al precio propio del proveedor del modelo para ese modelo y esos tokens, en dólares estadounidenses. No hay recargo sobre la inferencia ni ninguna tarifa de Motir por llamada, por token o por modelo.

Motir solo cobra cuando compras saldo: el 5.5 % del importe, con un mínimo de $0.80, mostrado en su propia línea antes de pagar. La compra más pequeña es de $5. El saldo se gasta solo en esta API y no hay saldo gratuito. Un plan de IA de Motir o sus créditos no son una forma de pagar la API.

El precio de proveedor de cada modelo está abajo.

{{slot:priceTable}}

## Condiciones de uso {#terms}

Usar la API de modelos supone aceptar [las condiciones de uso de la API de modelos](/legal/api-terms).
