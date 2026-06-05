import type { FC } from 'react';
import EmailGenerator from '../components/email/EmailGenerator';

const EmailPage: FC = () => {
  return (
    <section className="page">
      <h2>メール自動生成</h2>
      <p>抽出したデータや入力内容を元に、ビジネスメールの下書きをAIで生成します。</p>
      <EmailGenerator />
    </section>
  );
};

export default EmailPage;

