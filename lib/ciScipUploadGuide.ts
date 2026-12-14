/*
 * THE CI SCIP UPLOAD GUIDE's data (Story MOTIR-12262 · MOTIR-12342) — every
 * value the `/docs/ci-scip-upload` page shows a reader and every payload a reader
 * copies. The prose is `content/docs/ci-scip-upload/<locale>.md`; it names none
 * of these, it reaches them as `{{value:…}}` and `{{slot:…}}`.
 *
 * ⚠️ COPIED FROM motir-core, NOT FROM MEMORY. The workflow's path and inputs are
 * `motir-core/.github/workflows/scip-upload.yml`; the secret and variable names
 * are `lib/codeGraph/scipUploadActionsNames.ts`; the shell form, its variables and
 * its exit codes are `scripts/scip-upload/scip-upload.sh`. When one of those
 * changes, this file does.
 */

/** The reusable workflow a repository's own job calls. */
export const SCIP_UPLOAD_WORKFLOW_REF =
  'motir-co/motir-core/.github/workflows/scip-upload.yml@main'

/** The shell form, for a CI that is not GitHub Actions. */
export const SCIP_UPLOAD_SCRIPT_URL =
  'https://raw.githubusercontent.com/motir-co/motir-core/main/scripts/scip-upload/scip-upload.sh'

/** The code graph's public upload host — the script's default. */
export const CODEGRAPH_UPLOAD_HOST = 'https://codegraph.motir.co'

/** The names a repository's Actions carry, on both kinds of repository. */
export const SCIP_UPLOAD_TOKEN_SECRET = 'MOTIR_SCIP_UPLOAD_TOKEN'
export const CODEGRAPH_REPOSITORY_ID_VARIABLE = 'MOTIR_CODEGRAPH_REPOSITORY_ID'
export const CODEGRAPH_UPLOAD_URL_VARIABLE = 'MOTIR_CODEGRAPH_UPLOAD_URL'

/**
 * A Motir-hosted repository (TypeScript): Motir installed the secret and both
 * variables, so the job passes the secret on with `secrets: inherit` and the
 * workflow reads the variables itself.
 */
export const HOSTED_WORKFLOW = `# .github/workflows/scip-upload.yml
name: SCIP upload

on:
  push:
    branches: [main]

jobs:
  scip:
    uses: ${SCIP_UPLOAD_WORKFLOW_REF}
    with:
      indexer: scip-typescript
      root: .
    secrets: inherit
`

/**
 * An imported repository (Go): the reader stored the token as the secret and the
 * repository id as a variable, under the same names Motir uses on a hosted
 * repository, and passes both by name.
 */
export const IMPORTED_WORKFLOW = `# .github/workflows/scip-upload.yml
name: SCIP upload

on:
  push:
    branches: [main]

jobs:
  scip:
    uses: ${SCIP_UPLOAD_WORKFLOW_REF}
    with:
      indexer: scip-go
      root: .
      repository-id: \${{ vars.${CODEGRAPH_REPOSITORY_ID_VARIABLE} }}
    secrets:
      ${SCIP_UPLOAD_TOKEN_SECRET}: \${{ secrets.${SCIP_UPLOAD_TOKEN_SECRET} }}
`

/**
 * The shell form in GitLab CI (TypeScript). The script runs the code graph's
 * indexer image with docker, so the job is a docker image with a dind service
 * (GitLab's docker executor shares the build directory with the service, which
 * the script's bind mount needs). The token and the repository id are
 * masked CI/CD variables under the same names, which GitLab exports to the job.
 */
export const SHELL_FORM = `# .gitlab-ci.yml
scip-upload:
  image: docker:27
  services:
    - docker:27-dind
  variables:
    DOCKER_HOST: tcp://docker:2375
    DOCKER_TLS_CERTDIR: ''
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  script:
    - apk add --no-cache bash curl jq
    - curl -fsSL ${SCIP_UPLOAD_SCRIPT_URL} -o scip-upload.sh
    - export MOTIR_SCIP_COMMIT="$CI_COMMIT_SHA"
    - export MOTIR_SCIP_BRANCH="$CI_COMMIT_BRANCH"
    - export MOTIR_SCIP_DEFAULT_BRANCH="$CI_DEFAULT_BRANCH"
    - export MOTIR_SCIP_INDEXER=scip-typescript
    - bash scip-upload.sh
`
