# Implementation plan
1. Specify movement, safe escapes, fuse timing, blast occlusion, chain reactions, enemy clearance, hidden exits, lives and progression with Node tests.
2. Implement a pure fixed-step game with an authored starter garden and seeded later plots.
3. Serve a LiveView shell, isolate Canvas updates, draw sprites, add keyboard, touch and synthesized cues.
4. Run ExUnit and play from / in Chromium. Uncover the locked gate, defeat both enemies, enter the open gate and reset using normal input.
5. Review security boundaries, dependencies and diff before commit.
