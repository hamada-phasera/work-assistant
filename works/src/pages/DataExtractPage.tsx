import type { FC } from 'react';
import { useEffect, useState } from 'react';
import FileUpload from '../components/upload/FileUpload';
import ExtractedResultList from '../components/upload/ExtractedResultList';
import type { ExtractedData } from '../types/extractedData';
import { getAllExtractedData } from '../services/storageService';

const DataExtractPage: FC = () => {
  const [items, setItems] = useState<ExtractedData[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const all = await getAllExtractedData();
      // 新しいものを上に
      const sorted = [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setItems(sorted);
      if (sorted.length > 0) {
        setSelectedId(sorted[0].id);
      }
    })();
  }, []);

  const handleExtracted = (data: ExtractedData) => {
    setItems((prev) => [data, ...prev]);
    setSelectedId(data.id);
  };

  return (
    <section className="page">
      <h2>データ抽出</h2>
      <p>PDFや画像ファイルからテキストを抽出し、AIで項目ごとに整理して保存します。</p>

      <FileUpload onExtracted={handleExtracted} />

      <h3>抽出履歴</h3>
      <ExtractedResultList items={items} selectedId={selectedId} onSelect={setSelectedId} />
    </section>
  );
};

export default DataExtractPage;

