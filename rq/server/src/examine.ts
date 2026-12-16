import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { z } from 'zod'
import { ARGUER_SYSTEM, EXAMINER_SYSTEM, rebuttalPrompt, type ThreadEntry } from './prompts.js'

export const ExaminationSchema = z.object({
  otherSide: z.string().describe('The strongest honest case against the belief, in 2-4 sentences.'),
  assumptions: z
    .array(z.string())
    .describe('3-5 unstated assumptions the belief rests on, each one sentence.'),
  whereItHolds: z.string().describe('The conditions under which the belief is right, in 1-3 sentences.'),
  sharperLine: z
    .string()
    .describe('A single sentence that restates the belief more precisely, so it survives the case against it.'),
  subject: z.string().describe('A one- or two-word subject label, e.g. "Work", "Money", "Health", "Politics".'),
})

export type Examination = z.infer<typeof ExaminationSchema>

const SYSTEM = EXAMINER_SYSTEM

let client: Anthropic | null = null

export function examinerConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN)
}

export class ExaminerUnavailable extends Error {}

export async function examineBelief(belief: string, priorReplies: string[]): Promise<Examination> {
  if (!examinerConfigured()) {
    throw new ExaminerUnavailable('The examiner is not configured on this server (ANTHROPIC_API_KEY is missing).')
  }
  client ??= new Anthropic()

  const replies = priorReplies.length
    ? `\n\nThe person has already replied to an earlier examination. Take their replies into account:\n${priorReplies
        .map((r) => `- ${r}`)
        .join('\n')}`
    : ''

  // If the model declines, the API retries on a fallback model inside the same call.
  const response = await client.beta.messages.parse({
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'medium', format: betaZodOutputFormat(ExaminationSchema) },
    system: SYSTEM,
    messages: [{ role: 'user', content: `Belief: ${belief}${replies}` }],
  })

  if (response.stop_reason === 'refusal') {
    throw new ExaminerUnavailable('RQ could not examine this belief. Try wording it differently.')
  }
  if (!response.parsed_output) {
    throw new Error('The examination came back incomplete.')
  }
  return response.parsed_output
}

/** RQ's next turn in the argument over a belief: it answers the person's latest reply and keeps the other side. */
export async function argueBack(belief: string, openingCase: string | null, thread: ThreadEntry[]): Promise<string> {
  if (!examinerConfigured()) {
    throw new ExaminerUnavailable('RQ cannot argue back on this server yet (ANTHROPIC_API_KEY is missing).')
  }
  client ??= new Anthropic()
  const response = await client.beta.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 8000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low' },
    system: ARGUER_SYSTEM,
    messages: [{ role: 'user', content: rebuttalPrompt(belief, openingCase, thread) }],
  })
  if (response.stop_reason === 'refusal') {
    throw new ExaminerUnavailable('RQ would not answer that. Try making your point differently.')
  }
  const text = response.content
    .map((b) => (b.type === 'text' ? b.text : ''))
    .join('')
    .trim()
  if (!text) throw new Error('RQ’s reply came back empty.')
  return text.slice(0, 4000)
}
