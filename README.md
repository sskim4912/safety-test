# 건설안전기사 CBT

정적 웹 앱입니다. 저장소에서 HTTP 서버를 시작합니다.

```sh
python3 -m http.server 3100 --bind 127.0.0.1
```

서버를 실행한 컴퓨터에서 3100 포트의 루트 경로를 엽니다. 정적 호스팅에 배포할 때는 `index.html`, `style.css`, `app.js`, `sample.js`, `vendor/`를 함께 올립니다. JavaScript 모듈을 쓰므로 HTTP 서버로 실행합니다.

## 문제집 등록

1. **문제집 등록**에서 PDF를 선택하고 검수용 JSON을 받습니다. 페이지별 텍스트와 마지막 페이지를 포함합니다. 문항·보기·표 순서는 원본 PDF를 보며 확인합니다. 이미지 전용 페이지는 OCR 결과나 원본 캡처가 필요합니다.
2. 정답표를 확인하기 전에 문항을 풀고 `independentAnswer`를 기록합니다. 마지막 페이지 정답은 `keyAnswer`에 기록합니다. 모두 보기 순서 기준 1부터 시작합니다.
3. 답이 다르면 원문, 계산, 공식 자료 등으로 재검토합니다. `answer`에 채점에 사용할 최종 답을, `evidence`에 그 답을 확정한 근거를 기록합니다. 해설, 암기 팁, 정답표 출처 및 원본 페이지도 작성합니다. 정답을 확정할 자료가 부족한 문항은 등록 전에 보류합니다.
4. 앱에서 내려받은 **문제집 JSON 양식**에 맞춰 파일을 만든 뒤 등록합니다. 새 회차에는 고유한 문제집 ID를 지정하고, 같은 회차 안의 문항 ID와 번호는 겹치지 않게 합니다.

풀이 기록과 등록한 문제집은 현재 사이트의 브라우저 저장소에 저장됩니다. 다른 기기에서 같은 문제집을 풀려면 검수된 JSON을 해당 기기에도 등록합니다. 계정 동기화는 제공하지 않습니다.

PDF 추출에 PDF.js 4.10.38을 사용합니다. 라이선스는 `vendor/pdfjs/LICENSE`에 포함되어 있습니다.

## 암기 해설 작성

문항에 짧은 핵심 요약 `core`, 암기법 `memory`, 혼동하기 쉬운 부분 `caution`을 기록합니다. `visual`에는 제목 `title`, 형태 `layout`(`cards`, `formula` 또는 `flow`), 도식 항목 `items`를 넣습니다. 각 항목에는 `label`, `text`와 선택 사항인 `tone`(`amber`, `blue`, `red`, `green`)을 지정합니다. 앱에서 내려받을 수 있는 샘플 JSON에 네 문항의 예시가 들어 있습니다. 기존 JSON의 `core`, `caution`, `visual`은 생략할 수 있습니다.

## 비밀번호로 보호하는 Cloudflare Workers 배포

Cloudflare의 `safety-test` Worker에서 **Settings → Variables and Secrets**에 `CBT_PASSWORD`를 Secret으로 저장합니다. 기존 Git 빌드 화면에는 아래 명령을 사용합니다.

- Build command: `mkdir -p dist && cp index.html app.js sample.js style.css dist/ && cp -R vendor dist/`
- Deploy command: `npx wrangler deploy`

Worker에서 HTML, 문제·정답 데이터, PDF 라이브러리 파일을 열기 전에 로그인 세션을 확인합니다. 로그인은 기기별 Safari에서 진행하며 세션은 7일 후 만료됩니다. 비밀번호를 변경하면 이전 로그인 세션도 만료됩니다. Cloudflare에 비밀번호를 설정할 때까지 앱 요청은 503으로 차단됩니다.
