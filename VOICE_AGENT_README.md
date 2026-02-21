# 🎤 AI 음성 에이전트 가이드

OpenAI Realtime API를 사용한 실시간 음성 상담 에이전트 구현

## 📁 프로젝트 구조

```
insurance-clone/
├── index.html              # 메인 페이지 (음성 위젯 포함)
├── styles.css              # 스타일 (음성 위젯 스타일 포함)
├── script.js               # 메인 스크립트
├── voice-agent.js          # 음성 에이전트 클라이언트
└── server/
    ├── package.json        # 서버 의존성
    ├── server.js           # Express + WebSocket 서버
    ├── .env                # 환경 변수 (API 키)
    └── .env.example        # 환경 변수 예시
```

## 🚀 설치 및 실행

### 1. OpenAI API 키 발급

1. https://platform.openai.com/api-keys 접속
2. "Create new secret key" 클릭
3. API 키 복사 (sk-로 시작)

### 2. 백엔드 서버 설정

```bash
# 서버 디렉토리로 이동
cd server

# 의존성 설치
npm install

# 환경 변수 설정
cp .env.example .env
```

`.env` 파일을 열고 OpenAI API 키를 입력:

```env
OPENAI_API_KEY=sk-your-api-key-here
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### 3. 서버 실행

```bash
# 개발 모드 (자동 재시작)
npm run dev

# 또는 일반 모드
npm start
```

서버가 정상적으로 실행되면:
```
🚀 음성 에이전트 서버가 포트 3001에서 실행 중입니다.
📡 WebSocket: ws://localhost:3001
🏥 Health check: http://localhost:3001/health
```

### 4. 프론트엔드 실행

새 터미널을 열고:

```bash
# 루트 디렉토리에서
npx serve -p 3000
```

브라우저에서 http://localhost:3000 접속

## 💡 사용 방법

### 기본 사용

1. 웹페이지 오른쪽 하단의 **🎤 플로팅 버튼** 클릭
2. 음성 상담 위젯이 열림
3. **"음성 상담 시작"** 버튼 클릭
4. 마이크 권한 허용
5. AI 상담원과 음성으로 대화

### 주요 기능

- ✅ **실시간 음성 인식**: 사용자의 음성을 실시간으로 텍스트로 변환
- ✅ **자연스러운 대화**: OpenAI GPT-4o를 사용한 자연스러운 응답
- ✅ **음성 합성**: AI 응답을 음성으로 출력
- ✅ **대화 기록**: 대화 내용을 텍스트로 표시
- ✅ **한국어 지원**: 한국어 음성 인식 및 응답

### 상담 내용

AI 에이전트는 다음 주제에 대해 상담합니다:

1. 건강보험 상품 설명
2. 보험료 계산 안내
3. 가입 절차 안내
4. 보장 내용 설명
5. 일반적인 질문 응대

## 🔧 기술 스택

### 백엔드
- **Node.js**: 서버 런타임
- **Express**: 웹 프레임워크
- **WebSocket (ws)**: 실시간 양방향 통신
- **OpenAI Realtime API**: 음성 AI 모델

### 프론트엔드
- **Web Audio API**: 오디오 처리
- **MediaDevices API**: 마이크 접근
- **WebSocket API**: 서버와 통신
- **Vanilla JavaScript**: 로직 구현

## 📊 데이터 흐름

```
사용자 마이크
    ↓ (PCM16 오디오)
프론트엔드 (voice-agent.js)
    ↓ (WebSocket)
백엔드 서버 (server.js)
    ↓ (WebSocket)
OpenAI Realtime API
    ↓ (음성 + 텍스트 응답)
백엔드 서버
    ↓ (WebSocket)
프론트엔드
    ↓ (오디오 재생 + 텍스트 표시)
사용자 스피커/화면
```

## 🛠️ 커스터마이징

### AI 에이전트 성격 변경

`server/server.js` 파일의 `sessionConfig` 수정:

```javascript
instructions: `당신은 [원하는 역할]입니다.
[원하는 지시사항]...`
```

### 음성 모델 변경

```javascript
voice: 'alloy'  // 옵션: alloy, echo, fable, onyx, nova, shimmer
```

### 음성 인식 민감도 조정

```javascript
turn_detection: {
    type: 'server_vad',
    threshold: 0.5,        // 0.0 ~ 1.0 (높을수록 민감)
    silence_duration_ms: 500  // 침묵 감지 시간
}
```

## ⚙️ 환경 변수

| 변수 | 설명 | 기본값 |
|------|------|--------|
| `OPENAI_API_KEY` | OpenAI API 키 (필수) | - |
| `PORT` | 서버 포트 | 3001 |
| `NODE_ENV` | 환경 (development/production) | development |
| `FRONTEND_URL` | CORS 허용 URL | http://localhost:3000 |

## 🐛 트러블슈팅

### 1. "마이크 접근 실패"
- **원인**: 브라우저 마이크 권한 거부
- **해결**: 브라우저 설정에서 마이크 권한 허용

### 2. "연결 오류"
- **원인**: 백엔드 서버 미실행 또는 URL 불일치
- **해결**:
  - 서버가 실행 중인지 확인
  - `voice-agent.js`의 `serverUrl` 확인

### 3. "API 키 오류"
- **원인**: 잘못된 OpenAI API 키
- **해결**: `.env` 파일의 API 키 확인

### 4. "음성이 들리지 않음"
- **원인**: 오디오 재생 권한 또는 볼륨
- **해결**:
  - 스피커/이어폰 연결 확인
  - 브라우저 볼륨 확인
  - 자동 재생 차단 해제

## 💰 비용

### OpenAI Realtime API 요금

- **음성 입력**: $0.06 / 분
- **음성 출력**: $0.24 / 분
- **텍스트 입력**: $5.00 / 1M 토큰
- **텍스트 출력**: $20.00 / 1M 토큰

**예상 비용**:
- 5분 대화: 약 $1.50
- 한 달(월 100통화, 평균 5분): 약 $150

**비용 절감 팁**:
1. 필요한 경우에만 음성 활성화
2. `max_response_output_tokens` 제한 설정
3. 개발 중에는 텍스트 모드로 테스트

## 🔒 보안

### 중요 사항

1. ✅ **API 키 보호**
   - `.env` 파일은 절대 Git에 커밋하지 않음
   - 클라이언트에서 API 키 직접 사용 금지

2. ✅ **CORS 설정**
   - 프로덕션에서는 특정 도메인만 허용

3. ✅ **Rate Limiting**
   - 과도한 사용 방지를 위한 제한 설정 권장

## 🚀 프로덕션 배포

### 백엔드 배포

**옵션 1: Heroku**
```bash
cd server
heroku create your-app-name
heroku config:set OPENAI_API_KEY=your-key
git push heroku main
```

**옵션 2: Railway**
1. Railway.app 가입
2. 새 프로젝트 생성
3. GitHub 연동
4. 환경 변수 설정

**옵션 3: AWS/GCP/Azure**
- EC2/Compute Engine/VM 인스턴스 생성
- Node.js 설치
- PM2로 프로세스 관리

### 프론트엔드 업데이트

`voice-agent.js` 파일의 서버 URL 변경:

```javascript
const serverUrl = window.location.hostname === 'localhost'
    ? 'ws://localhost:3001'
    : 'wss://your-backend-url.com';  // 프로덕션 WebSocket URL
```

## 📚 참고 자료

- [OpenAI Realtime API 문서](https://platform.openai.com/docs/guides/realtime)
- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [WebSocket API](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)

## 🤝 지원

문제가 발생하면:
1. 서버 로그 확인 (`server/` 디렉토리)
2. 브라우저 콘솔 확인 (F12)
3. Health check 엔드포인트 테스트: `http://localhost:3001/health`

---

**제작**: Claude Code
**버전**: 1.0.0
**마지막 업데이트**: 2024
