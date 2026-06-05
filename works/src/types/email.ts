export type EmailPurpose = 'thanks' | 'request' | 'report' | 'other';

export interface EmailDraft {
  id: string;
  createdAt: string;
  to: string;
  subject: string;
  body: string;
  purpose: EmailPurpose;
  // 抽出データと紐づく場合のID
  extractedId?: string;
}

