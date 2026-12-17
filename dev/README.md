# 이준이의 영어 모험: 작업 노트

다음에 이 앱을 고치거나 키울 때(어느 대화창의 Claude든) 이 파일부터 읽으면 이어서 할 수 있어요.

- 앱 주소: https://jazzis1.github.io/ijun-english/ (설치형 웹앱, 레노버 패드와 아이폰에서 사용)
- 지도가 생기기 전 예전 버전: https://jazzis1.github.io/ijun-english/v1/ (자기 목소리 파일 `v1/audio/` 사용)
- 같은 앱이 Claude 아티팩트로도 있어요 (이름: 이준이의 영어 모험).

## 폴더

| 위치 | 내용 |
|---|---|
| 저장소 맨 위 `index.html`, `sw.js`, `manifest.json`, 아이콘, `audio/` | 실제로 서비스되는 앱 (GitHub Pages) |
| `dev/index.html` | 작업 원본. 서비스 본과 같고 `const AV = 'dev';` 한 줄만 다름 |
| `dev/lines.json` | 앱이 말하는 모든 대사 목록 (앱의 `ALL_LINES()`로 만듦) |
| `dev/tools/` | 녹음, 묶음, 배포 준비 도구 |
| `dev/test/` | Playwright 자동 시험 스크립트 (안의 경로는 작업 환경에 맞게 고쳐서 사용) |
| `dev/math-voice-tools/` | 수학 앱용 구구단, 대사 목소리 만들 때 쓴 도구 |
| `dev/icon/` | 앱 아이콘 원본 |

## 작업 폴더 다시 만들기

```bash
git clone https://github.com/jazzis1/ijun-english ijun-english-repo
mkdir -p ijun-english/site && cd ijun-english
cp ../ijun-english-repo/dev/index.html ../ijun-english-repo/dev/lines.json .
cp -r ../ijun-english-repo/dev/tools .
cp ../ijun-english-repo/{index.html,sw.js,manifest.json,icon-192.png,icon-512.png} site/ ; mkdir -p site/audio
python3 tools/unpack.py ../ijun-english-repo/audio      # 목소리 묶음 → audio/<id>.mp3
```

## 앱 구조 (index.html 한 파일)

- 스크립트 전체가 `{ ... }` 블록 안에 있어서 const 들은 전역이 아님. 시험할 때는 `dev/test/hook.py`로 `window.__t`를 붙임.
- 저장: localStorage `ijun-english-v1` (Claude 안에서는 계정 db에도 저장).
- **챕터 `CH`**: 22개, 단어와 문장 222개.
  - 레벨 1~2는 알파벳과 소리, 레벨 3은 단어, 레벨 4는 문장, 레벨 5는 묻고 답하기.
  - `extra:1`은 보너스 챕터 (레벨 업에 필요 없음), `after`는 그 챕터를 끝내야 열림.
- **한 판의 단어 `runWords`**: 새 단어 4개(문장은 3개) + 배운 단어 중 자주 틀린 것 1개. 배운 단어는 `S.seen[챕터]`.
- **판이 거듭될 때 `stageOf`**: 2번째 판부터 "I see a ___." 문장 만들기(`sentOf`), 3번째 판부터 고르기 보기 4개.
- **몬스터 `MON`**: 챕터 순서와 1:1. 처음 끝내면 부화하고, 별 3개면 진화.
- **대륙 `REG`**
  - 숲: 공 던지기 / 바다: 낚시 / 사파리: 야구 / 모리 마을: 가게 장사 (`GAMES`, `runGame`).
  - 다른 지역은 언제든 구경할 수 있고, 시작은 숲 모험 3개(바다), 5개(사파리), 7개(마을)부터 (`NEED`).
- **따라 말하기 채점 `heardOK`**
  - 너그럽게(기본) / 보통 / 엄격하게. 부모님 화면에서 바꿈.
  - 숫자 ↔ 글자, 같은 소리 목록 `SAME`, 첫소리 무리 `first`(f/p, v/b, l/r, g/j 등 한국 아이가 섞는 소리)를 씀.
  - 쪼개져 들린 긴 단어(air plane)도 맞음으로 봄.
  - 시험: `node dev/test/judge3.js easy` → 엉뚱한 단어 통과율 약 0.6%, 아이 발음 66/68 통과.
- **말하기 인식**: Claude 밖에서는 브라우저 SpeechRecognition(en-US), 안에서는 `claude.use('dictation')`.

## 목소리

- OpenAI `gpt-4o-mini-tts`, 목소리 `marin`.
  - 한국어 말투: 대화체이면서 추임새(숨소리, 웃음, 감탄사)는 빼라는 지시문 (`tools/make_audio.py`의 `KO_TONE`).
  - 대사 문장도 "와~", "우와", "음~", "짜잔" 없이 씀.
- 대사 id = 언어 + FNV-1a 해시(`언어|문장`). 문장을 바꾸면 새로 녹음해야 함.
- 묶음: 공통 대사는 `audio/core.json`, 챕터 대사는 `audio/<챕터>.json`, `audio/index.json` = {id: 묶음}.
  - 앱은 처음에 core만 받고, 챕터 묶음은 들어갈 때 받음.
- API 키는 코드나 저장소에 절대 넣지 않음.
  - 작업 환경의 보안 저장소(api.openai.com, 프록시가 넣어 줌)로만 씀.
  - 여러 개를 녹음할 때는 **먼저 비용을 알려 드리고** 시작. OpenAI 계정은 자동 충전 꺼짐, 한도 5달러.

## 대사를 바꾸거나 단어를 늘린 뒤 배포하는 순서

```bash
node lines.js                     # dev/test/lines.js: index.html → lines.json (경로 맞추기)
python3 tools/make_audio.py       # 없는 대사만 녹음
# 새 파일 앞뒤 무음 자르기 (ffmpeg silenceremove, 너무 짧아지면 그대로 둠), 64kbps 모노
python3 tools/make_packs.py       # pack/ 만들기
python3 tools/stamp.py            # site/audio 로 복사, 버전 AV 찍어서 site/index.html 만들기
# site/sw.js 의 캐시 이름(ijun-vNN) 하나 올리기
# 저장소에 index.html, sw.js, audio/*.json 복사 → 커밋 → push → Actions 성공 확인
# dev/ 폴더도 같이 최신으로
```

- 패드에서 옛 목소리와 섞이지 않게, 목소리 묶음 주소에 `?v=AV`가 붙음.
- 부모님 화면의 [목소리 점검] 버튼으로 녹음 누락을 확인할 수 있음.

## 지금까지 한 일 (2026년 12월)

- 대륙 지도, 포털, 지역 4곳, 게임 4가지, 지역 구경 모드
- 단어 72개에서 216개로 확장, 매번 랜덤, 판마다 새 단어, 쉬운 문장
- 바다와 사파리 문장 챕터
- 따라 말하기: 칭찬 남발 막기, 자동 듣기, 너그러운 채점
- 모리 선생님 눈 깜빡임과 말할 때 입 움직임

## 다음에 해 볼 만한 것

- 세계 여행 항구(나라, 명소, 여권 도장), 우주 정거장, 용암 동굴 (지도에 "곧 열려요"로 있음)
- 구경 화면 꾸미기 (사파리 동물 그림자, 바다 물고기)
- 수업 중 쉬는 시간 게임을 열린 게임 중에서 돌아가며 나오게
- 레벨 테스트 문제도 단어장에서 랜덤으로
- 보스 대결, 상점, 농장/시장

## 지킬 것

- 그림과 캐릭터는 모두 직접 만든 것만 (다른 게임의 캐릭터, 이름, 그림 쓰지 않기)
- 저장소가 공개라서 개인 정보는 여기에 적지 않기
