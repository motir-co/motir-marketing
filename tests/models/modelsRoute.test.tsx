import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { render } from '@/tests/helpers/withCopy'
import ModelsRoute from '@/app/[locale]/models/ModelsRoute'
import { useSpeaker } from '@/app/_components/models/words'
import { englishCopy, getCopy } from '@/lib/copy'
import { GATEWAY_GET_KEY } from '@/lib/destinations'

vi.mock('@/lib/aiOrigin', () => ({ AI_ORIGIN: 'https://ai.example' }))

/* Motir Gateway's page around the list (MOTIR-13671). */
const page = async (locale: 'en' | 'de' = 'en') =>
  render(await ModelsRoute({ params: Promise.resolve({ locale }) }), {
    locale,
    messages: locale === 'en' ? englishCopy : await getCopy(locale),
    pathname: '/models',
  })

describe('Motir Gateway’s page', () => {
  it('says what it is, how to start, what it costs, then lists the models', async () => {
    await page()
    const words = englishCopy.modelsPage
    const main = within(screen.getByRole('main'))
    expect(main.getByRole('heading', { level: 1 })).toHaveTextContent(
      words.headline,
    )
    expect(
      main.getAllByRole('heading', { level: 2 }).map((h) => h.textContent),
    ).toEqual([words.how.headline, words.costs.headline, words.models.headline])
    expect(main.getByText(words.list.loading)).toBeInTheDocument()
  })

  it('writes no price of a model into the page', async () => {
    await page()
    expect(document.querySelector('[data-model]')).toBeNull()
  })

  it('leads to a key, the list, the developer page and the credits, in the page’s language', async () => {
    await page('de')
    const words = (await getCopy('de')).modelsPage
    const link = (name: string) =>
      within(screen.getByRole('main'))
        .getByRole('link', { name })
        .getAttribute('href')
    expect(link(words.getKey)).toBe(GATEWAY_GET_KEY)
    expect(link(words.seeModels)).toBe('#models-h')
    expect(link(words.developerDocs)).toBe('/de/docs/model-api')
    expect(link(words.models.credits)).toBe('/de/price')
  })
})

it('refuses a part of the list drawn outside it', () => {
  const Stray = () => <p>{useSpeaker().words.any}</p>
  const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
  expect(() => render(<Stray />)).toThrow(/ListWordsProvider/)
  quiet.mockRestore()
})
