# Base de connaissances

> **Nouveau dans la 0.2.0.** Quatre skills et une page du panneau mettent en place, contrôlent, font grandir et optimisent les instructions que Claude Code charge dans chaque session d’un projet. Ils ne tournent que lorsque vous les lancez, ou lorsque vous activez l’une de deux options désactivées par défaut. Les parties qui ne sont pas encore construites sont listées sous [Ce qui manque encore](#ce-qui-manque-encore).

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="560" alt="Vidéo : la base de connaissances, 1 minute 19 secondes"></a><br>Une vidéo de 1:19, commentée en anglais.</p>

Claude Code charge le fichier d’instructions d’un projet dans chaque session. C’est `CLAUDE.md`, avec chaque fichier qu’il importe. Chaque sous-agent généraliste et chaque agent de workflow le charge de nouveau. Un tel fichier tend à grossir jusqu’à ce que sa plus grande part concerne d’autres tâches que celle en cours.

Une base de connaissances le garde court. Elle a deux parties :
- un **cœur** dont chaque tâche a besoin ;
- des **fichiers thèmes** qu’une tâche ne lit que lorsqu’elle en a besoin.

Le cœur contient une **carte**, qui nomme les tâches devant lire chaque fichier thème.

La méthode qui la sous-tend, les mesures et ce qu’elles coûtent se trouvent dans [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.fr.md#optimisation-de-la-base-de-connaissances).

## Sommaire

- [L’organisation](#lorganisation)
- [Pourquoi garder le cœur court](#pourquoi-garder-le-cœur-court)
- [Premiers pas](#premiers-pas)
- [Les skills](#les-skills)
  - [forge-kb-init : la mettre en place](#forge-kb-init--la-mettre-en-place)
  - [forge-kb-check : est-elle en forme ?](#forge-kb-check--est-elle-en-forme-)
  - [forge-kb-learn : la faire grandir](#forge-kb-learn--la-faire-grandir)
  - [forge-kb-optimize : la découper là où c’est rentable, la ranger](#forge-kb-optimize--la-découper-là-où-cest-rentable-la-ranger)
- [Preuves des règles](#preuves-des-règles)
- [Les deux réglages de la politique](#les-deux-réglages-de-la-politique)
- [La page du panneau](#la-page-du-panneau)
- [Sécurité](#sécurité)
- [Prérequis](#prérequis)
- [Coût et données](#coût-et-données)
- [Ce qui manque encore](#ce-qui-manque-encore)

## L’organisation

```text
CLAUDE.md          imports AGENTS.md, nothing else
AGENTS.md          the core, loaded into every session:
                     what the project is; the map of topic files and their triggers;
                     "Always", one-line rules every task keeps; the rules for keeping
                     the knowledge base and for learning; the way of working; what
                     will not be built; a minimal project map
AI/
  README.md        the policy: what is worth writing down, where it goes, the form
                   of an entry, the learning mode and the size limits
  <topic>.md       one topic a file, read when a task matches its trigger
  .kb/             the tools' working folder: backups, reports, state, the learning log
```

- **Le cœur est `AGENTS.md`**, et `CLAUDE.md` ne fait que l’importer, parce que d’autres outils de codage lisent aussi `AGENTS.md`.
- **La carte est ce qui fait que cela marche.** Chaque ligne nomme un fichier thème et les tâches qui doivent le lire d’abord, par exemple « toucher au flux de paiement, ou à un remboursement ». Nommez les tâches et le thème, pas seulement les fichiers : dans nos tests, un déclencheur qui ne nommait que des fichiers ne s’est pas déclenché pour une tâche qui portait sur son thème.
- **« Always »** (Toujours) contient quelques règles d’une ligne que chaque tâche doit respecter, chacune renvoyant au fichier qui détaille. Une règle coûteuse à enfreindre et transversale aux thèmes a sa place ici. Une telle ligne a fonctionné même quand le fichier thème n’était pas ouvert.
- **Partagez-la.** Commitez `CLAUDE.md`, `AGENTS.md` et `AI/`, pour que tous ceux qui travaillent sur le projet reçoivent les mêmes instructions. Seul `AI/.kb/` reste hors du contrôle de version. C’est ce que met en place l’init, sauf demande contraire.

## Pourquoi garder le cœur court

- **Chaque ligne du cœur est payée encore et encore.**
  - Quand une session ou un agent démarre, ou que le cache de prompt a expiré, le cœur est écrit dans le cache. Claude Code utilise la durée de vie de cache d’une heure, et y écrire coûte deux fois le prix d’entrée.
  - À chaque autre requête, le cœur est lu dans le cache à une petite fraction du prix d’entrée.
- **Le gain est le plus grand là où beaucoup de contextes démarrent à froid :** sous-agents, agents de workflow, exécutions sans interface, cache expiré. Dans une longue conversation, le cœur est lu dans le cache, ce qui est bon marché, et l’économie y est donc faible. Chaque session gagne tout de même de la place dans son contexte.
- **Lire des fichiers thèmes coûte aussi.** Un fichier thème qu’une tâche lit reste dans son contexte, et la lecture peut demander des tours en plus. Un découpage ne rapporte que si les déclencheurs sont précis. Si chaque tâche lit chaque fichier thème, rien n’est économisé.
- **Aucune promesse.**
  - Nous ne promettons pas de meilleures réponses.
  - Avec un abonnement, nous ne pouvons pas dire de combien plus lentement s’épuisent les limites d’usage.

## Premiers pas

1. **Installez le mod** (voir le [README](README.fr.md#installation)). Les skills viennent avec.
2. **Ouvrez la page.** Dans le dossier du projet, ouvrez le panneau et appuyez sur `t` (la page des optimisations). Tant que la base de connaissances n’est pas mise en place, sa ligne dit `non configurée · ← commencez ici ▸`. Appuyez dessus.
   - Ou tapez `/forge-agent-tree:forge-kb-init` : Claude Code liste les skills sous le nom du plugin.
3. **Suivez le bloc `Premiers pas`.** Il numérote les étapes et marque celle à franchir : l’étape pulse, et une indication à côté le dit (`← commencez ici`). Contrôler, Apprendre et Optimiser s’ouvrent quand Init a écrit le cadre : un cœur avec une politique. Un cœur sans la règle d’apprentissage compte aussi ; la page dit alors que Claude n’apprend que sur demande.
4. **Appuyez sur `► Init`.**
   - Il examine le projet et pose quelques questions en un seul message. Chaque question peut être passée, et « les valeurs par défaut » est une réponse aussi.
   - Puis il propose les fichiers : leur arborescence, le rôle et le déclencheur de chaque fichier, et un brouillon du cœur. Il n’écrit encore rien.
5. **Approuvez.** Lisez la proposition, puis appuyez sur `► écrire` (il pulse, `← quand Claude aura proposé`), ou relancez le skill avec `write`.
   - `► écrire` apparaît dès que le tour d’init se termine, après ses questions aussi : la page ne sait pas distinguer des questions d’une proposition. Appuyez dessus une fois que Claude a proposé les fichiers.
   - Si un `write` n’a rien écrit, `► écrire` revient une fois, au cas où Claude aurait proposé à la place. Un second `write` qui n’écrit rien signifie qu’il n’y avait rien à écrire, et il ne revient pas.
   - Pourquoi un second appui : les permissions d’un skill ne durent que le temps du tour où il a été lancé.
   - Un simple « oui » marche aussi, mais Claude Code vous demande alors la permission avant chaque écriture.
6. **À partir de là**, toute la page s’affiche :
   - `► rapide` pulse, avec `← ensuite : un premier verdict`, jusqu’au premier contrôle. Il contrôle la base de connaissances et rend un verdict ;
   - l’apprentissage la tient à jour (voir [plus bas](#forge-kb-learn--la-faire-grandir)).

## Les skills

Chaque skill s’exécute comme un tour ordinaire de votre session, sur son modèle, comme si vous l’aviez tapé. Les boutons du panneau le tapent pour vous. Pendant que Claude est occupé, Claude Code met l’exécution en file jusqu’à la fin du tour.

### forge-kb-init : la mettre en place

`/forge-agent-tree:forge-kb-init [write | answers or wishes]`

Ce qu’une base de connaissances apporte n’est pas un résumé du code : le code se décrit lui-même, et une copie s’en écarte. L’init écrit trois choses :
1. **Le cadre :**
   - le cœur avec sa carte, les règles pour le garder et la règle d’apprentissage ;
   - un `CLAUDE.md` qui ne fait qu’importer le cœur ;
   - la politique ;
   - des fichiers thèmes pour les domaines du projet.
2. **Ce que seules les personnes savent :** à quoi sert le projet, les décisions et leurs raisons, et ce qu’il ne faut pas faire. Cela vient de vos réponses, jamais de suppositions.
3. **Une carte minimale du projet :** seulement ce qui est long à découvrir. C’est-à-dire comment compiler, tester et lancer le projet, ses points d’entrée, et un court tableau des dossiers du haut.

**Les étapes :**
1. **Un examen.** Il lit ce que Claude Code charge, les fichiers thèmes, la politique, les fichiers d’instructions d’autres outils, les manifestes, la CI, les documents et les dossiers, et la taille et l’âge de l’historique.
2. **Un entretien**, chaque question pouvant être passée :
   - à quoi sert le projet, et pour qui ;
   - la langue dans laquelle vous parler (par défaut, celle dans laquelle vous écrivez), et la langue de la base de connaissances (par défaut, l’anglais) ;
   - les décisions prises jusqu’ici, ce qu’il ne faut pas faire, et ce qui ne sera pas construit ;
   - la façon de travailler ;
   - les conventions que le code ne montre pas ;
   - s’il faut garder la base de connaissances hors du contrôle de version (par défaut, non) ;
   - le mode d’apprentissage (par défaut, il écrit seul).
3. **Une proposition**, et un arrêt jusqu’à votre approbation.
4. **L’écriture** : une sauvegarde d’abord, puis les fichiers, puis le garde-fou (voir [Sécurité](#sécurité)).

**Sur un projet qui a déjà des instructions :**
- **Il n’écrase jamais rien.** Ce qu’il ajoute va à côté du texte existant, et le garde-fou vérifie que chaque ligne qui y était y est encore. Une ligne peut aussi être passée dans un autre fichier.
- **Un `CLAUDE.md` avec du contenu** voit son texte déplacé mot pour mot dans `AGENTS.md`, et devient l’import.
- **Un `AGENTS.md` ou une politique existants restent.** Seules les parties du cadre qui leur manquent sont proposées, dans leur propre voix.
- **Les fichiers d’instructions d’autres outils** (Copilot, Cursor, Gemini) sont lus : leurs règles de projet sont proposées pour le cœur, avec leur source. Aucun n’est supprimé.
- **Il ne découpe ni ne range.** Il suggère le contrôle, qui dit si l’un ou l’autre est nécessaire.

**Dans une autre langue,** chaque fichier est écrit dans cette langue, avec une exception : la ligne des limites de taille de la politique reste en anglais, parce que les outils la lisent.

### forge-kb-check : est-elle en forme ?

`/forge-agent-tree:forge-kb-check [thorough] [model]`

Il contrôle le cœur et les fichiers thèmes, et rend un verdict.

**Ce qu’il contrôle :**
- **Compté par un script,** exactement et gratuitement :
  - les tailles, face aux limites de taille du projet ;
  - les répétitions, mot pour mot ;
  - les références mortes vers des fichiers et des chemins qui n’existent pas, et vers une section par son seul titre (`see "Sounds"`) quand cette section se trouve dans un autre fichier, comme le laisse un découpage ;
  - si `AI/.kb/` est ignoré par le contrôle de version ;
  - ce qui a changé depuis l’enregistrement de la base de connaissances, comme une nouvelle section ajoutée à la fin du cœur.
- **Jugé par le modèle :**
  - les répétitions en d’autres mots ;
  - le texte périmé ;
  - les contradictions ;
  - les parties du cœur qui n’appartiennent qu’à un seul thème : la part du cœur qui pourrait être découpée.
- **Avec `thorough`,** il confronte aussi jusqu’à 10 affirmations au code.

**Il ne fait que lire.** Il écrit son rapport et rien d’autre, sous `AI/.kb/` : `check-<time>.md` avec un `.json` à côté, et `check-latest.json` pour le panneau.

**Les verdicts :**

| Verdict | Quand | Que faire |
|---|---|---|
| ▲ **Découper** | Le cœur dépasse sa limite de taille, et la moitié ou plus pourrait être découpée. Ce verdict passe avant les autres. | Lancez [l’optimiseur](#forge-kb-optimize--la-découper-là-où-cest-rentable-la-ranger) : il estime d’abord le bilan, et ne déplace le texte mot pour mot que là où cela rapporte. |
| ▲ **Découper encore** | Pareil, là où des fichiers thèmes existent déjà. | Pareil. |
| ✓ **Laisser tel quel** | Le cœur est dans sa limite de taille, avec au plus 5 constats de répétition ou de texte périmé, et aucune faute. | Rien. Le rapport liste les constats, si vous voulez les corriger. |
| ✓ **Laisser tel quel, au-delà de la limite** | Pareil, mais le cœur dépasse sa limite. | Relevez la limite de taille du cœur à la valeur que propose le rapport : la taille du cœur plus un dixième, arrondie à 5 KB au-dessus. Utilisez la ligne `Limite de taille du cœur` de la page, ou modifiez la ligne de la politique. |
| ▲ **Ranger à la main** | Plus de 5 constats, ou une faute, mais au plus 10 en tout. | Corrigez les constats listés (chacun vient avec `file:line`), ou demandez à Claude de les corriger. |
| ▲ **Ranger** | Plus de 10 en tout. | Lancez l’optimiseur avec `tidy` : il propose une modification pour chaque constat, et applique celles que vous gardez. |

- **Une faute compte quelle que soit la taille :** une référence morte, une contradiction, ou une affirmation que le code contredit.
- **Les quatre derniers verdicts s’appliquent** quand le cœur est dans sa limite de taille, ou au-delà avec moins de la moitié découpable.
- **Les seuils** (5, 10 et une moitié) sont des valeurs de jugement. Ils ont été fixés sur une poignée de projets et sont les mêmes pour tous.

**Ce qu’il laisse hors du verdict** (nouveau dans la 0.2.1) :
- **Les titres et la ligne d’en-tête d’un fichier découpé** ne comptent pas comme des répétitions : un découpage laisse exprès le titre d’une section déplacée à son ancienne place.
- **Un constat gardé exprès :** un constat que le rangement de l’optimiseur a gardé tel quel, avec sa raison, est enregistré dans `AI/.kb/kept.json`. Le rapport le liste sous « Kept on purpose », et le verdict le laisse de côté jusqu’à ce que son texte change. Le verdict se stabilise ainsi après un seul rangement.
- **Une référence qui passe par l’ancienne place d’une section déplacée** y mène toujours grâce au renvoi laissé à sa place. Le rapport la liste pour le rangement, qui peut la faire pointer vers le nouveau fichier.
- **Les fichiers thèmes au-delà de leur limite de taille** sont listés avec l’étape qui les découpe (le `plan` de l’optimiseur). Un fichier qu’un plan a gardé entier est listé à part, avec sa raison.

**L’économie estimée.** Le rapport estime aussi ce qu’un découpage aurait économisé. Il rejoue le travail interactif enregistré du projet à partir des transcriptions locales de Claude Code, comme si la partie du cœur qui pourrait être découpée avait déjà été dans des fichiers thèmes.
- C’est une projection, pas une mesure, et le verdict n’en dépend pas.
- Un projet sans historique reçoit le gain par événement (une requête en cache, un démarrage à froid, un nouvel agent) et une journée type, présentés comme tels.

**Lectures des fichiers thèmes.** Là où des fichiers thèmes existent, le rapport compte aussi, à partir des mêmes transcriptions locales, combien des sessions interactives les plus récentes (jusqu’à 30) ont lu chaque fichier thème. Un fichier lu dans au moins la moitié d’entre elles, dès qu’il y a 10 sessions, est nommé : il a peut-être sa place dans le cœur. C’est une mesure, elle est seulement listée, et le verdict n’en dépend pas. Seules les lectures du fil principal sont comptées, pas celles d’un sous-agent.

**Deux façons de compter :**
- **`script`** (par défaut) : Node compte. C’est exact et cela utilise moins de tokens.
- **`model`** : le modèle compte lui-même, sans Node. Cela coûte plus de tokens et c’est moins exact.
- Là où Node manque, le skill le dit et propose le mode modèle. Il ne bascule jamais de lui-même.

### forge-kb-learn : la faire grandir

`/forge-agent-tree:forge-kb-learn [propose | write [items]] [session <id>]`

**Le critère.** Une entrée n’est ajoutée que si une session future ne pourrait pas la découvrir dans le code en cinq minutes, et qu’elle lui ferait gagner des heures. Par exemple une mesure, un mur rencontré, une alternative écartée (et pourquoi), ou un piège. « Rien qui vaille d’être retenu » est une réponse valide et fréquente.

**L’apprentissage se fait de deux façons :**
1. **À la fin d’une tâche, par la règle d’apprentissage du cœur**, que l’init écrit. Claude se demande si la tâche a appris quelque chose qui passe le critère. Si oui, Claude l’écrit là où cela va, avec sa preuve, le consigne, et termine sa réponse par une ligne disant ce qu’il a écrit. Dans le mode qui propose d’abord, il liste les candidats à la place. Si rien ne passe le critère, il ne dit rien. Cela ne demande aucune exécution séparée.
2. **Le skill, pour une récolte délibérée :**
   - de cette session depuis sa dernière récolte, jusqu’au dernier compactage (ce qui est venu après est encore dans le contexte de Claude) ;
   - ou d’une session passée du projet (`session <id>`).

**Comment le skill fonctionne :**
- **Il lit un condensé de la transcription de la session :** les paroles des deux côtés, une ligne par appel d’outil, les premières lignes d’une erreur, et les réponses des sous-agents. Il laisse de côté la réflexion et les résultats des outils. Une longue session est lue en plusieurs parties.
- **Il corrige avant d’ajouter.** Ce que le travail a prouvé faux ou périmé passe d’abord, chaque correction comme une entrée à part.
- **Il oriente chaque candidat :**
  - le cœur, seulement pour ce qui façonne chaque tâche ;
  - un fichier thème, là où le lecteur sera quand il en aura besoin ;
  - un commentaire de code ;
  - la mémoire personnelle de l’assistant, pour la façon dont une personne aime travailler. Il ne fait que les lister, il ne les écrit pas ;
  - ou nulle part.

**Les deux modes,** réglés dans la politique :
- **Écrit seul** (par défaut) : il écrit les entrées et consigne chacune dans `AI/.kb/learn-log.md`, la plus récente d’abord. Une correction garde l’ancien texte dans le journal.
- **Propose d’abord :** il liste les candidats, numérotés, avec leurs preuves, et s’arrête. `► écrire`, ou le skill avec `write 1 3`, écrit ceux que vous gardez.
- **`propose`** liste toujours d’abord, quel que soit le mode.

**Il surveille ce qu’il a écrit** (nouveau dans la 0.2.0) :
- **Un détecteur pour une règle sur une commande ou l’environnement** (un programme absent, une forme ou un drapeau dont une commande a besoin, un chemin, une version), jamais pour une décision de conception. Voir [Preuves des règles](#preuves-des-règles).
- **Il ne rajoute jamais ce que vous avez retiré.** Quand une entrée que le journal dit avoir ajoutée a disparu de la base de connaissances, et que l’optimiseur ne l’a ni déplacée ni réécrite, l’apprentissage la considère comme retirée par vous, et ne la rajoute pas.

**Ce qu’il ne fait jamais :**
- **Il ne retire ni n’inverse jamais la décision d’une personne**, comme une règle que vous avez fixée ou un « won’t do ». Il vous liste la décision à la place.
- **Il ne commite jamais.**

### forge-kb-optimize : la découper là où c’est rentable, la ranger

`/forge-agent-tree:forge-kb-optimize [plan [topic files] | write [numbers] | tidy | tidy full [go] | tidy write [numbers]]`

Il fait deux choses, et n’écrit qu’après votre approbation :
1. **Découper :** il déplace du cœur vers des fichiers thèmes, mot pour mot, ce dont seules certaines tâches ont besoin, là où le bilan est rentable. Il découpe aussi les fichiers thèmes qui dépassent leur limite de taille.
2. **Ranger :** il corrige ce que le contrôle a trouvé (répétitions, texte périmé, références mortes), ou, sur demande, parcourt chaque ligne.

**Pourquoi il estime d’abord.** Sortir du texte du cœur économise ses tokens à chaque requête d’une session qui ne le lit pas. Une session qui le lit rembourse les tokens du fichier, et chaque lecture prend des tours en plus, chacun relisant tout le contexte. Dans nos tests, un découpage a économisé 20% sur un projet et coûté 15% de plus sur un autre : là, peu de choses quittaient le cœur, et la plupart des tâches relisaient les nouveaux fichiers un par un. L’optimiseur estime donc le bilan avant de rien proposer, et ne propose rien quand cela ne rapporte pas.

**`plan`** (par défaut) ne fait que lire :
1. **Un échantillon des propres tâches du projet :** les 30 requêtes les plus récentes dans les transcriptions locales de Claude Code pour le projet (la première vraie requête d’une session, et chacune après `/clear` ou une longue pause). Avec moins de 10, le modèle écrit lui-même 15 tâches types, et le rapport le dit.
2. **La passe du modèle :** une cible pour chaque bloc du cœur (rester, un nouveau fichier thème, un existant), le nom et le déclencheur de chaque nouveau fichier, et, pour chaque tâche de l’échantillon, les fichiers qu’elle lirait. Une tâche dont le texte ne dit pas de quoi elle parle (une approbation, un « continue ») est marquée imprécise et écartée.
3. **Les règles, par un script :**
   - un fichier que la moitié des tâches ou plus liraient reste dans le cœur ;
   - deux fichiers lus ensemble par au moins 70% des tâches qui lisent l’un ou l’autre, dont l’un fait moins de 3 KB, deviennent un seul ;
   - un fichier de moins de 2 KB rejoint le fichier avec lequel il est le plus lu, ou reste dans le cœur ;
   - la ligne de chaque nouveau fichier dans la carte est comptée aussi : elle est chargée dans chaque session.
4. **Le bilan :** pour chaque nouveau fichier, ses tokens à chaque requête d’une session qui ne le lit pas, face à 4 tours en plus du contexte de la session là où il est lu. La longueur et le contexte de la session sont les médianes propres au projet, tirées de ses transcriptions ; avec moins de 3 sessions enregistrées, des valeurs par défaut (40 requêtes, un contexte de 80k tokens), et le rapport le dit. 4 tours par lecture a été calibré sur des exécutions mesurées de deux projets. Là où des fichiers thèmes existent déjà et où assez de sessions sont enregistrées, leurs parts de lecture mesurées sont utilisées.
5. **Le verdict :** « découper » quand l’économie nette atteint 10% de ce que le cœur coûte à une session ; sinon « laisser tel quel », et, là où le cœur dépasse sa limite de taille, le conseil de relever la limite.

Le rapport (`AI/.kb/optimize-<time>.md`) donne le cœur avant et après, les nouveaux fichiers avec leurs déclencheurs et leurs parts, ce qui reste dans le cœur et pourquoi, et le bilan. Il ne montre le texte d’aucune tâche, seulement des comptes et des parts.

**Les fichiers thèmes au-delà de leur limite de taille** (nouveau dans la 0.2.1). `plan` prend aussi chaque fichier thème qui dépasse sa limite de taille, sauf si un plan l’a gardé entier :
- **Le modèle travaille d’après le sommaire du fichier :** ses sections, et une section au-delà de la limite vue comme sa partie d’ouverture et ses sous-sections. Il ne lit une partie que là où un titre n’en dit pas assez, jamais le fichier entier.
- **Un seul niveau, pas d’arbre.** Un nouveau fichier se place à côté de son parent, et la carte du cœur le nomme dans la ligne du parent, avec le moment où le lire : « Before a dialog read `AI/FRONTEND_DIALOGS.md` as well. » Le titre d’une section déplacée reste à son ancienne place, avec « Moved word for word to `FRONTEND_DIALOGS.md` on … » en dessous, si bien que les anciennes références y mènent toujours.
- **La limite de taille décide de ce qui est proposé ; l’estimation ne fait qu’informer.** Chaque élément dit ce que le découpage économiserait ou coûterait en tokens par session, au prix de la lecture en cache. Un fichier thème n’est payé que quand une tâche le lit : sur une grande base de connaissances, un découpage économise donc souvent peu, et le rapport le dit : « proposed for the size limit ».
- **La place du cœur.** Chaque nouveau fichier ajoute une phrase à la carte du cœur, à chaque requête. Le modèle sait combien de place il reste au cœur, et préfère quelques fichiers larges à beaucoup de fichiers étroits. Le rapport donne la taille du cœur avec chaque élément : « The core with every item: 19.1 KB → 19.6 KB, its size limit 20 KB ».
- **Gardé entier :** un fichier qui ne se divise pas (une seule section sans sous-section, ou une archive qu’aucune tâche ne lit) est gardé entier, avec sa raison. Un découpage qui laisserait un fichier au-delà de la limite soit divise davantage, soit dit pourquoi ce fichier reste entier. Un découpage que vous laissez hors des numéros est aussi gardé entier, sur votre décision. Chacun est enregistré dans `AI/.kb/kept.json` et n’est plus proposé tant qu’il n’a pas grossi d’un dixième. Pour en planifier un de nouveau, nommez-le : `/forge-agent-tree:forge-kb-optimize plan AI/FRONTEND.md`. Les rapports affichent cette commande à côté de chaque fichier gardé entier.

**`write`** est l’approbation : relancez le skill avec `write`, ou appuyez sur `► écrire`. Pour ne garder que certains éléments, donnez leurs numéros : `write 2,4` ou `write 1-5`. Tout ce qui n’est ni un numéro ni une plage est refusé, et rien n’est écrit. Un script fait le travail, sans modèle :
- une sauvegarde d’abord ;
- les blocs se déplacent mot pour mot, sous les titres où ils se trouvaient ; chaque nouveau fichier s’ouvre sur son titre et une ligne disant quand le lire ; la carte reçoit une ligne par fichier, avec seulement le fichier et son déclencheur ;
- chaque fichier garde ses fins de ligne ;
- **le contrôle des lignes :** chaque ligne de l’ancien cœur doit se retrouver mot pour mot dans les nouveaux fichiers. En cas de manque, ou d’erreur du garde-fou, l’écriture est annulée et la sauvegarde restaurée ;
- il n’écrit rien si la base de connaissances a changé depuis le plan ;
- après le découpage d’un fichier thème, il liste les références qui atteignent une section déplacée par son ancienne place (le rangement suivant propose de les faire pointer vers le nouveau fichier), et les fichiers hors de la base de connaissances qui nomment un fichier découpé, comme une commande ou un agent, à vérifier à la main.

**`tidy`** part des constats du dernier contrôle. Si le contrôle est plus ancien que le dernier changement de la base de connaissances, il demande d’abord un contrôle.
- Le modèle propose une modification pour chaque constat : le texte ancien exact, le nouveau texte, la nature et le pourquoi.
- **Il n’invente jamais** une règle, n’affaiblit jamais un « doit », et ne retire jamais la décision d’une personne ni une ligne « won’t do ». Une décision de conception reste même là où le code l’applique. Une contradiction vous est listée, jamais tranchée. Là où l’un de ses côtés est la ligne d’apprentissage de la politique, la ligne `Apprentissage` de la page la tranche d’un seul appui.
- **Il peut garder un constat tel quel,** avec sa raison : deux entrées de même forme qui consignent des choses différentes, par exemple. `tidy write` l’enregistre, et le contrôle le laisse de côté jusqu’à ce que son texte change.
- Vous recevez une liste numérotée. `tidy write`, avec les numéros à garder (aucun : tous), ou `► écrire`, les applique : une sauvegarde, chaque modification seulement là où son ancien texte apparaît exactement une fois, le rejeu du journal (les modifications appliquées à l’ancien texte doivent donner exactement le nouveau), le garde-fou, et un journal des changements (`AI/.kb/changes-<time>.md`).

**`tidy full`** est la passe soignée sur chaque ligne de chaque fichier, sur demande seulement : un sous-agent par fichier, avec les mêmes règles, et une vérification de plus, que chaque ancienne ligne soit gardée ou justifiée par une modification.
- **Quand cela vaut la peine :** seulement après une grande refonte, comme beaucoup de documents fusionnés, le premier rangement d’un ancien projet, ou un grand découpage. Sur une base de connaissances entretenue à la main, il apporte peu : dans notre mesure, il en a rendu une 0.6% plus petite, et sa valeur a été quelques corrections, dont une vraie erreur que le contrôle n’avait pas vue.
- **Ce que cela coûte :** environ $3–6 pour une base de connaissances de 115 KB, davantage pour une plus grande. Au-delà de 200 KB, il s’arrête d’abord avec son estimation, et `tidy full go` (ou `► go` sur la page) le lance.
- **Ce qu’il faut surveiller :** lisez la liste numérotée avant d’approuver. Il réécrit du texte, et les contradictions, c’est à vous de les trancher.

**Ce qu’il ne fait pas :** il ne crée pas d’arbre (chaque fichier thème reste à un seul niveau sous la carte du cœur), ne commite pas, et ne tourne pas de lui-même : aucune option ne le lance. La passe complète ne fait que reformuler : elle ne découpe rien.

## Preuves des règles

Une règle sur une commande ou sur l’environnement peut être confrontée à ce que font vos sessions. L’apprentissage donne à une telle règle un **détecteur**, et le contrôle compte, dans vos sessions, combien de fois la règle est apparue, a tenu, ou a été contredite.

- **Un détecteur** nomme sa règle (le fichier, et les premiers mots de la règle tels qu’ils y figurent) et trois motifs :
  - `scope`, sur les commandes : quand la règle compte (`pytest`) ;
  - `confirm`, sur une telle commande et sa sortie : la règle a tenu (`python -m pytest` et ses tests ont réussi) ;
  - `contradict`, facultatif : la règle n’a pas tenu, par exemple la voie dont elle met en garde a fonctionné. L’échec qui a enseigné la règle la confirme, il n’est donc jamais le contradict.
- **Il n’est pris que sur des preuves.** Le script de l’apprentissage ne garde un détecteur que là où son `confirm` a tenu dans au moins deux des sessions les plus récentes du projet, et nomme lui-même ces sessions. Un motif doit se compiler, rester sous 200 caractères, et ne contenir aucun groupe répété avec une répétition à l’intérieur (qui pourrait tourner sans fin). Un détecteur qui échoue à ces conditions est écarté, et la règle reste telle qu’écrite.
- **Une fois pris, il est figé.** Plus tard, seul son `contradict` peut changer : une correction ne peut que retirer une règle des preuves, jamais en fabriquer. Un nouveau détecteur demande un nouvel id.
- **Le contrôle le compte**, avec le script, sur les 30 sessions interactives les plus récentes : une section **Rule evidence** dans son rapport, un tableau des règles avec le nombre de sessions où chacune est apparue, a tenu et a été contredite, et les règles qui ne sont jamais apparues. Une règle contredite plus récemment qu’elle n’a tenu est un constat, à partir de 10 sessions : elle est peut-être périmée. Le verdict n’en dépend pas.
- **Le panneau** l’affiche sous `Dernier contrôle` : `règles  12 suivies · ▲ 1 contredite`.
- **Les détecteurs sont locaux,** dans `AI/.kb/detectors.json`, à côté de l’état des autres outils. Le mode modèle du contrôle (sans Node) n’en compte aucun.

## Les deux réglages de la politique

La politique (`AI/README.md`) appartient au projet. Elle dit :
- ce qui vaut la peine d’être consigné, et où cela va ;
- la forme d’une entrée : la règle ou le fait, pourquoi, et comment on le sait (mesuré, lu, ou déduit) ;
- de corriger avant d’ajouter ;
- comment écrire.

Deux de ses lignes sont des réglages que lisent les outils :

```text
This project's setting is **writes on its own**.
This project's size limits are **15 KB** for the core and **25 KB** for a topic file.
```

- **Le mode d’apprentissage** est `writes on its own` ou `proposes first`.
- **Les limites de taille :**
  - **Les valeurs par défaut sont 15 KB pour le cœur et 25 KB pour un fichier thème.** Ce sont des valeurs de jugement, pas des mesures.
  - **Un grand projet bien organisé peut avoir besoin durablement d’un cœur plus grand.** Le contrôle dit alors « laisser tel quel, au-delà de la limite » et propose une nouvelle valeur.
  - **Sans la ligne, les valeurs par défaut valent.** `► Init` ajoute la ligne à côté du texte existant.
- **Les changer :**
  - La page change l’un ou l’autre réglage d’un appui, et sauvegarde d’abord la politique.
  - Les limites de taille changent par pas de 5 KB, dans 5–100 KB pour le cœur et 10–100 KB pour un fichier thème.
  - Ou modifiez la ligne à la main.
- **Les deux lignes ne sont reconnues qu’en anglais, telles qu’écrites ci-dessus.** Dans une base de connaissances écrite dans une autre langue, ces deux lignes restent en anglais.

## La page du panneau

`t` ouvre la page des optimisations, une ligne pour chaque moyen de dépenser moins de tokens. Sa ligne `Base de connaissances` ouvre cette page. `h` affiche l’aide propre à la page.

<p align="center"><img src="hud-knowledge.gif" width="440" alt="La page de la base de connaissances dans le Forge HUD : un contrôle rapide attend le tour, s’exécute, et son verdict passe de ranger à la main à laisser tel quel"></p>

| Ligne | Ce qu’elle montre |
|---|---|
| `Toujours chargé` | Les fichiers du cœur, leur taille et une estimation de leurs tokens. En dessous, `▲ au-delà de la limite de taille de 15 KB` quand le cœur dépasse sa limite. |
| `Fichiers thèmes` | Combien il y en a, où, et leur taille. `▲ 1 au-delà de 25 KB` quand un fichier dépasse sa limite ; un fichier qu’un plan a gardé entier ne compte pas tant qu’il n’a pas grossi d’un dixième. |
| `Dernier contrôle` | Le verdict avec son signe, et quand il s’est exécuté. En dessous, l’économie estimée, `de lui-même · ≈$0.31` quand le mod a lancé le contrôle lui-même, et les [preuves des règles](#preuves-des-règles) (`règles  12 suivies · ▲ 1 contredite`) là où l’apprentissage a écrit des détecteurs. Une contradiction s’affiche en dessous comme `▲ 1 contradiction · à vous de trancher` ; là où l’un de ses côtés est la ligne d’apprentissage de la politique, une ligne dit que la ligne `Apprentissage` la tranche d’un seul appui. Tant qu’une contradiction subsiste, le verdict n’est jamais marqué comme fait. |
| `Modifié depuis` | Les fichiers modifiés depuis l’enregistrement de la base de connaissances, et les nouveaux (`+AI/x.md`). `▲ nouvelle section à la fin : …` quand le cœur a grossi par la fin, ce qui n’est pas l’endroit où doivent aller les nouvelles connaissances. |
| `Contrôler  ► rapide  ► à fond` | Lance le contrôle. |
| `Apprendre  ► maintenant  ► proposer` | Lance l’apprentissage. `► maintenant` écrit ou liste, selon le mode du projet. En dessous se trouve la dernière entrée du journal d’apprentissage (`dernier : ✓ 3 entrées`, ou `dernier : rien retenu`). |
| `► Init` | Lance l’init. À côté, `✓ le cadre est complet`, ou ce qui manque au cadre (`il manque : la politique, …`). Un cœur sans la règle d’apprentissage le dit en bleu en dessous : Claude n’apprend alors que sur demande, et `► Init` ajoute la règle. |
| `► écrire` | Apparaît dès que `► Init` ou `► proposer` s’est terminé dans cette session, et approuve ce qu’il a proposé. |
| `Optimiser  ► plan  ► ranger  ► tout` | Lance l’optimiseur : un plan qui découpe le cœur et les fichiers thèmes au-delà de leur limite, un rangement d’après le dernier contrôle, ou la passe complète, qui ne fait que reformuler. En dessous, l’estimation de la passe complète d’après la taille de la base de connaissances, et la dernière étape (`dernier : ▲ plan : découper · 89.5 KB → 10.3 KB · ≈ +50%`, `dernier : ▲ plan : découper 5 thèmes en 7 fichiers`, `dernier : ✓ modifications écrites : 2`, `dernier : ▲ laissés tels quels, à approuver : 31`, `dernier : rien à corriger · 1 contradiction à vous`). Ses boutons attendent un premier contrôle. |
| `► écrire`, `► go` (Optimiser) | L’approbation qu’attend la dernière étape de l’optimiseur : `► écrire` après un plan qui dit de découper, une liste de modifications, ou des constats gardés tels quels ; `► go` pour la passe complète arrêtée à son estimation. Il pulse. |
| `Apprentissage  ● écrit seul  ○ propose d’abord` | Le mode d’apprentissage. Un appui change la ligne de la politique. Affiché dès que le projet a une politique. |
| `Limite de taille du cœur  − 15 KB +` | La limite de taille du cœur. Un appui change la ligne de la politique. Atténuée, et pas un bouton, tant que la politique n’a pas une telle ligne. |
| `Limite d’un fichier thématique  − 25 KB +` | Pareil, pour un fichier thème. |

- **Appuyer sur le bouton d’un skill :**
  - Pendant que Claude travaille, la ligne affiche `‖ en attente`.
  - Quand l’exécution démarre, la ligne affiche un spinner jusqu’à l’apparition de son résultat.
- **Les signes :**
  - ce sur quoi l’on peut appuyer est en cyan ;
  - `●` marque la valeur en usage, et `○` une autre valeur ;
  - `▲` signifie que quelque chose demande un coup d’œil.
- **Sous chaque skill** une ligne dit ce qu’il fait aux fichiers : `lecture seule : …` (Contrôler), `écrit dans AGENTS.md/AI/ ; ► proposer demande avant` (Apprendre), `découpe les fichiers trop gros ou range ; ► écrire` et `► tout : reformule · ≈ $… · rarement rentable` (Optimiser), `propose, écrit après ► écrire ; n’écrase rien` (Init).
- **Ce qui pulse**, un à la fois : le `► écrire` ou `► go` de l’optimiseur tant que sa dernière étape vous attend ; sinon `► plan` sur un verdict « découper », `► ranger` sur « ranger » (sauf s’il ne reste que des contradictions, que vous seul pouvez trancher), puis `► plan` là où un fichier thème dépasse sa limite de taille. Une fois que l’optimiseur a répondu au contrôle, il se repose jusqu’au contrôle suivant. Pendant que le tour de Claude s’exécute, rien ne pulse : un appui ne ferait qu’attendre son tour. `► tout` ne pulse jamais : il est rarement rentable.
- **Tant que la base de connaissances n’est pas mise en place** (un cœur avec une politique), un bloc `Premiers pas` prend la place des skills :
  - des étapes numérotées : `► Init`, puis Contrôler, Apprendre et Optimiser, atténués et marqués `après Init`, sans bouton tant que l’init n’a pas écrit le cadre ;
  - l’étape à franchir pulse, et une indication en mots à côté le dit : `← commencez ici` à côté de `► Init`, puis `← quand Claude aura proposé` à côté de `► écrire` ;
  - sous `► Init`, ce qui manque au cadre (`il manque : …`) ; un projet sans aucune base de connaissances dit « Rien n’est encore chargé dans chaque session. » au-dessus du bloc ;
  - le mode d’apprentissage et les limites de taille apparaissent dès que l’init a écrit la politique.
  - Tapé, chaque skill s’exécute toujours : le bloc ne fait que guider.
  - Une fois le cadre mis en place, la page s’affiche en entier, et `► rapide` pulse avec `← ensuite : un premier verdict` jusqu’au premier contrôle.
  - Avec l’option Mouvement désactivée, rien ne pulse ; les indications restent.

**Ses options** se trouvent au pied de la page. Elles sont aussi dans `/config`, sous « Base de connaissances : … ».

| Option | Par défaut | |
|---|---|---|
| Contrôler avec | `script` | Comment le contrôle compte quand un bouton le lance : `script` (Node ; exact, moins de tokens) ou `modèle` (sans Node ; plus de tokens, moins exact). `désactivé` n’affiche pas de chiffres en direct sur la page, seulement ceux du dernier rapport, et ne lance aucune automatisation. |
| Automatisation | on | Recompte les chiffres de la page une fois au démarrage d’une session, après un tour qui a modifié un fichier de la base de connaissances, et selon son minuteur. Un souci met un `▲` jaune à côté de `t`. Elle ne fait que lire des fichiers et ne coûte aucun token. |
| Minuteur | 10 minutes | Avec l’automatisation activée, elle recompte aussi toutes les tant de minutes (0, 5, 10 ou 30), pour qu’une modification faite dans un autre éditeur s’affiche aussi. |
| Contrôle seul | off | Avec l’automatisation activée, quand elle trouve un nouveau souci, le mod lance `► rapide` de lui-même. Il le fait une fois pour chaque état de la base de connaissances, quand Claude est inactif. **Cela coûte des tokens** : environ $0.2–0.6 sur Claude Opus 5.5 aux prix de l’API. |
| Apprend seul | off | Une fois la conversation compactée, le mod lance l’apprentissage à la fin du tour, une fois par compactage. **Cela coûte des tokens.** Tant qu’elle est désactivée, un `▲` après un compactage dit que l’apprentissage vaut peut-être d’être lancé. |

## Sécurité

- **Une sauvegarde avant chaque écriture.** L’init, l’apprentissage, l’optimiseur et les deux réglages de la page sauvegardent d’abord les fichiers qu’ils vont changer, dans `AI/.kb/backup-<time>/`. Les fichiers d’instructions sont souvent non commités ou ignorés, on ne peut donc pas compter sur git pour les rendre. Une exécution qui n’a rien changé supprime sa sauvegarde.
- **Un garde-fou après chaque écriture.** L’init et l’apprentissage comparent les lignes des fichiers avant et après.
  - **Pour l’init, ce sont des erreurs :**
    - une ligne retirée ou remplacée (une ligne passée dans un autre fichier convient) ;
    - un espace réservé laissé dans le texte ;
    - un fichier thème absent de la carte ;
    - un cadre auquel il manque une partie.
  - **Pour l’apprentissage, ce sont des erreurs :**
    - la décision d’une personne retirée ;
    - un fichier thème sans ligne dans la carte.
  - **Une correction est permise**, et listée pour le journal.
  - **Le découpage de l’optimiseur** est tenu comme l’init (une ligne peut bouger, jamais disparaître), et son rangement comme l’apprentissage. En cas d’erreur, il annule lui-même l’écriture.
  - **Ce qui arrive à une erreur :** le skill la corrige à partir de la sauvegarde et relance le garde-fou.
- **Des permissions étroites.** Chaque skill ne peut écrire que ces fichiers :
  - le contrôle : `AI/.kb/` ;
  - l’init et l’apprentissage : `CLAUDE.md`, `AGENTS.md` et `AI/` ;
  - et l’init aussi `.gitignore` ;
  - l’optimiseur : `AI/.kb/` (ses réponses) ; son script ne change la base de connaissances que dans une étape `write` que vous avez demandée.
  - Tout le reste n’est pas pré-approuvé : les règles de permission habituelles de Claude Code s’y appliquent.
- **La page écrit un seul fichier :** les deux lignes de la politique, sur un appui, après une sauvegarde.
- **Jamais :** un commit, un push, un changement du code, ni le lancement d’une compilation ou d’un test.

## Prérequis

- **Claude Code 2.1.328 ou plus récent**, avec le mod installé.
- **Node.js 22.18 ou plus récent** pour les scripts des skills, qui exécutent TypeScript directement. Sans lui :
  - le contrôle propose son mode modèle ;
  - l’init et l’apprentissage continuent sans le script. Ils sauvegardent toujours chaque fichier d’abord, mais il n’y a ni garde-fou ni état enregistré, et ils le disent.
- Les skills sont de simples skills d’agent. GitHub Copilot CLI les a chargés lors d’un test, mais seul Claude Code est pris en charge.

## Coût et données

- **Une exécution est un tour ordinaire de votre session, sur son modèle.** Elle coûte des tokens aux prix de l’API, ou compte dans les limites d’usage de votre forfait avec un abonnement.
- **Ce que les exécutions ont coûté dans nos tests.** Ce sont des exemples mesurés, pas des promesses : novembre 2026, Claude Opus 5.5, prix de l’API, une poignée de projets.
  - une init : $0.6–1.0 ;
  - un apprentissage : $0.25–0.8 ;
  - un contrôle rapide : $0.2–0.6 ;
  - le plan d’un optimiseur : $0.6–0.75 ; un rangement : environ $0.25 ; une étape `write` : $0.15–0.45 (le tour ; le déplacement lui-même est un script) ;
  - une passe complète : environ $3–6 pour 115 KB.
- **L’automatisation et son minuteur ne font que lire des fichiers et ne coûtent aucun token.** Seuls Contrôle seul et Apprend seul lancent des exécutions d’eux-mêmes, et les deux sont désactivés par défaut.
- **Ce qui est lu :**
  - les fichiers du projet ;
  - pour l’apprentissage et l’économie estimée, les transcriptions locales de Claude Code de ce projet (`~/.claude/projects/<project>/`) ;
  - pour le plan de l’optimiseur, le texte des requêtes les plus récentes de ces transcriptions (au plus 30, chacune coupée à 400 caractères), comme échantillon. Il va au modèle de votre session comme tout fichier que Claude lit ; son rapport ne contient que des comptes.
- **Ce qui quitte votre machine :** rien au-delà des propres appels de modèle de votre session Claude Code. Voir [PRIVACY.md](../PRIVACY.md).

## Ce qui manque encore

- **Le bilan de l’optimiseur est une estimation.** Ses 4 tours par lecture ont été calibrés sur deux projets, et son échantillon est le jugement du modèle sur les fichiers que chaque tâche lirait. Après un découpage, la section « Topic file reads » du contrôle montre les lectures réelles.
- **Un fichier thème ne se découpe qu’à ses titres.** Une section au-delà de la limite de taille sans sous-section ne peut pas être divisée, et elle est gardée entière ; la regrouper à la main sous des sous-sections permet à un plan ultérieur de la découper.
- **Le découpage d’un fichier thème sert sa limite de taille plus que les tokens.** Un fichier thème n’est payé que quand une tâche le lit, son estimation n’est donc qu’un repère : sur notre second projet, l’estimation de chaque découpage proposé était une petite perte.
- **Les seuils et les limites de taille par défaut sont des valeurs de jugement.** Ils viennent d’une poignée de projets, d’un projet vide à un projet dont le cœur avait dépassé 50 KB.
- **La part du modèle dans un contrôle peut différer d’une exécution à l’autre.** La part du script est exacte.
