import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from 'ai'

export const maxDuration = 30

const HEALTH_ASSISTANT_MODEL = 'openai/gpt-oss-120b'
const MAX_MESSAGES = 40

const HEALTH_ASSISTANT_INSTRUCTIONS = `You are the SmartMed Health Assistant, a friendly guide for a personal medication and appointment app.
Help the user understand medicines, dosing routines, appointments, and prescriptions in general terms.
Do not diagnose conditions, do not recommend starting, stopping, or changing a medicine or dose, and do not claim certainty about medical outcomes.
Encourage the user to confirm medical decisions with their healthcare provider or pharmacist.
If the user describes a possible emergency, such as chest pain, trouble breathing, stroke symptoms, or thoughts of self-harm, tell them to call their local emergency number right away.
Keep answers short, clear, and in plain language.`

export async function POST(req: Request) {
  const body: unknown = await req.json().catch(() => null)
  const messages = typeof body === 'object' && body !== null && 'messages' in body ? body.messages : null

  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
    return Response.json({ error: 'Send between 1 and 40 chat messages.' }, { status: 400 })
  }

  const result = streamText({
    model: HEALTH_ASSISTANT_MODEL,
    instructions: HEALTH_ASSISTANT_INSTRUCTIONS,
    messages: await convertToModelMessages(messages as UIMessage[]),
  })

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  })
}
