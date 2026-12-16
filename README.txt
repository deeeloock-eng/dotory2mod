도토리마을 3.0 - 관리자 무한 도토리 연결 수정본

포함 파일
- index.html : 기존 2.7 기반 게임 + Firebase 계정/저장/불러오기 + 캐릭터/섬 공개 설정 + 관리자 인증 UI + 무한 도토리 토글
- worker.js : Cloudflare 관리자 인증 Worker
- firestore.rules : Firestore 보안 규칙 초안

이번 수정 사항
1. 일반 플레이 기본 예산을 30,000도토리로 변경했습니다.
2. 무한 도토리 모드는 기본 꺼짐입니다.
3. 관리자 인증 성공 후 Worker에 토큰 유효성을 다시 확인하고 무한 도토리 모드를 켤 수 있습니다.
4. 무한 도토리 모드를 끄면 켜기 전 남은 예산으로 돌아갑니다.
5. 일반 모드에서는 발전기 설치 시 비용을 차감하고 철거 시 설치 비용의 80%를 돌려줍니다.
6. 관리자 인증 토큰은 브라우저 메모리에만 보관되며 새로고침하면 사라집니다. Worker 토큰 유효기간은 15분입니다.

필요한 Cloudflare Worker Secrets
- ADMIN_PASSWORD
- ADMIN_SESSION_SECRET (최소 32자 이상의 충분히 무작위인 값)

중요한 한계와 테스트 상태
- 관리자 인증과 토글은 브라우저 게임 코드에서 Worker 토큰을 확인해 제어합니다. 현재 게임의 예산/설치 상태는 Firestore 서버에서 강제 검증하지 않으므로, 개발자 도구를 통한 클라이언트 조작까지 막는 치트 방지 시스템은 아닙니다.
- 실제 GitHub Pages, Firebase Auth/Firestore, Cloudflare Worker 간의 실서비스 통신은 아직 이 파일만으로 검증할 수 없습니다.
- 사용자의 Cloudflare Worker에 현재 제공된 worker.js와 같은 인증 코드가 배포되어 있어야 합니다.
- Firestore 규칙은 Firebase 콘솔에 별도로 게시해야 합니다.

아직 미구현
- 다른 섬 탐색/방문 및 여러 이용자 동시 이동
- 친구, 친구 요청, 차단/신고, 개인 메시지/전체 채팅
- 실시간 멀티플레이
- 0~10,000 날씨 수치/소수점/30일 시뮬레이션/속도 설정

검사
- 인라인 JavaScript를 추출해 node --check 문법 검사를 수행했습니다.
- 실제 iPhone 브라우저, Firebase 및 Cloudflare Worker를 통한 실서비스 검증은 별도 테스트가 필요합니다.

사용자 요청에 따라 GitHub에는 업로드하지 않은 수정본입니다.
