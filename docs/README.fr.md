# Agent Tree // Forge

**Tout voir. Contrôler chaque agent. Dépenser moins de tokens.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#installation)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#installation)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#installation)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#voir-en-action)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#utilisation)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#comment-il-se-comporte)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#voir-en-action)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#utilisation)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#base-de-connaissances)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#régime-de-tokens)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*Votre centre de contrôle pour Claude Code.*

Observabilité en temps réel · Gestion interactive des agents · Intégration native au terminal

**Agent Tree // Forge** est un mod (un plugin) pour [Claude Code](https://claude.com/claude-code) qui ajoute un panneau latéral en direct à son terminal. Le panneau montre tout ce que la session en cours exécute sous la forme d’un seul arbre : la conversation principale, chaque sous-agent et chaque exécution de workflow, ainsi que les appels de l’advisor. Chacun s’affiche avec son modèle, son effort, son état, son outil courant et son usage du contexte, sous un en-tête qui indique le contexte de la session, les limites d’usage et le coût.

**À quoi ça sert**

**Voyez où partent vos tokens. Puis dépensez-en moins.**

Dans une longue session de Claude Code, chaque requête paie de nouveau pour tout ce qu’elle porte : les instructions du projet, la liste des outils et toute la conversation. Agent Tree // Forge montre où part l’argent, et coupe ce qui n’est pas nécessaire.

| Fonction | Ce qu’elle nous a fait économiser | Son prix |
|---|---|---|
| [Base de connaissances](#base-de-connaissances) : un petit cœur ; le reste n’est lu que par la tâche qui en a besoin | **20% du coût** sur une semaine de vrai travail ($123 sur $604) | les exécutions des skills, quand vous les lancez |
| [Compactage à partir d’un seuil](#compactage-à-partir-dun-seuil) : sur une fenêtre de 1M, le compactage se fait tout seul à 50% | **15–18% du coût des conversations principales** dans un rejeu de vraies transcriptions (une borne supérieure) | un appel de résumé (pour nous environ $0.41, de 452k tokens à 17k) |
| [Régime de tokens](#régime-de-tokens) : d’un appui, écarte ce que le projet n’utilise jamais | **environ 4.8k tokens de moins dans chaque requête**, pour nous environ $9 par semaine | rien : il n’appelle aucun modèle |

Les trois coupent des parties différentes d’une requête (les instructions, la conversation, la liste des outils), elles agissent donc côte à côte, mais leurs parts portent sur des totaux différents et ne s’additionnent pas. Les chiffres viennent de notre propre travail, et les vôtres peuvent différer : c’est pourquoi l’optimiseur de la base de connaissances calcule d’abord, à partir du travail propre de votre projet, si un découpage est rentable. Chaque mesure est publique, avec sa méthode, son coût et ses erreurs : [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.fr.md).

**Voir et piloter**
- **Ce que fait Claude, en direct :** chaque agent, sous-agent et exécution de workflow dans un seul arbre, avec son modèle, son effort, son état et l’outil qu’il exécute en ce moment.
- **La consommation d’un coup d’œil :** la fenêtre de contexte, les limites d’usage sur 5 heures et sur 7 jours avec leurs heures de réinitialisation, le coût estimé, et les appels de l’advisor.
- **Piloter depuis le panneau :** changer le modèle, l’effort ou l’advisor de la session, choisir ce que reçoivent les nouveaux sous-agents, faire passer un agent en cours sur un autre modèle, envoyer un message à un agent, ou compacter d’un appui.
- **Un agent bloqué :** `↻3` à côté d’un agent quand la même erreur est revenue trois fois, pour que vous le voyiez avant qu’il ne brûle d’autres tokens.
- **Des instructions de projet tenues à jour :** des skills qui mettent en place, contrôlent et font grandir, à partir du travail lui-même, la base de connaissances que Claude Code charge dans chaque session.

**Où et avec quoi**
- Claude Code 2.1.328 ou plus récent, dans son interface de terminal, sous Windows, macOS ou Linux. Il repose sur l’API des mods de Claude Code, en accès anticipé, qui peut changer d’une version à l’autre.
- Le panneau se place à côté de la conversation en mode plein écran quand le terminal est assez large (environ 110 colonnes) ; sinon `/tree` l’ouvre (voir [Le panneau n’apparaît pas ?](#le-panneau-napparaît-pas--tapez-tree)).
- Son interface parle 24 langues. Elle existe dans un look sci-fi, le Forge HUD, ou dans un look classique, avec des sons et des notifications en option.

Il observe, et ne change rien à moins que vous ne choisissiez quelque chose dans le panneau (un outil que le Régime de tokens écarte, lui aussi, seulement sur votre appui). Il ne fait aucun appel de modèle de son propre chef : les skills de la base de connaissances et `/compact` tournent dans votre session quand vous appuyez dessus, quand le mod compacte au seuil (activé par défaut ; un interrupteur le désactive), ou, avec l’une de deux options désactivées par défaut, quand le mod lance lui-même un skill. Son seul appel réseau est une vérification quotidienne de sa propre mise à jour, que vous pouvez désactiver (voir [Mises à jour](#mises-à-jour) et [PRIVACY.md](../PRIVACY.md)).

---

## Table des matières

- [Nouveautés](#nouveautés)
- [Voir en action](#voir-en-action)
- [Installation](#installation)
  - [Le panneau n’apparaît pas ? Tapez `/tree`](#le-panneau-napparaît-pas--tapez-tree)
- [Comment il se comporte](#comment-il-se-comporte)
- [Look et sons](#look-et-sons)
- [Notifications sous Windows](#notifications-sous-windows)
- [Utilisation](#utilisation)
- [Options](#options)
  - [Global ou cette session seulement](#global-ou-cette-session-seulement)
- [Mises à jour](#mises-à-jour)
- [Base de connaissances](#base-de-connaissances)
- [Régime de tokens](#régime-de-tokens)
- [Compactage à partir d’un seuil](#compactage-à-partir-dun-seuil)
- [Optimisation des tokens](#optimisation-des-tokens)
- [Développement](#développement)
- [Mots-clés](#mots-clés)
- [Soutenir le projet](#soutenir-le-projet)
- [Licence](#licence)

---

## Nouveautés

Ce qui a changé dans chaque version, la plus récente en premier, se trouve dans [RELEASE_NOTES.md](RELEASE_NOTES.fr.md). Les guides de la base de connaissances, du Régime de tokens et de la page du contexte sont aussi dans [`docs/`](./) : [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.fr.md), [TOKEN_DIET.md](TOKEN_DIET.fr.md), [CONTEXT.md](CONTEXT.fr.md), et, pour savoir comment nous mesurons ce qu’ils économisent, [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.fr.md).

## Voir en action

**Vidéo.** Une courte vidéo, commentée en anglais, montre l’arbre des agents au travail. Cliquez sur l’image pour la voir sur YouTube. La base de connaissances, le Régime de tokens et la page du contexte ont chacun une vidéo dans leur propre section, plus bas.

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="video-tree.jpg" width="588" alt="Vidéo : l’arbre des agents, 1 minute 24 secondes"></a></p>

**L’arbre** (1:24). Chaque agent dans un seul arbre, l’en-tête, un agent qui attend une approbation ou bloqué sur une erreur, le pilotage depuis le panneau, une exécution de workflow.

<p align="center"><img src="hud-working.gif" width="588" alt="Le Forge HUD pendant que Claude travaille : l’en-tête avec le modèle, le contexte, les limites et l’advisor ; l’arbre des agents avec une comète qui descend le long de ses lignes ; le journal qui tape sa ligne la plus récente"></p>

**Pendant que Claude travaille.** L’en-tête résume la session : le modèle et l’effort, le remplissage du contexte, les limites d’usage et l’advisor. En dessous, chaque agent est une ligne avec son modèle, son outil courant et son usage du contexte, et une comète descend le long des lignes de l’arbre. Un agent qui retombe sans cesse sur la même erreur reçoit un `↻` jaune et le compte (ici l’explorateur, `↻4 · même erreur 4×`). Le journal, en bas, tape ce qui vient de se passer.

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="Un panneau de choix qui se déplie sous l’en-tête : le modèle de la session, celui en usage allumé"><br><b>Panneaux de choix.</b> Un <code>▾</code> ouvre un panneau sous l’en-tête : le modèle, l’effort ou l’advisor de la session, ou ce que reçoivent les nouveaux sous-agents. En choisir un lance la même commande que vous taperiez (<code>/model</code>, <code>/effort</code>, <code>/advisor</code>), et l’en-tête l’affiche en attente jusqu’à ce qu’elle prenne effet.</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="Le panneau de message au bas du panneau : une ligne d’effort et un message en cours de saisie pour un agent"><br><b>Un message à un agent.</b> Le <code>✎</code> sur la ligne d’un agent ouvre un panneau de message au bas du panneau. Un agent en cours lit le message à sa prochaine étape, et un agent terminé reprend avec lui, à l’effort choisi au-dessus du champ.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="Une exécution de workflow sur une seule ligne, ses agents en dessous et une barre d’escouade de leurs états"><br><b>Exécutions de workflow.</b> Une exécution de workflow tient sur une ligne : son nom, ses agents comptés par état, sa durée et une barre d’escouade de leurs états. Ses agents au travail pendent en dessous, et un appui sur la ligne les montre tous.</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="Un arbre vide avec un radar qui balaie à côté des mots Aucun sous-agent pour l’instant"><br><b>Un arbre vide.</b> Tant que le premier sous-agent n’a pas démarré, un radar balaie à côté de « Aucun sous-agent pour l’instant. » L’en-tête et le journal fonctionnent comme toujours.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="La page de la base de connaissances : ce que chaque session charge, le verdict du dernier contrôle, les boutons des skills et les options ; un contrôle rapide attend la fin du tour, s’exécute, et son verdict passe à laisser tel quel"><br><b>La page de la base de connaissances.</b> <code>t</code>, puis <code>Base de connaissances</code> : ce que chaque session charge, le verdict du dernier contrôle et ce qui a changé, avec un bouton pour chaque skill. Ici, <code>► rapide</code> attend la fin du tour de Claude, s’exécute, et son verdict passe de « ranger à la main » à « laisser tel quel ».</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="Le Régime de tokens : quatre nouvelles propositions sur la page des optimisations, puis sa page ; un serveur et un outil sont écartés, et l’outil est rétabli"><br><b>Le Régime de tokens.</b> <code>t</code>, puis <code>Régime de tokens</code> : ce que chaque requête porte et que le projet n’utilise jamais. Ici la page des optimisations affiche <code>▲ 4 nouvelles</code> ; sur la page, un serveur MCP et un outil intégré sont écartés avec <code>► écarter</code>, et l’outil est rétabli avec <code>↺ rétablir</code>.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="La séquence de démarrage : le titre se tape, les systèmes annoncent OK, puis le panneau se dessine"><br><b>Le démarrage.</b> La première fois que le panneau s’ouvre, le Forge HUD démarre : le titre se tape, les systèmes font leur rapport, puis le panneau se dessine. L’option Mouvement, ou le réglage de mouvement réduit de Claude Code, fige cet effet et tous les autres.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## Installation

Depuis un terminal :

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

Dans une session :

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### Le panneau n’apparaît pas ? Tapez `/tree`

Le panneau ne s’ouvre de lui-même qu’au démarrage d’une session, dans le mode plein écran de Claude Code, dans un terminal d’environ 110 colonnes de large ou plus. Ailleurs, rien ne s’affiche d’abord, et c’est normal :

- **Tapez `/tree` dans le prompt.** Il ouvre le panneau : à côté de la conversation dans un terminal plein écran large, sinon en ligne au-dessus du prompt. `/tree close` le ferme, et `/tree` le ramène.
- **Vous venez de l’installer dans une session en cours ?** Lancez d’abord `/reload-plugins` ou redémarrez Claude Code, pour que le mod se charge.
- **Pas de commande `/tree` ?** Si un autre plugin utilise déjà ce nom, la commande du mod est `/forge-tree`.
- **Ouvrir au démarrage** (une option, activée par défaut ; `o` dans le panneau, ou `/config`) décide s’il s’ouvre de lui-même.

## Comment il se comporte

Le mod observe. Il ne change quelque chose que lorsque vous le choisissez dans le panneau :
- le modèle, l’effort ou l’advisor de la session (il lance `/model`, `/effort` ou `/advisor` pour vous, comme si vous les tapiez) ;
- le modèle et l’effort que reçoivent les nouveaux sous-agents, pour la session ;
- le modèle d’un sous-agent en cours, dès sa prochaine requête ;
- un message que vous envoyez à un agent depuis le panneau, et l’effort qui l’accompagne ;
- les options propres au mod, sur sa page des options (comme `/config` les règle) ;
- un compactage de la conversation, une fois que vous l’avez confirmé dans son panneau (il lance `/compact`, comme si vous le tapiez ; un tour en cours le retient jusqu’à sa fin) ;
- un compactage au seuil que vous fixez, avec son interrupteur `Tout seul` activé (activé par défaut ; désactivé, un conseil vient à la place ; voir [Compactage à partir d’un seuil](#compactage-à-partir-dun-seuil)) ;
- un skill de la base de connaissances, depuis le `►` de sa page (il lance le skill, comme si vous le tapiez) ;
- les deux réglages de la politique de la base de connaissances d’un projet (`AI/README.md`) : le mode d’apprentissage et les limites de taille, chacun avec une sauvegarde d’abord.

Seules trois options laissent le mod lancer quelque chose de lui-même : deux un skill de la base de connaissances, toutes deux désactivées par défaut (voir [Base de connaissances](#base-de-connaissances)), et une un compactage, activée par défaut (voir [Compactage à partir d’un seuil](#compactage-à-partir-dun-seuil)). Tout autre hook transmet son événement tel quel, et une défaillance du mod aussi.

## Look et sons

Il existe dans un look sci-fi, le **Forge HUD** : une barre de titre avec un voyant d’état, des rails étiquetés entre les groupes, des barres à LED, la session principale en cœur violet à la racine de l’arbre, des panneaux dans des crochets d’angle, une palette néon et une plaque bleu marine sur un thème sombre. Et il bouge : une comète descend chaque ligne de l’arbre, le cœur bat pendant que Claude travaille, les nouvelles lignes du journal se tapent d’elles-mêmes, le nom d’un nouvel agent se matérialise, un agent terminé clignote, un agent en échec a des parasites, les panneaux se déplient, une ligne de balayage passe, un radar balaie un arbre vide, et le panneau démarre la première fois qu’il s’ouvre. Le look classique est à une option de distance, et l’option Mouvement fige tout. Il peut aussi jouer des **sons sci-fi** pour ce qui se passe : un appel à l’advisor, un agent qui démarre, termine, échoue ou attend, la fin d’un tour, une alerte rouge, le contexte qui atteint le seuil du compactage, la mise sous tension du panneau. Ils sont activés par défaut, sauf pour l’appel à l’advisor et le démarrage d’un nouvel agent ; chacun a son propre interrupteur.

Il envoie aussi des **notifications** par le canal de notification propre à Claude Code, qui vous atteignent donc aussi loin du terminal : quand un agent vous attend, qu’un agent ou une exécution de workflow échoue, qu’une exécution de workflow se termine, que la réponse principale à votre prompt est prête (pas quand vous l’avez arrêtée avec Échap, ni pour un tour réveillé par une tâche d’arrière-plan), ou qu’une alerte rouge se déclenche. Un type arrive au plus toutes les 10 secondes (le réglage Intervalle de la page des notifications : désactivé, 5, 10, 20, 30 ou 60 secondes) ; ce qui arrive entre-temps est regroupé dans la suivante. Dans l’application de bureau Claude, une notification ne s’affiche que si vous n’êtes pas revenu à la session dans les 20 secondes (ou l’intervalle, s’il est plus court) ; un terminal l’affiche aussitôt, selon ce que permet son canal de notification. Là où Claude Code n’a pas de canal dans le terminal (Windows Terminal, par exemple), sous Windows le mod l’affiche lui-même comme une notification Windows (voir [Notifications sous Windows](#notifications-sous-windows)). Elles sont activées par défaut, et chacune a son propre interrupteur ; la page des notifications montre ce qu’a donné la dernière.

## Notifications sous Windows

Claude Code envoie une notification par le canal que nomment ses réglages (`/config` → Notifications). Laissé sur `auto`, ce canal ne trouve rien dans Windows Terminal, si bien que, tout seul, aucune notification ne s’y afficherait. Dans ce cas, le mod affiche lui-même ses notifications :

- **Comme une notification Windows**, par Windows PowerShell, livré avec Windows 10 et 11 (aucun module à installer). Windows la classe sous **Windows PowerShell**, avec le titre `Agent Tree // Forge`.
- **En silence**, car les sons propres du mod parlent pour elle (avec Son activé).
- **Une par type** dans le centre de notifications : la plus récente remplace l’ancienne, elles ne s’empilent donc pas.
- **Aussitôt** : un terminal n’a pas de « seulement quand vous êtes absent », si bien qu’avec les interrupteurs par défaut la fin de chaque réponse principale en apporte une aussi. Chaque événement peut être désactivé sur la page des notifications (`o`, puis `Événements de notification`).
- **Seulement là où Claude Code n’a pas de canal** : jamais quand vous avez désactivé les notifications dans Claude Code, ni quand vous y avez choisi un canal, comme la cloche du terminal.
- **Windows décide si la bannière s’affiche** : en mode Ne pas déranger, ou avec les notifications désactivées pour Windows PowerShell, elle n’arrive que dans le centre de notifications.

La page des notifications montre ce qu’a donné la dernière sous son titre (`dernier : ✓ envoyée comme notification Windows`, ou pourquoi rien ne s’est affiché), et le `►` qui s’y trouve envoie dès maintenant un test de n’importe quel événement.

## Utilisation

- En mode plein écran, le panneau s’ouvre à côté de la conversation au démarrage d’une session, si le terminal est assez large (environ 110 colonnes ou plus).
- Sinon, ou après l’avoir fermé, ouvrez-le avec `/tree`. Fermez-le avec `/tree close`.
- Appuyez sur `ctrl+x tab` pour donner le focus au panneau. Ensuite :
  - `↑` / `↓` passent d’un bouton du panneau à l’autre (la ligne d’un agent en a deux ou trois : la ligne, `✎`, et le modèle d’un agent en cours).
  - `Entrée` ou un clic ouvre la transcription d’un agent dans la vue principale.
  - La ligne `main` revient à la conversation.
  - `f` montre ou masque les agents terminés.
  - `l` montre ou masque le journal. `f` et `l` sont mémorisés pour les sessions suivantes.
  - `o` ouvre la page des options : toutes les options du mod, basculées ou changées d’un pas par un appui (`on`/`off`, `− 5 +`), et la langue. Les choix vont dans les réglages de Claude Code, comme `/config` les enregistre, pour chaque session. Sa ligne `Événements sonores ▸` ouvre la page des sons : chaque son avec `►` pour l’entendre maintenant et son propre interrupteur. Sa ligne `Événements de notification ▸` ouvre la page des notifications : chaque notification avec `►` pour envoyer un test maintenant (un toast dit s’il est parti, et par quel canal) et son propre interrupteur.
  - `t` ouvre la page des optimisations, une ligne pour chaque moyen de dépenser moins de tokens. `Base de connaissances` ouvre la page de la base de connaissances (voir [Base de connaissances](#base-de-connaissances)), et `Contexte` la page du contexte : compacter maintenant, et le seuil à partir duquel le panneau dit que compacter paie (voir [Compactage à partir d’un seuil](#compactage-à-partir-dun-seuil)). Un `▲` jaune à côté de `t` dit que l’une d’elles demande un coup d’œil.
  - `h` ouvre la légende ; elle dit aussi comment fermer le panneau (`/tree close`) et le rouvrir (`/tree`). Sur une page (options, sons, notifications, optimisations, base de connaissances, contexte), `h` ouvre l’aide propre à cette page, qui explique chacune de ses lignes et chacun de ses boutons.
  - Une aide ou une page plus haute que le panneau se pagine : `j` descend d’une page, `k` monte d’une page, et la ligne `▲  ▼  9–16 / 34` au-dessus des touches fait de même. Rien n’est omis.
  - Sur les pages, ce sur quoi l’on peut appuyer est en cyan : `►` lance quelque chose maintenant, `●` marque la valeur en usage, et `○` une autre qu’un appui choisit.
- `▾Opus 5.5 · ▾xhigh` sur la deuxième ligne : appuyez sur le modèle ou sur l’effort pour en choisir un autre dans un panneau sous l’en-tête. Le panneau lance `/model` ou `/effort` pour vous, si bien que Claude Code enregistre aussi le choix comme valeur par défaut des nouvelles sessions, comme quand vous les tapez. Tant qu’il n’a pas pris effet, la ligne l’affiche en attente (`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor` : appuyez dessus pour choisir l’advisor (Fable, Opus, Sonnet) ou le désactiver ; le panneau lance `/advisor` pour vous.
- `▾47%` sur la ligne du contexte : appuyez dessus pour compacter la conversation. Un panneau sous l’en-tête dit ce que lit le compactage et vous demande de confirmer (`► compacter maintenant`) ; le panneau lance alors `/compact` pour vous. Pendant que Claude travaille, il attend la fin du tour (`‖ en attente`), puis la ligne indique `compactage`. Là où le contexte a atteint le seuil du compactage, le `▾` pulse (voir [Compactage à partir d’un seuil](#compactage-à-partir-dun-seuil)).
- `agents  modèle : ▾auto   effort : ▾auto` : ce que reçoivent les nouveaux sous-agents, pour cette session seulement. Un modèle choisi ici s’applique même là où Claude en demande un autre (pas aux forks, aux exécutions reprises ni aux agents de workflow). Un effort choisi ici accompagne chaque requête des sous-agents qui démarrent ensuite ; les agents déjà au travail gardent le leur. Un `/resume` ramène le choix de la session.
- `▾Haiku 5.5 · low` sur la ligne d’un sous-agent en cours : appuyez sur le modèle pour faire passer cet agent à un autre dès sa prochaine requête (`auto` lui rend le sien). Un nouveau modèle relit le contexte de l’agent à son propre prix. Le reste de la ligne ouvre toujours la transcription de l’agent. L’effort d’un agent en cours ne peut pas être changé : Claude Code garde le niveau avec lequel son exécution a démarré.
- `✎` sur la ligne d’un agent : écrire un message à cet agent. Un panneau encadré s’ouvre au bas du panneau, avec l’effort avec lequel l’envoyer (`auto` garde celui de l’agent), et en dessous un champ de trois lignes qui défile (`↑` / `↓` s’y déplacent) ; `Entrée` envoie, `Maj+Entrée` commence une nouvelle ligne, `×` ferme. Un agent en cours le lit à sa prochaine requête ; un agent terminé reprend avec lui. Le journal note chaque message envoyé ; un message non remis garde le panneau ouvert et dit pourquoi. Ce que vous avez tapé est conservé tant que le panneau est fermé.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` est une exécution de workflow : une ligne pour toute l’exécution, avec son nom, son heure de départ (là où il y a de la place), le nombre d’agents qu’elle a lancés et où ils en sont, et sa durée. En dessous se trouvent les agents au travail, en attente ou en échec ; les terminés sont seulement comptés. Appuyez sur la ligne pour montrer tous ses agents, et de nouveau pour les replier (`f` montre ceux de toutes les exécutions). La description du script du workflow est sur la ligne du dessous. Le journal note quand une exécution démarre et comment elle se termine, pas chacun de ses agents. Les agents d’une exécution n’acceptent ni message ni changement de modèle : lors d’un test, un message envoyé à l’un d’eux n’a pas atteint le workflow mais a ensuite lancé une seconde exécution de cet agent.
- `+ n autres` au pied de l’arbre, là où le panneau ne peut pas contenir tous les agents : appuyez dessus pour parcourir tout l’arbre page par page, une ligne par agent, l’en-tête et les touches restant en place. `▲` et `▼` tournent la page (chaque page garde la dernière ligne de la précédente), `×` revient en arrière. Dès que tout tient de nouveau (un panneau plus haut, des agents qui terminent), le panneau revient de lui-même.
- `▾en` au bout de la ligne du haut est la langue du panneau. Appuyez dessus (un clic, ou `ctrl+x tab`, les flèches et `Entrée`) et choisissez-en une parmi 24 dans le panneau qui s’ouvre sous l’en-tête : English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. Le choix est conservé pour chaque session. Tant que vous n’avez pas choisi, le panneau suit le réglage `language` de Claude Code, puis la langue d’affichage du système, sinon l’anglais.

| Signe | Signification |
|---|---|
| `⠹` | en cours (le spinner est dessiné dans la couleur du modèle) |
| `✓` | terminé (vert) |
| `✗` | échec |
| `■` | arrêté (jaune) |
| `◌` | démarrage (dans la couleur du modèle) |
| `‖` | en attente |
| `○` | inactif (dans la couleur du modèle) |
| `◆` | appel de l’advisor (un outil côté serveur ; Claude décide quand l’appeler). Juste sous la ligne du contexte, le bloc de l’advisor montre son modèle, combien d’appels la session principale et les agents ont faits, le dernier appel (qui, il y a combien de temps, combien de temps il a duré) et la durée moyenne des appels |
| `◆2` | à côté d’un agent : il a interrogé l’advisor deux fois |
| `ctx` | part de la fenêtre de contexte en météo, l’échelle de token-weather : ☀ <25% jaune, ☁ <50% cyan, ☂ <75% bleu, ☇ <90% magenta, ↯ 90%+ rouge |
| `643.6k / 1M` | la ligne du contexte : tokens utilisés sur la fenêtre, comme les écrit la bande token-weather |
| `▾47%` | la part du contexte ; appuyez dessus pour compacter la conversation (lance `/compact` une fois que vous confirmez) ; il pulse là où compacter paie (le conseil du compactage) |
| `‖ en attente` / `compactage` | un compactage que vous avez demandé, qui attend la fin du tour, puis s’exécute ; un skill de la base de connaissances affiche `‖ en attente`, puis un spinner, de la même façon |
| `▲ +23.7k` / `▼` | comment le contexte a grossi ou diminué au dernier tour principal (un compactage le réduit) |
| `~` | la part du contexte est une estimation locale : juste après un démarrage, un `/resume`, un `/clear` ou un compactage, jusqu’à ce que la première réponse la mesure |
| `≈$` | estimation du coût côté client, pas la facture |
| `session` / `tout` | l’usage du forfait, une ligne par fenêtre (les 5 heures de la session ; celles de la semaine, qui compte l’usage de tous les modèles) : une barre et la part utilisée (vert, jaune dès 60%, rouge dès 90% ; les deux sont des options), puis quand elle se réinitialise, l’heure locale (un autre jour par son nom : `vendredi 18:12`) et dans combien de temps (`réinit. 16:24 · dans 2h12min`). Les panneaux étroits les nomment `5h` et `7j`. Les lignes apparaissent une fois qu’une réponse a rapporté les limites, et seulement avec un abonnement ; dès le début d’une session, les dernières connues s’affichent, marquées `~` (les fenêtres déjà réinitialisées omises), jusqu’à ce qu’une réponse les confirme. Un /resume ou un /clear les conserve : elles sont celles du compte, pas de la session |
| `▾en` | la langue du panneau ; appuyez dessus pour en choisir une parmi 24 |
| `▾Opus 5.5` / `▾xhigh` | le modèle et l’effort de la session ; appuyez pour les changer (lance `/model` / `/effort`) |
| `→ Sonnet` | un modèle ou un effort que le panneau a demandé, jusqu’à ce qu’il ait pris effet |
| `◆ ▾Fable 5.2` | l’advisor ; appuyez pour le changer ou le désactiver (lance `/advisor`) |
| `agents ▾auto` | ce que reçoivent les nouveaux sous-agents, cette session : leur modèle et leur effort |
| `▾Haiku 5.5` | sur la ligne d’un agent en cours : changer son modèle dès sa prochaine requête |
| `▾→Sonnet` | un changement pour un agent en cours, jusqu’à ce qu’une requête soit partie avec lui |
| `✎` | à côté du modèle d’un agent : lui envoyer un message (un agent terminé reprend) |
| `▣` | une exécution de workflow, ses agents en dessous, dans la couleur de ligne de l’arbre (rouge en cas d’échec) ; appuyez pour montrer tous ses agents |
| `× 6  4✓ 1⠹ 1✗` | les agents d’une exécution de workflow : combien elle en a lancé, puis combien sont terminés (vert), au travail (la couleur du modèle), en échec (rouge) ; en attente `‖` et arrêtés `■` en jaune |
| `▲  ▼  9–16 / 34  ×` | tout l’arbre page par page, après un appui sur `+ n autres` : tourner la page, quelles lignes s’affichent sur combien, retour |
| `▲  ▼  9–16 / 34` | une aide ou une page plus haute que le panneau ; `j` et `k` tournent aussi la page |
| `►` | sur une page : lance quelque chose maintenant (un skill, un son, une notification de test, un compactage) |
| `●` / `○` | sur une page : la valeur en usage / une autre, qu’un appui choisit |
| `▲` à côté de `t` | une des pages des optimisations demande un coup d’œil : la base de connaissances (une limite de taille dépassée, un verdict qui demande du travail, un compactage dont apprendre), le Régime de tokens (nouvelles propositions) ou le contexte (le conseil du compactage) |
| `↻3` à côté d’un agent | la même erreur est revenue 3 fois dans ses derniers appels (le signe de boucle du Régime de tokens ; il observe seulement) |
| `· high` | effort, à côté du modèle de la session et de chaque agent : low, med, high, xhigh, max (panneau étroit : lo, md, hi, xh, mx) |

## Options

Elles se règlent sur la page des options du panneau (`o`) ou depuis `/config` ; les deux les enregistrent de la même façon. Elles sont **globales** : Claude Code les garde dans vos réglages utilisateur (`~/.claude/settings.json`, sous `pluginConfigs`), pour chaque session et chaque projet. Une copie lancée avec `--plugin-dir` garde les siennes (`forge-agent-tree@inline`), à part de celles d’une copie installée.

| Option | Par défaut | |
|---|---|---|
| Ouvrir au démarrage | on | Ouvre le panneau au démarrage d’une session interactive |
| Forge HUD | on | Le look sci-fi ; désactivé : le look classique. Sur un thème clair ou ANSI, il garde les couleurs nommées de Claude Code et ne dessine pas de plaque |
| Mouvement | on | Le spinner pendant que Claude travaille ; une lumière qui court le long des barres de trois cellules ou plus, et un pouls le long de chaque ligne de l’arbre, au repos aussi. Le réglage de mouvement réduit de Claude Code le désactive aussi |
| Largeur | 56 | Colonnes que demande le panneau ancré ; une largeur tirée à la main l’emporte |
| Lignes du journal | 5 | Combien de lignes du journal le panneau montre (0 à 20 ; la vue étroite au plus une) ; 0 masque le journal |
| Limites : jaune dès | 60 | La part (%) à partir de laquelle la barre de la session ou de tous les modèles passe au jaune, et le voyant du HUD affiche ATTENTION |
| Limites : rouge dès | 90 | La part (%) à partir de laquelle elle passe au rouge, et le voyant affiche CRITIQUE ; au-dessus du jaune |
| Son | on | Tous les sons du panneau d’un coup ; chaque événement a son propre interrupteur sur la page des sons : agent terminé, échec d’agent, agent en attente, tour terminé, alerte rouge, compactage et mise sous tension sont activés, appel à l’advisor et agent déployé sont désactivés. macOS les joue lui-même, Windows par PowerShell, Linux par `paplay` ou `aplay` |
| Notifications | on | Toutes les notifications d’un coup, par le canal de notification de Claude Code (`/config`) ; chaque événement a son propre interrupteur sur la page des notifications, tous activés : agent en attente, échec, workflow terminé, tour terminé, alerte rouge ; et l’Intervalle qui s’y trouve, 10 secondes par défaut, est la fréquence maximale d’un même type. Le texte nomme l’agent, l’exécution de workflow ou le début de votre prompt. Sous Windows, où Claude Code n’a pas de canal dans le terminal, le mod l’affiche comme une notification Windows par PowerShell (voir [Notifications sous Windows](#notifications-sous-windows)) |
| Ligne au-dessus du prompt | on | Tant que le panneau est fermé, une ligne au-dessus du prompt se lit comme celle de token-weather, avec la barre de contexte propre au panneau là où token-weather dessine son graphique, et les agents au travail ensuite : `☁ Nuageux  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k dernier tour  ⠹ 2 en cours · 1 en attente`. Là où la ligne propre à token-weather est aussi présente, celle-ci ne garde que les agents au travail |
| Mise à jour auto | on | Une fois par jour, une copie installée depuis le marketplace cherche sur GitHub une version plus récente et l’installe (voir [Mises à jour](#mises-à-jour)) |
| Base de connaissances : contrôler avec | script | Comment le contrôle de la base de connaissances compte quand sa page le lance : `script` (Node ; exact, moins de tokens) ou `modèle` (sans Node ; plus de tokens, moins exact). `désactivé` n’affiche pas de chiffres en direct sur la page, seulement ceux du dernier rapport, et aucune automatisation (voir [Base de connaissances](#base-de-connaissances)) |
| Base de connaissances : automatisation | on | Recompte les chiffres de la page de la base de connaissances au démarrage, après un tour qui a modifié un fichier de la base de connaissances, et selon son minuteur ; un souci met un `▲` jaune à côté de `t`. Elle ne fait que lire des fichiers et ne coûte aucun token |
| Base de connaissances : minuteur | 10 | Avec l’automatisation activée, elle recompte aussi toutes les tant de minutes (0, 5, 10 ou 30), pour qu’une modification faite dans un autre éditeur s’affiche aussi |
| Base de connaissances : contrôle seul | off | Avec l’automatisation activée, sur un nouveau souci le mod lance de lui-même le contrôle rapide, une fois pour chaque état de la base de connaissances, quand Claude est inactif. Cela coûte des tokens |
| Base de connaissances : apprend seul après un compactage | off | Une fois la conversation compactée, le mod lance de lui-même l’apprentissage à la fin du tour, une fois par compactage. Cela coûte des tokens |
| Régime de tokens | on | Mesure ce que chaque requête porte et que ce projet n’utilise jamais, à partir des transcriptions locales du projet ; sans tokens (voir [Régime de tokens](#régime-de-tokens)) |
| Régime de tokens : signe de boucle | on | `↻n` à côté d’un agent quand la même erreur est revenue n fois dans ses 40 derniers appels ; il observe seulement |
| Régime de tokens : écarter des outils | on | Propose les outils et les serveurs MCP que le projet n’a jamais utilisés ; `► écarter` en retire un des sessions de ce projet, `↺ rétablir` le ramène. Désactivé : rien n’est proposé ni écarté |
| Compactage : seuil | 50 | À la fin d’un tour, à partir de cette part (%) de la fenêtre de contexte, le panneau dit que compacter paie : le `▾` de l’en-tête pulse, un son et un toast une fois. De 20 à 90 par pas de 5, ou désactivé ; jamais avant que le contexte ait grandi de 200k tokens au-dessus du dernier plancher (voir [Compactage à partir d’un seuil](#compactage-à-partir-dun-seuil)) |
| Compactage : tout seul | on | Au seuil, le mod lance lui-même `/compact` à la fin du tour, au lieu du conseil ; jamais pendant qu’un sous-agent ou une exécution de workflow travaille. Cela coûte un appel de résumé, et des détails sont perdus |
| Compactage : toast | on | Le toast du conseil, une fois par cycle ; aucun quand le mod compacte tout seul. Son son est sur la page des sons (`Compactage`) |

### Global ou cette session seulement

Ce que règle le panneau, et combien de temps cela dure :

| Conservé | Quoi | Où |
|---|---|---|
| **Global**, chaque session | les options ci-dessus | les réglages utilisateur de Claude Code (`pluginConfigs`) |
| | la langue du panneau (`▾en`) | le stockage propre du mod |
| | le modèle (`▾Opus 5.5`), l’effort (`▾xhigh`) et l’advisor (`◆ ▾Fable`) de la session | les réglages de Claude Code : le panneau lance `/model`, `/effort` et `/advisor`, qui les enregistrent comme valeurs par défaut des nouvelles sessions |
| | si les agents terminés (`f`) et le journal (`l`) s’affichent | le stockage propre du mod |
| | quand la dernière vérification de mise à jour a eu lieu (une fois par jour, voir [Mises à jour](#mises-à-jour)) | le stockage propre du mod |
| **Ce projet** | le mode d’apprentissage et les limites de taille de la base de connaissances | la politique du projet, `AI/README.md`, que la page de la base de connaissances modifie (avec une sauvegarde sous `AI/.kb/`) ; tous ceux qui travaillent sur le projet la partagent une fois qu’elle est commitée |
| | quel état de la base de connaissances le mod a contrôlé de lui-même (Base de connaissances : contrôle seul) | le stockage propre du mod, par dossier de projet |
| | la mesure du Régime de tokens, les outils que vous avez écartés ou gardés | le stockage propre du mod, par dossier de projet |
| **Cette session seulement** | le modèle et l’effort que reçoivent les nouveaux sous-agents (`agents  modèle : ▾auto   effort : ▾auto`) | le stockage propre du mod, par session : un `/resume` les ramène, une nouvelle session repart sur `auto` |
| | un sous-agent en cours passé à un autre modèle | cet agent, tant qu’il tourne |
| | l’effort envoyé avec un message à un sous-agent | les requêtes suivantes de cet agent |
| | les réglages du compactage, là où `Cette session` s’applique sur la page du contexte (par défaut) | l’enregistrement de la session : un `/resume` les ramène ; une nouvelle session démarre avec une copie des réglages globaux |
| | les exécutions de workflow ouvertes ou repliées, la vue affichée (arbre, une aide, une page) | jusqu’à la fin de la session |

## Mises à jour

Claude Code ne met à jour les plugins d’un marketplace que là où ce marketplace a la mise à jour automatique activée, et pour les marketplaces autres que les officiels elle est désactivée. Le mod vérifie donc lui-même :

- **Quand :** une fois par jour, au démarrage d’une session interactive ; il ne retarde jamais le démarrage.
- **Comment :**
  1. `claude plugin list --json` lui donne la version installée, et si elle vient d’un marketplace. Une copie lancée depuis un dossier (`--plugin-dir`) n’est jamais mise à jour.
  2. Une requête lit la version du `plugin.json` du dépôt sur GitHub.
  3. Seulement si celle-ci est plus élevée, il lance `claude plugin update forge-agent-tree@<marketplace>`.
- **Ensuite :** un avis dit que la nouvelle version est installée ; `/reload-plugins` ou un redémarrage la charge. Si la mise à jour échoue, l’avis donne la commande à lancer à la main, et cette version n’est pas réessayée.
- **Désactivation :** l’option Mise à jour auto (la page des options, ou `/config`), ou l’une de ces variables définie : `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **Confidentialité :** ce que la vérification envoie et à qui se trouve dans [PRIVACY.md](../PRIVACY.md).

La mise à jour automatique propre à Claude Code peut aussi être activée pour ce marketplace : `/plugin` → Marketplaces → `forge-agent-tree` → activer la mise à jour automatique.

## Base de connaissances

Claude Code charge le fichier d’instructions d’un projet (`CLAUDE.md`, et ce qu’il importe) dans chaque session et chaque agent qu’il lance. Le mod apporte quatre skills qui gardent ce fichier court et à jour :

- **`forge-kb-init`** met en place un petit cœur (`AGENTS.md`) avec une carte de fichiers thèmes, qu’une tâche ne lit que quand elle en a besoin, une politique et une règle d’apprentissage. Il pose quelques questions, propose les fichiers, et ne les écrit qu’après votre approbation. Il n’écrase jamais rien.
- **`forge-kb-check`** contrôle la taille, les répétitions, le texte périmé, les contradictions et les références mortes, et dit s’il faut laisser tel quel, ranger ou découper. Il ne fait que lire.
- **`forge-kb-learn`** retient ce qu’une session a appris, selon un critère strict et avec des preuves. Il écrit de lui-même et le consigne, ou propose d’abord, selon la politique du projet.
- **`forge-kb-optimize`** découpe le cœur là où c’est rentable : il estime d’abord, à partir des tâches récentes du projet, ce qui quitte le cœur face à ce que les tâches reliraient, et ne déplace le texte mot pour mot que là où le bilan est rentable. Il découpe aussi les fichiers thèmes qui dépassent leur limite de taille, sur un seul niveau et par sections, range ce que le contrôle a trouvé, et, sur demande, parcourt chaque ligne. Il n’écrit qu’après votre approbation, avec une sauvegarde.

Appuyez sur `t`, puis `Base de connaissances`. La page montre ce que chaque session charge, le verdict du dernier contrôle et ce qui a changé depuis, avec un bouton pour chaque skill, ainsi que le mode d’apprentissage et les limites de taille de la politique. Tant que la base de connaissances n’est pas mise en place, un bloc `Premiers pas` à sa place numérote les étapes et marque celle à franchir. Une exécution est un tour ordinaire de votre session et coûte des tokens. Rien ne tourne de soi-même, sauf si vous activez l’une de deux options.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="588" alt="Vidéo : la base de connaissances, 1 minute 19 secondes"></a></p>

**La base de connaissances** (1:19). Init pose des questions et propose, un contrôle rend son verdict, le travail l’enrichit, et l’optimiseur prévoit un découpage.

Tout à son sujet, de la première mise en place aux verdicts, se trouve dans [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.fr.md).

## Régime de tokens

Chaque requête porte les outils de la session, la liste des outils qu’elle peut charger à la demande, les instructions des serveurs MCP et la liste des skills, que le travail s’en serve ou non. Le Régime de tokens mesure, à partir des propres sessions du projet sur votre machine, ce que chaque requête porte et que le projet n’utilise jamais, en tokens par requête et en coût hebdomadaire.

- **Les outils et les serveurs MCP** qu’aucune session n’a utilisés sur au moins 10 sessions en deux semaines sont proposés : `► écarter` en retire un des sessions de ce projet, `✕ garder` arrête la proposition, `↺ rétablir` en ramène un. Une conversation en cours garde ses outils jusqu’à son prochain compactage, si bien que son cache tient.
- **Le signe de boucle :** `↻3` à côté d’un agent quand la même erreur est revenue trois fois dans ses derniers appels. Il observe seulement.
- **Aucun appel de modèle, aucun token, aucun fichier écrit.** La surface de travail, vos propres outils et le web ne sont jamais proposés.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="588" alt="Vidéo : le régime de tokens, 1 minute 34 secondes"></a></p>

**Le Régime de tokens** (1:34). Ce que porte chaque requête et que le projet n’utilise jamais : écarté d’un appui, et rétabli aussi facilement.

Appuyez sur `t`, puis `Régime de tokens`. Tout à son sujet se trouve dans [TOKEN_DIET.md](TOKEN_DIET.fr.md).

## Compactage à partir d’un seuil

Chaque requête lit toute la conversation depuis le cache de prompt. Sur une fenêtre de 1M, une conversation peut grossir jusqu’à des centaines de milliers de tokens avant que Claude Code ne la compacte de lui-même (près de la limite de la fenêtre, ou après environ une heure d’inactivité), et chaque requête paie pour la totalité. Un compactage laisse un résumé à la place, si bien que les requêtes suivantes portent moins.

- **Tout seul par défaut :** à la fin d’un tour, là où le contexte a atteint le seuil (50% par défaut), le mod lance lui-même `/compact`, sans son ni toast ; le journal le note.
- **Un conseil, avec un interrupteur :** avec `Tout seul` désactivé, le `▾` de l’en-tête pulse à la place, la page du contexte dit ce que compacter maintenant économise par requête, et un son et un toast arrivent une fois. C’est vous qui décidez : la ligne `Contexte` de la page compacte après une confirmation.
- **Seulement là où cela paie :** jamais avant que le contexte ait grandi de 200k tokens au-dessus du dernier plancher (ce que portait une requête juste après le dernier compactage), jamais au-dessus de 90% (celui de Claude Code passe en premier), pas pendant qu’un sous-agent ou une exécution de workflow travaille, et pas dans les 10 minutes qui suivent le dernier compactage. Sur une fenêtre de 200k, cela n’arrive presque jamais, et le compactage propre de Claude Code y suffit.
- **Global ou cette session :** les réglages sont ceux propres à cette session (par défaut), ou les options globales (`/config`). Une session démarre avec les deux identiques et les garde à travers un `/resume`. Un changement fait sur la page reste dans cette session ; pour les changer pour les nouvelles sessions, choisissez d’abord `Global`, ou réglez-les dans `/config`.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="588" alt="Vidéo : la page du contexte, 1 minute 4 secondes"></a></p>

**La page du contexte** (1:04). Où en est la conversation, un compactage au seuil à la fin d’un tour, ou seulement un conseil.

Un compactage coûte un appel de résumé, et des détails sont perdus : Claude peut relire des fichiers. Appuyez sur `t`, puis `Contexte`. Tout à son sujet se trouve dans [CONTEXT.md](CONTEXT.fr.md) ; comment nous l’avons chiffré sur de vraies transcriptions, dans [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.fr.md#compactage-à-partir-dun-seuil).

## Optimisation des tokens

Nous travaillons sur des moyens de dépenser moins de tokens sans dégrader les réponses.

- **L’optimisation de la base de connaissances** garde petit ce que chaque session charge : un cœur, et des fichiers thèmes lus seulement quand une tâche en a besoin. La mise en place, le contrôle, l’apprentissage et l’optimiseur sont livrés avec le mod (voir [Base de connaissances](#base-de-connaissances)) ; la méthode marche aussi à la main.
- **Le Régime de tokens** mesure ce que chaque requête porte et qu’un projet n’utilise jamais, et écarte les outils inutilisés d’un appui (voir [Régime de tokens](#régime-de-tokens)).
- **Le compactage à partir d’un seuil** compacte la conversation dès que compacter paie (activé par défaut), ou, avec cet interrupteur désactivé, dit quand cela paie (voir [Compactage à partir d’un seuil](#compactage-à-partir-dun-seuil)).
- **Les conseils de délégation** en sont encore au stade de la recherche. Quand une tâche peut être découpée, le modèle en confierait des parties à des sous-agents, chacun sur un modèle et un niveau d’effort adaptés à la partie.

Nous le documentons ouvertement : la méthode, les mesures, les coûts et les erreurs se trouvent dans [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.fr.md).

## Développement

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

Fichiers :
- `hooks/register.tsx` : les hooks.
- `hooks/model.ts` : les changements d’état, en fonctions pures.
- `hooks/layout.ts` : le panneau en lignes dimensionnées selon ses colonnes et ses lignes.
- `hooks/format.ts` : noms, nombres et largeurs ; les durées dans la langue du panneau.
- `hooks/words.ts` et `hooks/langs-*.ts` : les mots du panneau dans chacune de ses 24 langues.
- `hooks/update.ts` : la vérification quotidienne de mise à jour, en décisions pures.
- `hooks/kb/` : les décisions de la base de connaissances en fonctions pures, partagées par les scripts des skills et le panneau.
- `scripts/` : l’entrée Node des skills (Node 22.18 ou plus récent) ; elle ne fait que lire et écrire des fichiers.
- `skills/forge-kb-*/` : les skills de la base de connaissances.
- `types/index.d.ts` : le contrat de `$.state`.

## Mots-clés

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

## Soutenir le projet

**Agent Tree // Forge** est développé et maintenu de manière indépendante et fourni gratuitement.

Si ce plugin vous fait gagner du temps de développement, aide votre activité ou facilite votre travail quotidien, pensez à donner une ⭐ au dépôt sur GitHub.

- ⭐ [Mettre une étoile au dépôt](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 Partager vos retours et vos expériences
- 🐛 [Signaler des bugs et suggérer des améliorations](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 Recommander le plugin à d’autres développeurs
- ☕ Envisager de parrainer la suite de son développement

Une simple étoile GitHub est une façon qui compte de dire merci.

**L’open source est libre d’usage, mais il n’est pas gratuit à créer et à maintenir.**

---

## Licence

Apache-2.0
