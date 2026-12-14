---
source: 7d725629a8e5
---

O grafo de código do Motir indexa cada repositório com tree-sitter e, para as linguagens que consegue compilar, também executa um indexador SCIP no próprio sandbox. Isso dá um "ir para a definição" e um "encontrar referências" precisos. Quando o sandbox não consegue instalar nem compilar seu código (um registry privado, uma toolchain que ele não tem, uma build que precisa de segredos), a sua própria CI pode executar o indexador e enviar o arquivo SCIP. Esta página mostra como.

## Por que enviar seu próprio índice SCIP {#why}

- **Navegação precisa onde o sandbox não alcança.** Sua CI já instala e compila o código, então o índice dela é tão preciso quanto a sua build.
- **Somente o branch padrão.** Um envio só é mantido para um commit no branch padrão do repositório, o branch que o grafo de código do Motir segue. Qualquer outra execução é pulada antes de indexar qualquer coisa.
- **Nada mais muda.** Os dados do tree-sitter permanecem para cada arquivo que o envio não cobre, e o arquivo vai direto para o host do grafo de código, `{{value:uploadHost}}`, nunca pelo Motir.

## Dois tipos de repositório {#which-path}

Abra as configurações do projeto e escolha _Repositórios_. Um repositório listado em _Hospedados pelo Motir_ é hospedado pelo Motir: o Motir gerencia a credencial de envio dele, e você só adiciona o workflow ([Um repositório hospedado pelo Motir](#hosted)). Um repositório listado em _Da sua organização_ é importado: você mesmo cria a credencial dele ([Um repositório importado](#mint)).

## Um repositório hospedado pelo Motir {#hosted}

Você não cria, copia nem guarda nada. Assim que o grafo de código registra o repositório, o Motir cria uma credencial de envio para ele e a instala nas GitHub Actions do repositório como o segredo `{{value:tokenSecret}}` e as variáveis `{{value:repositoryIdVariable}}` e `{{value:uploadUrlVariable}}`. Nenhum token é mostrado a ninguém.

O Motir também os mantém funcionando. A cada passada de manutenção, e depois de cada indexação do repositório, ele verifica o segredo e as duas variáveis: uma variável ausente ou alterada é reescrita, e um segredo excluído é substituído por uma credencial nova enquanto a antiga é revogada. Ninguém pode criar, listar ou revogar as credenciais de um repositório hospedado, e a página de repositórios não oferece nenhum controle para elas.

Seu único passo é adicionar um workflow que chama a receita, com o seu indexador e o comando dele:

{{slot:hostedWorkflow}}

O workflow lê as duas variáveis sozinho e recebe o segredo por `secrets: inherit`. Se a primeira execução disser que o token não está definido, o Motir ainda não o instalou, geralmente porque o grafo de código ainda não registrou o repositório: execute o job de novo depois da primeira indexação do repositório.

## Um repositório importado: crie uma credencial {#mint}

Qualquer pessoa que possa gerenciar os repositórios do projeto pode criar uma:

1. Em _Repositórios_, encontre o repositório em _Da sua organização_ e escolha _Credenciais de envio_.
2. Dê um nome à credencial, como a CI em que ela vai ficar, e escolha _Criar credencial_.
3. A caixa de diálogo mostra _Copie sua credencial de envio_: o _Token_, o _ID do repositório_ e o _Host de envio_, cada um com _Copiar_. Esta é a única vez que o token é mostrado. Copie o que precisar, marque _Copiei o que preciso. Este token não será mostrado de novo._ e escolha _Concluir_.

O Motir não guarda nenhuma cópia do token e não escreve nada em um repositório importado. Um repositório pode ter cinco credenciais ativas ao mesmo tempo.

## Guarde-a na sua CI {#imported}

Nas configurações do GitHub do repositório, guarde o token como o segredo `{{value:tokenSecret}}` e o ID do repositório como a variável `{{value:repositoryIdVariable}}`, os mesmos nomes que o Motir usa em um repositório hospedado. O host de envio pode ficar sem definir: a receita usa `{{value:uploadHost}}`, a menos que `{{value:uploadUrlVariable}}` diga outra coisa. Depois adicione o workflow, que passa os dois pelo nome:

{{slot:importedWorkflow}}

## Listar e revogar {#list-and-revoke}

_Credenciais de envio_ lista as credenciais do repositório com as colunas _Nome_, _Prefixo_, _Criada_ e _Revogada_. Para retirar uma, escolha _Revogar_ na linha dela e confirme com _Revogar credencial_. O próximo envio com ela é recusado, então remova-a também do cofre de segredos da sua CI, e crie uma nova se a CI ainda precisar enviar. Uma credencial revogada continua na lista com a data.

## Qualquer outra CI: a forma em shell {#shell}

O workflow executa um script de shell simples, e qualquer CI pode executar o mesmo arquivo. Ele precisa de `bash`, `curl`, `jq` e `docker` em um host x86-64. Aqui ele aparece como um job do GitLab CI, com o token e o ID do repositório guardados como variáveis de CI/CD mascaradas com os mesmos nomes:

{{slot:shellForm}}

Execute-o somente no branch padrão. Ele lê estas variáveis:

| Variável                        | O que contém                                                                                          |
| ------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `MOTIR_SCIP_UPLOAD_TOKEN`       | O token da credencial de envio.                                                                       |
| `MOTIR_CODEGRAPH_REPOSITORY_ID` | O ID do repositório mostrado quando a credencial foi criada.                                          |
| `MOTIR_CODEGRAPH_UPLOAD_URL`    | O host de envio. Opcional; o padrão é o host público.                                                 |
| `MOTIR_SCIP_COMMIT`             | O commit completo da execução, 40 caracteres hexadecimais minúsculos.                                 |
| `MOTIR_SCIP_BRANCH`             | O branch da execução.                                                                                 |
| `MOTIR_SCIP_DEFAULT_BRANCH`     | O branch padrão do repositório. Uma execução em qualquer outro branch imprime `skipped:` e sai com 0. |
| `MOTIR_SCIP_EVENT`              | Opcional. `pull_request` ou `pull_request_target` imprime `skipped:` e sai com 0.                     |
| `MOTIR_SCIP_INDEXER`            | O nome do indexador, como `scip-typescript` ou `scip-go`.                                             |
| `MOTIR_SCIP_ROOT`               | Opcional. A raiz do projeto a indexar; o padrão é a raiz do repositório.                              |
| `MOTIR_SCIP_INSTALL_COMMAND`    | Opcional. Uma instalação executada no lugar da que o code graph da Motir escolhe para a raiz.         |
| `MOTIR_SCIP_WAIT_SECONDS`       | Opcional. Quanto tempo esperar o envio ser ingerido; o padrão é 1800.                                 |

Em outra stack, mude só o indexador: `indexer` no workflow, ou `MOTIR_SCIP_INDEXER` na forma em shell, além das variáveis de commit, branch e branch padrão que a sua CI fornece. Você não escreve comando de indexação nem versão de toolchain: o script constrói o índice como o code graph da Motir, na imagem de indexador do próprio code graph, então o workflow leva só `indexer` e `root`. Defina `install-command` (`MOTIR_SCIP_INSTALL_COMMAND`) apenas quando a instalação do code graph para a sua raiz não conseguir instalar o seu projeto.

Ele sai com um destes códigos:

- `0` — ingerido, substituído por um envio mais recente do mesmo commit, ou pulado.
- `1` — recusado, pelo envio (o status HTTP e o código são impressos) ou pela ingestão (o motivo é impresso).
- `2` — falta uma configuração ou a instalação, o build ou a indexação falhou, antes de qualquer requisição.
- `3` — ainda em ingestão quando a espera acabou; a ingestão ainda pode terminar.
- `4` — não foi possível acessar o grafo de código depois das novas tentativas.

## O que o envio informa {#states}

O script envia o arquivo uma vez e depois lê o estado do envio até ele se definir, imprimindo uma linha para cada etapa: `indexing:`, `uploading:`, `uploaded:`, depois `ingested:` quando os dados entraram, `superseded:` quando um envio mais recente do mesmo commit, indexador e raiz o substituiu (esse é o que conta), ou `refused:` com o motivo. `retrying:` significa que o grafo de código estava ocupado ou inacessível e a requisição está sendo tentada de novo.

## Recusas e o que fazer {#refusals}

| O que você vê                                                                                                                                              | O que fazer                                                                                                                                                                             |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Uma chamada para criar, listar ou revogar em um repositório hospedado responde que _o Motir gerencia internamente a credencial de envio deste repositório_ | Nada. O Motir gerencia essa credencial; adicione o workflow e deixe-o rodar.                                                                                                            |
| `error: MOTIR_SCIP_UPLOAD_TOKEN is not set`                                                                                                                | Hospedado: o Motir ainda não instalou a credencial; execute de novo depois da primeira indexação do repositório. Importado: guarde o token como o segredo `{{value:tokenSecret}}`.      |
| `refused: the upload answered HTTP 401`                                                                                                                    | Importado: a credencial foi revogada ou digitada errado; crie uma nova e substitua o segredo. Hospedado: o job começou antes de o Motir substituir a credencial; execute o job de novo. |
| `refused: … not_default_branch`                                                                                                                            | O commit não está no branch padrão. Envie somente de uma execução no branch padrão.                                                                                                     |
| `refused: … commit_not_indexed`                                                                                                                            | O grafo de código não indexou esse commit. Confira se ele foi enviado ao branch padrão, espere a indexação e execute de novo.                                                           |
| `timeout:` (saída 3)                                                                                                                                       | A ingestão ainda está em andamento e pode terminar sozinha. Aumente a espera, ou execute de novo mais tarde se ainda faltarem dados precisos para o commit.                             |
| `unreachable:` (saída 4)                                                                                                                                   | Não foi possível acessar o grafo de código depois das novas tentativas. Execute o job de novo.                                                                                          |
| _Credenciais de envio_ diz que o repositório _ainda não está registrado no grafo de código do Motir, então nenhuma credencial foi criada._                 | O repositório ainda não foi indexado. Espere a primeira indexação e crie de novo.                                                                                                       |
| _Credenciais de envio_ diz que o repositório _já tem 5 credenciais ativas, então nenhuma nova foi criada. Revogue uma primeiro._                           | Revogue uma credencial que você não usa mais e crie de novo.                                                                                                                            |
| _Credenciais de envio_ diz _O Motir não conseguiu acessar o grafo de código, então nada foi criado._                                                       | Escolha _Tentar novamente_.                                                                                                                                                             |
