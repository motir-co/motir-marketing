---
source: 6957acc4393f
---

L'API de modèles vous permet d'appeler directement les modèles du catalogue de Motir, depuis votre propre code, au format OpenAI ou au format Anthropic. Chaque appel est facturé en dollars américains au prix propre du fournisseur du modèle pour ce modèle et ces jetons. Cette page s'adresse à un développeur qui n'a jamais utilisé Motir : vous pouvez passer de rien à un appel qui fonctionne sans compte Motir, sans forfait IA Motir et sans parler à personne.

## Démarrage rapide {#quickstart}

Quatre étapes. Les trois premières se font sur le site web de la passerelle.

1. **Connectez-vous.** Ouvrez [le site web de la passerelle]({{value:gatewaySite}}) et appuyez sur **Continue with Motir**. Si vous n'avez pas encore de compte, un compte est créé au passage.
2. **Achetez du solde d'API.** Ouvrez [la page du solde]({{value:gatewayBalanceUrl}}) et achetez du solde d'API en dollars américains. Vous n'avez pas besoin d'un forfait IA Motir. Les frais d'achat apparaissent sur une ligne distincte avant le paiement.
3. **Créez une clé.** Ouvrez [la page des clés]({{value:gatewayKeysUrl}}) et créez une clé. Son secret n'est affiché qu'une fois : copiez-le avant de quitter la page.
4. **Faites votre premier appel.** Envoyez une requête à l'URL de base ci-dessous avec votre clé. Les exemples plus bas sont prêts à copier.

## L'autre endroit : les paramètres de Motir {#motir-settings}

Si vous utilisez déjà Motir, [la page des clés d'API dans les paramètres de Motir]({{value:appApiKeysUrl}}) est l'autre endroit pour faire la même chose. Elle affiche le même solde et les mêmes clés que le site web de la passerelle : une clé créée à un endroit fonctionne depuis l'autre, et un achat fait à un endroit est dépensé depuis l'autre. Dans les deux cas, la personne connectée doit être propriétaire ou administratrice de l'organisation.

## URL de base et routes {#base-url-and-routes}

L'URL de base est {{value:modelApiBaseUrl}}. Quatre routes sont servies, et rien d'autre :

- `POST /v1/chat/completions` — complétions de chat compatibles OpenAI.
- `POST /v1/messages` — messages compatibles Anthropic.
- `GET /v1/models` — la liste des modèles que vous pouvez appeler.
- `GET /v1/models/:model` — un seul modèle.

Envoyez votre clé comme jeton porteur dans l'en-tête `Authorization` ou, sur `POST /v1/messages`, dans l'en-tête `x-api-key` qu'utilise le SDK Anthropic.

## Exemples {#examples}

### curl {#example-curl}

{{slot:exampleCurl}}

### Le SDK OpenAI {#example-openai-sdk}

{{slot:exampleOpenAiSdk}}

### Le SDK Anthropic {#example-anthropic-sdk}

{{slot:exampleAnthropicSdk}}

## Refus {#refusals}

Un appel qui ne peut pas être servi est refusé avant l'exécution de tout modèle. Voici chaque refus et ce qu'il faut faire.

| Statut | Code                           | Que faire                                                                                                                                                                                              |
| ------ | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 401    | —                              | La clé est inconnue, révoquée ou expirée. Vérifiez que vous l'avez copiée en entier, ou créez une nouvelle clé.                                                                                        |
| 402    | `selfserve_no_balance`         | Le solde ne peut pas payer l'appel. Achetez du solde d'API sur [le site web de la passerelle]({{value:gatewayBalanceUrl}}) ou dans [les paramètres de Motir]({{value:appApiKeysUrl}}), puis réessayez. |
| 403    | `selfserve_model_not_allowed`  | La clé est limitée à une liste de modèles et celui-ci n'y figure pas. Appelez un modèle autorisé ou utilisez une clé sans cette limite.                                                                |
| 403    | `selfserve_key_quota_exceeded` | La clé a dépensé sa propre limite en dollars. Relevez la limite ou créez une autre clé.                                                                                                                |
| 400    | `selfserve_model_unavailable`  | Le modèle n'a pas de prix fournisseur, il ne peut donc pas être appelé ici. Choisissez un autre modèle dans `GET /v1/models`.                                                                          |
| 503    | `motir_credit_unavailable`     | Le solde n'a pas pu être lu à l'instant. Rien n'a été facturé. Réessayez dans un moment.                                                                                                               |
| 429    | —                              | Vous avez dépassé les limites de débit. Ralentissez et réessayez.                                                                                                                                      |
| 405    | —                              | La route existe, mais pas pour cette méthode. Utilisez la méthode indiquée plus haut pour elle.                                                                                                        |
| 404    | —                              | Ce chemin n'existe pas. Seules les quatre routes ci-dessus sont servies.                                                                                                                               |

## Tarifs {#pricing}

Chaque appel est facturé au prix propre du fournisseur du modèle pour ce modèle et ces jetons, en dollars américains. Il n'y a aucune majoration sur l'inférence et aucuns frais de Motir par appel, par jeton ou par modèle.

Motir ne facture que lorsque vous achetez du solde : 5.5 % du montant, avec un minimum de $0.80, affiché sur une ligne distincte avant le paiement. Le plus petit achat est de $5. Le solde n'est dépensé que sur cette API, et il n'y a pas de solde gratuit. Un forfait IA Motir ou ses crédits ne permettent pas de payer l'API.

Le prix fournisseur de chaque modèle figure ci-dessous.

{{slot:priceTable}}

## Conditions d'utilisation {#terms}

Utiliser l'API de modèles, c'est accepter [les conditions d'utilisation de l'API de modèles](/legal/api-terms).
