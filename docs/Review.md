# Lost Legion · Review build 01

The pitch asks whether changing a whole formation can feel as immediate as raising a single shield. The defining test is the opening arrow volley. Follow the staff, the ranks and the eagle through the switch, then judge whether contact reads even with the audio muted.

## Baseline

[Development standards](https://github.com/jaychtw/development-standards/tree/9de719466e968fb107dbbf317c667bd5e7a3f210) at AICP 3.2.0 and UGDS 2.3.0, including the appearance and motion references. The gameplay brief and five visual references guided staging. The first destination is a private review build.

## Timing and direction

Five environments each have three waves. The final signal in each wave lasts 3.5, 2.5, 2.0, 1.6 or 1.3 simulation seconds according to level. An earlier signal in a feint can be shorter. The true attack gets the full window. The last valid input wins. Once the meter is empty, the attack closes for another 0.17 to 0.69 seconds while a late order seats the shields. Crowds disperse on failure and reset at 1.55 seconds. The first level eases enemy approach speed while leaving the reaction clock legible.

Plate roughness, curved shields, painted wear, environmental reflections, wet road relief and foot shadows carry the close view. Mist softens the distance. Step phase follows travel. Each soldier has a persistent place in each formation. A delayed ripple carries the order from the staff to the front. A brief impact hold and damped camera kick accompany contact unless reduced motion is active.

## Evidence

| Check | Status | Scope |
|---|---|---|
| Campaign | Pass | All 16 outcomes, tutorial gates, 15 waves, 22 signals, the final triple change, last legal input, late input rejection, pause, retry, assisted play and replay. |
| Roman spacing | Pass | 60 bodies across 170 scripted changes and 2,600 sampled poses at 30 simulation steps per second. Minimum measured horizontal torso-center separation was 0.4455 m. This does not measure contact between weapons or fabric. |
| Enemies and sound | Pass in simulation | Normal and assisted campaigns, finite enemy matrices and all four rout types. Mock audio graph tested repeat triggers, mute, voice cleanup and recovery. |
| Packaged controls | Pass in emulation | Embedded WebPs decoded. Built scripts ran in Node with a virtual DOM, real canvas HUD and renderer spy. Checked keyboard and button activation, portrait taps, gamepad edges, gamepad loss, settings, hidden tab, retry, storage failure, resume and end. |
| In-engine views | Pass offscreen | Five campaign states rendered at 1280 by 720 on macOS using the C++ target with the Apple Software Renderer. The terrain, character, effect and HUD code produced the frames under docs/frames. Separate checks included the watchtower reveal, EN and Traditional Chinese menus and tutorial prompts. |
| Browser and hardware | Not verified | Live local browser launch was unavailable in the build environment. Direct-file browser boot, physical touch and controller behavior, continuous playback, speaker mix, screen-reader use and device frame rates need live testing. |

## Presentation and remaining work

This original WebGL 2 proof of concept demonstrates the formation mechanic. It is a stylized treatment of the target. The distant terrain uses illustrated plates. Crowd motion is procedural. Closely packed shields, shafts and cloth can overlap, and a rapid change can produce foot sliding. Combat resolves at the formation level. The prototype has no individual casualty simulation, captured acting, recorded voices, music, native console build or platform certification.

For a supervised first play, start with sound muted and ask the player to identify the incoming threat before choosing a counter. After the tutorial, watch the first false volley on the bridge. If players see the riders yet cannot change in time, check controller latency and frame pacing before extending the timer. Repeat in the storm with effects enabled. On a physical device, also interrupt a threat with pause or focus loss, change language, disconnect the controller and retry a missed order.

The pitch pages distinguish the illustrated cover and the offscreen in-engine renders. The suggested production encounter is a proposal. This project has no publisher affiliation or approval.
