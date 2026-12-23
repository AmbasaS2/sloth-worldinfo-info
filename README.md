# 📚 World Info Info (Sloth)

A SillyTavern extension that shows which lorebook entries were actually verified as inserted into the latest RP request, why they activated, and what they contain.

**[📖 Interactive user guide](https://ambasas2.github.io/en/worldinfo-info.html) | [한국어 사용 설명서](https://ambasas2.github.io/ko/worldinfo-info.html)**

[Four-extension guide](https://ambasas2.github.io/en/sloth-guide.html) | [한국어 안내 ↓](#korean)

## Features

Right-click or hold the book button and choose Quick guide to learn how to read the injection list and Insights.

- Read verified inserted lore directly from the chat.
- Check activation reasons, excluded and unverified entries, and estimated lore token usage in Lore Insight.
- Read supported saved translations and optionally open entries in the compatible Lorebook Manager library.

## Install

Paste this URL into SillyTavern's extension installer, install, and reload.

```txt
https://github.com/AmbasaS2/sloth-worldinfo-info
```

> [!IMPORTANT]
> World Info Info (Sloth) uses a separate internal identifier and can be installed alongside the original. If replacing an older installation of this extension, back up your settings, remove only that installation, and reinstall using the URL above.

Tap the book button after an RP reply. Right-click it (long-press on mobile) for settings and Lore Insight, or open **Extensions → World Info Info (Sloth)** for the same settings and book position reset.

- **Split date and title** (off): numbered date titles stay on one line by default; enable to display the date above the title.
- **Close when clicking outside** (on): closes the injected lore list (floating or docked) and book settings when you tap outside, without closing the lore detail reader.

<a id="korean"></a>

# 📚 게으름뱅이 월드인포인포

이번 RP 요청에 실제로 주입된 것으로 확인한 로어를 읽고 발동 이유를 확인하는 실리태번 확장입니다.

**[📖 사용 설명서 및 직접 체험](https://ambasas2.github.io/ko/worldinfo-info.html)**

[기억 확장 4종 연동 가이드](https://ambasas2.github.io/ko/sloth-guide.html)

## 주요 기능

책 버튼을 우클릭하거나 길게 누른 뒤 빠른 안내를 열어 주입 목록과 인사이트를 읽는 방법을 확인하세요.

- 채팅에서 벗어나지 않고 주입 확인 로어 읽기
- 로어 인사이트에서 발동 이유, 제외 및 미확인 항목, 토큰 추정량 확인
- 저장된 번역문 열람 및 로어북 매니저의 독립 서재 연동

## 설치

실리태번의 확장 설치 메뉴에 아래 주소를 붙여 넣고 설치한 뒤 새로고침하세요.

```txt
https://github.com/AmbasaS2/sloth-worldinfo-info
```

> [!IMPORTANT]
> 월드인포인포 (Sloth)는 별도의 내부 식별자를 사용하므로 원작 확장과 함께 설치할 수 있습니다. 이 확장의 이전 설치본을 교체할 때는 설정을 백업하고 해당 설치본만 삭제한 뒤 위 주소로 재설치하세요.

RP 답변 후 책 버튼을 누르세요. 우클릭(모바일은 길게 누르기)하면 설정과 로어 인사이트를 열 수 있습니다. **확장 설정 → World Info Info (Sloth)**에서도 동일한 설정과 책 버튼 위치 초기화를 사용할 수 있습니다.

- **날짜와 제목 분리** (기본 꺼짐): 번호와 날짜가 있는 제목을 기본 한 줄로 표시하며, 켜면 날짜를 제목 위에 표시합니다.
- **바깥을 누르면 닫기** (기본 켜짐): 플로팅 및 챗탑바 주입 목록과 설정 메뉴만 바깥을 누르면 닫힙니다. 로어 상세 열람창은 영향을 받지 않습니다.

## Credits & License / 원작 및 라이선스

- Original: [LenAnderson/SillyTavern-WorldInfoInfo](https://github.com/LenAnderson/SillyTavern-WorldInfoInfo)
- Direct upstream fork: [aikohanasaki/SillyTavern-WorldInfoInfo](https://github.com/aikohanasaki/SillyTavern-WorldInfoInfo)
- This fork: AmbasaS2

Thank you to both upstream authors for the floating book, activation list, and keyword/recursion report that this fork builds upon.

[AGPL-3.0 License](./LICENSE) | [Development and verification notes](docs/lore-insight-v1.md)

Copyright © 2026 AmbasaS2.

**Settings migration:** Remove only legacy extension settings whose live and saved copies match exactly; leave differing or unverified values intact. Keep the legacy key whenever the upstream extension is installed or its absence cannot be verified.
