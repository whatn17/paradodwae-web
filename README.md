# 팔아도돼 소개 페이지

공모전 제출 화면 「외부 웹 화면 주소」 칸에 넣는 정적 페이지. 빌드 도구 없음(`index.html`, `style.css`, `script.js`).
내용 기준은 `be-my-agent/기획서_초안.md` 1·3·4·5절. 에이전트 API를 부르지 않고, 키·토큰은 어디에도 없다.

## 로컬에서 보기
```bash
python3 -m http.server 8765 --bind 127.0.0.1 --directory paradodwae-web
```
→ http://127.0.0.1:8765/ . 확인 스크린샷은 `_확인/`(저장소에 올리지 않음).

## 영상과 캡처
- 시연 영상: 유튜브 일부 공개 https://youtu.be/XkTwpz6cXp0 를 `iframe`으로 넣었다.
- 빌더 화면: `img/s1·s2a·s2b·s3·s4.webp`. `be-my-agent/영상/hires/`의 PNG를 가로 2000px WebP로 줄인 것이다. 계정 표시는 없고, 보이는 가게 코드 BGNW7W는 시연용이다. 이미지를 누르면 원본 크기로 열린다.

## 디자인
참고: MotionSites 무료 디자인 Orvante Agency(무채색 편집 디자인)를 motionsites-web-builder 스킬로 옮겼다. 밝은 회색 첫 화면에 큰 제목과 실제 답 화면, 검정 선언문은 스크롤하면 단어가 회색에서 흰색으로 차오른다. 데스크톱(가로 901px·세로 680px 이상)에서는 두쫀쿠 4단계가 화면에 고정되고 왼쪽 질문 목록의 선이 진행 막대처럼 차오르며 질문이 타이핑된다. 그보다 작으면 단계가 쌓이고 진행 막대가 위에 붙는다. 움직임 줄이기 설정이면 연출 없이 내용만 보인다. 강조색은 파랑 하나, 글꼴 Pretendard(jsDelivr). 계획은 `_확인/디자인_계획.md`.

## 저장소와 배포
공개 저장소 `whatn17/paradodwae-web`, GitHub Pages 주소 https://whatn17.github.io/paradodwae-web/ .
고친 뒤에는 `git add . && git commit && git push`만 하면 1~2분 뒤 다시 배포된다.
`gh`에는 계정이 두 개 로그인돼 있다. 푸시 전에 `gh auth status`에서 `whatn17`이 기본 계정인지 확인한다(`gh auth switch -u whatn17`).

CSS·JS를 고치면 `index.html`의 `?v=` 숫자를 올린다. 올리지 않으면 방문자 브라우저에 예전 파일이 남는다.

**12/12(토) 15:00 마감 전에 마지막 푸시를 끝낸다. 마감 뒤 12/21까지는 페이지도 고치지 않는다.**
