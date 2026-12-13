# Rooftop encounter

See AGENTS.md for the portfolio specification. The engine simulates at 60 Hz with up to 100 ms catch-up. The canvas is 640 × 360 and the CSS stage accommodates touch controls. Simulated feet rest at y=305. The hero uses a 90-unit sprite and the boss a 136-unit sprite, aspect-corrected at draw time.

Move with A/D or arrows. W, Up or Space jumps. S or Down accelerates descent. Hold J or click to slash. K or Shift dashes. L or E spends five hits on Refactor Burst. Escape toggles pause while the fight is in view. The demo uses the same inputs internally and never awards XP.

A swing spends eight ticks winding up, three in its active pose, then 18 in recovery. Damage resolves once on tick nine. Hit-stop lasts three or four ticks. A dash lasts 12 ticks and grants 22 ticks of immunity. At 650 and 320 HP the encounter advances and the next hazard switches to the new phase. Victory sets a local clear flag. Runs and sound settings reset on reload.
