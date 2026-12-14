---
source: 8214d8a7fc85
---

El grafo de código de Motir indexa cada repositorio con tree-sitter y, para los lenguajes que puede compilar, también ejecuta un indexador SCIP en su propio sandbox. Eso da un «ir a la definición» y un «buscar referencias» precisos. Cuando el sandbox no puede instalar ni compilar tu código (un registro privado, una cadena de herramientas que no incluye, una compilación que necesita secretos), tu propia CI puede ejecutar el indexador y subir el archivo SCIP. Esta página explica cómo.

## Por qué subir tu propio índice SCIP {#why}

- **Navegación precisa donde el sandbox no llega.** Tu CI ya instala y compila el código, así que su índice es tan preciso como tu compilación.
- **Solo la rama predeterminada.** Una subida se conserva solo para un commit de la rama predeterminada del repositorio, la rama que sigue el grafo de código de Motir. Cualquier otra ejecución se omite antes de indexar nada.
- **Nada más cambia.** Los datos de tree-sitter se mantienen para cada archivo que la subida no cubre, y el archivo va directamente al host del grafo de código, `{{value:uploadHost}}`, nunca a través de Motir.

## Dos tipos de repositorio {#which-path}

Abre la configuración del proyecto y elige _Repositorios_. Un repositorio que aparece en _Alojados por Motir_ está alojado por Motir: Motir gestiona su credencial de subida y tú solo añades el workflow ([Un repositorio alojado por Motir](#hosted)). Un repositorio que aparece en _De tu organización_ es importado: creas tú su credencial ([Un repositorio importado](#mint)).

## Un repositorio alojado por Motir {#hosted}

No creas, copias ni guardas nada. En cuanto el grafo de código registra el repositorio, Motir crea una credencial de subida para él y la instala en las GitHub Actions del repositorio como el secreto `{{value:tokenSecret}}` y las variables `{{value:repositoryIdVariable}}` y `{{value:uploadUrlVariable}}`. Ningún token se muestra nunca a nadie.

Motir también los mantiene funcionando. En cada pasada de mantenimiento, y después de cada indexación del repositorio, comprueba el secreto y ambas variables: una variable que falta o que ha cambiado se vuelve a escribir, y un secreto eliminado se sustituye por una credencial nueva mientras se revoca la anterior. Nadie puede crear, listar ni revocar las credenciales de un repositorio alojado, y la página de repositorios no ofrece ningún control para ellas.

Tu único paso es añadir un workflow que llame a la receta, con tu indexador y su comando:

{{slot:hostedWorkflow}}

El workflow lee él mismo las dos variables y recibe el secreto mediante `secrets: inherit`. Si la primera ejecución dice que el token no está definido, Motir aún no lo ha instalado, normalmente porque el grafo de código todavía no ha registrado el repositorio: vuelve a ejecutar el job tras la primera indexación del repositorio.

## Un repositorio importado: crea una credencial {#mint}

Cualquier persona que pueda gestionar los repositorios del proyecto puede crearla:

1. En _Repositorios_, busca el repositorio en _De tu organización_ y elige _Credenciales de subida_.
2. Ponle un nombre a la credencial, como la CI donde vivirá, y elige _Crear credencial_.
3. El diálogo muestra _Copia tu credencial de subida_: el _Token_, el _ID del repositorio_ y el _Host de subida_, cada uno con _Copiar_. Es la única vez que se muestra el token. Copia lo que necesites, marca _He copiado lo que necesito. Este token no se volverá a mostrar._ y elige _Listo_.

Motir no guarda ninguna copia del token y no escribe nada en un repositorio importado. Un repositorio puede tener cinco credenciales activas a la vez.

## Guárdala en tu CI {#imported}

En la configuración de GitHub del repositorio, guarda el token como el secreto `{{value:tokenSecret}}` y el ID del repositorio como la variable `{{value:repositoryIdVariable}}`, los mismos nombres que Motir usa en un repositorio alojado. El host de subida puede quedar sin definir: la receta usa `{{value:uploadHost}}` salvo que `{{value:uploadUrlVariable}}` indique otra cosa. Después añade el workflow, que pasa ambos por nombre:

{{slot:importedWorkflow}}

## Listar y revocar {#list-and-revoke}

_Credenciales de subida_ lista las credenciales del repositorio con sus columnas _Nombre_, _Prefijo_, _Creada_ y _Revocada_. Para retirar una, elige _Revocar_ en su fila y confirma con _Revocar credencial_. La próxima subida con ella se rechaza, así que quítala también del almacén de secretos de tu CI, y crea una nueva si la CI aún necesita subir. Una credencial revocada sigue en la lista con su fecha.

## Cualquier otra CI: la forma de shell {#shell}

El workflow ejecuta un script de shell sencillo, y cualquier CI puede ejecutar el mismo archivo. Necesita `bash`, `curl`, `jq` y `docker` en un host x86-64. Aquí está como un job de GitLab CI, con el token y el ID del repositorio guardados como variables de CI/CD enmascaradas con los mismos nombres:

{{slot:shellForm}}

Ejecútalo solo en la rama predeterminada. Lee estas variables:

| Variable                        | Qué contiene                                                                                                  |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `MOTIR_SCIP_UPLOAD_TOKEN`       | El token de la credencial de subida.                                                                          |
| `MOTIR_CODEGRAPH_REPOSITORY_ID` | El ID del repositorio que se mostró al crear la credencial.                                                   |
| `MOTIR_CODEGRAPH_UPLOAD_URL`    | El host de subida. Opcional; el predeterminado es el host público.                                            |
| `MOTIR_SCIP_COMMIT`             | El commit completo de la ejecución, 40 caracteres hexadecimales en minúscula.                                 |
| `MOTIR_SCIP_BRANCH`             | La rama de la ejecución.                                                                                      |
| `MOTIR_SCIP_DEFAULT_BRANCH`     | La rama predeterminada del repositorio. Una ejecución en cualquier otra rama imprime `skipped:` y sale con 0. |
| `MOTIR_SCIP_EVENT`              | Opcional. `pull_request` o `pull_request_target` imprime `skipped:` y sale con 0.                             |
| `MOTIR_SCIP_INDEXER`            | El nombre del indexador, como `scip-typescript` o `scip-go`.                                                  |
| `MOTIR_SCIP_ROOT`               | Opcional. La raíz del proyecto que se indexa; la predeterminada es la raíz del repositorio.                   |
| `MOTIR_SCIP_INSTALL_COMMAND`    | Opcional. Una instalación que se ejecuta en lugar de la que el code graph de Motir elige para la raíz.        |

En otro stack, cambia solo el indexador: `indexer` en el workflow, o `MOTIR_SCIP_INDEXER` en la forma de shell, además de las variables de commit, rama y rama predeterminada que proporcione tu CI. No escribes ningún comando de indexación ni versión de toolchain: el script construye el índice igual que el code graph de Motir, en la imagen de indexador del propio code graph, así que el workflow lleva solo `indexer` y `root`. Define `install-command` (`MOTIR_SCIP_INSTALL_COMMAND`) solo cuando la instalación del code graph para tu raíz no pueda instalar tu proyecto.

Sale con uno de estos códigos:

- `0` — aceptada (se imprimen el id de la subida y su estado) u omitida.
- `1` — rechazada, por la petición de subida (se imprimen su estado HTTP y su código) o porque el host de subida no ofrece ese indexador.
- `2` — falta un ajuste o la instalación, la compilación o la indexación falló, antes de cualquier petición.
- `4` — no se pudo conectar con el grafo de código tras los reintentos.

## Qué informa la subida {#states}

El script sube el archivo una vez y se detiene ahí, imprimiendo una línea por cada paso: `indexing:`, `uploading:`, después `accepted:` con el id de la subida y el estado en que el grafo de código la aceptó. `retrying:` significa que el grafo de código estaba ocupado o inaccesible y la petición se está reintentando, y `refused:` lleva el motivo cuando se rechaza la petición de subida. Un trabajo en verde significa que el grafo de código aceptó la subida, no que sus datos ya estén dentro: a partir de ahí el grafo de código reintenta una ingesta fallida mediante su propia cola de trabajos y, cuando ninguna subida se ingiere, indexa el commit por su cuenta. Un grafo de código ocupado nunca es un fallo de su CI.

## Rechazos y qué hacer {#refusals}

| Qué ves                                                                                                                                                   | Qué hacer                                                                                                                                                                                   |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Una llamada para crear, listar o revocar en un repositorio alojado responde que _Motir gestiona internamente la credencial de subida de este repositorio_ | Nada. Motir gestiona esa credencial; añade el workflow y déjalo ejecutarse.                                                                                                                 |
| `error: MOTIR_SCIP_UPLOAD_TOKEN is not set`                                                                                                               | Alojado: Motir aún no ha instalado la credencial; vuelve a ejecutar tras la primera indexación del repositorio. Importado: guarda el token como el secreto `{{value:tokenSecret}}`.         |
| `refused: the upload answered HTTP 401`                                                                                                                   | Importado: la credencial se revocó o se escribió mal; crea una nueva y sustituye el secreto. Alojado: el job empezó antes de que Motir sustituyera la credencial; vuelve a ejecutar el job. |
| `unreachable:` (salida 4)                                                                                                                                 | No se pudo conectar con el grafo de código tras los reintentos. Vuelve a ejecutar el job.                                                                                                   |
| _Credenciales de subida_ dice que el repositorio _todavía no está registrado en el grafo de código de Motir, así que no se creó ninguna credencial._      | El repositorio aún no se ha indexado. Espera a su primera indexación y vuelve a crearla.                                                                                                    |
| _Credenciales de subida_ dice que el repositorio _ya tiene 5 credenciales activas, así que no se creó ninguna nueva. Revoca una primero._                 | Revoca una credencial que ya no uses y vuelve a crear una.                                                                                                                                  |
| _Credenciales de subida_ dice _Motir no pudo conectar con el grafo de código, así que no se creó nada._                                                   | Elige _Reintentar_.                                                                                                                                                                         |
