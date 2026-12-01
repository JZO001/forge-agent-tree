# Notes de version

## 0.2.1 (2026-12-01)

Les valeurs par défaut de la page du contexte, deux changements au régime de tokens, et les gros fichiers thèmes de la base de connaissances.

- **L’optimiseur découpe les gros fichiers thèmes :** `► plan` prend désormais aussi chaque fichier thème qui dépasse sa limite de taille et le découpe par sections, mot pour mot, en fichiers de même niveau ; la carte du cœur nomme chaque nouveau fichier dans la ligne de son parent. Un fichier qui ne se divise pas, un fichier qu’un découpage laisserait au-delà de la limite, et un découpage que vous écartez sont gardés entiers, et ne sont plus proposés tant qu’ils n’ont pas grossi d’un dixième. `plan` avec le chemin d’un fichier le planifie de nouveau (voir [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.fr.md)).
- **Le contrôle se stabilise après un rangement :** les titres et la ligne d’en-tête d’un fichier découpé ne comptent plus comme des répétitions, et un constat que le rangement garde exprès est enregistré et laissé hors du verdict jusqu’à ce que son texte change.
- **La page de la base de connaissances dit ce qu’elle fait :** les lignes de l’optimiseur nomment le découpage des fichiers thèmes, et disent que la passe complète ne fait que reformuler ; `► plan` pulse pour un fichier thème au-delà de sa limite ; une contradiction s’affiche sous le dernier contrôle comme étant à vous de trancher, et là où il s’agit de la ligne d’apprentissage de la politique, la page nomme la ligne `Apprentissage` qui la règle. Pendant que le tour de Claude s’exécute, rien ne pulse sur la page.
- **Un cœur sans la règle d’apprentissage ne bloque plus la page :** le démarrage guidé se termine dès qu’il y a un cœur avec une politique. Une ligne bleue dit qu’alors Claude n’apprend que sur demande. Après un `write` qui n’a rien écrit, `► écrire` ne revient qu’une fois.

- **Compactage tout seul par défaut :** au seuil, le mod lance désormais lui-même `/compact` à la fin d’un tour (`Tout seul` est activé sur la page du contexte). Désactivez-le pour avoir le conseil à la place. Un compactage coûte un appel de résumé, et des détails sont perdus.
- **Les réglages de cette session s’appliquent par défaut :** une nouvelle session démarre avec `Cette session` choisi sur la page du contexte, si bien qu’un changement fait là reste dans cette session. Pour changer aussi les réglages des nouvelles sessions, choisissez d’abord `Global`, ou réglez-les dans `/config`.
- **L’aide de la page du contexte** le dit.
- **Le régime de tokens s’en tient au dossier du projet :** quand une option changeait pendant que Claude travaillait dans un sous-dossier du projet, le mod prenait ce sous-dossier pour le projet. La page `Régime de tokens` ne mesurait alors aucune session et n’affichait rien d’écarté, et les outils écartés revenaient dans la session jusqu’à ce qu’elle soit relancée. Le mod s’en tient désormais au dossier où la session a démarré.
- **Le régime de tokens, tout d’un coup :** sur la page `Régime de tokens`, `► tout écarter` à côté du nom d’un groupe écarte toutes les propositions de ce groupe, et `↺ tout rétablir` à côté de `Écartés` les rétablit tous.
- **Vidéos :** quatre courtes vidéos, commentées en anglais, montrent l’arbre des agents, la base de connaissances, la page du contexte et le régime de tokens. Le README et les trois guides les relient.

## 0.2.0 (2026-11-30)

Les skills de la base de connaissances, la page des optimisations, le régime de tokens et le compactage depuis le panneau.

- **Skills de la base de connaissances :** `/forge-kb-init`, `/forge-kb-check`, `/forge-kb-learn` et `/forge-kb-optimize` mettent en place, contrôlent, enrichissent et scindent les fichiers d’instructions que Claude Code charge à chaque session (voir [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.fr.md)).
- **La page des optimisations** (`t`) : une ligne par technique, la base de connaissances, le contexte et le régime de tokens, chacune ouvrant sa propre page.
- **La page de la base de connaissances :** ce que charge chaque session, le verdict du dernier contrôle, un bouton par skill, un démarrage guidé pour une nouvelle base de connaissances, les limites de taille propres à chaque projet, et des options pour contrôler ou apprendre toute seule (désactivées par défaut, car elles coûtent des tokens).
- **Le régime de tokens :** il mesure ce que chaque requête porte sans que le projet s’en serve, et écarte les outils et serveurs MCP inutilisés d’une pression (`► écarter`, `↺ rétablir`). Un agent qui bute toujours sur la même erreur reçoit un `↻` jaune et le compte (voir [TOKEN_DIET.md](TOKEN_DIET.fr.md)).
- **Preuve des règles :** l’apprentissage écrit un petit détecteur pour chaque règle qu’il ajoute, et le contrôle signale les règles que les sessions récentes contredisent.
- **Compactage depuis le panneau :** le `▾` avant la part du contexte ouvre une confirmation, `► compacter maintenant`.
- **Compactage à un seuil :** la page du contexte montre quand compacter est rentable. Par défaut le panneau donne un conseil (le `▾` pulse, un son et une notification une fois) ; avec un interrupteur activé, le mod compacte de lui-même à la fin d’un tour. Les réglages peuvent être globaux ou propres à cette session.
- **Chaque page a sa propre aide,** et toute aide ou page plus haute que le panneau se pagine avec `j` et `k`.
- **Les couleurs des pages :** ce qui peut être pressé est en cyan avec son signe ; un résultat prend la couleur de ce qu’il signifie.
- **La lumière courante des barres** est une teinte très claire de la couleur de la barre elle-même, plus facile à voir.
- **Un compactage est repéré sans accrocher `session.compact`,** si bien que le hook d’un autre plugin sur cet événement ne provoque plus de notification à chaque compactage.
- **Les guides** ont été déplacés dans `docs/` et sont traduits dans les 24 langues du panneau, le README aussi, avec une ligne de langues en tête ; l’aide d’une page renvoie à son guide dans la langue du panneau.

## 0.1.1 (2026-11-23)

Correctifs issus d’un test en conditions réelles de la première version, plus une nouvelle langue.

- **Les changements de thème atteignent le HUD aussitôt.** Le look (thème, mouvement réduit) est lu chaque seconde, si bien que `/theme` recolore le Forge HUD en une seconde au lieu de 10 au plus.
- **La ligne au-dessus du prompt** (panneau fermé) est réécrite à la suite de celle de token-weather : le mot météo, la part du contexte, la courbe et le changement du dernier tour, avec la barre de contexte à la place des bandes de token-weather. Quand la ligne propre à token-weather est à l’écran, la nôtre s’efface ; la partie des agents ne s’affiche que tant que quelque chose travaille ou attend.
- **La pagination au clavier garde l’anneau de focus sur les boutons de pagination.** Appuyer plusieurs fois sur `▼` fait avancer les pages, `+ n autres` atterrit sur `▼`, et l’anneau ne saute plus sur le `✎` d’une ligne ni sur la ligne des touches.
- **Une nouvelle option, Intervalle des notifications** (page des notifications et `/config`) : le temps entre deux notifications d’un même type, `0`, `5`, `10` (par défaut), `20`, `30` ou `60` s. C’était un 30 s fixe, qui retenait trop longtemps un second « Tour terminé ». La retenue de l’hôte suit l’intervalle.
- **La fin du tour principal ne notifie et ne sonne que pour un tour que vous avez lancé.** Appuyer sur Échap, ou le réveil d’une tâche d’arrière-plan ou d’un prompt planifié, termine un tour en silence.
- **Le travail qui traverse `/clear` ou `/resume` n’est plus perdu.** Les exécutions de workflow en cours (entières, avec leurs agents terminés) et les agents en cours passent dans le nouvel arbre.
- **Un agent qui attend votre permission s’affiche désormais comme en attente.** La liste du moteur signale un tel agent comme en cours pendant tout le dialogue, si bien que la ligne gardait le spinner. Maintenant la ligne affiche le `‖` jaune clignotant environ une seconde après l’ouverture du dialogue, avec l’entrée du journal, le sonar et la notification « Agent en attente », et reprend le travail quand vous répondez. En mode auto, les décisions du classificateur n’affichent aucune attente.
- **Le croate** (`hr`) rejoint les langues : 24 au total.
- Notes de version (ce fichier) et la ligne de version de l’aide.

## 0.1.0 (2026-11-20)

Première version.

- Le panneau latéral **Agent Tree // Forge** : les agents de la session en arbre vivant, avec l’en-tête (modèle, effort, contexte, limites, advisor, équipe), le journal et la ligne des touches.
- Des panneaux de choix pour le modèle principal, l’effort et l’advisor, pour les nouveaux sous-agents, et pour un sous-agent en cours ; des messages à un sous-agent.
- Les exécutions de workflow en une ligne chacune, repliées ou ouvertes ; tout l’arbre page par page.
- Le look Forge HUD avec son mouvement, et des sons sci-fi.
- Des notifications (le canal de notification propre à la personne, une notification Windows là où Claude Code n’en a pas), chaque événement avec son propre interrupteur.
- 23 langues, des thèmes clair et sombre, un interrupteur de mouvement réduit.
- Une vérification quotidienne facultative d’une version plus récente, désactivée avec l’option Mise à jour auto.
