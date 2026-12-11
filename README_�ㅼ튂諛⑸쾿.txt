# 월별 괴물 장애물 피하기 - 온라인 TOP 10 서버

## 포함 파일
- `server.js`: 점수 등록 및 전 세계 TOP 10 API
- `package.json`: 서버 의존성
- `월별괴물_온라인리더보드.html`: 서버 API 연결 코드가 들어간 게임 파일

## 서버 배포 (Render + PostgreSQL 예시)
1. 이 폴더를 GitHub 저장소에 올립니다.
2. Render에서 PostgreSQL 데이터베이스를 만듭니다.
3. Render에서 Web Service를 만들고 저장소를 연결합니다.
4. Build Command: `npm install`
5. Start Command: `npm start`
6. 환경변수 `DATABASE_URL`에 Render PostgreSQL의 Internal Database URL을 설정합니다.
7. 서버 배포 후 `https://서비스이름.onrender.com/health`가 `{"ok":true,...}`를 반환하는지 확인합니다.
8. 게임 HTML에서 `LEADERBOARD_API_URL` 값을 실제 서버 주소로 바꿉니다.

## API
- `GET /api/leaderboard/top10` : TOP 10 반환
- `POST /api/leaderboard/score` JSON `{ "nickname": "플레이어", "score": 123 }` : 기록 저장
- `GET /health` : 서버 상태 확인

주의:
- 서버 주소가 실제 배포되기 전에는 온라인 순위가 작동하지 않습니다.
- 이 버전은 닉네임과 점수 제출형 공개 리더보드입니다. 클라이언트가 보낸 점수를 서버가 받는 구조라 변조된 점수 제출을 완전히 막지는 못합니다. 추후 게임 플레이 검증이나 계정 인증이 필요합니다.
- API 키나 데이터베이스 비밀번호를 HTML에 넣지 마세요. `DATABASE_URL`은 서버 환경변수로만 설정합니다.
