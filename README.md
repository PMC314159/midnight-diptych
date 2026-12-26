# Midnight Hour

[페어틀 열기](https://pmc314159.github.io/midnight-diptych/) · [디자인 레퍼런스](./REFERENCES.md)

검은 배경에서 이자헌이 오른쪽, 정희솔이 왼쪽에서 차례로 들어온다. 각 인물이 흑백으로 등장한 뒤 이름과 직함에 맞춰 컬러로 전환된다. 마지막에는 흰 궤도와 Midnight Hour만 중앙에 남는다. 기본 설정은 세로 9:16, 8초다. 화면 비율과 테두리를 골라 4초·6초·8초 GIF 또는 MP4로 저장할 수 있다.

| 화면 비율 | MP4 · 25 fps | GIF · 무한 반복 |
|---|---|---|
| 1:1 | 1080 × 1080 | 720 × 720 |
| 4:5 | 1080 × 1350 | 720 × 900 |
| 9:16 | 1080 × 1920 | 720 × 1280 |

로컬 실행은 이 디렉터리에서 `python -m http.server 8000`을 실행한 뒤 `http://localhost:8000`을 연다. 폰트 라이선스는 [assets](./assets/cormorant-OFL.txt), 인코더 라이선스는 [vendor](./vendor/)에 있다.
