import { MODEL_API_ORIGIN } from '@/lib/gatewayOrigins'

/*
 * The three copyable examples on /docs/model-api (MOTIR-13070), built from the
 * configured model-call origin so no host is typed here.
 *
 * ⚠️ EACH CLIENT ADDRESSES THE API DIFFERENTLY, and that is the point of three
 * panes rather than one:
 *   · curl posts to the origin plus `/v1/chat/completions`;
 *   · the OpenAI SDK is built with a base URL of the origin plus `/v1` — it
 *     appends `/chat/completions` itself;
 *   · the Anthropic SDK is built with the origin ALONE — it appends
 *     `/v1/messages` itself, so a `/v1` here would post to `/v1/v1/messages`.
 *
 * The model is one constant, a chat model the motir-ai catalogue carries today.
 * The page does not fetch the catalogue at build, so a catalogue change is this
 * one line.
 */
export const MODEL_API_EXAMPLE_MODEL = 'claude-sonnet-5-5'

/** The key placeholder, the same name in all three panes. */
export const MODEL_API_KEY_PLACEHOLDER = 'MOTIR_API_KEY'

export function curlExample(origin: string = MODEL_API_ORIGIN): string {
  return [
    `curl ${origin}/v1/chat/completions \\`,
    `  -H "Authorization: Bearer $${MODEL_API_KEY_PLACEHOLDER}" \\`,
    `  -H "Content-Type: application/json" \\`,
    `  -d '{`,
    `    "model": "${MODEL_API_EXAMPLE_MODEL}",`,
    `    "messages": [{"role": "user", "content": "Say hello."}]`,
    `  }'`,
  ].join('\n')
}

export function openAiSdkExample(origin: string = MODEL_API_ORIGIN): string {
  return [
    `# pip install openai`,
    `import os`,
    `from openai import OpenAI`,
    ``,
    `client = OpenAI(`,
    `    base_url="${origin}/v1",`,
    `    api_key=os.environ["${MODEL_API_KEY_PLACEHOLDER}"],`,
    `)`,
    ``,
    `reply = client.chat.completions.create(`,
    `    model="${MODEL_API_EXAMPLE_MODEL}",`,
    `    messages=[{"role": "user", "content": "Say hello."}],`,
    `)`,
    `print(reply.choices[0].message.content)`,
  ].join('\n')
}

export function anthropicSdkExample(origin: string = MODEL_API_ORIGIN): string {
  return [
    `# pip install anthropic`,
    `import os`,
    `import anthropic`,
    ``,
    `client = anthropic.Anthropic(`,
    `    base_url="${origin}",`,
    `    api_key=os.environ["${MODEL_API_KEY_PLACEHOLDER}"],`,
    `)`,
    ``,
    `reply = client.messages.create(`,
    `    model="${MODEL_API_EXAMPLE_MODEL}",`,
    `    max_tokens=256,`,
    `    messages=[{"role": "user", "content": "Say hello."}],`,
    `)`,
    `print(reply.content[0].text)`,
  ].join('\n')
}
