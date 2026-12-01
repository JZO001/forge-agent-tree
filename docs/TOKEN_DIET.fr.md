# Régime de tokens

> **Nouveau dans la 0.2.0.** Une page du panneau qui mesure ce que chaque requête d’un projet porte sans s’en servir, propose d’écarter les outils que le projet n’utilise jamais, et signale un agent qui retombe sans cesse sur la même erreur. Elle ne lit que des fichiers de votre machine, n’appelle aucun modèle et ne coûte aucun token. Elle ne change quelque chose que lorsque vous appuyez sur un bouton de sa page. Les parties qui ne sont pas encore construites sont listées sous [Ce qui manque encore](#ce-qui-manque-encore).

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="560" alt="Vidéo : le régime de tokens, 1 minute 34 secondes"></a><br>Une vidéo de 1:34, commentée en anglais.</p>

Chaque requête qu’envoie Claude Code porte plus que votre conversation : les descriptions de ses outils, la liste des outils qu’il peut charger à la demande, les instructions des serveurs MCP, la liste des skills. Presque tout cela est là au cas où. Dans un projet donné, une bonne part ne sert jamais.

Le Régime de tokens regarde ce que les sessions d’un projet ont réellement utilisé, le compare à ce que chaque requête porte, et montre la différence, en tokens par requête et en coût hebdomadaire. Là où les preuves sont solides, il propose d’écarter un outil ou un serveur MCP des sessions de ce projet.

La façon dont nous l’avons mesuré, et les autres moyens d’économiser des tokens que nous avons essayés, se trouvent dans [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.fr.md#régime-de-tokens).

## Sommaire

- [Où vont les tokens](#où-vont-les-tokens)
- [Premiers pas](#premiers-pas)
- [Outils](#outils)
  - [La mesure](#la-mesure)
  - [Quand un outil est proposé](#quand-un-outil-est-proposé)
  - [Écarter, garder, rétablir](#écarter-garder-rétablir)
  - [Si un outil écarté s’avère nécessaire](#si-un-outil-écarté-savère-nécessaire)
- [Le signe de boucle](#le-signe-de-boucle)
- [Les réglages](#les-réglages)
- [Avantages et inconvénients](#avantages-et-inconvénients)
- [La page du panneau](#la-page-du-panneau)
- [Preuves des règles](#preuves-des-règles)
- [Sécurité](#sécurité)
- [Coût et données](#coût-et-données)
- [Un exemple](#un-exemple)
- [Ce qui manque encore](#ce-qui-manque-encore)

## Où vont les tokens

- **Chaque requête porte les outils de la session.** La description d’un outil intégré, ou, pour un outil chargé à la demande, une ligne dans la liste de ces outils ; de même pour les outils de chaque serveur MCP ; les instructions des serveurs MCP ; la liste des skills ; les descriptions des agents personnalisés.
- **Le cache de prompt rend cela bon marché, pas gratuit.** Après la première requête d’une session, ces parties sont lues dans le cache à une fraction du prix d’entrée. Elles sont tout de même payées à chaque requête, et réécrites dans le cache chaque fois qu’une session ou un agent démarre, ou que le cache expire. Chaque sous-agent en porte sa propre copie.
- **Le panneau ne touche jamais aux outils d’une conversation en cours.** Changer les outils au milieu d’une conversation briserait son cache, ce qui coûte plus que cela n’économise. Un outil écarté part dès la session suivante, ou dès le prochain compactage de la conversation, quand le cache est de toute façon reconstruit.
- **Une seconde source, plus petite, est un tour bloqué :** un agent qui relance sans cesse la même commande en échec. Le panneau le signale, pour que vous puissiez intervenir. Il ne fait rien de lui-même.

## Premiers pas

1. Ouvrez la page des optimisations du panneau avec `t`. Sa ligne **Régime de tokens** montre la part inutilisée, par exemple `~2.4k inutilisés par requête ▸`.
2. Appuyez sur la ligne pour ouvrir sa page. Elle mesure de nouveau en s’ouvrant ; la première mesure prend quelques secondes.
3. C’est tout. La page mesure une fois par jour d’elle-même, un peu après un démarrage interactif, et dit quand quelque chose mérite un coup d’œil : un `▲ 2 nouvelles` jaune sur la ligne, et un `▲` à côté de `t` sur l’arbre.

Un nouveau projet affiche `pas encore assez de sessions : 1 sur 3` jusqu’à ce que trois sessions interactives soient enregistrées, et il ne propose rien tant que les preuves ci-dessous ne sont pas là.

## Outils

### La mesure

- **Ce que la session charge** vient de Claude Code lui-même : la liste des outils de la session et sa ventilation du contexte, toutes deux lues en local, sans requête à l’API.
- **Ce que le projet a utilisé** vient des propres transcriptions de Claude Code pour ce projet, sur cette machine : quels outils ont tourné, dans la conversation principale et dans chaque sous-agent, quels skills ont été lancés, quels types d’agents.
- **Inutilisé** est ce que la session charge et qu’aucune des 30 sessions interactives les plus récentes n’a utilisé. La page l’affiche par groupe, les outils et les serveurs MCP un par un, les plus lourds d’abord :
  - **outils intégrés** et **serveurs MCP** (un serveur ne compte que si aucun de ses outils n’a tourné) : ceux-ci peuvent être écartés ;
  - **instructions MCP**, **skills** et **types d’agents** : mesurés seulement, pour l’instant.
- **Le coût hebdomadaire** est la part inutilisée multipliée par les requêtes de la conversation principale des sept derniers jours, au prix de lecture du cache, plus une écriture du cache par session. Il ne compte que la conversation principale, c’est donc une borne inférieure, et la page le dit (`≥ $1.20 par semaine · estimation`).
- Une taille que Claude Code ne détaille pas est estimée d’après le nom de l’outil et marquée `~`.

### Quand un outil est proposé

Un outil n’est proposé à l’écartement que sur des preuves solides :

- **depuis sa dernière utilisation, au moins 10 sessions interactives sur au moins 14 jours** s’en sont passées ;
- un outil rare mais coûteux à regretter demande le triple (`NotebookEdit` : 30 sessions sur 42 jours) ;
- un serveur MCP est proposé en entier, et seulement quand aucun de ses outils n’a tourné.

La page garde un petit registre de chaque session lue et du dernier jour d’utilisation de chaque outil, pendant 60 jours. Les preuves peuvent donc couvrir plus de jours que les 30 sessions qu’elle mesure, et aucune transcription n’est lue deux fois. Sur une installation neuve, la première proposition arrive quand 14 jours d’historique se sont accumulés.

**Jamais proposés**, quelles que soient les preuves : la surface de travail (`Bash`, `PowerShell`, `Read`, `Edit`, `MultiEdit`, `Write`, `Grep`, `Glob`, `NotebookRead`), vos propres outils (`AskUserQuestion`, le mode plan, la liste de tâches, `Agent`, `Skill`, `ToolSearch`, `Monitor`, `SendMessage`, `ListAgents`) et le web (`WebFetch`, `WebSearch`). Un outil absent de cette liste rendrait aussitôt une session moins bonne.

### Écarter, garder, rétablir

Sous chaque proposition :

- **`► écarter`** retire l’outil, ou tous les outils du serveur MCP, des sessions de ce projet. C’est conservé pour le projet dans le stockage propre du panneau ; aucun fichier n’est écrit, rien ne change dans git.
- **`✕ garder`** le garde, et la page ne le propose plus jamais. Son `► écarter` reste, au cas où vous changeriez d’avis.
- **`► tout écarter`**, à côté du nom d’un groupe, écarte toutes les propositions du groupe d’un coup.

Ce qui est écarté s’affiche sous **Écartés**, avec ce que cela économise par requête, et un **`↺ rétablir`** sous chacun ; **`↺ tout rétablir`** à côté de ce titre les rétablit tous. Une fois rétabli, un outil revient et est gardé à partir de là.

**Quand cela prend effet :** la liste des outils de la session change aussitôt, un interrupteur de la page aussi. Une conversation en cours garde les outils qu’elle a déjà déclarés jusqu’à son prochain compactage, si bien que son cache tient ; un outil qu’elle n’a fait que lister quitte la liste avec une courte note au modèle. Une nouvelle session démarre sans eux.

### Si un outil écarté s’avère nécessaire

La session ne le propose plus, et un appel est refusé avec une raison. Ouvrez la page et appuyez sur `↺ rétablir` : la session suivante l’a de nouveau. Désactiver **Écarter des outils**, ou tout le Régime de tokens, rétablit tous les outils d’un coup. Il en va de même quand on désactive le mod ou qu’on le retire : ce qu’il a écarté ne vit que tant qu’il tourne.

## Le signe de boucle

- **Ce qu’il compte :** les 40 derniers appels d’outils de chaque agent, ceux de la conversation principale aussi. Une erreur est un appel qui s’est terminé en erreur, repéré par sa première ligne parlante, avec les chemins, les nombres et les adresses masqués, pour que la même erreur soit reconnue.
- **Ce qui n’est pas une erreur :** une permission que vous avez refusée, une interruption (Échap), et une recherche qui n’a rien trouvé (`grep`, `rg`, `findstr`, `diff`, `test` sans sortie).
- **`↻3`**, en jaune, à côté du nom d’un agent : la même erreur est revenue trois fois dans ses derniers appels. La ligne sous le nom le dit en mots : `même erreur 3×`.
- **`semble bloqué`** : une lecture plus stricte, quand la fenêtre est longue, que beaucoup de fichiers sont modifiés encore et encore, que les erreurs sont fréquentes, et qu’une bonne part d’entre elles se répète.
- Le signe de la conversation principale repart de zéro à votre prompt suivant.
- **Il observe seulement.** Il n’arrête jamais un tour ni un agent, et il n’envoie aucun message. C’est un signe pour que vous regardiez la transcription de l’agent et interveniez.

## Les réglages

Les trois sont activés par défaut, et les trois se trouvent en haut de la page du Régime de tokens, et dans `/config`.

| Réglage | Par défaut | Ce qu’il fait |
|---|---|---|
| Régime de tokens (`tokenDiet`) | on | Toute la page : la mesure, les propositions, le signe de boucle. Désactivé : rien n’est lu ni mesuré. |
| Signe de boucle (`dietLoops`) | on | Le `↻` à côté d’un agent. |
| Écarter des outils (`dietTools`) | on | Les propositions et leurs boutons, et ce qui est écarté. Désactivé : rien n’est proposé ni écarté, et ce qui était écarté revient. |

- **Désactivez le signe de boucle** quand votre travail répète exprès une commande en échec, comme une longue session de débogage qui relance sans cesse le même test.
- **Désactivez Écarter des outils** quand votre organisation gère les outils de la session, ou quand vous préférez ne pas les changer du tout. La mesure reste.
- **Désactivez le Régime de tokens** quand vous ne voulez pas du tout que le panneau lise vos transcriptions.

## Avantages et inconvénients

| Ce que vous gagnez | Ce que cela peut coûter |
|---|---|
| Moins de tokens à chaque requête, et dans chaque sous-agent, pour des outils qu’un projet n’utilise jamais | Un outil écarté qu’une tâche ultérieure aurait utilisé : la session refuse son appel jusqu’à ce que vous le rétablissiez |
| Un chiffre pour ce que la session porte, par groupe, tiré de votre propre travail | Les transcriptions sont lues sur votre machine (les noms et les nombres sont conservés, jamais le texte du travail) |
| Un signe quand un agent se heurte sans cesse au même mur | Un signe là où vous répétez une erreur exprès (désactivez-le) |
| Aucun appel de modèle, aucun token, rien de changé sans un appui | Une première proposition seulement après deux semaines d’historique |

## La page du panneau

<p align="center"><img src="hud-diet.gif" width="440" alt="Le Régime de tokens dans le Forge HUD : quatre nouvelles propositions sur la page des optimisations, puis sa page ; un serveur et un outil sont écartés, et l’outil est rétabli"></p>

- **La ligne de la page des optimisations :** `Régime de tokens   ~2.4k inutilisés par requête ▸` ; pendant la mesure, un spinner ; `▲ 2 nouvelles` en jaune pour les propositions que vous n’avez pas encore vues, et son `▸` pulse quand rien d’autre sur la page ne le fait.
- **La page du Régime de tokens**, du haut vers le bas :
  - les trois interrupteurs, chacun avec une ligne à son sujet ;
  - **Outils :** `Inutilisé ici` en tokens par requête, l’estimation hebdomadaire, les groupes avec les outils et les serveurs un par un, chaque proposition avec `► écarter   ✕ garder`, une proposition gardée avec `gardé`, et `► tout écarter` à côté d’un groupe qui a des propositions ;
  - **Écartés**, avec `↺ tout rétablir` à côté et `↺ rétablir` sous chacun ;
  - **Mesuré sur :** les sessions et les jours sur lesquels elle repose, et quand elle a mesuré ;
  - une note.
- **Sur l’arbre :** `↻n` à côté d’un agent, et un `▲` à côté de `t` tant que de nouvelles propositions attendent.
- **`h` sur la page** ouvre son aide, qui explique chaque ligne, chaque signe et chaque bouton.

## Preuves des règles

L’apprentissage de la base de connaissances peut désormais donner à une règle sur une commande ou sur l’environnement un **détecteur**, et le contrôle de la base de connaissances compte combien de fois de telles règles sont apparues, ont tenu, ou ont été contredites dans vos sessions. Une règle que les sessions ont récemment contredite est marquée d’un `▲` sur la page de la base de connaissances. Cela fait partie des outils de la base de connaissances : voir [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.fr.md#preuves-des-règles).

## Sécurité

Ce que le Régime de tokens ne fait jamais :

- **appeler un modèle** ni dépenser un token ;
- **changer quoi que ce soit sans un appui :** il n’écarte jamais un outil de lui-même ;
- **toucher aux outils d’une conversation en cours**, ce qui briserait son cache ;
- **écrire un fichier pour les outils**, ni toucher à vos propres règles de permission, ni à git ;
- **arrêter un tour ou un agent**, ni envoyer un message à l’un d’eux ;
- **écarter la surface de travail, vos propres outils ou le web.**

## Coût et données

- **C’est gratuit.** Il n’appelle aucun modèle.
- **Ce qu’il lit :** les transcriptions de Claude Code du projet où vous êtes, sous `~/.claude/projects/` (ou `CLAUDE_CONFIG_DIR`), seulement la partie nouvelle de chacune depuis sa dernière lecture ; la liste des outils de la session et sa ventilation du contexte, toutes deux locales.
- **Ce qu’il conserve,** dans le stockage propre du panneau sur cette machine (`~/.claude/plugins/store/`) : pour chacune des 30 sessions les plus récentes, les noms des outils, des skills et des types d’agents qu’elle a utilisés et ses requêtes par jour ; le registre des 60 derniers jours (le jour de chaque session, le dernier jour d’utilisation de chaque outil) ; la dernière mesure ; ce que vous avez écarté, gardé et vu. Jamais le texte de votre travail.
- **Rien ne quitte votre machine.**
- **Pour le retirer :** désactivez le Régime de tokens ; ce qu’il conserve est supprimé avec le stockage du mod.

## Un exemple

Sur la machine où il a été construit, un projet a donné cette mesure à son premier lancement réel :

- inutilisé, par requête : **~15.6k tokens** : 21 outils intégrés (~3.6k), 15 serveurs MCP (~2.1k), les instructions de 5 serveurs MCP (~2.2k), 46 skills (~7.7k) ;
- un coût hebdomadaire, au prix de lecture du cache, de la seule conversation principale : **au moins $13** ;
- la mesure a lu 362 MB de transcriptions en environ deux secondes.

Ce sont les chiffres d’une seule machine, donnés à titre d’exemple : les vôtres dépendent des outils, des serveurs MCP et des skills que vous avez installés, et de votre façon de travailler. Les mesures qui sous-tendent le Régime de tokens se trouvent dans [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.fr.md#régime-de-tokens).

## Ce qui manque encore

- **Écarter des skills, des instructions MCP ou des types d’agents :** mesurés seulement.
- **Un son ou une notification pour le signe de boucle**, et un message prêt à envoyer à un agent bloqué : le rejeu de nos propres sessions a trouvé trop peu de tours bloqués pour les justifier, seul le signe a donc été construit.
- **Les faits d’environnement appris des erreurs** (par exemple, un programme absent et la forme qui marche) : prévus, mais trop rares dans nos propres sessions pour être construits pour l’instant.
- **Un mode automatique** qui écarte un outil sans un appui : non prévu.
