import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { getAllExtractedData } from '../services/storageService';
import { getAllEmailDrafts } from '../services/storageService';
import { getAllScheduleEntries } from '../services/storageService';
import type { ExtractedData } from '../types/extractedData';
import type { EmailDraft } from '../types/email';
import type { ScheduleEntry } from '../types/schedule';

// ダッシュボード画面：各機能への入口と最近のデータを表示
const DashboardPage = () => {
  const [recentExtracts, setRecentExtracts] = useState<ExtractedData[]>([]);
  const [recentEmails, setRecentEmails] = useState<EmailDraft[]>([]);
  const [recentSchedules, setRecentSchedules] = useState<ScheduleEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadRecentData() {
      try {
        const [extracts, emails, schedules] = await Promise.all([
          getAllExtractedData(),
          getAllEmailDrafts(),
          getAllScheduleEntries(),
        ]);

        // 最新5件を取得（作成日時でソート）
        setRecentExtracts(
          extracts.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5)
        );
        setRecentEmails(
          emails.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5)
        );
        setRecentSchedules(
          schedules.sort((a, b) => a.start.localeCompare(b.start)).slice(0, 5)
        );
      } catch (err) {
        console.error('Failed to load recent data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadRecentData();
  }, []);

  if (loading) {
    return (
      <section className="page dashboard-page">
        <h2>ダッシュボード</h2>
        <p>読み込み中...</p>
      </section>
    );
  }

  return (
    <section className="page dashboard-page">
      <h2>ダッシュボード</h2>
      <p className="dashboard-intro">
        PDF/画像のデータ抽出、メール自動生成、スケジュール支援をまとめて行えるアシスタントです。
      </p>

      <div className="dashboard-sections">
        {/* 最近の抽出結果 */}
        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h3>最近の抽出結果</h3>
            <Link to="/extract" className="link-button">
              すべて見る →
            </Link>
          </div>
          {recentExtracts.length === 0 ? (
            <p className="empty-state">まだ抽出結果がありません</p>
          ) : (
            <ul className="dashboard-list">
              {recentExtracts.map((item) => (
                <li key={item.id} className="dashboard-item">
                  <div className="dashboard-item-title">{item.sourceFileName}</div>
                  <div className="dashboard-item-meta">
                    {format(new Date(item.createdAt), 'yyyy/MM/dd HH:mm')} ·{' '}
                    {item.fields.length}項目
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 最近のメール */}
        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h3>最近のメール</h3>
            <Link to="/email" className="link-button">
              すべて見る →
            </Link>
          </div>
          {recentEmails.length === 0 ? (
            <p className="empty-state">まだメールがありません</p>
          ) : (
            <ul className="dashboard-list">
              {recentEmails.map((email) => (
                <li key={email.id} className="dashboard-item">
                  <div className="dashboard-item-title">{email.subject}</div>
                  <div className="dashboard-item-meta">
                    {email.to} · {format(new Date(email.createdAt), 'yyyy/MM/dd HH:mm')}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 最近のスケジュール */}
        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h3>最近のスケジュール</h3>
            <Link to="/schedule" className="link-button">
              すべて見る →
            </Link>
          </div>
          {recentSchedules.length === 0 ? (
            <p className="empty-state">まだスケジュールがありません</p>
          ) : (
            <ul className="dashboard-list">
              {recentSchedules.map((schedule) => (
                <li key={schedule.id} className="dashboard-item">
                  <div className="dashboard-item-title">{schedule.title}</div>
                  <div className="dashboard-item-meta">
                    {format(new Date(schedule.start), 'yyyy/MM/dd HH:mm')} ·{' '}
                    {schedule.participants.length}名
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
};

export default DashboardPage;

