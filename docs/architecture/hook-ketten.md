# Einhänge-Ketten in Sold und Stahl

Erzeugt mit `python3 dev/hookketten.py`. Reihenfolge = Ladereihenfolge: die letzte Schicht wird zuerst aufgerufen und ruft die vorige über `…_vor`.
Wer eine dieser Funktionen ändert, prüft alle Schichten (Graphify: `graphify_callers` / `graphify_impact` auf den Schichtnamen).

89 Funktionen, 161 Schichten.

| Funktion | Grundform | Schichten (innen → außen) |
|---|---|---|
| `startBattle` | 23 | `startBattle__40` (40) → `startBattle__42` (42) → `startBattle__42b` (42) → `startBattle__42c` (42) → `startBattle__42d` (42) → `startBattle__42e` (42) → `startBattle__44` (44) → `startBattle__46` (46) → `startBattle__47` (47) → `startBattle__49` (49) → `startBattle__49b` (49) |
| `applyDamage` | 23 | `applyDamage__27` (27) → `applyDamage__27b` (27) → `applyDamage__40` (40) → `applyDamage__43` (43) → `applyDamage__43b` (43) → `applyDamage__46` (46) → `applyDamage__49` (49) → `applyDamage__49b` (49) |
| `finishBattle` | 24 | `finishBattle__40` (40) → `finishBattle__42` (42) → `finishBattle__42b` (42) → `finishBattle__43` (43) → `finishBattle__44` (44) → `finishBattle__46` (46) → `finishBattle__47` (47) |
| `doAttack` | 23 | `doAttack__27` (27) → `doAttack__40` (40) → `doAttack__42` (42) → `doAttack__44` (44) → `doAttack__49` (49) → `doAttack__49b` (49) |
| `runAI` | 23 | `runAI__43` (43) → `runAI__44` (44) → `runAI__46` (46) → `runAI__49` (49) → `runAI__49b` (49) |
| `showOverlay` | 24 | `showOverlay__40` (40) → `showOverlay__42` (42) → `showOverlay__44` (44) → `showOverlay__45` (45) → `showOverlay__47` (47) |
| `beginTurn` | 23 | `beginTurn__40` (40) → `beginTurn__41` (41) → `beginTurn__42` (42) → `beginTurn__49` (49) |
| `renderWorld` | 29 | `renderWorld__40` (40) → `renderWorld__47` (47) → `renderWorld__50` (50) → `renderWorld__51` (51) |
| `unitFromFoe` | 23 | `unitFromFoe__40` (40) → `unitFromFoe__44` (44) → `unitFromFoe__46` (46) → `unitFromFoe__49` (49) |
| `onFall` | 15 | `onFall__42` (42) → `onFall__49` (49) → `onFall__49b` (49) |
| `renderCamp` | 21 | `renderCamp__48` (48) → `renderCamp__50` (50) → `renderCamp__51` (51) |
| `renderPanel` | 24 | `renderPanel__41` (41) → `renderPanel__42` (42) → `renderPanel__42b` (42) |
| `startRound` | 23 | `startRound__42` (42) → `startRound__49` (49) → `startRound__49b` (49) |
| `targetValue` | 23 | `targetValue__40` (40) → `targetValue__43` (43) → `targetValue__44` (44) |
| `advanceHours` | 29 | `advanceHours__40` (40) → `advanceHours__48` (48) |
| `beginFight` | 23 | `beginFight__42` (42) → `beginFight__42b` (42) |
| `changeMorale` | 15 | `changeMorale__40` (40) → `changeMorale__49` (49) |
| `ecoAct` | 40 | `ecoAct__40` (40) → `ecoAct__51` (51) |
| `gainXp` | 08 | `gainXp__42` (42) → `gainXp__44` (44) |
| `hitChance` | 23 | `hitChance__44` (44) → `hitChance__49` (49) |
| `moveAlong` | 23 | `moveAlong__42` (42) → `moveAlong__49` (49) |
| `nemAfter` | 40 | `nemAfter__43` (43) → `nemAfter__43b` (43) |
| `nemBattleStart` | 40 | `nemBattleStart__43` (43) → `nemBattleStart__43b` (43) |
| `nemEnd` | 40 | `nemEnd__43` (43) → `nemEnd__43b` (43) |
| `openPoi` | 29 | `openPoi__40` (40) → `openPoi__43` (43) |
| `slotsHTML` | 40 | `slotsHTML__42` (42) → `slotsHTML__42b` (42) |
| `slotsWire` | 40 | `slotsWire__42` (42) → `slotsWire__42b` (42) |
| `stadtPane` | 34 | `stadtPane__44` (44) → `stadtPane__51` (51) |
| `storyHTML` | 24 | `storyHTML__40` (40) → `storyHTML__43` (43) |
| `townAct` | 34 | `townAct__40` (40) → `townAct__44` (44) |
| `unitFromMerc` | 23 | `unitFromMerc__27` (27) → `unitFromMerc__27b` (27) |
| `applyRace` | 35 | `applyRace__47` (47) |
| `ashCard` | 46 | `ashCard__51` (51) |
| `ashResult` | 46 | `ashResult__51` (51) |
| `ashSiteDialog` | 46 | `ashSiteDialog__51` (51) |
| `availableCount` | 10 | `availableCount__27` (27) |
| `baseMorale` | 15 | `baseMorale__44` (44) |
| `buildBattleBG` | 25 | `buildBattleBG__49` (49) |
| `crisisDay` | 02 | `crisisDay__46` (46) |
| `draw` | 25 | `draw__49` (49) |
| `drawClash` | 39 | `drawClash__46` (46) |
| `drawPoi` | 31 | `drawPoi__40` (40) |
| `drawWorld` | 31 | `drawWorld__50` (50) |
| `endTurn` | 23 | `endTurn__49` (49) |
| `figOf` | 16 | `figOf__47` (47) |
| `fxHit` | 25 | `fxHit__42` (42) |
| `fxMiss` | 25 | `fxMiss__42` (42) |
| `giveLegendary` | 01 | `giveLegendary__51` (51) |
| `goalCheck` | 36 | `goalCheck__47` (47) |
| `initTree` | 10 | `initTree__27` (27) |
| `itemStats` | 27 | `itemStats__27` (27) |
| `killUnit` | 07 | `killUnit__40` (40) |
| `legRoll` | 27 | `legRoll__51` (51) |
| `mercAbils` | 07 | `mercAbils__49` (49) |
| `mercTitle` | 10 | `mercTitle__27` (27) |
| `moraleTurnStart` | 15 | `moraleTurnStart__49` (49) |
| `moveBands` | 29 | `moveBands__40` (40) |
| `nemCard` | 40 | `nemCard__43` (43) |
| `nemChips` | 40 | `nemChips__43` (43) |
| `nemDay` | 40 | `nemDay__43` (43) |
| `nemGain` | 40 | `nemGain__43` (43) |
| `nemPane` | 40 | `nemPane__43` (43) |
| `nemUnit` | 40 | `nemUnit__43` (43) |
| `nemWorldCard` | 40 | `nemWorldCard__46` (46) |
| `newGame` | 08 | `newGame__27` (27) |
| `openTrav` | 40 | `openTrav__46` (46) |
| `phoneCenter` | ? | `phoneCenter__42` (42) |
| `raceLine` | 35 | `raceLine__49` (49) |
| `refreshTown` | 08 | `refreshTown__51` (51) |
| `renderPurse` | 20 | `renderPurse__42` (42) |
| `resize` | 25 | `resize__42` (42) |
| `restDay` | 29 | `restDay__48` (48) |
| `rewMult` | 11 | `rewMult__51` (51) |
| `runEvent` | 12 | `runEvent__48` (48) |
| `runSaga` | 13 | `runSaga__48` (48) |
| `sagaDue` | 13 | `sagaDue__48` (48) |
| `showView` | 29 | `showView__46` (46) |
| `statusTurnStart` | 07 | `statusTurnStart__49` (49) |
| `storyIlsa` | 38 | `storyIlsa__47` (47) |
| `tKill` | 10 | `tKill__27` (27) |
| `tTurn` | 10 | `tTurn__27` (27) |
| `talAfterHit` | 09 | `talAfterHit__27` (27) |
| `talBonus` | 10 | `talBonus__27` (27) |
| `talDmg` | 09 | `talDmg__27` (27) |
| `talHit` | 09 | `talHit__27` (27) |
| `travAuto` | 40 | `travAuto__40` (40) |
| `travContact` | 40 | `travContact__46` (46) |
| `useOnEnemy` | 07 | `useOnEnemy__49` (49) |
| `zielListe` | 50 | `zielListe__51` (51) |
