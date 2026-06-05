import type { ExtractedData, ExtractedField } from '../types/extractedData';
import type { EmailDraft, EmailPurpose } from '../types/email';
import type { ScheduleEntry } from '../types/schedule';
import {
  isGroqAvailable,
  structureTextWithGroq,
  generateEmailWithGroq,
  suggestScheduleWithGroq,
} from './groqService';

// レガシー汎用API（VITE_AI_API_BASE_URL / VITE_AI_API_KEY）
// Groq APIが設定されていない場合のフォールバックとして使用
const API_BASE = import.meta.env.VITE_AI_API_BASE_URL;
const API_KEY = import.meta.env.VITE_AI_API_KEY;

interface StructureRequestBody {
  text: string;
  purpose?: string;
}

interface StructureResponseBody {
  fields?: { key: string; label?: string; value: string }[];
  tags?: string[];
}

interface EmailRequestBody {
  to: string;
  subject: string;
  purpose: EmailPurpose;
  context?: string;
}

interface EmailResponseBody {
  body: string;
}

interface ScheduleSuggestRequestBody {
  participants: { name: string }[];
  preferredDate: string;
  durationMinutes: number;
  timeRange: { startHour: number; endHour: number };
}

interface ScheduleSuggestResponseBody {
  slots: { start: string; end: string; title: string }[];
}

async function callLegacyApi<TReq, TRes>(path: string, body: TReq): Promise<TRes | null> {
  if (!API_BASE || !API_KEY) {
    return null;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`AI API error: ${res.status}`);
  }

  return (await res.json()) as TRes;
}

export async function buildExtractedData(
  params: StructureRequestBody & { fileName: string },
): Promise<ExtractedData> {
  const { text, purpose, fileName } = params;

  let fields: ExtractedField[] = [];
  let tags: string[] = [];

  // Groq API を優先使用（試験的）
  if (isGroqAvailable()) {
    const groqResult = await structureTextWithGroq(text, purpose);
    if (groqResult?.fields && groqResult.fields.length > 0) {
      fields = groqResult.fields;
      tags = groqResult.tags ?? [];
    }
  }

  // Groqが未設定またはGroqで取得できなかった場合はレガシーAPIへフォールバック
  if (fields.length === 0) {
    const apiResult = await callLegacyApi<StructureRequestBody, StructureResponseBody>('/structure', {
      text,
      purpose,
    });

    if (apiResult?.fields && apiResult.fields.length > 0) {
      fields = apiResult.fields.map((f) => ({
        key: f.key,
        label: f.label ?? f.key,
        value: f.value,
      }));
      tags = apiResult.tags ?? [];
    }
  }

  // どちらのAPIも使えない場合は全文を単一フィールドとして格納
  if (fields.length === 0) {
    fields = [{ key: 'full_text', label: '全文', value: text }];
  }

  return {
    id: crypto.randomUUID(),
    sourceFileName: fileName,
    createdAt: new Date().toISOString(),
    rawText: text,
    fields,
    tags,
  };
}

export async function generateEmailDraft(params: {
  to: string;
  subject: string;
  purpose: EmailPurpose;
  context?: string;
}): Promise<EmailDraft> {
  const { to, subject, purpose, context } = params;

  let body = '';

  // Groq API を優先使用（試験的）
  if (isGroqAvailable()) {
    const groqBody = await generateEmailWithGroq({ to, subject, purpose, context });
    if (groqBody) {
      body = groqBody;
    }
  }

  // フォールバック: レガシーAPI
  if (!body) {
    const apiResult = await callLegacyApi<EmailRequestBody, EmailResponseBody>('/email', {
      to,
      subject,
      purpose,
      context,
    });
    if (apiResult?.body) {
      body = apiResult.body;
    }
  }

  // どちらも使えない場合の簡易テンプレ
  if (!body) {
    body = `件名: ${subject}\n\n${to} 御中\n\n${context ?? '平素よりお世話になっております。'}\n\nよろしくお願いいたします。`;
  }

  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    to,
    subject,
    body,
    purpose,
  };
}

export async function suggestScheduleSlots(params: {
  title: string;
  participants: { name: string }[];
  preferredDate: string;
  durationMinutes: number;
  timeRange: { startHour: number; endHour: number };
}): Promise<ScheduleEntry[]> {
  const { title, participants, preferredDate, durationMinutes, timeRange } = params;

  const nowIso = new Date().toISOString();

  // Groq API を優先使用（試験的）
  if (isGroqAvailable()) {
    const groqResult = await suggestScheduleWithGroq({
      participants,
      preferredDate,
      durationMinutes,
      timeRange,
    });

    if (groqResult?.slots && groqResult.slots.length > 0) {
      return groqResult.slots.map((slot) => ({
        id: crypto.randomUUID(),
        title: slot.title || title,
        participants,
        start: slot.start,
        end: slot.end,
        createdAt: nowIso,
      }));
    }
  }

  // フォールバック: レガシーAPI
  const apiResult = await callLegacyApi<ScheduleSuggestRequestBody, ScheduleSuggestResponseBody>(
    '/schedule',
    { participants, preferredDate, durationMinutes, timeRange },
  );

  if (apiResult?.slots && apiResult.slots.length > 0) {
    return apiResult.slots.map((slot) => ({
      id: crypto.randomUUID(),
      title: slot.title || title,
      participants,
      start: slot.start,
      end: slot.end,
      createdAt: nowIso,
    }));
  }

  // どちらも使えない場合: 希望日の開始時間から1件のみ
  const start = new Date(preferredDate);
  start.setHours(timeRange.startHour, 0, 0, 0);
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);

  return [
    {
      id: crypto.randomUUID(),
      title,
      participants,
      start: start.toISOString(),
      end: end.toISOString(),
      createdAt: nowIso,
    },
  ];
}
