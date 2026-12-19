# Einhänge-Ketten in Sold und Stahl

Erzeugt mit `python3 dev/hookketten.py`. Reihenfolge = Ladereihenfolge: die letzte Schicht wird zuerst aufgerufen und ruft die vorige über `…_vor`.
Wer eine dieser Funktionen ändert, prüft alle Schichten (Graphify: `graphify_callers` / `graphify_impact` auf den Schichtnamen).

116 Funktionen, 283 Schichten.

| Funktion | Grundform | Schichten (innen → außen) |
|---|---|---|
| `startBattle` | 23 | `startBattle__40` (40) → `startBattle__42` (42) → `startBattle__42b` (42) → `startBattle__42c` (42) → `startBattle__42d` (42) → `startBattle__42e` (42) → `startBattle__44` (44) → `startBattle__46` (46) → `startBattle__47` (47) → `startBattle__49` (49) → `startBattle__49b` (49) → `startBattle__52` (52) → `startBattle__56` (56) → `startBattle__57` (57) → `startBattle__66` (66) → `startBattle__82` (82) → `startBattle__86` (86) → `startBattle__90` (90) → `startBattle__91` (91) → `startBattle__93` (93) → `startBattle__94` (94) → `startBattle__96` (96) |
| `finishBattle` | 24 | `finishBattle__40` (40) → `finishBattle__42` (42) → `finishBattle__42b` (42) → `finishBattle__43` (43) → `finishBattle__44` (44) → `finishBattle__46` (46) → `finishBattle__47` (47) → `finishBattle__62` (62) → `finishBattle__65` (65) → `finishBattle__66` (66) → `finishBattle__67` (67) → `finishBattle__68` (68) → `finishBattle__80` (80) → `finishBattle__81` (81) → `finishBattle__82` (82) → `finishBattle__83` (83) → `finishBattle__84` (84) → `finishBattle__90` (90) → `finishBattle__91` (91) → `finishBattle__94` (94) → `finishBattle__98` (98) |
| `renderCamp` | 21 | `renderCamp__48` (48) → `renderCamp__50` (50) → `renderCamp__51` (51) → `renderCamp__53` (53) → `renderCamp__54` (54) → `renderCamp__55` (55) → `renderCamp__65` (65) → `renderCamp__67` (67) → `renderCamp__80` (80) → `renderCamp__81` (81) → `renderCamp__83` (83) → `renderCamp__85` (85) |
| `showOverlay` | 24 | `showOverlay__40` (40) → `showOverlay__42` (42) → `showOverlay__44` (44) → `showOverlay__45` (45) → `showOverlay__47` (47) → `showOverlay__61` (61) → `showOverlay__63` (63) → `showOverlay__66` (66) → `showOverlay__82` (82) → `showOverlay__88` (88) |
| `applyDamage` | 23 | `applyDamage__27` (27) → `applyDamage__27b` (27) → `applyDamage__40` (40) → `applyDamage__43` (43) → `applyDamage__43b` (43) → `applyDamage__46` (46) → `applyDamage__49` (49) → `applyDamage__49b` (49) |
| `renderWorld` | 29 | `renderWorld__40` (40) → `renderWorld__47` (47) → `renderWorld__50` (50) → `renderWorld__51` (51) → `renderWorld__53` (53) → `renderWorld__57` (57) → `renderWorld__58` (58) → `renderWorld__59` (59) |
| `doAttack` | 23 | `doAttack__27` (27) → `doAttack__40` (40) → `doAttack__42` (42) → `doAttack__44` (44) → `doAttack__49` (49) → `doAttack__49b` (49) → `doAttack__62` (62) |
| `unitFromFoe` | 23 | `unitFromFoe__40` (40) → `unitFromFoe__44` (44) → `unitFromFoe__46` (46) → `unitFromFoe__49` (49) → `unitFromFoe__64` (64) → `unitFromFoe__67` (67) → `unitFromFoe__86` (86) |
| `restDay` | 29 | `restDay__48` (48) → `restDay__57` (57) → `restDay__90` (90) → `restDay__91` (91) → `restDay__92` (92) → `restDay__93` (93) |
| `runAI` | 23 | `runAI__43` (43) → `runAI__44` (44) → `runAI__46` (46) → `runAI__49` (49) → `runAI__49b` (49) → `runAI__52` (52) |
| `beginTurn` | 23 | `beginTurn__40` (40) → `beginTurn__41` (41) → `beginTurn__42` (42) → `beginTurn__49` (49) → `beginTurn__62` (62) |
| `gainXp` | 08 | `gainXp__42` (42) → `gainXp__44` (44) → `gainXp__55` (55) → `gainXp__64` (64) → `gainXp__95` (95) |
| `hitChance` | 23 | `hitChance__44` (44) → `hitChance__49` (49) → `hitChance__52` (52) → `hitChance__55` (55) → `hitChance__88` (88) |
| `startRound` | 23 | `startRound__42` (42) → `startRound__49` (49) → `startRound__49b` (49) → `startRound__52` (52) → `startRound__55` (55) |
| `advanceHours` | 29 | `advanceHours__40` (40) → `advanceHours__48` (48) → `advanceHours__92` (92) → `advanceHours__93` (93) |
| `onFall` | 15 | `onFall__42` (42) → `onFall__49` (49) → `onFall__49b` (49) → `onFall__62` (62) |
| `refreshTown` | 08 | `refreshTown__51` (51) → `refreshTown__67` (67) → `refreshTown__83` (83) → `refreshTown__85` (85) |
| `sheetHTML` | 21 | `sheetHTML__60` (60) → `sheetHTML__66` (66) → `sheetHTML__82` (82) → `sheetHTML__85` (85) |
| `targetValue` | 23 | `targetValue__40` (40) → `targetValue__43` (43) → `targetValue__44` (44) → `targetValue__52` (52) |
| `zielListe` | 50 | `zielListe__51` (51) → `zielListe__57` (57) → `zielListe__58` (58) → `zielListe__68` (68) |
| `draw` | 25 | `draw__49` (49) → `draw__52` (52) → `draw__62` (62) |
| `killUnit` | 07 | `killUnit__40` (40) → `killUnit__55` (55) → `killUnit__84` (84) |
| `renderPanel` | 24 | `renderPanel__41` (41) → `renderPanel__42` (42) → `renderPanel__42b` (42) |
| `slotsHTML` | 40 | `slotsHTML__42` (42) → `slotsHTML__42b` (42) → `slotsHTML__62` (62) |
| `slotsWire` | 40 | `slotsWire__42` (42) → `slotsWire__42b` (42) → `slotsWire__62` (62) |
| `stadtPane` | 34 | `stadtPane__44` (44) → `stadtPane__51` (51) → `stadtPane__84` (84) |
| `beginFight` | 23 | `beginFight__42` (42) → `beginFight__42b` (42) |
| `changeMorale` | 15 | `changeMorale__40` (40) → `changeMorale__49` (49) |
| `drawClash` | 39 | `drawClash__46` (46) → `drawClash__68` (68) |
| `drawWorld` | 31 | `drawWorld__50` (50) → `drawWorld__57` (57) |
| `ecoAct` | 40 | `ecoAct__40` (40) → `ecoAct__51` (51) |
| `fxHit` | 25 | `fxHit__42` (42) → `fxHit__62` (62) |
| `mercAbils` | 07 | `mercAbils__49` (49) → `mercAbils__54` (54) |
| `moveAlong` | 23 | `moveAlong__42` (42) → `moveAlong__49` (49) |
| `moveBands` | 29 | `moveBands__40` (40) → `moveBands__86` (86) |
| `nemAfter` | 40 | `nemAfter__43` (43) → `nemAfter__43b` (43) |
| `nemBattleStart` | 40 | `nemBattleStart__43` (43) → `nemBattleStart__43b` (43) |
| `nemEnd` | 40 | `nemEnd__43` (43) → `nemEnd__43b` (43) |
| `nemSpawnBand` | 40 | `nemSpawnBand__64` (64) → `nemSpawnBand__69` (69) |
| `openPoi` | 29 | `openPoi__40` (40) → `openPoi__43` (43) |
| `openTrav` | 40 | `openTrav__46` (46) → `openTrav__68` (68) |
| `runSaga` | 13 | `runSaga__48` (48) → `runSaga__80` (80) |
| `sagaDue` | 13 | `sagaDue__48` (48) → `sagaDue__80` (80) |
| `showView` | 29 | `showView__46` (46) → `showView__63` (63) |
| `storyHTML` | 24 | `storyHTML__40` (40) → `storyHTML__43` (43) |
| `tKill` | 10 | `tKill__27` (27) → `tKill__88` (88) |
| `talAfterHit` | 09 | `talAfterHit__27` (27) → `talAfterHit__82` (82) |
| `townAct` | 34 | `townAct__40` (40) → `townAct__44` (44) |
| `travContact` | 40 | `travContact__46` (46) → `travContact__68` (68) |
| `unitFromMerc` | 23 | `unitFromMerc__27` (27) → `unitFromMerc__27b` (27) |
| `applyRace` | 35 | `applyRace__47` (47) |
| `ashCard` | 46 | `ashCard__51` (51) |
| `ashResult` | 46 | `ashResult__51` (51) |
| `ashSiteDialog` | 46 | `ashSiteDialog__51` (51) |
| `availableCount` | 10 | `availableCount__27` (27) |
| `baseMorale` | 15 | `baseMorale__44` (44) |
| `buildBattleBG` | 25 | `buildBattleBG__49` (49) |
| `canHit` | 23 | `canHit__52` (52) |
| `clashDay` | 39 | `clashDay__58` (58) |
| `clashWin` | 39 | `clashWin__58` (58) |
| `crestSVG` | 31 | `crestSVG__56` (56) |
| `crisisDay` | 02 | `crisisDay__46` (46) |
| `distField` | 23 | `distField__52` (52) |
| `drawPoi` | 31 | `drawPoi__40` (40) |
| `endTurn` | 23 | `endTurn__49` (49) |
| `equipItem` | 21 | `equipItem__88` (88) |
| `figOf` | 16 | `figOf__47` (47) |
| `float` | 23 | `float__62` (62) |
| `fxMiss` | 25 | `fxMiss__42` (42) |
| `fzAufdecken` | 47 | `fzAufdecken__61` (61) |
| `fzErgebnis` | 47 | `fzErgebnis__61` (61) |
| `fzRangCheck` | 47 | `fzRangCheck__56` (56) |
| `fzTafel` | 47 | `fzTafel__56` (56) |
| `giveLegendary` | 01 | `giveLegendary__51` (51) |
| `goalCheck` | 36 | `goalCheck__47` (47) |
| `initTree` | 10 | `initTree__27` (27) |
| `itemStats` | 27 | `itemStats__27` (27) |
| `jobCheck` | 06 | `jobCheck__54` (54) |
| `legRoll` | 27 | `legRoll__51` (51) |
| `lineBonus` | 07 | `lineBonus__54` (54) |
| `mercTitle` | 10 | `mercTitle__27` (27) |
| `moraleTurnStart` | 15 | `moraleTurnStart__49` (49) |
| `nemBands` | 40 | `nemBands__69` (69) |
| `nemCard` | 40 | `nemCard__43` (43) |
| `nemChips` | 40 | `nemChips__43` (43) |
| `nemDay` | 40 | `nemDay__43` (43) |
| `nemGain` | 40 | `nemGain__43` (43) |
| `nemPane` | 40 | `nemPane__43` (43) |
| `nemTalkUI` | 43 | `nemTalkUI__94` (94) |
| `nemUnit` | 40 | `nemUnit__43` (43) |
| `nemWorldCard` | 40 | `nemWorldCard__46` (46) |
| `newGame` | 08 | `newGame__27` (27) |
| `openClash` | 39 | `openClash__58` (58) |
| `payWages` | 21 | `payWages__69` (69) |
| `phoneCenter` | ? | `phoneCenter__42` (42) |
| `ptsHTML` | 24 | `ptsHTML__60` (60) |
| `ptsWire` | 24 | `ptsWire__60` (60) |
| `raceLine` | 35 | `raceLine__49` (49) |
| `renderPurse` | 20 | `renderPurse__42` (42) |
| `resize` | 25 | `resize__42` (42) |
| `rewMult` | 11 | `rewMult__51` (51) |
| `runEvent` | 12 | `runEvent__48` (48) |
| `showNews` | 02 | `showNews__63` (63) |
| `slotHTML` | 21 | `slotHTML__88` (88) |
| `startCrisis` | 02 | `startCrisis__64` (64) |
| `statusTurnStart` | 07 | `statusTurnStart__49` (49) |
| `storyIlsa` | 38 | `storyIlsa__47` (47) |
| `tTurn` | 10 | `tTurn__27` (27) |
| `talBonus` | 10 | `talBonus__27` (27) |
| `talDmg` | 09 | `talDmg__27` (27) |
| `talHit` | 09 | `talHit__27` (27) |
| `travAuto` | 40 | `travAuto__40` (40) |
| `useOnEnemy` | 07 | `useOnEnemy__49` (49) |
| `w48rekrut` | 48 | `w48rekrut__80` (80) |
| `warDay` | 33 | `warDay__57` (57) |
| `warVictory` | 33 | `warVictory__58` (58) |
