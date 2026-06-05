// Groq API (OpenAI互換) を直接呼び出すサービス
// モデル一覧: https://console.groq.com/docs/models
// 無料枠あり・レスポンスが高速なのが特徴

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY as string | undefined;

// 試験的に使用するモデル（高速・無料枠あり）
const DEFAULT_MODEL = 'llama-3.3-70b-versatile';

export interface GroqMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface GroqOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export class GroqError extends Error {
  readonly status: number | undefined;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'GroqError';
    this.status = status;
  }
}

export function isGroqAvailable(): boolean {
  return Boolean(GROQ_API_KEY);
}

/**
 * Groq API へメッセージを送信し、アシスタントの返答テキストを返す。
 * VITE_GROQ_API_KEY が未設定の場合は null を返す（フォールバック用途）。
 */
export async function chatWithGroq(
  messages: GroqMessage[],
  options: GroqOptions = {},
): Promise<string | null> {
  if (!GROQ_API_KEY) {
    return null;
  }

  const { model = DEFAULT_MODEL, temperature = 0.7, maxTokens = 1024 } = options;

  const res = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
    }),
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => '');
    throw new GroqError(`Groq API error: ${res.status} ${errorText}`, res.status);
  }

  const data = (await res.json()) as {
    choices: { message: { content: string } }[];
  };

  return data.choices[0]?.message?.content ?? null;
}

/**
 * テキストを構造化JSONに変換するGroqプロンプト。
 * aiService の buildExtractedData で使用。
 */
export async function structureTextWithGroq(
  text: string,
  purpose?: string,
): Promise<{ fields: { key: string; label: string; value: string }[]; tags: string[] } | null> {
  const systemPrompt = `あなたは文書解析AIです。与えられたテキストから重要な情報を抽出し、必ずJSON形式で返してください。
出力形式:
{
  "fields": [{"key": "...", "label": "...", "value": "..."}],
  "tags": ["タグ1", "タグ2"]
}
- fieldsには文書の主要な項目と値を含めてください
- tagsには文書の種類・カテゴリを表すキーワードを含めてください
- JSON以外のテキストは一切含めないでください`;

  const userContent = purpose
    ? `目的: ${purpose}\n\nテキスト:\n${text}`
    : `テキスト:\n${text}`;

  const result = await chatWithGroq(
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ],
    { temperature: 0.3, maxTokens: 2048 },
  );

  if (!result) return null;

  try {
    // JSONブロックを抽出（```json ... ``` 形式にも対応）
    const jsonMatch = result.match(/```json\s*([\s\S]*?)```/) ?? result.match(/(\{[\s\S]*\})/);
    const jsonStr = jsonMatch ? jsonMatch[1] : result;
    return JSON.parse(jsonStr) as { fields: { key: string; label: string; value: string }[]; tags: string[] };
  } catch {
    return null;
  }
}

/**
 * メール本文を生成するGroqプロンプト。
 * aiService の generateEmailDraft で使用。
 */
export async function generateEmailWithGroq(params: {
  to: string;
  subject: string;
  purpose: string;
  context?: string;
}): Promise<string | null> {
  const { to, subject, purpose, context } = params;

  const systemPrompt = `あなたはビジネスメール作成AIです。日本語の丁寧なビジネスメール本文のみを出力してください。件名・宛先・署名は含めないでください。`;

  const userContent = [
    `宛先: ${to}`,
    `件名: ${subject}`,
    `目的: ${purpose}`,
    context ? `補足情報: ${context}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return chatWithGroq(
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ],
    { temperature: 0.6, maxTokens: 1024 },
  );
}

/**
 * スケジュール候補を提案するGroqプロンプト。
 * aiService の suggestScheduleSlots で使用。
 */
export async function suggestScheduleWithGroq(params: {
  participants: { name: string }[];
  preferredDate: string;
  durationMinutes: number;
  timeRange: { startHour: number; endHour: number };
}): Promise<{ slots: { start: string; end: string; title: string }[] } | null> {
  const { participants, preferredDate, durationMinutes, timeRange } = params;

  const systemPrompt = `あなたはスケジュール調整AIです。与えられた条件に基づいて会議の候補時間をJSON形式で提案してください。
出力形式:
{
  "slots": [
    {"start": "ISO8601形式", "end": "ISO8601形式", "title": "会議名"}
  ]
}
JSON以外のテキストは含めないでください。`;

  const names = participants.map((p) => p.name).join(', ');
  const userContent = `参加者: ${names}\n希望日: ${preferredDate}\n所要時間: ${durationMinutes}分\n時間帯: ${timeRange.startHour}時〜${timeRange.endHour}時\n\n3つの候補時間を提案してください。`;

  const result = await chatWithGroq(
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ],
    { temperature: 0.4, maxTokens: 512 },
  );

  if (!result) return null;

  try {
    const jsonMatch = result.match(/```json\s*([\s\S]*?)```/) ?? result.match(/(\{[\s\S]*\})/);
    const jsonStr = jsonMatch ? jsonMatch[1] : result;
    return JSON.parse(jsonStr) as { slots: { start: string; end: string; title: string }[] };
  } catch {
    return null;
  }
}
