# Implementation plan
1. Specify movement, safe escapes, fuse timing, blast occlusion, chain reactions, enemy clearance, hidden exits, lives and progression with Node tests.
2. Implement a pure fixed-step game with an authored starter garden and seeded later plots.
3. Serve a LiveView shell, isolate Canvas updates, draw sprites, add keyboard, touch and synthesized cues.
4. Run ExUnit and play from / in Chromium. Uncover the locked gate, defeat both enemies, enter the open gate and reset using normal input.
5. Review security boundaries, dependencies and diff before commit.

## Scrolling campaign
Test camera bounds, remote fuse and chain behavior, pickup effects, new enemies, and the transitions into and out of bonus rounds. Replay the first plot, remote pickup, scroll and bonus through real inputs on both builds. Check the deployed version after publishing.

## Picture and sound
Verify the in-frame timer, camera strip and movement sounds. Check readability on mobile, play through a bonus transition and compare both builds with the published files.

## Motion pass
Measure a short gameplay sample and compare concurrent frames. Test walking speed, continuous enemy travel, frozen pause and blast feedback. Retest both browser entry points, new timings and the public deployment.

## Cast and score
Test all directions, animation frames, sprite dimensions and new audio cues. Check the cast in the actual game at desktop and touch sizes and verify the exported audio and live gameplay.

## Opening level revision
Test a deeper hidden gate, more visible enemies, mid-step reversal and bomb positioning. Check both builds with a full opening run and verify published files. Keep new sprites, level and music independent.

## Corridor movement
Test mid-lane stops, assisted turns, pod dispersal, starter range and flame duration. Verify the new hat, stride and blast frames in Chromium. Run through the first garden, remote detonation, bonus and reset with held keys on Phoenix and Pages.

## Opening pace
Check that the first plot requires a breach, reserves the radio for plot two and shows a hunter alert at close range. Test four walking poses per direction and horizontal enemy facings. Use ordinary keyboard and touch input through plot one, the bonus and plot two's first remote detonation.

## Enemy progression and exit alarm
Check each starting roster and bonus pool. Test uncovering a gate, overlapping fire, the alarm, reinforcement dispersal and unlocking again. Play both the safe route and the deliberate second hit through Chromium on the published site.

## Screen and mix
Verify 16 visible columns, camera boundaries, radar and narrow touch layout. Measure on-screen actor widths at equal display height, check the field and pod colors, and compare the first 35 seconds of mixed audio. Test the new 15-second theme, stage progression and alarm.
