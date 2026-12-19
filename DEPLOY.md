# 루미나 타로 무료 서버 올리기 (Render + Turso + UptimeRobot)

순서대로 하면 됩니다. 비밀값(비밀번호·토큰)은 이 문서나 채팅에 적지 말고, 말한 자리에만 넣으세요.

## 1. Turso (무료 DB)

1. https://turso.tech 가입 (GitHub 계정으로 가입하면 편함)
2. 새 데이터베이스 만들기. 이름 예: `lumina-tarot`, 지역은 Tokyo 등 한국에서 가까운 곳
3. 데이터베이스 화면에서 두 값을 복사
   - **Database URL**: `libsql://`로 시작
   - **Auth Token**: Create Token으로 만듦
4. 이 폴더의 `.env` 파일 맨 아래에 붙여 넣기
   ```
   TURSO_DATABASE_URL=libsql://...
   TURSO_AUTH_TOKEN=...
   ```
5. 지금까지 쌓인 데이터를 옮기기 (PowerShell, 이 폴더에서)
   ```
   npm run migrate:turso
   ```
   `옮기기 완료 · 건수 일치`가 나오면 성공입니다.

> `.env`에 Turso 값을 넣으면 이 PC에서 켜는 서버도 Turso를 씁니다. PC 서버와 Render 서버가 같은 데이터를 봅니다.

## 2. GitHub (코드 보관)

1. https://github.com 가입 후 **New repository**
2. 이름 예: `lumina-tarot`, **Private** 선택, 다른 항목은 비워 두고 만들기
3. 저장소 주소(`https://github.com/아이디/lumina-tarot.git`)를 알려주면 올리는 건 Claude가 합니다.
   - 처음 올릴 때 브라우저에 GitHub 로그인 창이 뜨면 직접 로그인하세요.

## 3. Render (무료 서버)

1. https://render.com 가입 (GitHub 계정으로 가입)
2. **New > Blueprint** → GitHub 저장소 `lumina-tarot` 선택
3. 입력 칸이 나오면 넣기
   - `ADMIN_PASSWORD`: 운영자 페이지 비밀번호 (새로 정하기)
   - `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`: 1번에서 복사한 값
4. **Apply** → 빌드가 끝나면 `https://lumina-tarot-xxxx.onrender.com` 주소가 생깁니다.
   - 운영자 페이지: 주소 뒤에 `/admin`

## 4. UptimeRobot (잠들지 않게)

1. https://uptimerobot.com 가입
2. **Add New Monitor**
   - Monitor Type: HTTP(s)
   - URL: `https://lumina-tarot-xxxx.onrender.com/api/public-config`
   - Interval: 5 minutes
3. 저장하면 5분마다 접속해서 서버가 잠들지 않습니다.

## 그 뒤

- 코드를 고치면 GitHub에 올리는 순간 Render가 알아서 다시 배포합니다.
- 카카오·이메일 발송 설정은 운영자 페이지의 API 연동 설정에서 다시 넣어도 되고, Turso로 옮긴 설정이 그대로 쓰입니다.
- 무료 조건(시간·전송량)은 각 사이트 요금 안내에서 가입 때 확인하세요.
