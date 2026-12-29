# 로그인과 대시보드 켜기

설정하지 않으면 로그인 없이 브라우저에만 저장되는 방식으로 동작합니다.

1. [Firebase 콘솔](https://console.firebase.google.com/)에서 프로젝트를 만듭니다.
2. Authentication > 로그인 방법에서 Google을 켭니다. 설정 > 승인된 도메인에 `gomdeveloper-j.github.io`를 추가합니다.
3. Firestore Database를 프로덕션 모드로 만들고, 규칙 탭에 `firestore.rules` 내용을 붙여넣어 게시합니다.
4. 프로젝트 설정에서 웹 앱을 등록하고 `firebaseConfig` 값을 `firebase-config.js`에 넣습니다.
   서비스 계정 키(JSON)는 이 저장소에 절대 올리지 않습니다.
5. 페이지에서 로그인하고 등록을 신청한 뒤, 화면의 "내 사용자 ID"를 복사합니다.
6. Firestore 콘솔에서 `admins` 컬렉션을 만들고 문서 ID에 그 값을 넣습니다. 필드는 비워도 됩니다.
7. 페이지를 새로고침하면 승인 화면이 나옵니다. 본인부터 승인하세요.

## 데이터

| 위치 | 내용 | 읽을 수 있는 사람 |
|---|---|---|
| `members/{uid}` | 별명, 승인 여부, 완료한 일차, 최근 학습일, 신청 시각 | 승인된 참여자, 관리자, 본인 |
| `private/{uid}` | 전체 기록. 메모는 본인이 켰을 때만 | 본인 |
| `admins/{uid}` | 관리자 표시 | 본인 확인용 |

프로젝트 소유자는 Firebase 콘솔에서 모든 데이터를 볼 수 있습니다.
