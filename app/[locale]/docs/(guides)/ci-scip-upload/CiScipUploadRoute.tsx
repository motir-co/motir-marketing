import { localePageMetadata } from '@/lib/localeMetadata'
import type { Metadata } from '@/lib/metadata'
import { getCopy } from '@/lib/copy'
import {
  CODEGRAPH_REPOSITORY_ID_VARIABLE,
  CODEGRAPH_UPLOAD_HOST,
  CODEGRAPH_UPLOAD_URL_VARIABLE,
  HOSTED_WORKFLOW,
  IMPORTED_WORKFLOW,
  SCIP_UPLOAD_TOKEN_SECRET,
  SHELL_FORM,
} from '@/lib/ciScipUploadGuide'
import { enterLocale, type LocalePageProps } from '@/i18n/locale'
import { CodeBlock } from '../../_components/DocSchema'
import { DocsDocument } from '../../_components/DocsDocument'

/*
 * The CI SCIP UPLOAD guide (Story MOTIR-12262 · MOTIR-12342) — for the person who
 * manages a project's repositories and wants precise code navigation for a
 * repository Motir's sandbox cannot build: the repository's own CI runs the
 * indexer and uploads the SCIP file.
 *
 * ⚠️ TWO PATHS, AND THE HOSTED ONE HAS NO PERSON STEP. On a Motir-hosted repository
 * Motir mints, installs and repairs the credential itself and the Repositories
 * room shows nothing about it; the reader only adds the workflow. On an imported
 * repository the reader mints the credential in the room, copies it once and
 * stores it in their CI.
 *
 * ⚠️ EVERY LABEL IS COPIED FROM THE PRODUCT, NOT FROM MEMORY. The room's words are
 * motir-core's `repositoryUploadCredentials.*`, `repositoryTakeover.hostedHeading`
 * and `repositoryPicker.section.heading`; the printed lines and exit codes are
 * `scripts/scip-upload/scip-upload.sh`'s. The payloads and names are
 * `lib/ciScipUploadGuide.ts`, so nothing a reader copies is typed in the document.
 */

export function generateMetadata({
  params,
}: LocalePageProps): Promise<Metadata> {
  return localePageMetadata(params, '/docs/ci-scip-upload', (copy) => ({
    title: copy.docs.metaTitleCiScipUpload,
    description: copy.docs.metaDescriptionCiScipUpload,
  }))
}

export default async function CiScipUploadDocsPage({
  params,
}: LocalePageProps) {
  const locale = await enterLocale(params)
  const copy = await getCopy(locale)
  const labels = copy.docs.guideLabels

  const pane = (caption: string, code: string, copyLabel: string) => (
    <div className="mt-3">
      <CodeBlock caption={caption} code={code} copyLabel={copyLabel} />
    </div>
  )

  return (
    <>
      <h1 className="font-(family-name:--font-serif) text-[30px] leading-[1.2] font-bold tracking-[-0.01em] text-(--el-text)">
        {copy.docs.ciScipUpload}
      </h1>
      <DocsDocument
        slug="ci-scip-upload"
        locale={locale}
        slots={{
          hostedWorkflow: pane(
            labels.captionScipHostedWorkflow,
            HOSTED_WORKFLOW,
            labels.copyScipHostedWorkflow,
          ),
          importedWorkflow: pane(
            labels.captionScipImportedWorkflow,
            IMPORTED_WORKFLOW,
            labels.copyScipImportedWorkflow,
          ),
          shellForm: pane(
            labels.captionScipShellForm,
            SHELL_FORM,
            labels.copyScipShellForm,
          ),
        }}
        values={{
          uploadHost: CODEGRAPH_UPLOAD_HOST,
          tokenSecret: SCIP_UPLOAD_TOKEN_SECRET,
          repositoryIdVariable: CODEGRAPH_REPOSITORY_ID_VARIABLE,
          uploadUrlVariable: CODEGRAPH_UPLOAD_URL_VARIABLE,
        }}
      />
    </>
  )
}
