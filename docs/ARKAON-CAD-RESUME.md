# ARKAON CAD 작업 재개 원장
기준일: 2026-12-08
상태: HOLD_LOCAL_AI_FIRST / BLOCKED_NETLIFY_USAGE / MERGE_DONE / DEPLOY_UPLOAD_PENDING
대상: NurionHoldings/thearirang, feat/arkaon-cad-facility-integration, PR #9 → main `b8e3e30`

## 최우선 운영자 결정 (2026-12-08)
- ARKAON CAD 건축물 통합관리 기능 추가 개발은 로컬 AI 구축 완료 이후로 연기한다. 로컬 개발도 포함하여 신규 기능 개발을 중단한다.
- 다음 접속에서는 로컬 AI 구축을 우선 진행한다. CAD 원장을 먼저 확인하되 자동으로 CAD 개발을 재개하지 않는다.
- 로컬 AI 구축 완료 및 운영자 재개 지시 후 아래 공정으로 복귀한다. Netlify 크레딧 복구 여부는 별도 확인하며 임의 결제하지 않는다.
- 기존 배포·도면 등록 승인은 유지하되 실행 보류와 구분한다. 원본 및 등록 세트는 비공개 영구 폴더 백업 권장(실제 백업 미확인).

## 운영자 승인
운영 배포 및 에테르니언의 건축도면 대리 등록 승인 완료. 재승인 불필요. 관리자만 등록·열람·편집·삭제·인쇄·PDF·전송. 외부업체 직접 열람 금지. 원본 삭제와 외부 전송은 별도 승인. 공개 Git에 실제 도면이나 인증정보 저장 금지.

## 완료된 작업
- bb5424e 통합관리 설계, b1ac4ed 관리자 전용 정책, 31cc872 도면 API 관리자 제한, e83f02f/5e9b454 자료실 변경, 9e3c9b0/d420704/dd53217 CAD 배경 및 출력 UI, fdc1893 업체별 도면 관리 명세, 685e899 층 전환 및 인증 이미지 처리 개선, 6044dee 비관리자·구 grant 거절 회귀시험.
- PR #9 ready 전환 후 main 병합 완료: `b8e3e30` (Merge pull request #9).
- 로컬 `npm run build`, `npm run typecheck`, `npm run test:netlify` 통과 (115 tests, 0 fail). 비관리자/구승인 계정 page·PDF·grant·import 차단 검증 포함.
- 비공개 등록 세트 로컬 준비(Git 미포함): `%TEMP%\arirang-private-drawings` — `original.pdf` + `page-1.jpg`…`page-9.jpg`, 합계 약 2.88MB(<5MB).

## 차단 사항 (운영 배포 중단)
- Netlify 팀 `kis1000burn’s team` **크레딧 한도 초과**. 대시보드: “This team has exceeded the credit limit.”
- `netlify deploy --prod` → `JSONHTTPError: Forbidden`
- build hook POST → `404 Not Found`
- 운영 Functions 호출 예: `GET /drawings-api/session` → **503** `{"error":"usage_exceeded","message":"Usage exceeded"}`
- 현재 게시 배포는 여전히 `6af7c63b2860cd463f4ce9c2` / commit `61c1023` (2026-11-14). CAD 병합본 미게시.
- 따라서 관리자 도면 업로드, 층별 편집·저장, A3/PDF 실증은 **크레딧 복구 전 불가**. 시험 실패가 아니라 인프라 사용량 차단이므로 운영 배포를 중단함.

## CAD 재개 시 첫 작업 (로컬 AI 구축 완료 및 재개 지시 이후, 순서 엄수)
1. Netlify Usage & billing에서 크레딧 충전 또는 한도 해제 확인. `/drawings-api/session`이 503이 아니어야 함.
2. main `b8e3e30`(또는 이후) 운영 배포 재시도: `netlify deploy --prod --dir=dist` 또는 Git 연동 빌드/빌드 훅. 배포 ID·게시 SHA·운영 URL 기록.
3. 관리자 Identity 세션으로 `%TEMP%\arirang-private-drawings` 세트(또는 동일 구성 ZIP)를 `/drawings.html`에서 비공개 import. Git 커밋 금지.
4. 페이지 매핑: 1 설계개요, 2 지상주차, 3 지하, 4 1층, 5 2층(2a/2b), 6 3층, 7 4층, 8 5층, 9 옥탑. CAD 배경·저장·재로드·A3/A4 PDF 실증.
5. 본 원장에 배포 ID, 업로드 결과, 시험 결과 갱신. 성공 확인 전 완료 선언 금지.

## 후속 공정 (로컬 AI 구축 이후까지 HOLD)
업체별 비공개 원본 및 개정본, PDF/이미지 배경 편집, DXF 지원 엔티티, DWG 변환 검증, 사진 배치, 공종별 중첩/정합, 시설물 ID, 시공/견적/점검/유지보수, 송출 감사, AI 대리 등록. 더아리랑 첫 실증 후 공통 엔진 분리.
