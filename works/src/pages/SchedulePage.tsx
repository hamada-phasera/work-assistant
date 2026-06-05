import type { FC } from 'react';
import ScheduleView from '../components/schedule/ScheduleView';

const SchedulePage: FC = () => {
  return (
    <section className="page">
      <h2>スケジュール支援</h2>
      <p>参加メンバーや希望時間帯をもとに、会議候補時間をAIが提案し、そのまま予定として保存します。</p>
      <ScheduleView />
    </section>
  );
};

export default SchedulePage;

