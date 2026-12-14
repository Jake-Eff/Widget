# LearnHW Mechanical Advantage Simulator

## 1. Goal and first release

Build one LearnHW widget with **Pulleys** and **Levers** modes. Students configure a machine, hold a button to lift a load, and use live measurements to explain why a setup that requires less force can take more distance and time to complete the same lift.

The first release uses guided pulley stages, one adjustable first-class lever, and one optional challenge per machine. Motion uses an ideal, slow-motion model with a fixed input speed of **0.5 m/s**. The widget reports the force required for the selected setup. It assumes negligible machine weight, no friction, and a taut, inextensible pulley rope.

## 2. Page layout and visual design

- Use the three-column `WidgetShell` from LearnHW’s style guide. Put **machine selection and setup controls** on the left, the **interactive schematic and lift controls** in the center, and **live measurements and optional challenges** on the right. Reuse `MetricsDisplay`, shared form styles, buttons, panels, typography, and HW color tokens. The checked-in guide is the reference because the hosted page could not be verified. [LearnHW Style Guide source](app/src/admin/StyleGuide.tsx)
- On phones, stack the setup, schematic, and information panels using the existing shell breakpoints. Keep the hold button, lift progress, and current load rise directly under the diagram. Reserve room for those values so the button stays in place while a student holds it.
- Draw each machine as a responsive, labeled schematic. Show where effort acts, where the load is attached, which parts are stationary, and which parts move. Use arrow direction, labels, and line styles alongside color. Keep labels readable in all four pulley configurations and at both extremes of the lever’s fulcrum range.
- In the information panel, show **Mechanical advantage**, **Required effort**, **Effort travel**, **Load rise**, **Active time**, **Input work**, and **Output work**. Use ×, N, m, s, and J as appropriate. Below the numbers, show the current mechanical advantage calculation using either the supporting-strand count or the two lever arm lengths. Render all measurements as text outside the schematic so they remain available to keyboard and screen reader users.

## 3. Shared interaction and state

| Control or event | Behavior |
|---|---|
| First visit | Open in Pulleys with one fixed pulley, a 100 N load, and zero travel. The lever defaults are a 2 m beam and a fulcrum 75% of the way from the effort end. |
| Load weight | Slider from 10 to 200 N in 10 N steps. Display its current value beside the label. Share this setting across modes. |
| Switch machines | Keep each machine’s configuration for the session. Start the selected machine at rest with zero active time. |
| Change the load or configuration | End the current hold and reset travel and active time. Immediately update the diagram and required effort. |
| Hold to pull / Hold to push | Start or resume motion at 0.5 m/s of effort travel. Support mouse, touch, Space, and Enter. |
| Release or lose input | Pause at the current position. Handle pointer cancellation, lost pointer capture, key release, focus loss, and a hidden tab. Require a fresh press to resume. |
| Reach the travel limit | Stop at the exact endpoint, display **Lift complete**, and keep the completed measurements visible. |
| Reset motion | Return the machine to rest, retain the current setup and challenge, and clear feedback about the previous run. |
| Reset all | Keep the current machine selected. Restore its configuration and the shared load to their defaults. Clear motion and challenge state. |

Keep state in the page for the current session. Store the active mode, load weight, both configurations, accumulated effort travel, and optional challenge selection and feedback. Derive position, force, work, and active time from the configuration and effort travel. A browser refresh starts a fresh session.

Advance travel from animation frame timestamps while the hold is active. Clamp each update at the setup’s maximum effort travel. Derive active time as `effort travel / 0.5`, so the clock stays frozen during pauses and stops at the exact completion time even if the last animation frame overshoots. Ignore keyboard repeat events and ensure simultaneous inputs advance just one run.

## 4. Pulley mode

**Setup.** Provide **Add pulley stage** and **Remove pulley stage** buttons and show the current moving-pulley count. Disable Remove at zero stages and Add at three. Update the rope path and mechanical advantage as soon as the setup changes.

| Moving stages | Fixed pulleys | Moving pulleys | Mechanical advantage | Rope travel for 1 m rise | Active time |
|---|---:|---:|---:|---:|---:|
| 0 | 1 | 0 | 1× | 1 m | 2 s |
| 1 | 1 | 1 | 2× | 2 m | 4 s |
| 2 | 2 | 2 | 4× | 4 m | 8 s |
| 3 | 3 | 3 | 6× | 6 m | 12 s |

- **Route the rope.** In the fixed-only setup, attach the load to one rope end and run the rope over the fixed pulley to a downward-facing effort end. For one or more stages, anchor the rope to the fixed support and alternate under a moving pulley and over a fixed pulley, ending at the downward-facing effort end. Connect every moving pulley to the same load block so they rise together. Highlight the single rope segment supporting the load in the fixed setup and the two supporting segments per moving pulley in the staged setups. Give the free effort segment its own label.
- **Show the motion.** Keep the fixed support and upper pulleys stationary. Move the load and lower block upward as the effort end travels downward. Use a schematic rope view with an explicit travel readout so 6 m of effort travel fits alongside a 1 m load lift on a small screen.
- **Calculate the readouts.** Use `required effort = load weight / mechanical advantage`, `load rise = rope travel / mechanical advantage`, and `maximum rope travel = mechanical advantage × 1 m`. Compute input work as required effort times rope travel and output work as load weight times load rise. For a 100 N load, the four required forces are 100 N, 50 N, 25 N, and about 16.67 N.

## 5. Lever mode

**Setup.** Provide a beam-length slider from **1 to 4 m** in **0.1 m** steps and a fulcrum slider from **25% to 75%** in **one percentage-point** steps. Measure the fulcrum position from the effort end. Keep its percentage when the beam length changes. Display total length and both arm lengths in meters.

- **Draw the mechanism.** Place effort and load at opposite ends of a horizontal beam at rest. Label the fulcrum and both arms. During the lift, rotate the rigid beam about its fulcrum so the effort end moves down and the load end rises. Keep force arrows vertical while the beam rotates.
- **Derive the geometry.** For beam length `L` and fulcrum fraction `f`, use `effort arm = L × f` and `load arm = L × (1 − f)`. Use `mechanical advantage = effort arm / load arm` and `required effort = load weight / mechanical advantage`. The permitted fulcrum range keeps both arms positive.
- **Convert travel into lift.** Cap beam rotation at **20°**. Maximum effort travel is `effort arm × sin(20°)`. At any point in the run, derive the angle from `asin(effort travel / effort arm)` and calculate load rise as `load arm × sin(angle)`. Compute work from the two vertical travel distances and their respective forces.
- **Explain what length changes.** At a fixed fulcrum percentage, changing total beam length scales both arms together. It changes the input travel, lift height, and time to reach 20° while preserving the force ratio. At a fixed length, changing the fulcrum percentage changes the force ratio.

## 6. Optional guided challenges

Show two challenge choices in the information panel. Selecting one opens the matching machine, retains its configuration and the current load weight, and starts a fresh run. Keep the normal setup and lift controls available while the challenge is active. Students submit the current attempt with **Check my run**.

| Challenge | Student task | Success condition |
|---|---|---|
| **Halve the pulling force** | Lift the load 1 m using half the effort it would take with one fixed pulley. | The setup has exactly 2× mechanical advantage and the load has reached 1 m. |
| **Triple the lever’s force** | Set up the lever for 3× mechanical advantage and complete the lift. | The setup has 3× mechanical advantage and the lever has reached its 20° limit. |

Check the unrounded model values. If the setup misses the target, give a hint to count supporting strands or compare arm lengths. If the setup is correct and the lift is incomplete, show the remaining rise in meters for pulleys or rotation in degrees for the lever. On success, confirm the result using the measured effort and travel. Clear feedback when the setup or run changes. Students can reset motion and retry, or choose **Back to exploration** and keep the current setup and position. Switching manually to the other machine exits the active challenge.

## 7. Implementation and verification

- Add a lazy-loaded React and TypeScript widget at `/math/mechanical-advantage`, a card under **Math → Interactive Tools**, and a link back to Math. Use pure model functions for the limit and readouts of each machine. Feed the same results to the schematic, metrics, and challenge checker.
- Use the existing Vite and Firebase Hosting setup. Verify that entering the widget URL directly and refreshing serve the React app. If the hosting configuration lacks matching rewrites, add exact rewrites for `/math` and `/math/mechanical-advantage` to `/index.html`.
- Add model tests for all four pulley setups, both ends of the lever’s fulcrum range, and changing lever length at a fixed fulcrum percentage. At a 100 N load, every pulley setup should do **100 J** of input and output work after a 1 m lift. With a 2 m lever, verify about **33.33 N** of effort at 75% and **300 N** at 25%. Compare input and output work at intermediate positions and at the travel limit.
- Check in a browser that hold, release, resume, reset, and switching modes behave as specified. Verify that a paused or hidden tab adds no travel, that no input moves the machine past its limit, and that all four rope paths and lever extremes remain readable on a phone. Try wrong, incomplete, and successful submissions for both challenges. Run `npm test`, `npm run lint`, and `npm run build` from `app` and verify the Math listing and direct hosted routes.
