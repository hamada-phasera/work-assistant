import { useState } from 'react';
import type { FC, ChangeEvent } from 'react';
import { extractTextFromPdf } from '../../services/pdfService';
import { extractTextFromImage } from '../../services/ocrService';
import { buildExtractedData } from '../../services/aiService';
import { saveExtractedData } from '../../services/storageService';
import type { ExtractedData } from '../../types/extractedData';
import Loader from '../common/Loader';

interface FileUploadProps {
  onExtracted: (data: ExtractedData) => void;
}

type Status = 'idle' | 'reading' | 'extracting' | 'structuring' | 'saving' | 'done' | 'error';

const ACCEPT_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];

const FileUpload: FC<FileUploadProps> = ({ onExtracted }) => {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const nextFile = e.target.files?.[0] ?? null;
    setFile(nextFile);
    setError(null);
    setStatus('idle');
  };

  const handleExtract = async () => {
    if (!file) return;

    setError(null);
    try {
      setStatus('reading');

      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      let text = '';

      if (isPdf) {
        setStatus('extracting');
        text = await extractTextFromPdf(file);
      } else {
        setStatus('extracting');
        text = await extractTextFromImage(file);
      }

      if (!text) {
        throw new Error('テキストを抽出できませんでした。');
      }

      setStatus('structuring');
      const extracted = await buildExtractedData({
        text,
        purpose: 'business_document',
        fileName: file.name,
      });

      setStatus('saving');
      await saveExtractedData(extracted);

      setStatus('done');
      onExtracted(extracted);
    } catch (e) {
      console.error(e);
      setStatus('error');
      setError(e instanceof Error ? e.message : '抽出中にエラーが発生しました。');
    }
  };

  const disabled = !file || status === 'reading' || status === 'extracting' || status === 'structuring' || status === 'saving';

  return (
    <div className="upload-card">
      <label className="upload-input">
        <span className="upload-label">PDFまたは画像ファイルを選択</span>
        <input type="file" accept={ACCEPT_TYPES.join(',')} onChange={handleFileChange} />
      </label>
      {file && <p className="upload-filename">選択中: {file.name}</p>}

      <button type="button" className="primary-button" onClick={handleExtract} disabled={disabled}>
        テキストを抽出する
      </button>

      {status !== 'idle' && status !== 'done' && status !== 'error' && (
        <Loader
          message={
            status === 'reading'
              ? 'ファイルを読み込み中...'
              : status === 'extracting'
                ? 'テキストを抽出しています...'
                : status === 'structuring'
                  ? 'AIで項目を整理しています...'
                  : '保存しています...'
          }
        />
      )}

      {status === 'done' && <p className="upload-success">抽出結果を保存しました。</p>}
      {status === 'error' && error && <p className="upload-error">{error}</p>}
    </div>
  );
};

export default FileUpload;

