import { useEffect, useMemo, useState } from 'react';
import type { FC, FormEvent } from 'react';
import type { ExtractedData } from '../../types/extractedData';
import type { EmailDraft, EmailPurpose } from '../../types/email';
import { getAllExtractedData, getAllEmailDrafts, saveEmailDraft } from '../../services/storageService';
import { generateEmailDraft } from '../../services/aiService';
import Loader from '../common/Loader';

type Status = 'idle' | 'generating' | 'saving' | 'done' | 'error';

const EmailGenerator: FC = () => {
  const [extracted, setExtracted] = useState<ExtractedData[]>([]);
  const [drafts, setDrafts] = useState<EmailDraft[]>([]);
  const [selectedExtractId, setSelectedExtractId] = useState<string | ''>('');

  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [purpose, setPurpose] = useState<EmailPurpose>('report');
  const [body, setBody] = useState('');

  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const [allExtracted, allDrafts] = await Promise.all([getAllExtractedData(), getAllEmailDrafts()]);
      const sortedExtracted = [...allExtracted].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      const sortedDrafts = [...allDrafts].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setExtracted(sortedExtracted);
      setDrafts(sortedDrafts);
    })();
  }, []);

  const selectedContext = useMemo(() => {
    if (!selectedExtractId) return '';
    const data = extracted.find((x) => x.id === selectedExtractId);
    if (!data) return '';
    const summary = data.fields
      .map((f) => `${f.label}: ${f.value}`)
      .slice(0, 10)
      .join('\n');
    return `以下の内容を元にメール本文を作成してください:\n${summary}`;
  }, [extracted, selectedExtractId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!to || !subject) {
      setError('宛先と件名を入力してください。');
      return;
    }

    try {
      setStatus('generating');
      const draft = await generateEmailDraft({
        to,
        subject,
        purpose,
        context: selectedContext || undefined,
      });

      draft.extractedId = selectedExtractId || undefined;

      setBody(draft.body);

      setStatus('saving');
      await saveEmailDraft(draft);
      setDrafts((prev) => [draft, ...prev]);
      setStatus('done');
    } catch (e) {
      console.error(e);
      setStatus('error');
      setError(e instanceof Error ? e.message : 'メール生成中にエラーが発生しました。');
    }
  };

  const disabled = status === 'generating' || status === 'saving';

  return (
    <div className="email-layout">
      <form className="email-form" onSubmit={handleSubmit}>
        <div className="field">
          <label>
            宛先（To）
            <input type="email" value={to} onChange={(e) => setTo(e.target.value)} placeholder="example@example.com" />
          </label>
        </div>
        <div className="field">
          <label>
            件名
            <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="件名を入力" />
          </label>
        </div>
        <div className="field">
          <label>
            用途
            <select value={purpose} onChange={(e) => setPurpose(e.target.value as EmailPurpose)}>
              <option value="report">報告メール</option>
              <option value="request">依頼メール</option>
              <option value="thanks">お礼メール</option>
              <option value="other">その他</option>
            </select>
          </label>
        </div>
        <div className="field">
          <label>
            元データ（任意）
            <select value={selectedExtractId} onChange={(e) => setSelectedExtractId(e.target.value)}>
              <option value="">選択しない</option>
              {extracted.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.sourceFileName}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button type="submit" className="primary-button" disabled={disabled}>
          メール本文をAIで生成
        </button>

        {status === 'generating' || status === 'saving' ? (
          <Loader message={status === 'generating' ? 'メール本文を生成しています...' : '下書きを保存しています...'} />
        ) : null}
        {status === 'error' && error && <p className="upload-error">{error}</p>}
      </form>

      <div className="email-body">
        <h3>メール本文</h3>
        <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={14} />
        {body && (
          <a
            className="mailto-link"
            href={`mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}
          >
            メールクライアントで開く
          </a>
        )}
      </div>

      <aside className="email-history">
        <h3>下書き履歴</h3>
        {drafts.length === 0 ? (
          <p>まだ保存された下書きはありません。</p>
        ) : (
          <ul>
            {drafts.map((d) => {
              const date = new Date(d.createdAt);
              return (
                <li key={d.id}>
                  <button
                    type="button"
                    className="email-history-item"
                    onClick={() => {
                      setTo(d.to);
                      setSubject(d.subject);
                      setBody(d.body);
                    }}
                  >
                    <span className="email-history-subject">{d.subject}</span>
                    <span className="email-history-meta">
                      {date.toLocaleDateString()} {date.toLocaleTimeString()}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </aside>
    </div>
  );
};

export default EmailGenerator;

