# Agent Tree // Forge

**모든 것을 보고, 모든 에이전트를 제어하세요.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#설치)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#설치)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#설치)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#실제-동작-보기)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#사용)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#동작-방식)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#실제-동작-보기)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#사용)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#지식-베이스)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#토큰-다이어트)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*Claude Code를 위한 관제 센터.*

실시간 관측 · 대화형 에이전트 관리 · 네이티브 터미널 통합

**Agent Tree // Forge**는 [Claude Code](https://claude.com/claude-code)의 터미널에 실시간 사이드 패널을 더하는 mod(플러그인)입니다. 패널은 현재 세션이 실행하는 모든 것을 하나의 트리로 보여 줍니다. 메인 대화, 모든 서브에이전트와 workflow 실행, advisor의 호출이 그 대상입니다. 각각에 모델, effort, 상태, 현재 도구, 컨텍스트 사용량이 표시되고, 그 위의 헤더에는 세션의 컨텍스트, 사용 한도, 비용이 있습니다.

**어디에 좋은가**
- **Claude가 작업하는 동안 무엇을 하는지 보기:** 어떤 에이전트가 어떤 모델로 실행 중인지, 각자 지금 무엇을 하는지, 어느 것이 끝났고, 대기 중이고, 실패했는지.
- **예산을 지켜보기:** 컨텍스트 창, 초기화 시각이 있는 5시간과 7일 사용 한도, 추정 비용, advisor를 얼마나 자주 호출했는지.
- **패널에서 조종하기:** 세션의 모델, effort, advisor를 바꾸고, 새 서브에이전트가 받을 것을 고르고, 실행 중인 에이전트를 다른 모델로 옮기고, 에이전트에게 메시지를 보내고, 대화를 압축합니다.
- **프로젝트의 지침을 작고 최신으로 유지하기:** Claude Code가 모든 세션에 불러오는 지식 베이스를 설정하고, 점검하고, 키우는 스킬이 있으며, 패널에 전용 페이지도 있습니다([지식 베이스](#지식-베이스) 참조).
- **모든 요청에 싣는 것을 줄이기:** 세션이 불러오지만 프로젝트가 쓰지 않는 것을 측정하고, 누르면 쓰지 않는 도구를 제외하는 페이지입니다([토큰 다이어트](#토큰-다이어트) 참조).

**어디서, 무엇으로**
- Claude Code 2.1.328 이상, 터미널 인터페이스에서, Windows, macOS, Linux. Claude Code의 mods API 위에서 실행되며, 이 API는 얼리 액세스이고 릴리스 사이에 바뀔 수 있습니다.
- 터미널이 충분히 넓으면(약 110열) 전체 화면 모드에서 패널이 대화 옆에 도킹됩니다. 그렇지 않으면 `/tree`로 엽니다([패널이 나타나지 않나요?](#패널이-나타나지-않나요-tree를-입력하세요) 참조).
- 인터페이스는 24개 언어를 지원합니다. SF풍의 Forge HUD 모양과 클래식 모양이 있고, 선택적인 소리와 알림이 있습니다.

지켜보기만 하며, 패널에서 무언가를 고르지 않는 한 아무것도 바꾸지 않습니다(토큰 다이어트가 제외하는 도구도 누를 때만입니다). 자체적인 모델 호출은 하지 않습니다. 지식 베이스 스킬과 `/compact`는 사용자가 누를 때, 또는 기본값이 꺼짐인 두 설정 중 하나를 켰을 때 mod가 스킬을 시작하면 사용자의 세션에서 실행됩니다. 유일한 네트워크 호출은 자체 업데이트를 하루에 한 번 확인하는 것이며, 끌 수 있습니다([업데이트](#업데이트)와 [PRIVACY.md](../PRIVACY.md) 참조).

---

## 목차

- [새로운 점](#새로운-점)
- [실제 동작 보기](#실제-동작-보기)
- [설치](#설치)
  - [패널이 나타나지 않나요? `/tree`를 입력하세요](#패널이-나타나지-않나요-tree를-입력하세요)
- [동작 방식](#동작-방식)
- [모양과 소리](#모양과-소리)
- [Windows의 알림](#windows의-알림)
- [사용](#사용)
- [설정](#설정)
  - [전역인가, 이 세션에만인가](#전역인가-이-세션에만인가)
- [업데이트](#업데이트)
- [지식 베이스](#지식-베이스)
- [토큰 다이어트](#토큰-다이어트)
- [토큰 최적화](#토큰-최적화)
- [개발](#개발)
- [키워드](#키워드)
- [프로젝트 후원](#프로젝트-후원)
- [라이선스](#라이선스)

---

## 새로운 점

버전별 변경 사항은 최신순으로 [RELEASE_NOTES.md](RELEASE_NOTES.ko.md)에 있습니다. 지식 베이스 스킬과 토큰 다이어트의 안내서도 [`docs/`](./)에 있습니다: [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.ko.md), [TOKEN_DIET.md](TOKEN_DIET.ko.md), 그리고 그것들이 절약하는 양을 어떻게 측정하는지는 [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.ko.md)에 있습니다.

## 실제 동작 보기

<p align="center"><img src="hud-working.gif" width="588" alt="Claude가 작업하는 동안의 Forge HUD: 모델, 컨텍스트, 한도, advisor가 있는 헤더; 혜성이 선을 따라 달려 내려가는 에이전트 트리; 가장 새로운 행에 글자가 타이핑되는 로그"></p>

**Claude가 작업하는 동안.** 헤더가 세션을 요약합니다. 모델과 effort, 컨텍스트의 채움, 사용 한도, advisor입니다. 그 아래에서 모든 에이전트는 모델, 현재 도구, 컨텍스트 사용량이 있는 한 행이며, 혜성이 트리의 선을 따라 달려 내려갑니다. 같은 실패를 계속 되풀이하는 에이전트에는 노란색 `↻`와 횟수가 붙습니다(여기서는 탐색기, `↻4 · 같은 오류 4×`). 맨 아래의 로그는 방금 일어난 일을 타이핑해 넣습니다.

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="헤더 아래에 펼쳐지는 선택 패널: 세션의 모델, 사용 중인 것이 켜져 있음"><br><b>선택 패널.</b> <code>▾</code>가 헤더 아래에 패널을 엽니다. 세션의 모델, effort, advisor, 또는 새 서브에이전트가 받을 것입니다. 하나를 고르면 직접 입력할 때와 같은 명령(<code>/model</code>, <code>/effort</code>, <code>/advisor</code>)이 실행되며, 적용되기 전까지 헤더에 대기 중으로 표시됩니다.</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="패널 맨 아래의 메시지 패널: effort 줄과 에이전트에게 입력 중인 메시지"><br><b>에이전트에게 보내는 메시지.</b> 에이전트 행의 <code>✎</code>가 패널 맨 아래에 메시지 패널을 엽니다. 실행 중인 에이전트는 다음 단계에서 메시지를 읽고, 끝난 에이전트는 필드 위에서 고른 effort로 그 메시지와 함께 재개됩니다.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="하위에 에이전트가 있고 그들의 상태를 보여 주는 분대 막대가 있는 한 행짜리 workflow 실행"><br><b>Workflow 실행.</b> Workflow 실행은 한 행입니다. 이름, 상태별로 센 에이전트, 시간, 에이전트 상태의 분대 막대가 있습니다. 작업 중인 에이전트가 그 아래에 매달리며, 행을 누르면 전부 보입니다.</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="아직 서브에이전트가 없습니다라는 글자 옆을 레이더가 훑는 빈 트리"><br><b>빈 트리.</b> 첫 서브에이전트가 시작될 때까지 “아직 서브에이전트가 없습니다.” 옆을 레이더가 훑습니다. 헤더와 로그는 평소처럼 작동합니다.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="지식 베이스 페이지: 모든 세션이 불러오는 것, 마지막 점검의 판정, 스킬의 버튼과 설정; 빠른 점검이 턴을 기다렸다가 실행되고, 판정이 그대로 두기로 바뀐다"><br><b>지식 베이스 페이지.</b> <code>t</code>, 그다음 <code>지식 베이스</code>: 모든 세션이 불러오는 것, 마지막 점검의 판정과 바뀐 것, 각 스킬의 버튼이 있습니다. 여기서 <code>► 빠르게</code>는 Claude의 턴이 끝나기를 기다렸다가 실행되고, 그 판정이 “직접 정리하기”에서 “그대로 두기”로 바뀝니다.</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="토큰 다이어트: 최적화 페이지에 새 제안 4개가 보이고, 이어서 그 페이지가 열린다. 서버 하나와 도구 하나를 제외했다가 도구를 복원한다"><br><b>토큰 다이어트.</b> <code>t</code>, 그다음 <code>토큰 다이어트</code>: 프로젝트가 한 번도 쓰지 않는데 모든 요청이 싣고 있는 것입니다. 여기서 최적화 페이지는 <code>▲ 새 제안 4개</code>를 보여 주고, 페이지에서 MCP 서버 하나와 내장 도구 하나를 <code>► 제외</code>로 제외했다가, 도구를 <code>↺ 복원</code>으로 되돌립니다.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="부팅 시퀀스: 제목이 타이핑되고, 시스템이 OK를 보고하고, 이어서 패널이 스스로 그려진다"><br><b>부팅.</b> 패널을 처음 열면 Forge HUD가 부팅합니다. 제목이 타이핑되고, 시스템이 보고하고, 이어서 패널이 스스로 그려집니다. 움직임 설정이나 Claude Code의 움직임 줄이기 설정이 이것과 다른 모든 효과를 멈춥니다.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## 설치

터미널에서:

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

세션 안에서:

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### 패널이 나타나지 않나요? `/tree`를 입력하세요

패널은 세션이 시작될 때, Claude Code의 전체 화면 모드에서, 약 110열 이상 너비의 터미널에서만 저절로 열립니다. 그 밖의 곳에서는 처음에 아무것도 나타나지 않으며, 그것은 정상입니다.

- **프롬프트에 `/tree`를 입력하세요.** 패널이 열립니다. 넓은 전체 화면 터미널에서는 대화 옆에, 그렇지 않으면 프롬프트 위에 인라인으로 열립니다. `/tree close`로 닫고, `/tree`로 다시 불러옵니다.
- **실행 중인 세션 안에서 막 설치하셨나요?** 먼저 `/reload-plugins`를 실행하거나 Claude Code를 다시 시작해서 mod를 로드하세요.
- **`/tree` 명령이 없나요?** 이미 다른 플러그인이 그 이름을 쓰고 있다면 mod의 명령은 `/forge-tree`입니다.
- **시작 시 열기**(설정, 기본값은 켬; 패널에서 `o`, 또는 `/config`)가 저절로 열릴지를 결정합니다.

## 동작 방식

mod는 지켜보기만 합니다. 패널에서 고를 때만 무언가를 바꿉니다.
- 세션의 모델, effort, advisor(`/model`, `/effort`, `/advisor`를 입력한 것처럼 대신 실행합니다);
- 이 세션에서 새 서브에이전트가 받는 모델과 effort;
- 실행 중인 서브에이전트의 모델, 다음 요청부터;
- 패널에서 에이전트에게 보내는 메시지와 함께 가는 effort;
- mod 자신의 설정, 설정 페이지에서(`/config`가 설정하는 것과 같게);
- 대화의 압축, 패널에서 확인한 뒤(`/compact`를 입력한 것처럼 실행하며, 실행 중인 턴이 있으면 그 끝까지 보류합니다);
- 지식 베이스 스킬, 그 페이지의 `►`로(스킬을 입력한 것처럼 실행합니다);
- 프로젝트의 지식 베이스 정책(`AI/README.md`)의 두 설정: 학습 방식과 크기 제한, 각각 먼저 백업합니다.

기본값이 꺼짐인 두 설정만이 mod가 지식 베이스 스킬을 스스로 시작하게 합니다([지식 베이스](#지식-베이스) 참조). 다른 모든 훅은 이벤트를 바꾸지 않고 그대로 넘기며, mod 안의 오류도 마찬가지입니다.

## 모양과 소리

SF풍 모양인 **Forge HUD**가 있습니다. 상태 램프가 있는 제목 줄, 그룹 사이의 이름표가 붙은 레일, LED 막대, 트리의 뿌리에 보라색 코어로 놓인 메인 세션, 모서리 괄호가 있는 패널, 네온 팔레트, 어두운 테마의 남색 판입니다. 그리고 움직입니다. 혜성이 트리의 모든 선을 따라 달려 내려가고, Claude가 작업하는 동안 코어가 뛰고, 새 로그 행은 스스로 타이핑되어 들어오고, 새 에이전트의 이름이 형체를 드러내고, 끝난 에이전트는 번쩍이고, 실패한 에이전트는 깨지고, 패널이 펼쳐지고, 스캔 선이 지나가고, 빈 트리를 레이더가 훑고, 패널은 처음 열릴 때 부팅합니다. 클래식 모양은 설정 하나만 바꾸면 되고, 움직임 설정은 이 모든 것을 멈춥니다. 일어나는 일에 맞춰 **SF풍 소리**도 낼 수 있습니다. advisor 호출, 에이전트의 시작, 완료, 실패, 대기, 턴의 끝, 적색 경보, 패널의 기동입니다. advisor의 호출과 새 에이전트의 시작을 빼면 기본값이 켬이며, 하나하나에 자기 스위치가 있습니다.

또한 Claude Code 자체의 알림 채널을 통해 **알림**도 보내므로, 터미널을 떠나 있어도 닿습니다. 에이전트가 사용자를 기다릴 때, 에이전트나 workflow 실행이 실패할 때, workflow 실행이 끝날 때, 프롬프트에 대한 메인 답변이 끝났을 때(Esc로 멈춘 경우나 백그라운드 작업이 깨운 턴은 제외), 적색 경보가 오를 때입니다. 같은 종류는 최대 10초마다 한 번 오며(알림 페이지의 간격 설정: 끔, 5, 10, 20, 30, 60초), 그사이에 온 것은 다음 것에 합쳐집니다. Claude 데스크톱 앱에서는 20초(또는 그보다 짧은 경우 간격) 안에 세션으로 돌아오지 않았을 때만 알림이 표시되고, 터미널은 알림 채널이 허용하는 대로 바로 표시합니다. 터미널에서 Claude Code에 채널이 없는 곳(예를 들어 Windows Terminal)에서는, Windows에서 mod가 스스로 Windows 알림으로 보여 줍니다([Windows의 알림](#windows의-알림) 참조). 기본값은 켬이며 하나하나에 자기 스위치가 있습니다. 알림 페이지는 마지막 알림이 어떻게 되었는지 보여 줍니다.

## Windows의 알림

Claude Code는 설정이 지정하는 채널(`/config` → Notifications)로 알림을 보냅니다. `auto`로 두면 그 채널은 Windows Terminal에서 아무것도 찾지 못하므로, 그것만으로는 거기서 알림이 표시되지 않습니다. 그런 경우 mod가 스스로 알림을 보여 줍니다.

- **Windows 알림으로,** Windows 10과 11에 포함된 Windows PowerShell을 통해(설치할 모듈 없음). Windows는 그것을 **Windows PowerShell** 아래에 `Agent Tree // Forge`라는 제목으로 나열합니다.
- **소리 없이,** mod 자체의 소리가 대신 알려 주므로(소리가 켜져 있을 때).
- **종류마다 하나씩** 알림 센터에: 새 것이 옛것을 대체하므로 쌓이지 않습니다.
- **바로:** 터미널에는 "자리를 비웠을 때만"이 없으므로, 기본 스위치에서는 모든 메인 답변의 끝에도 알림이 하나 옵니다. 어떤 이벤트든 알림 페이지에서 끌 수 있습니다(`o`, 그다음 `알림 이벤트`).
- **Claude Code에 채널이 없는 곳에서만:** Claude Code에서 알림을 껐거나, 터미널 벨 같은 채널을 골랐을 때는 절대 아닙니다.
- **배너가 표시되는지는 Windows가 정합니다:** 방해 금지 모드이거나 Windows PowerShell의 알림이 꺼져 있으면 알림 센터에만 도착합니다.

알림 페이지는 마지막 알림이 어떻게 되었는지 제목 아래에 보여 주며(`최근: ✓ Windows 알림으로 전송됨`, 또는 아무것도 표시되지 않은 이유), 그곳의 `►`는 어떤 이벤트든 지금 테스트를 보냅니다.

## 사용

- 전체 화면 모드에서 세션이 시작될 때 터미널이 충분히 넓으면(약 110열 이상) 패널이 대화 옆에 열립니다.
- 그렇지 않거나 닫은 뒤에는 `/tree`로 엽니다. `/tree close`로 닫습니다.
- `ctrl+x tab`을 눌러 패널에 포커스를 줍니다. 그러면:
  - `↑` / `↓`가 패널의 버튼 사이를 이동합니다(에이전트 행에는 둘이나 셋이 있습니다: 행, `✎`, 실행 중인 에이전트의 모델).
  - `Enter`나 클릭은 에이전트의 기록을 메인 화면에서 엽니다.
  - `main` 행은 대화로 돌아갑니다.
  - `f`는 끝난 에이전트를 표시하거나 숨깁니다.
  - `l`은 로그를 표시하거나 숨깁니다. `f`와 `l` 모두 다음 세션을 위해 기억됩니다.
  - `o`는 설정 페이지를 엽니다. mod의 모든 설정을 누르면 바뀌거나 한 단계씩 움직이며(`on`/`off`, `− 5 +`), 언어도 여기서 고릅니다. 선택은 `/config`가 저장하는 것과 같게 Claude Code의 설정에 모든 세션용으로 들어갑니다. 그 `소리 이벤트 ▸` 행은 소리 페이지를 엽니다. 각 소리가 지금 들어 볼 수 있는 `►`와 자기 스위치와 함께 있습니다. 그 `알림 이벤트 ▸` 행은 알림 페이지를 엽니다. 각 알림이 지금 테스트를 보내는 `►`(토스트가 나갔는지, 어느 채널로 나갔는지 알려 줍니다)와 자기 스위치와 함께 있습니다.
  - `t`는 최적화 페이지를 엽니다. 토큰을 덜 쓰는 방법마다 한 행이 있습니다. `지식 베이스`는 지식 베이스 페이지를 열고([지식 베이스](#지식-베이스) 참조), `컨텍스트`는 압축 패널을 엽니다. `t` 옆의 노란색 `▲`는 지식 베이스를 살펴봐야 한다는 뜻입니다.
  - `h`는 범례를 엽니다. 패널을 닫는 방법(`/tree close`)과 다시 여는 방법(`/tree`)도 알려 줍니다. 페이지(설정, 소리, 알림, 최적화, 지식 베이스)에서 `h`는 그 페이지 자체의 도움말을 열며, 모든 행과 버튼을 설명합니다.
  - 패널보다 긴 도움말이나 페이지는 쪽으로 나뉩니다. `j`는 한 쪽 아래로, `k`는 한 쪽 위로 가며, 키 줄 위의 `▲  ▼  9–16 / 34` 행도 같은 일을 합니다. 빠지는 것은 없습니다.
  - 페이지에서 누를 수 있는 것은 청록색입니다. `►`는 지금 무언가를 실행하고, `●`는 사용 중인 값을, `○`는 누르면 선택되는 다른 값을 나타냅니다.
- 둘째 줄의 `▾Opus 5.5 · ▾xhigh`: 모델이나 effort를 눌러 헤더 아래의 패널에서 다른 것을 고릅니다. 패널이 `/model`이나 `/effort`를 대신 실행하므로, 직접 입력할 때처럼 Claude Code가 그 선택을 새 세션의 기본값으로도 저장합니다. 적용되기 전까지 행에는 대기 중으로 표시됩니다(`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor`: 눌러서 advisor(Fable, Opus, Sonnet)를 고르거나 끕니다. 패널이 `/advisor`를 대신 실행합니다.
- 컨텍스트 행의 `▾47%`: 눌러서 대화를 압축합니다. 헤더 아래의 패널이 압축이 무엇을 읽는지 알려 주고 확인을 요청합니다(`► 지금 압축`). 그러면 패널이 `/compact`를 대신 실행합니다. Claude가 작업하는 동안은 턴의 끝까지 기다리고(`‖ 예약됨`), 그다음 행에 `압축 중`이라고 표시됩니다.
- `에이전트  모델: ▾auto   effort: ▾auto`: 이 세션에서만, 새 서브에이전트가 받는 것입니다. 여기서 고른 모델은 Claude가 다른 것을 요청하는 경우에도 적용됩니다(fork, 재개된 실행, workflow 에이전트에는 적용되지 않습니다). 여기서 고른 effort는 그 뒤에 시작하는 서브에이전트의 모든 요청과 함께 갑니다. 이미 작업 중인 에이전트는 자기 것을 유지합니다. `/resume`은 세션의 선택을 되살립니다.
- 실행 중인 서브에이전트 행의 `▾Haiku 5.5 · low`: 모델을 눌러 그 에이전트를 다음 요청부터 다른 모델로 바꿉니다(`auto`는 에이전트에게 자기 것을 돌려줍니다). 새 모델은 에이전트의 컨텍스트를 자기 가격으로 다시 읽습니다. 행의 나머지는 여전히 에이전트의 기록을 엽니다. 실행 중인 에이전트의 effort는 바꿀 수 없습니다. Claude Code는 그 실행이 시작한 수준을 유지합니다.
- 에이전트 행의 `✎`: 그 에이전트에게 메시지를 씁니다. 패널 맨 아래에 틀이 있는 패널이 열리며, 보낼 때의 effort(`auto`는 에이전트 자신의 것을 유지)와 그 아래에 스크롤되는 세 줄짜리 필드가 있습니다(`↑` / `↓`로 그 안에서 이동). `Enter`는 보내고, `Shift+Enter`는 새 줄을 시작하며, `×`는 닫습니다. 실행 중인 에이전트는 다음 요청에서 읽고, 끝난 에이전트는 그 메시지와 함께 재개됩니다. 로그는 보낸 메시지마다 기록하며, 전달되지 않은 메시지는 패널을 열어 두고 이유를 알립니다. 입력한 내용은 패널이 닫혀 있는 동안 보관됩니다.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗`는 workflow 실행입니다. 실행 전체가 한 행이며, 이름, 시작 시각(자리가 있을 때), 시작한 에이전트 수와 그 현황, 시간이 있습니다. 그 아래에 작업 중이거나, 대기 중이거나, 실패한 에이전트가 있고, 끝난 에이전트는 개수만 셉니다. 행을 누르면 모든 에이전트가 표시되고, 다시 누르면 접힙니다(`f`는 모든 실행의 것을 표시합니다). workflow 스크립트의 설명은 아래 줄에 있습니다. 로그는 실행이 시작할 때와 끝나는 방식을 기록하며, 각 에이전트는 기록하지 않습니다. 실행의 에이전트는 메시지도 모델 전환도 받지 않습니다. 시험에서 하나에 보낸 메시지는 workflow에 닿지 않고, 그 뒤에 그 에이전트의 두 번째 실행을 시작했습니다.
- 트리 맨 아래의 `+ n개 더`: 패널이 모든 에이전트를 담을 수 없을 때, 이것을 누르면 전체 트리를 쪽으로 넘겨 봅니다. 한 행이 에이전트 하나이며, 헤더와 키는 제자리에 있습니다. `▲`와 `▼`가 쪽을 넘기고(각 쪽은 앞 쪽의 마지막 행을 유지합니다), `×`는 돌아갑니다. 다시 모두 들어가면(패널이 더 커지거나 에이전트가 끝나면) 패널이 스스로 돌아갑니다.
- 맨 윗줄 끝의 `▾en`은 패널의 언어입니다. 누르면(클릭, 또는 `ctrl+x tab`과 화살표와 `Enter`) 헤더 아래에 열리는 패널에서 24개 중 하나를 고릅니다: English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. 선택은 모든 세션에 유지됩니다. 고르기 전에는 패널이 Claude Code의 `language` 설정을, 그다음 시스템의 표시 언어를 따르고, 그것도 없으면 영어입니다.

| 부호 | 의미 |
|---|---|
| `⠹` | 실행 중(스피너는 모델의 색으로 그려짐) |
| `✓` | 완료(초록) |
| `✗` | 실패 |
| `■` | 중지됨(노랑) |
| `◌` | 시작 중(모델의 색) |
| `‖` | 대기 중 |
| `○` | 유휴(모델의 색) |
| `◆` | advisor 호출(서버 측 도구; 호출 시점은 Claude가 결정). 컨텍스트 행 바로 아래의 advisor 블록이 그 모델, 메인 세션과 에이전트가 몇 번 호출했는지, 마지막 호출(누가, 얼마 전에, 얼마나 걸렸는지), 호출의 평균 길이를 보여 줌 |
| `◆2` | 에이전트 옆: advisor에게 두 번 질문했음 |
| `ctx` | 날씨로 본 컨텍스트 창의 비율, token-weather의 척도: ☀ <25% 노랑, ☁ <50% 청록, ☂ <75% 파랑, ☇ <90% 마젠타, ↯ 90%+ 빨강 |
| `643.6k / 1M` | 컨텍스트 행: 사용 중인 토큰과 창의 크기, token-weather 띠가 쓰는 방식으로 표기 |
| `▾47%` | 컨텍스트의 비율; 누르면 대화를 압축(확인하면 `/compact`를 실행) |
| `‖ 예약됨` / `압축 중` | 요청한 압축이 턴의 끝을 기다리다가 실행되는 중; 지식 베이스 스킬도 `‖ 예약됨`, 그다음 스피너로 같은 식으로 표시 |
| `▲ +23.7k` / `▼` | 마지막 메인 턴 동안 컨텍스트가 커지거나 줄어든 정도(압축은 줄임) |
| `~` | 컨텍스트 비율이 로컬 추정치임: 시작, `/resume`, `/clear`, 압축 직후, 첫 응답이 측정할 때까지 |
| `≈$` | 클라이언트 측 비용 추정치, 청구액 아님 |
| `세션` / `전체` | 요금제의 사용량, 창마다 한 행(세션의 5시간; 모든 모델의 사용을 세는 한 주): 막대와 사용 비율(초록, 60%부터 노랑, 90%부터 빨강; 둘 다 설정), 그다음 초기화되는 현지 시각(다른 날은 이름으로: `금요일 18:12`)과 그때까지의 시간(`초기화 16:24 · 2시간12분 후`). 좁은 패널은 이를 `5h`와 `7d`라고 부름. 응답이 한도를 보고한 뒤에, 그리고 구독에서만 행이 나타남; 세션이 시작되면 마지막으로 알려진 값이 `~`로 표시되어 보이고(이미 초기화된 창은 빠짐) 응답이 확인할 때까지 유지됨. /resume이나 /clear는 이를 유지함: 그것은 세션이 아니라 계정의 것이기 때문 |
| `▾en` | 패널의 언어; 눌러서 24개 중 하나를 고름 |
| `▾Opus 5.5` / `▾xhigh` | 세션의 모델과 effort; 눌러서 변경(`/model` / `/effort` 실행) |
| `→ Sonnet` | 패널이 요청한 모델이나 effort, 적용될 때까지 |
| `◆ ▾Fable 5.2` | advisor; 눌러서 바꾸거나 끔(`/advisor` 실행) |
| `에이전트 ▾auto` | 이 세션에서 새 서브에이전트가 받는 것: 그 모델과 effort |
| `▾Haiku 5.5` | 실행 중인 에이전트의 행에서: 다음 요청부터 그 모델을 바꿈 |
| `▾→Sonnet` | 실행 중인 에이전트에 대한 전환, 요청이 그 모델로 나갈 때까지 |
| `✎` | 에이전트의 모델 옆: 메시지를 보냄(끝난 에이전트는 재개됨) |
| `▣` | workflow 실행, 그 아래에 에이전트, 트리 선의 색(실패하면 빨강); 누르면 모든 에이전트를 표시 |
| `× 6  4✓ 1⠹ 1✗` | workflow 실행의 에이전트: 시작한 수, 그다음 완료(초록), 작업 중(모델의 색), 실패(빨강); 대기 `‖`와 중지 `■`는 노랑 |
| `▲  ▼  9–16 / 34  ×` | `+ n개 더`를 누른 뒤 한 번에 한 쪽씩 보는 전체 트리: 쪽 넘기기, 몇 개 중 어느 행이 보이는지, 뒤로 |
| `▲  ▼  9–16 / 34` | 패널보다 긴 도움말이나 페이지; `j`와 `k`도 쪽을 넘김 |
| `►` | 페이지에서: 지금 무언가를 실행(스킬, 소리, 테스트 알림, 압축) |
| `●` / `○` | 페이지에서: 사용 중인 값 / 누르면 선택되는 다른 값 |
| `t` 옆의 `▲` | 최적화 페이지 중 하나를 살펴봐야 함: 지식 베이스(크기 제한 초과, 작업을 요구하는 판정, 학습할 압축) 또는 토큰 다이어트(새 제안) |
| 에이전트 옆의 `↻3` | 최근 호출에서 같은 실패가 3번 되돌아옴(토큰 다이어트의 루프 표시; 지켜보기만 함) |
| `· high` | effort, 세션과 각 에이전트의 모델 옆: low, med, high, xhigh, max(좁은 패널: lo, md, hi, xh, mx) |

## 설정

설정은 패널의 설정 페이지(`o`)나 `/config`에서 하며, 둘 다 같은 방식으로 저장합니다. **전역**입니다. Claude Code가 사용자 설정(`~/.claude/settings.json`의 `pluginConfigs` 아래)에 보관하며, 모든 세션과 모든 프로젝트에 적용됩니다. `--plugin-dir`로 실행한 사본은 설치된 것과 별개로 자기 설정(`forge-agent-tree@inline`)을 보관합니다.

| 설정 | 기본값 | |
|---|---|---|
| 시작 시 열기 | 켬 | 대화형 세션이 시작될 때 패널을 엶 |
| Forge HUD | 켬 | SF풍 모양; 끄면: 클래식 모양. 밝거나 ANSI 테마에서는 Claude Code의 이름 있는 색을 유지하고 판을 그리지 않음 |
| 움직임 | 켬 | Claude가 작업하는 동안의 스피너; 세 칸 이상인 막대를 따라 달리는 빛, 유휴 상태에서도 트리의 모든 선을 따라 내려가는 맥박. Claude Code의 움직임 줄이기 설정도 이것을 끔 |
| 너비 | 56 | 도킹된 패널이 요청하는 열 수; 손으로 끌어 정한 너비가 우선 |
| 로그 행 수 | 5 | 패널이 보여 주는 로그 행 수(0에서 20; 좁은 화면에서는 최대 하나); 0이면 로그를 숨김 |
| 한도: 노랑 기준 | 60 | 세션이나 전체 모델 막대가 노랑이 되고 HUD의 램프가 CAUTION을 표시하는 비율(%) |
| 한도: 빨강 기준 | 90 | 빨강이 되고 램프가 CRITICAL을 표시하는 비율(%); 노랑 기준보다 높아야 함 |
| 소리 | 켬 | 패널의 모든 소리를 한꺼번에; 각 이벤트에는 소리 페이지에 자기 스위치가 있음: 에이전트 완료, 에이전트 실패, 에이전트 대기, 턴 완료, 적색 경보, 기동은 켬, advisor 호출과 에이전트 배치는 끔. macOS는 스스로 재생하고, Windows는 PowerShell로, Linux는 `paplay`나 `aplay`로 재생 |
| 알림 | 켬 | 모든 알림을 한꺼번에, Claude Code의 알림 채널(`/config`)을 통해; 각 이벤트에는 알림 페이지에 자기 스위치가 있으며 모두 켬: 에이전트 대기, 실패, workflow 완료, 턴 완료, 적색 경보; 그리고 거기의 간격은 기본값 10초로, 한 종류가 최대 얼마나 자주 오는지를 정함. 텍스트는 에이전트, workflow 실행, 또는 프롬프트의 시작을 이름으로 부름. 터미널에서 Claude Code에 채널이 없는 Windows에서는 mod가 PowerShell로 Windows 알림으로 보여 줌([Windows의 알림](#windows의-알림) 참조) |
| 프롬프트 위 줄 | 켬 | 패널이 닫혀 있는 동안, 프롬프트 위의 줄이 token-weather의 것처럼 읽히며, token-weather가 차트를 그리는 자리에 패널 자체의 컨텍스트 막대가, 그 뒤에 작업 중인 에이전트가 표시됨: `☁ 흐림  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k 지난 턴  ⠹ 실행 2 · 대기 1`. token-weather 자체의 줄도 있는 곳에서는 이 줄이 작업 중인 에이전트만 유지함 |
| 자동 업데이트 | 켬 | 마켓플레이스에서 설치한 사본이 하루에 한 번 GitHub에서 새 버전을 확인하고 설치함([업데이트](#업데이트) 참조) |
| 지식 베이스: 점검 방식 | script | 지식 베이스 페이지가 시작할 때 점검이 세는 방법: `script`(Node; 정확하고 토큰이 적음) 또는 `model`(Node 없음; 토큰이 많고 덜 정확). `off`는 페이지에 실시간 수치를 보이지 않고 마지막 보고서의 것만 보이며, 자동화도 없음([지식 베이스](#지식-베이스) 참조) |
| 지식 베이스: 자동화 | 켬 | 시작할 때, 지식 베이스 파일을 편집한 턴 뒤에, 그리고 타이머마다 지식 베이스 페이지의 수치를 다시 셈; 문제가 생기면 `t` 옆에 노란색 `▲`가 뜸. 파일만 읽으며 토큰이 들지 않음 |
| 지식 베이스: 타이머 | 10 | 자동화가 켜져 있으면 이 분마다(0, 5, 10, 30)도 다시 세므로, 다른 편집기에서 한 편집도 표시됨 |
| 지식 베이스: 자동 점검 | 끔 | 자동화가 켜져 있을 때, 새 문제가 생기면 mod가 빠른 점검을 스스로 시작함. 지식 베이스의 상태마다 한 번, Claude가 유휴일 때. 토큰이 듦 |
| 지식 베이스: 자동 학습 | 끔 | 대화가 압축된 뒤, mod가 턴이 끝날 때 학습을 스스로 시작함, 압축마다 한 번. 토큰이 듦 |
| 토큰 다이어트 | 켬 | 프로젝트의 로컬 기록에서, 이 프로젝트가 한 번도 쓰지 않는데 모든 요청이 싣고 있는 것을 측정함; 토큰 없음([토큰 다이어트](#토큰-다이어트) 참조) |
| 토큰 다이어트: 루프 표시 | 켬 | 최근 40번의 호출에서 같은 실패가 n번 되돌아왔을 때 에이전트 옆에 `↻n`; 지켜보기만 함 |
| 토큰 다이어트: 도구 제외 | 켬 | 프로젝트가 한 번도 쓰지 않은 도구와 MCP 서버를 제안함; `► 제외`는 이 프로젝트의 세션에서 하나를 빼고, `↺ 복원`은 되돌림. 끄면: 제안도 제외도 없음 |

### 전역인가, 이 세션에만인가

패널이 설정하는 것과 얼마나 오래 유지되는지:

| 유지 | 무엇 | 어디에 |
|---|---|---|
| **전역**, 모든 세션 | 위의 설정 | Claude Code의 사용자 설정(`pluginConfigs`) |
| | 패널의 언어(`▾en`) | mod 자체의 저장소 |
| | 세션의 모델(`▾Opus 5.5`), effort(`▾xhigh`), advisor(`◆ ▾Fable`) | Claude Code의 설정: 패널이 `/model`, `/effort`, `/advisor`를 실행하며, 이것들이 새 세션의 기본값으로 저장함 |
| | 끝난 에이전트(`f`)와 로그(`l`)를 표시할지 | mod 자체의 저장소 |
| | 마지막 업데이트 확인이 실행된 시각(하루에 한 번, [업데이트](#업데이트) 참조) | mod 자체의 저장소 |
| **이 프로젝트** | 지식 베이스의 학습 방식과 크기 제한 | 프로젝트의 정책 `AI/README.md`, 지식 베이스 페이지가 바꿈(`AI/.kb/` 아래에 백업과 함께); 커밋하면 프로젝트에서 일하는 모두가 공유함 |
| | mod가 스스로 점검한 지식 베이스의 상태(지식 베이스: 자동 점검) | mod 자체의 저장소, 프로젝트 폴더별 |
| | 토큰 다이어트의 측정, 제외하거나 유지한 도구 | mod 자체의 저장소, 프로젝트 폴더별 |
| **이 세션에만** | 새 서브에이전트가 받는 모델과 effort(`에이전트  모델: ▾auto   effort: ▾auto`) | mod 자체의 저장소, 세션별: `/resume`이 되살리고, 새 세션은 `auto`로 시작 |
| | 다른 모델로 전환한 실행 중인 서브에이전트 | 그 에이전트, 실행되는 동안 |
| | 서브에이전트에게 보내는 메시지와 함께 가는 effort | 그 에이전트의 다음 요청 |
| | 열거나 접은 workflow 실행, 표시된 보기(트리, 도움말, 페이지) | 세션이 끝날 때까지 |

## 업데이트

Claude Code는 마켓플레이스에서 설치한 플러그인을 그 마켓플레이스의 자동 업데이트가 켜져 있을 때만 업데이트하며, 공식 마켓플레이스가 아닌 곳에서는 꺼져 있습니다. 그래서 mod가 스스로 확인합니다.

- **언제:** 하루에 한 번, 대화형 세션이 시작될 때. 시작을 지연시키지 않습니다.
- **어떻게:**
  1. `claude plugin list --json`이 설치된 버전과 마켓플레이스에서 왔는지 알려 줍니다. 폴더에서 실행한 사본(`--plugin-dir`)은 절대 업데이트하지 않습니다.
  2. 요청 한 번이 GitHub의 저장소에 있는 `plugin.json`의 버전을 읽습니다.
  3. 그것이 더 높을 때만 `claude plugin update forge-agent-tree@<marketplace>`를 실행합니다.
- **이후:** 새 버전이 설치되었다는 알림이 나오며, `/reload-plugins`나 재시작이 그것을 로드합니다. 업데이트가 실패하면 알림이 직접 실행할 명령을 알려 주며, 그 버전은 다시 시도하지 않습니다.
- **끄기:** 자동 업데이트 설정(설정 페이지 또는 `/config`), 또는 다음 중 하나를 설정: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **개인정보:** 확인이 무엇을 누구에게 보내는지는 [PRIVACY.md](../PRIVACY.md)에 있습니다.

Claude Code 자체의 자동 업데이트도 이 마켓플레이스에 켤 수 있습니다: `/plugin` → Marketplaces → `forge-agent-tree` → 자동 업데이트 사용.

## 지식 베이스

Claude Code는 프로젝트의 지침 파일(`CLAUDE.md`와 그것이 임포트하는 것)을 모든 세션과 그것이 시작하는 모든 에이전트에 불러옵니다. mod는 그 파일을 작고 최신으로 유지하는 스킬 네 개를 제공합니다.

- **`forge-kb-init`**은 작은 코어(`AGENTS.md`)를 설정하고, 작업이 필요할 때만 읽는 주제 파일의 맵, 정책, 학습 규칙을 함께 설정합니다. 몇 가지 질문을 하고, 파일을 제안하며, 사용자가 승인한 뒤에만 씁니다. 절대 덮어쓰지 않습니다.
- **`forge-kb-check`**는 크기, 반복, 낡은 글, 모순, 끊어진 참조를 점검하고, 그대로 둘지, 정리할지, 나눌지 알려 줍니다. 읽기만 합니다.
- **`forge-kb-learn`**은 세션이 가르쳐 준 것을 엄격한 기준과 근거로 보관합니다. 프로젝트의 정책에 따라 스스로 쓰고 기록하거나, 먼저 제안합니다.
- **`forge-kb-optimize`**는 가치가 있는 곳에서 코어를 나눕니다. 먼저 프로젝트 자신의 최근 작업에서, 코어에서 빠지는 것과 작업이 다시 읽을 것을 추정하고, 균형이 맞는 곳에서만 글자 그대로 옮깁니다. 점검이 찾은 것을 정리하기도 하며, 요청하면 모든 줄을 훑습니다. 사용자가 승인한 뒤에만, 백업과 함께 씁니다.

`t`, 그다음 `지식 베이스`를 누르세요. 페이지는 모든 세션이 불러오는 것, 마지막 점검의 판정과 그 뒤로 바뀐 것을 보여 주며, 각 스킬의 버튼과 정책의 학습 방식과 크기 제한이 있습니다. 지식 베이스를 설정하기 전에는 그 자리의 `시작하기` 블록이 단계에 번호를 매기고 할 단계를 표시합니다. 실행은 사용자 세션의 평범한 턴이며 토큰이 듭니다. 두 설정 중 하나를 켜지 않는 한 스스로 실행되는 것은 없습니다.

처음 설정부터 판정까지 모든 것은 [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.ko.md)에 있습니다.

## 토큰 다이어트

모든 요청은 작업이 쓰든 말든 세션의 도구, 필요할 때 불러올 수 있는 도구의 목록, MCP 서버의 지침, 스킬의 목록을 싣습니다. 토큰 다이어트는 이 컴퓨터에 있는 프로젝트 자신의 세션에서, 프로젝트가 한 번도 쓰지 않는데 각 요청이 싣고 있는 것을 요청당 토큰과 한 주의 비용으로 측정합니다.

- **도구와 MCP 서버**는 2주에 걸쳐 최소 10개 세션에서 어느 세션도 쓰지 않았으면 제안됩니다. `► 제외`는 이 프로젝트의 세션에서 하나를 빼고, `✕ 유지`는 제안을 멈추고, `↺ 복원`은 하나를 되돌립니다. 실행 중인 대화는 다음 압축까지 자기 도구를 유지하므로 캐시가 지켜집니다.
- **루프 표시:** 최근 호출에서 같은 실패가 세 번 되돌아오면 에이전트 옆에 `↻3`. 지켜보기만 합니다.
- **모델 호출 없음, 토큰 없음, 파일 쓰기 없음.** 작업 표면, 사용자 본인의 도구, 웹은 절대 제안되지 않습니다.

`t`, 그다음 `토큰 다이어트`를 누르세요. 이에 관한 모든 것은 [TOKEN_DIET.md](TOKEN_DIET.ko.md)에 있습니다.

## 토큰 최적화

우리는 답변의 질을 떨어뜨리지 않으면서 토큰을 덜 쓰는 방법을 연구하고 있습니다.

- **지식 베이스 최적화**는 모든 세션이 불러오는 것을 작게 유지합니다. 코어, 그리고 작업이 필요할 때만 읽는 주제 파일입니다. 설정, 점검, 학습, 최적화는 mod와 함께 제공됩니다([지식 베이스](#지식-베이스) 참조). 이 방법은 직접 해도 됩니다.
- **토큰 다이어트**는 프로젝트가 한 번도 쓰지 않는데 모든 요청이 싣고 있는 것을 측정하고, 누르면 쓰지 않는 도구를 제외합니다([토큰 다이어트](#토큰-다이어트) 참조).
- **위임 힌트**는 아직 연구 단계입니다. 작업을 나눌 수 있을 때, 모델이 그 일부를 서브에이전트에게 넘기고, 각각 그 부분에 맞는 모델과 effort 수준을 쓰게 됩니다.

우리는 이를 공개적으로 문서화합니다. 방법, 측정, 비용, 실수는 [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.ko.md)에 있습니다.

## 개발

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

파일:
- `hooks/register.tsx`: 훅.
- `hooks/model.ts`: 순수 함수로 된 상태 변경.
- `hooks/layout.ts`: 패널의 열과 행에 맞춰진 행으로서의 패널.
- `hooks/format.ts`: 이름, 숫자, 너비; 패널의 언어로 된 시간.
- `hooks/words.ts`와 `hooks/langs-*.ts`: 24개 언어 각각의 패널 문구.
- `hooks/update.ts`: 순수한 결정으로 된 하루 한 번의 업데이트 확인.
- `hooks/kb/`: 순수 함수로 된 지식 베이스의 결정, 스킬의 스크립트와 패널이 공유.
- `scripts/`: 스킬의 Node 진입점(Node 22.18 이상); 파일을 읽고 쓰기만 합니다.
- `skills/forge-kb-*/`: 지식 베이스 스킬.
- `types/index.d.ts`: `$.state` 계약.

## 키워드

Agent Tree // Forge, forge-agent-tree, Forge, Claude Code plugin, Claude Code mod,
Claude Code mods API, Claude Code marketplace, TypeScript, Claude Code agent monitor,
Claude Code usage monitor, Claude Code real-time dashboard, Claude Code subagent visualization,
Claude Code token usage tracker, Claude Code cost tracker, Claude Code context window monitor,
Claude Code agent observability, Claude Code terminal dashboard, Claude Code rate limit monitor,
Claude Code agent management, Claude Code HUD, AI coding assistant, AI agent monitoring,
AI agent observability, multi-agent workflows, real-time agent tree, interactive subagent control,
Claude Code workflow visualization, Claude Code model switching, Claude Code effort control,
Claude Code advisor monitoring, Claude Code agent messaging, Claude Code usage limits,
Claude Code 5-hour and 7-day limits, LLM token usage tracking, LLM cost estimation,
context window visualization, terminal UI, TUI, cross-platform developer tools, Windows, macOS,
Linux, multilingual interface, desktop notifications,
CLAUDE.md, AGENTS.md, Claude Code knowledge base, project instructions, Claude Code skills,
context engineering, token optimization, Claude Code compact.

---

## 프로젝트 후원

**Agent Tree // Forge**는 독립적으로 개발되고 유지되며 무료로 제공됩니다.

이 플러그인이 개발 시간을 아껴 주거나, 비즈니스에 도움이 되거나, 매일의 작업을 편하게 해 준다면, GitHub에서 저장소에 ⭐를 눌러 주시기 바랍니다.

- ⭐ [저장소에 별 누르기](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 의견과 경험 공유하기
- 🐛 [버그 보고와 개선 제안](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 다른 개발자에게 플러그인 추천하기
- ☕ 지속적인 개발을 후원해 주시기를 고려해 주세요

GitHub 별 하나만으로도 감사를 전하는 의미 있는 방법입니다.

**오픈 소스는 무료로 쓸 수 있지만, 만들고 유지하는 데는 비용이 듭니다.**

---

## 라이선스

Apache-2.0
