import type { FC } from 'react';
import type { ExtractedData } from '../../types/extractedData';

interface ExtractedResultListProps {
  items: ExtractedData[];
  selectedId?: string | null;
  onSelect: (id: string) => void;
}

const ExtractedResultList: FC<ExtractedResultListProps> = ({ items, selectedId, onSelect }) => {
  if (items.length === 0) {
    return <p>まだ抽出結果はありません。ファイルをアップロードして抽出を行ってください。</p>;
  }

  return (
    <div className="extract-list">
      <div className="extract-list-left">
        <ul>
          {items.map((item) => {
            const isActive = item.id === selectedId;
            const date = new Date(item.createdAt);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className={isActive ? 'extract-list-item active' : 'extract-list-item'}
                  onClick={() => onSelect(item.id)}
                >
                  <span className="extract-title">{item.sourceFileName}</span>
                  <span className="extract-meta">
                    {date.toLocaleDateString()} {date.toLocaleTimeString()}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="extract-list-right">
        {selectedId ? (
          (() => {
            const selected = items.find((x) => x.id === selectedId);
            if (!selected) return <p>選択された抽出結果が見つかりません。</p>;

            return (
              <div className="extract-detail">
                <h3>項目一覧</h3>
                <dl>
                  {selected.fields.map((field) => (
                    <div key={field.key} className="extract-field">
                      <dt>{field.label}</dt>
                      <dd>{field.value}</dd>
                    </div>
                  ))}
                </dl>
                <h3>元テキスト</h3>
                <pre className="extract-raw">{selected.rawText}</pre>
              </div>
            );
          })()
        ) : (
          <p>左のリストから抽出結果を選択してください。</p>
        )}
      </div>
    </div>
  );
};

export default ExtractedResultList;

