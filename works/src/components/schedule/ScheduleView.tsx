import { useEffect, useState } from 'react';
import type { FC, FormEvent } from 'react';
import { format, parseISO } from 'date-fns';
import type { ScheduleEntry } from '../../types/schedule';
import { getAllScheduleEntries, saveScheduleEntry } from '../../services/storageService';
import { suggestScheduleSlots } from '../../services/aiService';
import Loader from '../common/Loader';

type Status = 'idle' | 'suggesting' | 'saving' | 'error';

const ScheduleView: FC = () => {
  const [entries, setEntries] = useState<ScheduleEntry[]>([]);
  const [title, setTitle] = useState('打ち合わせ');
  const [participantsText, setParticipantsText] = useState('山田太郎, 佐藤花子');
  const [preferredDate, setPreferredDate] = useState('');
  const [duration, setDuration] = useState(30);
  const [startHour, setStartHour] = useState(9);
  const [endHour, setEndHour] = useState(18);

  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const all = await getAllScheduleEntries();
      const sorted = [...all].sort((a, b) => a.start.localeCompare(b.start));
      setEntries(sorted);
    })();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!preferredDate) {
      setError('希望日を入力してください。');
      return;
    }

    const names = participantsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (names.length === 0) {
      setError('参加者を1人以上入力してください。');
      return;
    }

    try {
      setStatus('suggesting');
      const participants = names.map((name) => ({ name }));
      const suggested = await suggestScheduleSlots({
        title,
        participants,
        preferredDate,
        durationMinutes: duration,
        timeRange: { startHour, endHour },
      });

      setStatus('saving');
      for (const s of suggested) {
        await saveScheduleEntry(s);
      }
      setEntries((prev) => [...prev, ...suggested].sort((a, b) => a.start.localeCompare(b.start)));
      setStatus('idle');
    } catch (e) {
      console.error(e);
      setStatus('error');
      setError(e instanceof Error ? e.message : '候補時間の提案中にエラーが発生しました。');
    }
  };

  const disabled = status === 'suggesting' || status === 'saving';

  return (
    <div className="schedule-layout">
      <form className="schedule-form" onSubmit={handleSubmit}>
        <div className="field">
          <label>
            会議タイトル
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
        </div>
        <div className="field">
          <label>
            参加者（カンマ区切り）
            <input type="text" value={participantsText} onChange={(e) => setParticipantsText(e.target.value)} />
          </label>
        </div>
        <div className="field">
          <label>
            希望日
            <input type="date" value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} />
          </label>
        </div>
        <div className="field">
          <label>
            会議時間（分）
            <input
              type="number"
              min={15}
              max={240}
              step={15}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
            />
          </label>
        </div>
        <div className="field field-inline">
          <label>
            開始時間
            <input
              type="number"
              min={0}
              max={23}
              value={startHour}
              onChange={(e) => setStartHour(Number(e.target.value))}
            />
          </label>
          <span>〜</span>
          <label>
            終了時間
            <input type="number" min={1} max={24} value={endHour} onChange={(e) => setEndHour(Number(e.target.value))} />
          </label>
        </div>

        <button type="submit" className="primary-button" disabled={disabled}>
          候補時間をAIに提案してもらう
        </button>

        {(status === 'suggesting' || status === 'saving') && (
          <Loader message={status === 'suggesting' ? '候補時間を計算しています...' : 'スケジュールを保存しています...'} />
        )}
        {status === 'error' && error && <p className="upload-error">{error}</p>}
      </form>

      <div className="schedule-list">
        <h3>スケジュール一覧</h3>
        {entries.length === 0 ? (
          <p>まだ予定はありません。候補時間を提案して予定を登録しましょう。</p>
        ) : (
          <ul>
            {entries.map((entry) => {
              const start = parseISO(entry.start);
              const end = parseISO(entry.end);
              return (
                <li key={entry.id} className="schedule-item">
                  <div className="schedule-title">{entry.title}</div>
                  <div className="schedule-time">
                    {format(start, 'yyyy/MM/dd HH:mm')} 〜 {format(end, 'HH:mm')}
                  </div>
                  <div className="schedule-participants">
                    参加者: {entry.participants.map((p) => p.name).join(', ')}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default ScheduleView;

