import { describe, expect, it } from 'vitest'
import {
  HOSTED_WORKFLOW,
  IMPORTED_WORKFLOW,
  SHELL_FORM,
} from '../lib/ciScipUploadGuide'

// The guide's workflow calls pass the indexer and root only (MOTIR-12853): the
// shared workflow no longer reads an index command or a toolchain version.
describe('the CI SCIP upload guide', () => {
  it.each([
    ['hosted', HOSTED_WORKFLOW],
    ['imported', IMPORTED_WORKFLOW],
  ])('%s workflow passes no index command or toolchain input', (_, text) => {
    expect(text).toMatch(/^ {6}indexer: scip-/m)
    expect(text).toMatch(/^ {6}root: \.$/m)
    expect(text).not.toMatch(
      /^\s+(index-command|file|node-version|go-version|java-version):/m,
    )
  })

  it('shell form runs where the script can: docker and the tools it needs', () => {
    // scripts/scip-upload/scip-upload.sh needs bash, curl, jq and docker.
    expect(SHELL_FORM).toMatch(/^ {2}image: docker:/m)
    expect(SHELL_FORM).toMatch(/^ {4}- docker:[\w.-]*dind$/m)
    expect(SHELL_FORM).toContain('apk add --no-cache bash curl jq')
    expect(SHELL_FORM).not.toContain('MOTIR_SCIP_INDEX_COMMAND')
  })
})
