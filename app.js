import { sample } from "./sample.js";

const get = id => document.getElementById(id);
const storageKey = "construction-safety-cbt-v1";
let state = { exams: [], records: [] };
try {
  const saved = localStorage.getItem(storageKey);
  if (saved) state = JSON.parse(saved);
} catch {
  get("storage-warning").hidden = false;
}

const exams = new Map([[sample.id, sample], ...state.exams.map(exam => [exam.id, exam])]);
const records = new Map(state.records);
let exam = exams.get(state.currentExam) ?? sample;
let wrongMode = false;
let review = [];
let reviewAttempts = new Map();
let index = savedIndex();
let pdfUrl;
const wideStudy = matchMedia("(min-width: 900px) and (orientation: landscape)");

function record() {
  if (!records.has(exam.id)) records.set(exam.id, { attempts: {}, wrong: [], index: 0 });
  return records.get(exam.id);
}

function savedIndex() {
  return Math.max(0, Math.min(record().index, exam.questions.length - 1));
}

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      exams: [...exams.values()].filter(item => item.id !== sample.id),
      records: [...records],
      currentExam: exam.id
    }));
    get("storage-warning").hidden = true;
    return true;
  } catch {
    get("storage-warning").hidden = false;
    return false;
  }
}

function questions() {
  return wrongMode ? review : exam.questions;
}

function question() {
  return questions()[index];
}

function attemptFor(q) {
  return wrongMode ? reviewAttempts.get(q.id) : record().attempts[q.id];
}

function attempt(q) {
  if (!attemptFor(q)) {
    if (wrongMode) reviewAttempts.set(q.id, {});
    else record().attempts[q.id] = {};
  }
  return attemptFor(q);
}

function dropdown() {
  get("exam").replaceChildren(...[...exams.values()].map(item => new Option(item.title, item.id)));
  get("exam").value = exam.id;
}

function render(focus = false) {
  const list = questions();
  const q = question();
  const current = q ? attemptFor(q) : undefined;
  const answered = list.filter(item => attemptFor(item)?.graded).length;
  get("all").setAttribute("aria-pressed", String(!wrongMode));
  get("wrong").setAttribute("aria-pressed", String(wrongMode));
  get("wrong").textContent = `오답 (${record().wrong.length})`;
  get("position").textContent = q ? `${index + 1} / ${list.length}문제` : "";
  get("progress-label").textContent = q ? `풀이 ${answered} / ${list.length}` : "";
  get("progress").max = list.length || 1;
  get("progress").value = answered;
  get("progress").hidden = !q;
  get("prev").disabled = index <= 0 || !q;
  get("next").disabled = !q || index + 1 >= list.length;
  get("explain").disabled = !q;
  get("question").textContent = q ? `${q.number}. ${q.question}` : "다시 풀 오답이 없습니다.";
  get("options").replaceChildren(...(q ? q.options.map((option, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice";
    button.disabled = !!current?.graded;
    const text = document.createElement("span");
    text.textContent = `${"①②③④⑤⑥⑦⑧⑨⑩"[i] ?? (i + 1) + "."} ${option}`;
    button.append(text);
    if (current?.graded) {
      const correct = i + 1 === q.answer;
      const wrong = i + 1 === current.choice && !correct;
      if (correct || wrong) {
        button.classList.add(correct ? "choice-correct" : "choice-wrong");
        const badge = document.createElement("span");
        badge.className = "choice-badge";
        badge.textContent = correct ? "정답" : "오답";
        button.append(badge);
      }
    }
    button.addEventListener("click", () => selectAnswer(q, i + 1));
    return button;
  }) : []));
  let feedback = "";
  if (current?.graded) {
    if (current.choice !== q.answer) feedback = "오답입니다. 오답 목록에 추가했습니다.";
    else if (current.revealedBeforeGrade && wrongMode) feedback = "정답입니다. 해설을 먼저 확인한 문제는 오답 목록에 유지됩니다.";
    else if (wrongMode) feedback = "정답입니다. 오답 목록에서 제외했습니다.";
    else feedback = "정답입니다.";
  }
  const banner = get("feedback");
  banner.hidden = !feedback;
  banner.textContent = feedback;
  banner.classList.toggle("wrong-feedback", !!current?.graded && current.choice !== q.answer);
  if (focus) get("question").focus();
}

function setMode(reviewMode) {
  if (wrongMode === reviewMode) return;
  wrongMode = reviewMode;
  const wrongIds = new Set(record().wrong);
  review = reviewMode ? exam.questions.filter(q => wrongIds.has(q.id)) : [];
  reviewAttempts = new Map();
  index = reviewMode ? 0 : savedIndex();
  closeStudy();
  render(true);
}

function move(offset) {
  const destination = index + offset;
  if (destination < 0 || destination >= questions().length) return;
  index = destination;
  if (!wrongMode) {
    record().index = index;
    persist();
  }
  closeStudy();
  render(true);
}

get("all").onclick = () => setMode(false);
get("wrong").onclick = () => setMode(true);
get("prev").onclick = () => move(-1);
get("next").onclick = () => move(1);
get("exam").onchange = event => {
  exam = exams.get(event.target.value);
  wrongMode = false;
  index = savedIndex();
  persist();
  closeStudy();
  render(true);
};

function selectAnswer(q, choice) {
  if (question() !== q) return;
  const current = attempt(q);
  if (current.graded) return;
  current.choice = choice;
  current.graded = true;
  const progress = record();
  const wrong = new Set(progress.wrong);
  const incorrect = choice !== q.answer;
  if (incorrect) wrong.add(q.id);
  else if (wrongMode && !current.revealedBeforeGrade) wrong.delete(q.id);
  progress.wrong = [...wrong];
  render();
  persist();
  get("feedback").focus();
  if (incorrect) openStudy(q);
}

function explanationLine(parent, title, value, className) {
  const line = document.createElement("p");
  const label = document.createElement("strong");
  label.textContent = title + " ";
  if (className) line.className = className;
  line.append(label, document.createTextNode(value));
  parent.append(line);
}

function closeStudy() {
  const dialog = get("explanation");
  if (dialog.open) dialog.close();
  get("study-placeholder").hidden = false;
  get("explanation-content").replaceChildren();
  get("explain").setAttribute("aria-expanded", "false");
  get("explain").textContent = "해설 보기";
}

get("explanation").addEventListener("close", () => {
  if (!get("explanation").open && get("explanation-content").parentElement === get("sheet-content")) {
    closeStudy();
  }
});
wideStudy.addEventListener("change", closeStudy);

const visualTones = ["amber", "blue", "red", "green"];

function renderVisual(parent, visual) {
  const figure = document.createElement("figure");
  figure.className = "study-visual";
  const caption = document.createElement("figcaption");
  caption.textContent = visual.title;
  const list = document.createElement(visual.layout === "formula" ? "ol" : "ul");
  list.className = visual.layout === "formula" ? "study-formula" : "study-tiles";
  for (const item of visual.items) {
    const tile = document.createElement("li");
    tile.className = visualTones.includes(item.tone) ? `tone-${item.tone}` : "tone-blue";
    const label = document.createElement("strong");
    label.textContent = item.label;
    const text = document.createElement("span");
    text.textContent = item.text;
    tile.append(label, text);
    list.append(tile);
  }
  figure.append(caption, list);
  parent.append(figure);
}

get("explain").onclick = () => {
  const q = question();
  if (!q) return;
  if (get("explain").getAttribute("aria-expanded") === "true") {
    closeStudy();
    get("explain").focus();
    return;
  }
  openStudy(q);
};

function openStudy(q) {
  const current = attempt(q);
  if (!current.graded) {
    current.revealedBeforeGrade = true;
    if (!wrongMode) persist();
  }
  const body = get("explanation-content");
  body.replaceChildren();
  const heading = document.createElement("div");
  heading.className = "study-heading";
  const title = document.createElement("h2");
  title.textContent = `${q.number}번 암기 해설`;
  const answer = document.createElement("strong");
  answer.textContent = `정답 ${q.answer}번`;
  heading.append(title, answer);
  body.append(heading);
  explanationLine(body, "정답 보기", q.options[q.answer - 1], "answer-text");
  const summary = document.createElement("div");
  summary.className = "study-summary";
  explanationLine(summary, "핵심", q.core ?? q.explanation, "study-core");
  explanationLine(summary, "암기", q.memory, "study-memory");
  if (q.caution) explanationLine(summary, "주의", q.caution, "study-caution");
  body.append(summary);
  if (q.visual) renderVisual(body, q.visual);

  const detail = document.createElement("details");
  const detailTitle = document.createElement("summary");
  detailTitle.textContent = "자세한 해설과 정답 근거";
  detail.append(detailTitle);
  body.append(detail);
  const differs = q.keyAnswer !== q.independentAnswer;
  const reviewChanged = q.answer !== q.independentAnswer || q.answer !== q.keyAnswer;
  if (differs || reviewChanged) {
    explanationLine(body, "정답 검토", `독립 판정 ${q.independentAnswer}번 · 정답표 ${q.keyAnswer}번`, differs ? "disagreement" : "");
    if (differs) explanationLine(body, "불일치", "독립 판정과 정답표의 답이 다릅니다.", "disagreement");
  } else {
    explanationLine(detail, "정답표 대조", `독립 판정과 정답표가 모두 ${q.answer}번입니다.`);
  }
  explanationLine(detail, "해설", q.explanation);
  explanationLine(detail, "확정 근거", q.evidence);
  explanationLine(detail, "출처", q.source);
  if (index + 1 < questions().length) {
    const next = document.createElement("button");
    next.type = "button";
    next.className = "primary study-next";
    next.textContent = "다음 문제 →";
    next.onclick = () => move(1);
    body.append(next);
  }

  get("explain").setAttribute("aria-expanded", "true");
  get("explain").textContent = "해설 닫기";
  if (wideStudy.matches) {
    const panel = get("study-panel");
    panel.append(body);
    get("study-placeholder").hidden = true;
    return;
  }
  get("sheet-content").append(body);
  get("explanation").showModal();
}

function validText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function validId(value) {
  return typeof value === "string" && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}$/.test(value) &&
    !Object.hasOwn(Object.prototype, value);
}

function validVisual(visual) {
  return !!visual && validText(visual.title) && ["cards", "formula"].includes(visual.layout) &&
    Array.isArray(visual.items) && visual.items.length >= 1 && visual.items.length <= 6 &&
    visual.items.every(item => item && validText(item.label) && validText(item.text) &&
      (item.tone === undefined || visualTones.includes(item.tone)));
}

function validateExam(data) {
  if (!data || !validId(data.id) || !validText(data.title) ||
      !Array.isArray(data.questions) || !data.questions.length) {
    throw Error("문제집 ID, 제목, 문항 목록을 확인해 주세요.");
  }
  const ids = new Set();
  const numbers = new Set();
  for (const q of data.questions) {
    if (!q || !validId(q.id) || ids.has(q.id) || !Number.isInteger(q.number) || q.number < 1 ||
        numbers.has(q.number) || !validText(q.question) || !Array.isArray(q.options) ||
        q.options.length < 2 || !q.options.every(validText)) {
      throw Error(`문항 ID, 번호 또는 보기 오류 (${q?.number ?? "번호 없음"})`);
    }
    const answers = [q.independentAnswer, q.keyAnswer, q.answer];
    if (!answers.every(answer => Number.isInteger(answer) && answer >= 1 && answer <= q.options.length) ||
        ![q.explanation, q.memory, q.evidence, q.source].every(validText)) {
      throw Error(`${q.number}번의 독립 판정, 정답표, 최종 정답 또는 해설 자료가 누락됐습니다.`);
    }
    if ([q.core, q.caution].some(value => value !== undefined && !validText(value)) ||
        (q.visual !== undefined && !validVisual(q.visual))) {
      throw Error(`${q.number}번의 핵심·주의 내용 또는 암기 도식 형식을 확인해 주세요.`);
    }
    ids.add(q.id);
    numbers.add(q.number);
  }
}

function blobUrl(text, type) {
  return URL.createObjectURL(new Blob([text], { type }));
}

get("sample-download").href = blobUrl(JSON.stringify(sample, null, 2), "application/json");
get("import-open").onclick = () => get("import").showModal();
get("json").onchange = async event => {
  const input = event.target;
  const file = input.files[0];
  if (!file) return;
  const status = get("import-status");
  try {
    const data = JSON.parse(await file.text());
    validateExam(data);
    if (exams.has(data.id)) throw Error("같은 문제집 ID가 이미 있습니다. 새 회차는 별도 ID를 사용하세요.");
    exams.set(data.id, data);
    exam = data;
    wrongMode = false;
    index = 0;
    const saved = persist();
    dropdown();
    closeStudy();
    render();
    status.textContent = `${data.questions.length}문제 등록 완료${saved ? "" : " · 현재 탭에서만 사용 가능"}`;
  } catch (error) {
    status.textContent = `등록 실패 · ${error.message}`;
  } finally {
    input.value = "";
  }
};

get("pdf").onchange = async event => {
  const input = event.target;
  const file = input.files[0];
  if (!file) return;
  const status = get("import-status");
  const link = get("draft-download");
  const pdfBase = new URL("./vendor/pdfjs/", import.meta.url);
  let task;
  input.disabled = true;
  link.hidden = true;
  if (pdfUrl) URL.revokeObjectURL(pdfUrl);
  status.textContent = "PDF를 읽는 중입니다.";
  try {
    const { GlobalWorkerOptions, getDocument } = await import("./vendor/pdfjs/legacy/build/pdf.min.mjs");
    GlobalWorkerOptions.workerSrc = new URL("legacy/build/pdf.worker.min.mjs", pdfBase).href;
    task = getDocument({
      data: await file.arrayBuffer(),
      cMapUrl: new URL("cmaps/", pdfBase).href,
      cMapPacked: true,
      isEvalSupported: false
    });
    const pdf = await task.promise;
    const pages = [];
    for (let number = 1; number <= pdf.numPages; number++) {
      status.textContent = `PDF 추출 중 · ${number} / ${pdf.numPages}페이지`;
      const page = await pdf.getPage(number);
      const content = await page.getTextContent();
      const text = content.items.filter(item => "str" in item)
        .map(item => item.str + (item.hasEOL ? "\n" : " ")).join("").trim();
      pages.push({ number, text });
      page.cleanup();
    }
    if (!pages.some(page => page.text)) throw Error("읽을 수 있는 텍스트가 없습니다. OCR을 적용한 PDF가 필요합니다.");
    const blankCount = pages.filter(page => !page.text).length;
    const lastPage = pages.at(-1);
    const draft = { filename: file.name, lastPage, pages };
    pdfUrl = blobUrl(JSON.stringify(draft, null, 2), "application/json");
    link.href = pdfUrl;
    link.download = file.name.replace(/\.pdf$/i, "") + "-검수용.json";
    link.hidden = false;
    status.textContent = `${pages.length}페이지 확인 완료 · 텍스트 없는 페이지 ${blankCount}개` +
      (lastPage.text ? " · 마지막 페이지는 원본 정답표와 대조하세요." : " · 마지막 페이지는 OCR 또는 캡처로 확인하세요.");
  } catch (error) {
    status.textContent = `PDF 추출 실패 · ${error.message}`;
  } finally {
    input.disabled = false;
    input.value = "";
    if (task) await task.destroy().catch(() => {});
  }
};

dropdown();
render();
