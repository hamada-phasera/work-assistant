export interface ExtractedField {
  key: string;
  label: string;
  value: string;
}

export interface ExtractedData {
  id: string;
  sourceFileName: string;
  createdAt: string;
  rawText: string;
  fields: ExtractedField[];
  tags: string[];
}

