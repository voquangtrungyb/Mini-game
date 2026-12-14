import type { Question } from '../shared/types';

export interface CsvParseResult {
  questions: Question[];
  errors: string[];
}

function detectDelimiter(headerLine: string): ',' | ';' {
  const commaCount = (headerLine.match(/,/g) ?? []).length;
  const semiCount = (headerLine.match(/;/g) ?? []).length;
  return semiCount > commaCount ? ';' : ',';
}

function parseCsvRows(raw: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    const next = raw[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  row.push(field.trim());
  if (row.some((cell) => cell.length > 0)) {
    rows.push(row);
  }

  return rows;
}

function parseCorrectIndex(
  rawCorrect: string,
  options: [string, string, string, string]
): 0 | 1 | 2 | 3 | null {
  const normalized = rawCorrect.trim().toUpperCase();
  const letterMap: Record<string, 0 | 1 | 2 | 3> = {
    A: 0,
    '1': 0,
    B: 1,
    '2': 1,
    C: 2,
    '3': 2,
    D: 3,
    '4': 3,
  };
  if (normalized in letterMap) {
    return letterMap[normalized];
  }

  const exactIdx = options.findIndex(
    (opt) => opt.trim().toLowerCase() === rawCorrect.trim().toLowerCase()
  );
  if (exactIdx >= 0 && exactIdx <= 3) {
    return exactIdx as 0 | 1 | 2 | 3;
  }

  return null;
}

function isHeaderRow(row: string[]): boolean {
  const first = (row[0] ?? '').trim().toLowerCase();
  const last = (row[5] ?? '').trim().toLowerCase();
  const questionHeaders = new Set(['question', 'prompt', 'câu hỏi', 'cau hoi', 'q', 'nội dung', 'noi dung']);
  const answerHeaders = new Set(['correct', 'answer', 'ans', 'đáp án', 'dap an', 'đáp án đúng', 'dap an dung']);
  return questionHeaders.has(first) || answerHeaders.has(last);
}

export function parseQuestionsCsv(csvText: string): CsvParseResult {
  const cleaned = csvText.replace(/^\uFEFF/, '').trim();
  if (!cleaned) {
    return { questions: [], errors: ['File CSV trống.'] };
  }

  const firstNewline = cleaned.search(/\r?\n/);
  const firstLine = firstNewline === -1 ? cleaned : cleaned.slice(0, firstNewline);
  const delimiter = detectDelimiter(firstLine);
  const rows = parseCsvRows(cleaned, delimiter);

  if (rows.length === 0) {
    return { questions: [], errors: ['Không tìm thấy dòng dữ liệu nào trong CSV.'] };
  }

  const startIndex = isHeaderRow(rows[0]) ? 1 : 0;
  const questions: Question[] = [];
  const errors: string[] = [];

  for (let i = startIndex; i < rows.length; i += 1) {
    const row = rows[i];
    const lineNum = i + 1;

    if (row.length < 6) {
      errors.push(`Dòng ${lineNum}: Cần đủ 6 cột (Câu hỏi, A, B, C, D, Đáp án đúng).`);
      continue;
    }

    const [prompt, optA, optB, optC, optD, rawCorrect] = row;
    if (!prompt || !optA || !optB || !optC || !optD) {
      errors.push(`Dòng ${lineNum}: Nội dung câu hỏi hoặc đáp án A/B/C/D bị trống.`);
      continue;
    }

    const options: [string, string, string, string] = [optA, optB, optC, optD];
    const correctIndex = parseCorrectIndex(rawCorrect, options);
    if (correctIndex === null) {
      errors.push(
        `Dòng ${lineNum}: Đáp án đúng "${rawCorrect}" không hợp lệ (dùng A/B/C/D hoặc 1/2/3/4).`
      );
      continue;
    }

    questions.push({
      id: `csv-q-${questions.length + 1}`,
      prompt,
      options,
      correctIndex,
    });
  }

  return { questions, errors };
}

export const SAMPLE_CSV_TEMPLATE = `\uFEFFquestion,optionA,optionB,optionC,optionD,correct
Thủ đô của Việt Nam là thành phố nào?,TP. Hồ Chí Minh,Hà Nội,Đà Nẵng,Huế,B
Kết quả của 15 x 4 bằng bao nhiêu?,45,50,60,75,C
Hành tinh nào được mệnh danh là Hành tinh Đỏ?,Sao Kim,Sao Hỏa,Sao Mộc,Sao Thủy,B
Ngôn ngữ lập trình nào chạy trực tiếp trên trình duyệt web?,Python,Java,JavaScript,C++,C
`;
