---
source: 8214d8a7fc85
---

Le graphe de code de Motir indexe chaque dépôt avec tree-sitter et, pour les langages qu’il sait compiler, il exécute aussi un indexeur SCIP dans son propre bac à sable. Cela donne un « aller à la définition » et une « recherche des références » précis. Quand le bac à sable ne peut ni installer ni compiler votre code (un registre privé, une chaîne d’outils qu’il ne fournit pas, une compilation qui a besoin de secrets), votre propre CI peut exécuter l’indexeur à sa place et envoyer le fichier SCIP. Cette page explique comment.

## Pourquoi envoyer votre propre index SCIP {#why}

- **Une navigation précise là où le bac à sable ne va pas.** Votre CI installe et compile déjà le code, son index est donc aussi précis que votre compilation.
- **La branche par défaut uniquement.** Un envoi n’est conservé que pour un commit de la branche par défaut du dépôt, la branche que suit le graphe de code de Motir. Toute autre exécution est ignorée avant toute indexation.
- **Rien d’autre ne change.** Les données tree-sitter restent pour chaque fichier que l’envoi ne couvre pas, et le fichier va directement à l’hôte du graphe de code, `{{value:uploadHost}}`, sans jamais passer par Motir.

## Deux sortes de dépôt {#which-path}

Ouvrez les paramètres du projet et choisissez _Dépôts_. Un dépôt listé sous _Hébergés par Motir_ est hébergé par Motir : Motir gère son identifiant d’envoi, et vous ajoutez seulement le workflow ([Un dépôt hébergé par Motir](#hosted)). Un dépôt listé sous _De votre organisation_ est importé : vous créez vous-même son identifiant ([Un dépôt importé](#mint)).

## Un dépôt hébergé par Motir {#hosted}

Vous ne créez, ne copiez ni ne stockez rien. Dès que le graphe de code a enregistré le dépôt, Motir crée un identifiant d’envoi pour lui et l’installe dans les GitHub Actions du dépôt, sous le secret `{{value:tokenSecret}}` et les variables `{{value:repositoryIdVariable}}` et `{{value:uploadUrlVariable}}`. Aucun jeton n’est jamais montré à personne.

Motir veille aussi à ce qu’ils fonctionnent. À chaque passe de maintenance, et après chaque indexation du dépôt, il vérifie le secret et les deux variables : une variable manquante ou modifiée est réécrite, et un secret supprimé est remplacé par un nouvel identifiant tandis que l’ancien est révoqué. Personne ne peut créer, lister ou révoquer les identifiants d’un dépôt hébergé, et la page des dépôts n’offre aucune commande pour eux.

Votre seule étape consiste à ajouter un workflow qui appelle la recette, avec votre indexeur et sa commande :

{{slot:hostedWorkflow}}

Le workflow lit lui-même les deux variables et reçoit le secret via `secrets: inherit`. Si la première exécution indique que le jeton n’est pas défini, Motir ne l’a pas encore installé, en général parce que le graphe de code n’a pas encore enregistré le dépôt : relancez le job après la première indexation du dépôt.

## Un dépôt importé : créer un identifiant {#mint}

Toute personne qui peut gérer les dépôts du projet peut en créer un :

1. Dans _Dépôts_, trouvez le dépôt sous _De votre organisation_ et choisissez _Identifiants d’envoi_.
2. Donnez un nom à l’identifiant, par exemple la CI où il sera utilisé, et choisissez _Créer l’identifiant_.
3. La boîte de dialogue affiche _Copiez votre identifiant d’envoi_ : le _Jeton_, l’_ID du dépôt_ et l’_Hôte d’envoi_, chacun avec _Copier_. C’est la seule fois que le jeton est affiché. Copiez ce dont vous avez besoin, cochez _J’ai copié ce dont j’ai besoin. Ce jeton ne sera plus affiché._ et choisissez _Terminé_.

Motir ne garde aucune copie du jeton et n’écrit rien dans un dépôt importé. Un dépôt peut avoir cinq identifiants actifs à la fois.

## Le stocker dans votre CI {#imported}

Dans les paramètres GitHub du dépôt, stockez le jeton sous le secret `{{value:tokenSecret}}` et l’ID du dépôt sous la variable `{{value:repositoryIdVariable}}`, les mêmes noms que ceux que Motir utilise sur un dépôt hébergé. L’hôte d’envoi peut rester non défini : la recette utilise `{{value:uploadHost}}` sauf si `{{value:uploadUrlVariable}}` indique autre chose. Ajoutez ensuite le workflow, qui transmet les deux par leur nom :

{{slot:importedWorkflow}}

## Lister et révoquer {#list-and-revoke}

_Identifiants d’envoi_ liste les identifiants du dépôt avec leurs colonnes _Nom_, _Préfixe_, _Créé_ et _Révoqué_. Pour en retirer un, choisissez _Révoquer_ sur sa ligne et confirmez avec _Révoquer l’identifiant_. Le prochain envoi avec cet identifiant est refusé : retirez-le donc aussi du coffre à secrets de votre CI, et créez-en un nouveau si la CI doit encore envoyer. Un identifiant révoqué reste dans la liste avec sa date.

## Toute autre CI : la forme shell {#shell}

Le workflow exécute un simple script shell, et n’importe quelle CI peut exécuter le même fichier. Il a besoin de `bash`, `curl`, `jq` et `docker` sur un hôte x86-64. Le voici sous forme de job GitLab CI, avec le jeton et l’ID du dépôt stockés comme variables CI/CD masquées sous les mêmes noms :

{{slot:shellForm}}

Exécutez-le uniquement sur la branche par défaut. Il lit ces variables :

| Variable                        | Ce qu’elle contient                                                                                            |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `MOTIR_SCIP_UPLOAD_TOKEN`       | Le jeton de l’identifiant d’envoi.                                                                             |
| `MOTIR_CODEGRAPH_REPOSITORY_ID` | L’ID du dépôt affiché lors de la création de l’identifiant.                                                    |
| `MOTIR_CODEGRAPH_UPLOAD_URL`    | L’hôte d’envoi. Facultatif ; par défaut, l’hôte public.                                                        |
| `MOTIR_SCIP_COMMIT`             | Le commit complet de l’exécution, 40 caractères hexadécimaux minuscules.                                       |
| `MOTIR_SCIP_BRANCH`             | La branche de l’exécution.                                                                                     |
| `MOTIR_SCIP_DEFAULT_BRANCH`     | La branche par défaut du dépôt. Une exécution sur toute autre branche affiche `skipped:` et se termine avec 0. |
| `MOTIR_SCIP_EVENT`              | Facultatif. `pull_request` ou `pull_request_target` affiche `skipped:` et se termine avec 0.                   |
| `MOTIR_SCIP_INDEXER`            | Le nom de l’indexeur, par exemple `scip-typescript` ou `scip-go`.                                              |
| `MOTIR_SCIP_ROOT`               | Facultatif. La racine du projet à indexer ; par défaut, la racine du dépôt.                                    |
| `MOTIR_SCIP_INSTALL_COMMAND`    | Facultatif. Une installation exécutée à la place de celle que le code graph de Motir choisit pour la racine.   |

Sur une autre pile, changez seulement l’indexeur : `indexer` dans le workflow, ou `MOTIR_SCIP_INDEXER` dans la forme shell, plus les variables de commit, de branche et de branche par défaut que fournit votre CI. Vous n’écrivez ni commande d’indexation ni version de chaîne d’outils : le script construit l’index comme le code graph de Motir, dans l’image d’indexeur du code graph, de sorte que le workflow ne porte que `indexer` et `root`. Ne définissez `install-command` (`MOTIR_SCIP_INSTALL_COMMAND`) que si l’installation du code graph pour votre racine ne peut pas installer votre projet.

Il se termine avec l’un de ces codes :

- `0` — accepté (l’identifiant de l’envoi et son état sont affichés), ou ignoré.
- `1` — refusé, par la requête d’envoi (son statut HTTP et son code sont affichés) ou parce que l’hôte d’envoi ne propose pas cet indexeur.
- `2` — un paramètre manque ou l’installation, la compilation ou l’indexation a échoué, avant toute requête.
- `4` — le graphe de code n’a pas pu être joint après plusieurs tentatives.

## Ce que signale l’envoi {#states}

Le script envoie le fichier une fois et s’arrête là, en affichant une ligne par étape : `indexing:`, `uploading:`, puis `accepted:` avec l’identifiant de l’envoi et l’état dans lequel le graphe de code l’a accepté. `retrying:` signifie que le graphe de code était occupé ou injoignable et que la requête est retentée, et `refused:` donne la raison quand la requête d’envoi est refusée. Un job vert signifie que le graphe de code a accepté l’envoi, pas que ses données sont déjà intégrées : à partir de là, le graphe de code retente lui-même une ingestion échouée par sa propre file de tâches et, quand aucun envoi n’est ingéré, il indexe le commit de lui-même. Un graphe de code occupé n’est jamais un échec de votre CI.

## Refus et que faire {#refusals}

| Ce que vous voyez                                                                                                                               | Que faire                                                                                                                                                                                |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Un appel pour créer, lister ou révoquer sur un dépôt hébergé répond que _Motir gère en interne l’identifiant d’envoi de ce dépôt_               | Rien. Motir gère cet identifiant ; ajoutez le workflow et laissez-le s’exécuter.                                                                                                         |
| `error: MOTIR_SCIP_UPLOAD_TOKEN is not set`                                                                                                     | Hébergé : Motir n’a pas encore installé l’identifiant ; relancez après la première indexation du dépôt. Importé : stockez le jeton sous le secret `{{value:tokenSecret}}`.               |
| `refused: the upload answered HTTP 401`                                                                                                         | Importé : l’identifiant a été révoqué ou mal saisi ; créez-en un nouveau et remplacez le secret. Hébergé : le job a démarré avant que Motir ne remplace l’identifiant ; relancez le job. |
| `unreachable:` (sortie 4)                                                                                                                       | Le graphe de code n’a pas pu être joint après plusieurs tentatives. Relancez le job.                                                                                                     |
| _Identifiants d’envoi_ indique que le dépôt _n’est pas encore enregistré dans le graphe de code de Motir, aucun identifiant n’a donc été créé._ | Le dépôt n’a pas encore été indexé. Attendez sa première indexation, puis créez-en un à nouveau.                                                                                         |
| _Identifiants d’envoi_ indique que le dépôt _a déjà 5 identifiants actifs, aucun nouveau n’a donc été créé. Révoquez-en un d’abord._            | Révoquez un identifiant que vous n’utilisez plus, puis créez-en un à nouveau.                                                                                                            |
| _Identifiants d’envoi_ indique _Motir n’a pas pu joindre le graphe de code, rien n’a donc été créé._                                            | Choisissez _Réessayer_.                                                                                                                                                                  |
