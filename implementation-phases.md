# Mechanical Advantage Simulator implementation phases

Use [plan.md](plan.md) for the full requirements and the first layout in the [combined mockup](previews/mechanical-advantage-mockups.html) for the Classic workspace design.

## Decisions from the planning conversation

- Use the shared three-column LearnHW layout. On phones, stack setup, schematic and lift controls, then measurements and challenges.
- Write for a mixed class. Show one short prompt to try a lift and put the mechanical advantage calculation behind an expandable control.
- Use the pulley for the same-height comparison and retain the lever’s 20° endpoint. The pulley drawing illustrates the rope path and motion. The readout gives actual travel.
- Keep the **Last check** result visible during pause and resume. The next check replaces it. Setup changes and resets clear it.
- If Space and Enter are held together, lifting continues until both are released. Losing focus or hiding the tab pauses the lift immediately and requires a fresh press.
- Verify direct navigation and refresh with the local Firebase Hosting emulator.

## At the end of every phase

Run the checks relevant to the phase. Report the changes, verification results, and any unverified behavior. Tell the user exactly what to review or test. Disclose any decisions made without their input and why. Give them the next phase’s copy-ready prompt, then stop. After Phase 4, give a final review checklist.

Start each phase in a fresh session after the user reviews the preceding phase. Check the working tree before editing, carry forward prior phase work, and preserve unrelated edits. The existing Firebase changes and `public/404.html` predate widget implementation.

## Phase 1 — Physics model and tests

Build pure model functions for pulley and lever geometry, force, travel limits, rise, work, and active time. Use the formulas and limits in `plan.md`. Add Vitest tests for all four pulley setups, lever fulcrum extremes, changing beam length at a fixed fulcrum percentage, and work equality during and at the end of lifts.

**Review checkpoint.** Confirm that the four pulley configurations lift 1 m and each does 100 J of work at a 100 N load. Confirm that the 2 m lever requires approximately 33.33 N at 75% and 300 N at 25%, and that changing beam length at a fixed fulcrum percentage preserves the force ratio.

**Start in a fresh session**

> Read `AGENTS.md`, `plan.md`, and `implementation-phases.md`. Implement Phase 1 only. Add the pure pulley and lever models and their Vitest tests under `app/src/widgets/math/mechanical-advantage/`. Run the relevant checks. At the end, tell me what to review or test, disclose any decisions you made without my input, give me the copy-ready Phase 2 prompt, and stop.

## Phase 2 — Exploration interface and lift controls

Build the Classic workspace with the shared shell and metrics components. Add the Math card and lazy route, both labeled schematics, setup controls, the first-lift prompt, expandable calculations, and all measurements. Connect both machines to the Phase 1 model. Implement hold, pause, resume, completion, and reset behavior for mouse, touch, and keyboard.

**Review checkpoint.** Open the widget through the Math card. Try all pulley stages and both extremes of the lever’s fulcrum range. Hold Space and Enter together and release one at a time. Try switching tabs while lifting. On a narrow screen, check that schematic labels are readable and that the lift button stays in place as the readouts change.

**Start in a fresh session**

> Read `AGENTS.md`, `plan.md`, and `implementation-phases.md`. Inspect the Phase 1 work, then implement Phase 2 only. Use the first layout in `previews/mechanical-advantage-mockups.html` as the Classic workspace reference. Build the exploration UI, lift controls, schematics, Math card, and lazy route. Verify the route and hold controls locally. At the end, tell me what to review or test, disclose any decisions you made without my input, give me the copy-ready Phase 3 prompt, and stop.

## Phase 3 — Guided challenges

Add both optional challenges, check attempts against the unrounded model values, and show feedback for incorrect setups, incomplete lifts, and successful attempts. Implement the agreed **Last check** behavior and verify how challenge selection, setup changes, resets, and machine switching affect the current attempt.

**Review checkpoint.** Try a wrong, partial, and successful attempt in each challenge. Submit a partial attempt, resume, then check again to see the previous feedback replaced. Try **Reset motion**, **Reset all**, **Back to exploration**, and manually switching machines.

**Start in a fresh session**

> Read `AGENTS.md`, `plan.md`, and `implementation-phases.md`. Verify the exploration widget from Phase 2, then implement Phase 3 only. Add both challenges and test their feedback, exit, and reset behavior, including the agreed **Last check** persistence. At the end, tell me what to review or test, disclose any decisions you made without my input, give me the copy-ready Phase 4 prompt, and stop.

## Phase 4 — Integration and local acceptance

Review the current Firebase configuration and add the two Math rewrites if coverage is missing. Run the full test suite, lint, and build. Use the local Firebase Hosting emulator to verify direct navigation and refresh on both Math routes. Complete the desktop and phone checks from `plan.md` and fix regressions within scope.

**Review checkpoint.** Open and refresh `/math` and `/math/mechanical-advantage` through the emulator. Run a complete lift and submit one challenge in each mode. Review any verification gaps before considering the widget ready.

**Start in a fresh session**

> Read `AGENTS.md`, `plan.md`, and `implementation-phases.md`. Implement Phase 4 only. Run the full checks and verify both Math routes through the local Firebase Hosting emulator. Preserve unrelated Firebase edits, fix widget regressions you find, and report any checks you could not complete. At the end, give me a final review checklist, disclose any decisions you made without my input, and stop. Local verification is sufficient.
