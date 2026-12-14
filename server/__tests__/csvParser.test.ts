import { describe, expect, it } from 'vitest';
import { parseQuestionsCsv, SAMPLE_CSV_TEMPLATE } from '../csvParser';

describe('parseQuestionsCsv', () => {
  it('parses standard UTF-8 BOM CSV with header and quoted commas', () => {
    const csv = `\uFEFFquestion,optionA,optionB,optionC,optionD,correct
"Câu hỏi 1, có dấu phẩy?",Đáp án 1,Đáp án 2,Đáp án 3,Đáp án 4,B
Câu hỏi 2?,A1,B1,C1,D1,4
`;
    const res = parseQuestionsCsv(csv);
    expect(res.errors).toHaveLength(0);
    expect(res.questions).toHaveLength(2);
    expect(res.questions[0].prompt).toBe('Câu hỏi 1, có dấu phẩy?');
    expect(res.questions[0].correctIndex).toBe(1);
    expect(res.questions[1].correctIndex).toBe(3);
  });

  it('parses semicolon-delimited CSV exported by regional Excel', () => {
    const csv = `Câu hỏi;A;B;C;D;Đáp án
2+2=?;3;4;5;6;B`;
    const res = parseQuestionsCsv(csv);
    expect(res.errors).toHaveLength(0);
    expect(res.questions).toHaveLength(1);
    expect(res.questions[0].correctIndex).toBe(1);
  });

  it('parses the built-in sample CSV template cleanly', () => {
    const res = parseQuestionsCsv(SAMPLE_CSV_TEMPLATE);
    expect(res.errors).toHaveLength(0);
    expect(res.questions.length).toBeGreaterThanOrEqual(4);
  });

  it('recognizes short header variants like q,a,b,c,d,answer', () => {
    const csv = `q,a,b,c,d,answer
Q1,1,2,3,4,A
Q2,1,2,3,4,B`;
    const res = parseQuestionsCsv(csv);
    expect(res.errors).toHaveLength(0);
    expect(res.questions).toHaveLength(2);
    expect(res.questions[0].prompt).toBe('Q1');
  });

  it('reports line-level errors for invalid rows while keeping valid ones', () => {
    const csv = `question,optionA,optionB,optionC,optionD,correct
Valid?,A,B,C,D,A
TooShort,A,B
BadAnswer?,A,B,C,D,Z`;
    const res = parseQuestionsCsv(csv);
    expect(res.questions).toHaveLength(1);
    expect(res.errors).toHaveLength(2);
  });
});
