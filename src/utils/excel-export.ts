import * as XLSX from 'xlsx';
import type { GeminiAnalysisResponse } from '@/types';

export function exportToExcel(result: GeminiAnalysisResponse, productName: string): void {
  const rows = result.reviews.map((review) => ({
    '작성순서': review.index + 1,
    '감성': review.sentiment === 'positive' ? '긍정' : review.sentiment === 'negative' ? '부정' : '중립',
    '리뷰 요약': review.summary,
    '핵심 키워드': review.keywords.join(', '),
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);

  const colWidths = [
    { wch: 10 },
    { wch: 8 },
    { wch: 50 },
    { wch: 30 },
  ];
  worksheet['!cols'] = colWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '리뷰 분석');

  const fileName = `ReviewWise_${productName.slice(0, 20)}_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}
