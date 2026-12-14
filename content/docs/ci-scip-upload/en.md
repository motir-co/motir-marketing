Motir’s code graph indexes every repository with tree-sitter, and for the languages it can build, it also runs a SCIP indexer in its own sandbox. That gives precise go-to-definition and find-references. When the sandbox cannot install or build your code (a private registry, a toolchain it does not carry, a build that needs secrets), your own CI can run the indexer instead and upload the SCIP file. This page shows how.

## Why upload your own SCIP index {#why}

- **Precise navigation where the sandbox cannot reach.** Your CI already installs and builds the code, so its index is as precise as your build.
- **The default branch only.** An upload is kept only for a commit on the repository’s default branch, the branch Motir’s code graph follows. Any other run is skipped before anything is indexed.
- **Nothing else changes.** The tree-sitter facts stay for every file the upload does not cover, and the file goes straight to the code graph host, `{{value:uploadHost}}`, never through Motir.

## Two kinds of repository {#which-path}

Open the project’s settings and choose _Repositories_. A repository listed under _Hosted by Motir_ is Motir-hosted: Motir manages its upload credential, and you only add the workflow ([A Motir-hosted repository](#hosted)). A repository listed under _From your organisation_ is imported: you mint its credential yourself ([An imported repository](#mint)).

## A Motir-hosted repository {#hosted}

You do not mint, copy or store anything. Once the code graph has registered the repository, Motir mints an upload credential for it and installs it in the repository’s GitHub Actions as the secret `{{value:tokenSecret}}` and the variables `{{value:repositoryIdVariable}}` and `{{value:uploadUrlVariable}}`. No token is ever shown to anyone.

Motir also keeps them working. On every maintenance pass, and after each index of the repository, it checks the secret and both variables: a missing or changed variable is written back, and a deleted secret is replaced by a new credential while the old one is revoked. Nobody can mint, list or revoke a hosted repository’s credentials, and the Repositories room offers no control for them.

Your one step is to add a workflow that calls the recipe, with your indexer and its command:

{{slot:hostedWorkflow}}

The workflow reads the two variables itself and gets the secret through `secrets: inherit`. If the first run says the token is not set, Motir has not installed it yet, usually because the code graph has not registered the repository: re-run the job after the repository’s first index.

## An imported repository: mint a credential {#mint}

Anyone who can manage the project’s repositories can mint one:

1. In _Repositories_, find the repository under _From your organisation_ and choose _Upload credentials_.
2. Give the credential a name, such as the CI it will live in, and choose _Mint credential_.
3. The dialog shows _Copy your upload credential_: the _Token_, the _Repository id_ and the _Upload host_, each with _Copy_. This is the only time the token is shown. Copy what you need, tick _I’ve copied what I need. This token won’t be shown again._ and choose _Done_.

Motir keeps no copy of the token, and it writes nothing into an imported repository. A repository can hold five live credentials at a time.

## Store it in your CI {#imported}

In the repository’s GitHub settings, store the token as the secret `{{value:tokenSecret}}` and the repository id as the variable `{{value:repositoryIdVariable}}`, the same names Motir uses on a hosted repository. The upload host can stay unset: the recipe uses `{{value:uploadHost}}` unless `{{value:uploadUrlVariable}}` says otherwise. Then add the workflow, which passes both by name:

{{slot:importedWorkflow}}

## List and revoke {#list-and-revoke}

_Upload credentials_ lists the repository’s credentials with their _Name_, _Prefix_, _Created_ and _Revoked_ columns. To retire one, choose _Revoke_ on its row and confirm with _Revoke credential_. The next upload with it is refused, so remove it from your CI’s secret store too, and mint a new one if the CI still needs to upload. A revoked credential stays in the list with its date.

## Any other CI: the shell form {#shell}

The workflow runs a plain shell script, and any CI can run the same file. It needs `bash`, `curl`, `jq` and `docker` on an x86-64 host. Here it is as a GitLab CI job, with the token and the repository id stored as masked CI/CD variables under the same names:

{{slot:shellForm}}

Run it only on the default branch. It reads these variables:

| Variable                        | What it holds                                                                             |
| ------------------------------- | ----------------------------------------------------------------------------------------- |
| `MOTIR_SCIP_UPLOAD_TOKEN`       | The upload credential’s token.                                                            |
| `MOTIR_CODEGRAPH_REPOSITORY_ID` | The repository id shown when the credential was minted.                                   |
| `MOTIR_CODEGRAPH_UPLOAD_URL`    | The upload host. Optional; the default is the public host.                                |
| `MOTIR_SCIP_COMMIT`             | The run’s full commit, 40 lowercase hex characters.                                       |
| `MOTIR_SCIP_BRANCH`             | The run’s branch.                                                                         |
| `MOTIR_SCIP_DEFAULT_BRANCH`     | The repository’s default branch. A run on any other branch prints `skipped:` and exits 0. |
| `MOTIR_SCIP_EVENT`              | Optional. `pull_request` or `pull_request_target` prints `skipped:` and exits 0.          |
| `MOTIR_SCIP_INDEXER`            | The indexer’s name, such as `scip-typescript` or `scip-go`.                               |
| `MOTIR_SCIP_ROOT`               | Optional. The project root to index; the default is the repository root.                  |
| `MOTIR_SCIP_INSTALL_COMMAND`    | Optional. An install to run in place of the one Motir’s code graph picks for the root.    |
| `MOTIR_SCIP_WAIT_SECONDS`       | Optional. How long to wait for the upload to be ingested; the default is 1800.            |

On another stack, change only the indexer: `indexer` in the workflow, or `MOTIR_SCIP_INDEXER` in the shell form, plus the commit, branch and default-branch variables your CI provides. You write no index command and no toolchain version: the script builds the index the way Motir’s code graph does, in the code graph’s own indexer image, so the workflow carries only `indexer` and `root`. Set `install-command` (`MOTIR_SCIP_INSTALL_COMMAND`) only when the code graph’s install for your root cannot install your project.

It exits with one of these codes:

- `0` — ingested, superseded by a newer upload of the same commit, or skipped.
- `1` — refused, by the upload (its HTTP status and code are printed) or by the ingest (its reason is printed).
- `2` — a setting is missing or the install, build or index step failed, before any request.
- `3` — still being ingested when the wait ran out; the ingest may still finish.
- `4` — the code graph could not be reached after retries.

## What the upload reports {#states}

The script uploads the file once and then reads the upload’s state until it settles, printing a line for each step: `indexing:`, `uploading:`, `uploaded:`, then `ingested:` when the facts are in, `superseded:` when a newer upload of the same commit, indexer and root replaced it (that one counts), or `refused:` with the reason. `retrying:` means the code graph was busy or unreachable and the request is being tried again.

## Refusals and what to do {#refusals}

| What you see                                                                                                                 | What to do                                                                                                                                                             |
| ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A call to mint, list or revoke on a hosted repository answers _Motir manages this repository’s upload credential internally_ | Nothing. Motir manages that credential; add the workflow and let it run.                                                                                               |
| `error: MOTIR_SCIP_UPLOAD_TOKEN is not set`                                                                                  | Hosted: Motir has not installed the credential yet; re-run after the repository’s first index. Imported: store the token as the secret `{{value:tokenSecret}}`.        |
| `refused: the upload answered HTTP 401`                                                                                      | Imported: the credential was revoked or mistyped; mint a new one and replace the secret. Hosted: the job started before Motir replaced the credential; re-run the job. |
| `refused: … not_default_branch`                                                                                              | The commit is not on the default branch. Upload from a default-branch run only.                                                                                        |
| `refused: … commit_not_indexed`                                                                                              | The code graph has not indexed that commit. Make sure it is pushed to the default branch, wait for its index, and re-run.                                              |
| `timeout:` (exit 3)                                                                                                          | The ingest is still running and may finish on its own. Raise the wait, or re-run later if the commit still lacks precise facts.                                        |
| `unreachable:` (exit 4)                                                                                                      | The code graph could not be reached after retries. Re-run the job.                                                                                                     |
| _Upload credentials_ says the repository _isn’t registered with Motir’s code graph yet, so no credential was made._          | The repository has not been indexed yet. Wait for its first index, then mint again.                                                                                    |
| _Upload credentials_ says the repository _already has 5 live credentials, so no new one was made. Revoke one first._         | Revoke a credential you no longer use, then mint again.                                                                                                                |
| _Upload credentials_ says _Motir couldn’t reach the code graph, so nothing was made._                                        | Choose _Retry_.                                                                                                                                                        |
