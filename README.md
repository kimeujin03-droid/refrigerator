# Consumable Tracker (Expo + React Native + TypeScript)

간단한 소모품 사용 기록 앱 MVP입니다.

## 포함 기능
- 홈: 냉장고 / 선반 섹션 구분, +1 사용, 되돌리기, 소진 처리
- 기록: 품목별 이번 구매 사용량, 완료 건 평균, 최근 로그
- 장보기: 자동 후보 + 수동 추가, 구매 완료 시 새 구매분 등록
- 설정: 품목 추가/삭제, 보관 위치 변경

## 기술 스택
- Expo
- React Native
- TypeScript
- Zustand
- react-native-mmkv
- React Navigation
- date-fns

## 실행
```bash
npm install
npm run start
```

안드로이드 연결 시:
```bash
npm run android
```

## 구조
```text
App.tsx
src/
  components/
  screens/
  store/
  types/
  utils/
```

## 메모
- MMKV 영속 저장을 사용합니다.
- 알림/위젯/차트는 아직 넣지 않은 MVP 범위입니다.
- 기본 예시 품목 3개가 들어 있습니다.
