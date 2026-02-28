# Review-Wise 개발 일지

## 2026-02-28 (토)

### 1. Gemini 모델 업데이트
- 지원 중단된 모델 제거: `gemini-2.0-flash`, `gemini-2.0-flash-lite`, `gemini-1.5-flash`
- 현재 사용 가능한 모델로 교체:
  - `gemini-2.5-flash` (기본값)
  - `gemini-2.5-flash-lite`
  - `gemini-2.5-pro`

### 2. 할당량 소진 대응 로직
- **자동 모델 전환**: 선택된 모델의 일일 할당량 소진 시 다음 모델로 자동 전환 시도
- **폴백 결과 생성**: 모든 모델 소진 시 수집된 리뷰만으로 기본 분석 결과 생성 (리뷰 초기화 방지)
- **일일 vs 분당 구분**: `limit: 0` → 즉시 다른 모델 전환 / 분당 초과 → 카운트다운 후 재시도

### 3. Gemini 2.5 Thinking 모드 비활성화
- `thinkingConfig: { thinkingBudget: 0 }` 설정으로 thinking 모드 OFF → 빠른 응답
- API 호출에 120초 타임아웃 추가 → 무한 대기 방지
- `instanceof` 대신 `.name` 프로퍼티로 커스텀 에러 체크 (번들 호환성)

### 4. 감성 분석 프롬프트 강화
- "아쉽다", "별로", "기대 이하" 등 부정 표현 분류 기준 명시
- "모든 리뷰가 긍정일 가능성은 극히 낮음" 강조
- 부정 키워드 누락 방지: "사소한 불만도 반드시 추출" 지시
- 긍정 편향 없이 엄격하게 판단하도록 프롬프트 개선

### 5. 마인드맵 레이아웃 변경
- `direction: 'LR'` (좌→우, 키워드 세로 배열) → `'UD'` (위→아래, 키워드 수평 배열)
- 구조: 상품명(상단) → 긍정/부정(중단, 나란히) → 키워드들(하단, 수평)
- 높이 280px → 350px 확대

### 6. 팝업 UI 흐름 개선
- **진행 표시 개선**: 수집 완료 시 `"리뷰 N개 수집 완료. AI 분석 중..."` 표시
- **대시보드 버튼 비활성화**: 분석 완료 전까지 `disabled` 상태, 완료 후 활성화
- **수집 완료 → 분석 전환**: 크롤 완료 즉시 AI 분석 단계로 전환

---

### 수정된 주요 파일
| 파일 | 변경 내용 |
|------|-----------|
| `src/constants/gemini.ts` | 모델 목록 업데이트, 프롬프트 강화 |
| `src/background/gemini-service.ts` | 자동 모델 전환, thinking OFF, 타임아웃, 폴백 |
| `src/background/message-handler.ts` | 폴백 결과 생성, 수집완료 알림 |
| `src/dashboard/components/MindMap.tsx` | UD 레이아웃, 높이 확대 |
| `src/popup/App.tsx` | 대시보드 버튼 disabled 연동 |
| `src/popup/components/DashboardButton.tsx` | disabled prop 추가 |
