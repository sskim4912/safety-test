export const sample = {
  id: "20271201",
  title: "건설안전기사 샘플",
  questions: [
    {
      id: "20271201_1", number: 1,
      question: "안전보건표지에서 노란색을 사용하는 경우는?",
      options: ["정지신호를 표시하는 경우", "특정행위를 지시하는 경우", "차량 통행표시를 하는 경우", "주의표시를 하는 경우"],
      independentAnswer: 4, keyAnswer: 4, answer: 4,
      core: "노랑 = 위험 경고·주의 표시.",
      caution: "정지신호는 빨강, 특정 행위 지시는 파랑.",
      visual: { title: "색으로 구분하기", layout: "cards", items: [
        { label: "노랑", text: "주의·경고", tone: "amber" },
        { label: "파랑", text: "행위 지시", tone: "blue" },
        { label: "빨강", text: "금지·정지", tone: "red" }
      ] },
      explanation: "노란색은 위험 경고와 주의 표시에 사용됩니다. 보기 중 이를 설명하는 것은 ④입니다. 정지·금지는 빨간색, 특정 행위 지시는 파란색으로 구분합니다.",
      memory: "노랑은 조심 · 파랑은 하세요 · 빨강은 멈춰.",
      evidence: "안전보건표지의 색채별 용도 · 산업안전보건법 시행규칙 별표 8",
      source: "사용자 제공 정답표 캡처"
    },
    {
      id: "20271201_2", number: 2,
      question: "안전점검의 목적에 관한 설명으로 부적절한 것은?",
      options: ["결함과 불안전한 조건을 제거한다.", "점검기록을 작성하였으면 발견한 결함은 방치해도 된다.", "잠재위험을 발견하여 시정한다.", "설비의 안전한 상태를 유지한다."],
      independentAnswer: 2, keyAnswer: 2, answer: 2,
      core: "결함을 발견하면 시정해서 재해를 예방한다.",
      caution: "‘부적절한 것’을 고른다. 기록만 하고 방치 ✕ · 잠재위험 찾아 시정 ○.",
      visual: { title: "안전점검의 흐름", layout: "flow", items: [
        { label: "1. 발견", text: "잠재위험·결함", tone: "blue" },
        { label: "2. 시정", text: "위험 제거", tone: "amber" },
        { label: "3. 예방", text: "안전 유지", tone: "green" }
      ] },
      explanation: "점검기록은 발견한 위험을 추적하고 시정하는 데 쓰입니다. 기록을 작성해도 결함이 해소되지는 않으므로 방치를 허용하는 ②가 부적절합니다.",
      memory: "발견 → 시정 → 예방. 기록은 시정을 위한 단서.",
      evidence: "①·③·④는 위험 제거 또는 안전 상태 유지에 해당합니다.",
      source: "사용자 제공 정답표 캡처"
    },
    {
      id: "20271201_3", number: 3,
      question: "연평균 근로자 200명이 근무하는 사업장에서 연간 총 근로손실일수가 7,540일이었다. 강도율은 약 얼마인가? (단, 1인당 연간 근로시간은 2,400시간이다.)",
      options: ["19.71", "12.61", "15.71", "17.61"],
      independentAnswer: 3, keyAnswer: 3, answer: 3,
      core: "근로시간 1,000시간당 손실일수 → 15.71.",
      caution: "강도율의 분자는 손실일수. 도수율의 분자는 재해 건수.",
      visual: { title: "두 단계로 계산하기", layout: "formula", items: [
        { label: "총 근로시간", text: "200 × 2,400 = 480,000시간", tone: "blue" },
        { label: "강도율", text: "7,540 ÷ 480,000 × 1,000 ≈ 15.71", tone: "green" }
      ] },
      explanation: "총 근로시간은 200 × 2,400 = 480,000시간입니다. 7,540 ÷ 480,000 × 1,000 = 15.7083…이므로 약 15.71입니다.",
      memory: "강도율 = 손실일수 ÷ 총 근로시간 × 1,000.",
      evidence: "강도율 = 근로손실일수 ÷ 총 근로시간 × 1,000",
      source: "사용자 제공 정답표 캡처"
    },
    {
      id: "20271201_4", number: 4,
      question: "사업장 단위의 재해 통계 중 재해발생의 장기적 추이 및 계절적 특징을 파악하는 데 가장 적절한 통계는?",
      options: ["월별 통계", "직장별 통계", "시각별 통계", "요일별 통계"],
      independentAnswer: 1, keyAnswer: 1, answer: 1,
      core: "장기 변화와 계절 차이를 함께 볼 때는 월별 통계.",
      caution: "요일별은 요일 차이, 시각별은 하루 안의 시간대 차이.",
      visual: { title: "여러 해의 같은 달을 비교", layout: "cards", items: [
        { label: "봄", text: "3~5월", tone: "green" },
        { label: "여름", text: "6~8월", tone: "blue" },
        { label: "가을", text: "9~11월", tone: "amber" },
        { label: "겨울", text: "12~2월", tone: "blue" }
      ] },
      explanation: "여러 해의 월별 자료를 보면 같은 계절에 재해가 반복적으로 늘어나는지와 장기 추세를 함께 볼 수 있습니다. 직장별·시각별·요일별 통계는 각각 장소, 시간대, 요일에 따른 차이를 보여 줍니다.",
      memory: "계절은 달력으로 기억. 작년 7월과 올해 7월처럼 같은 달끼리 비교.",
      evidence: "월별 집계는 연속적인 시간 변화와 해마다 반복되는 계절 패턴을 함께 보여 줍니다.",
      source: "사용자 제공 정답표 캡처"
    }
  ]
};
