# Simulated expert review, and what was done about it

**This is not an independent review.** On 1 December 2026 the author asked an AI assistant (Claude) to role-play an experienced practitioner in alarm management, ICS security, process safety and AI security, and to critique the game. The points below came from that exercise. They were produced from the game's text and code, not from field experience, and they have not been confirmed by any real expert. Treat each as a hypothesis for a qualified reviewer to confirm or reject. This page is **not** an entry in the review log in [EXPERT-REVIEW.md](EXPERT-REVIEW.md), and the game must not be described as expert-reviewed because of it.

It is kept here because it is useful to a real reviewer: it shows what has already been questioned and what changed in response.

| # | Finding | Status |
|---|---|---|
| 1 | Round 3 had an attacker in the controller switch off a safety system that the orientation said takes no orders from the controller, and never said how | **Changed.** The debrief now says it was reached through a shared engineering network, the orientation notes that a safety system's engineering workstation and network can become a shared path, and a new "What the attacker needed first" section was added |
| 2 | "Hardwired pressure transmitter" is the wrong real-world name for a brass gauge: a transmitter is only independent if it feeds a separate indicator | **Changed** to "Local pressure gauge (or independent transmitter)", with the distinction explained |
| 3 | "Relief valve" was the equivalent of "Vent steam", but relief valves are passive safeguards that operators do not open | **Changed** to "Manual vent valve", with the difference explained |
| 4 | Round 5 conflated filtering an alarm list, shelving and suppressing alarms, and showed only a count on the HMI | **Changed.** Buttons renamed ("Filter out low-priority alarms", "Suppress all alarms"), the debrief separates the three actions, and it says the count-only HMI is a deliberate simplification |
| 5 | The allow-list scored full marks with no mention that address-based lists are weak | **Changed.** The option text and debrief now say so, citing the CISA HatMan report's remark about IP-based access lists |
| 6 | "A physical key switch" overstated what a key switch achieves | **Changed.** The debrief now says a key switch alone is not enough, citing the same report |
| 7 | Round 2's controller accepted a 37 °C jump in one tick; real systems validate signals | **Changed in the debrief** (rate-of-change limits, deviation alarms, burnout detection, redundant sensors). The mechanic is unchanged |
| 8 | The attacker needs no preparation, which flatters attackers and understates defenders' chances | **Changed.** Rounds 3, 4 and 6 now have a "What the attacker needed first" section |
| 9 | Scoring rewarded letting the safety system trip over an early shutdown, and the 85 °C rule ties a decision to a quality band, not a defined limit | **Partly changed.** The order is now justified shutdown (70), false alarm (35), safety-system trip (25), blowup (0). The 85 °C rule remains, now disclosed as a simplification (assumption M6 asks reviewers about it) |
| 10 | Round 2's solution depends on the slider's default revealing the open-loop heat | **Disclosed** in the best-play note. The mechanic is unchanged |
| 11 | Alarm rates are in ticks, not per ten minutes | **Added** a hedged statement of commonly cited benchmarks. The figures are **unverified**, marked as such in the claims register, and need a reviewer's check against the current editions |
| 12 | The "AI" is a script with an obvious injection, and a visible source label teaches vigilance as the control | **Changed.** The brief says it is a script, the debrief says real injections are subtler, and it says not to rely on a person spotting a label. The gameplay still lets a careful player win by dismissing the note, which has not been changed |
| 13 | Missing: automation bias, calibration of "94% confidence", and an assistant fed a spoofed view | **Added** to the round 6 debrief. A playable round combining rounds 3 and 6 remains on the roadmap |
| 14 | Cite OWASP LLM01 (prompt injection) as well as LLM06 | **Added** (page read) |
| 15 | The convenience bonuses rewarded insecure designs | **Removed** for both the flat network and autopilot. A flat network handled perfectly now scores the same as the secure designs |

## Not done

- **A learning measure.** There is still no pre/post check of whether anyone learns anything. That is the most valuable missing piece.
- **Coverage gaps** the review listed: asset inventory, remote and vendor access, credentials, backups and manual-operation recovery. They are stated as out of scope in [STANDARDS-MAP.md](STANDARDS-MAP.md).
- **Real review.** Everything above still needs a real practitioner. Use [EXPERT-REVIEW.md](EXPERT-REVIEW.md).
