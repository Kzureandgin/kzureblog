# T8 Feedback in Amplifiers

We know that a bare amplifier does not amplify very well. There is a way to tame those problems, and that is the topic of this issue — feedback.

> In the last few issues we used transistors as switches and amplifiers. A directly built amplifier still has quite a few flaws: gain drifts with temperature, the waveform distorts, and the bandwidth is narrow. Feedback is the core technique built specifically to cure these problems.

## What Is Feedback?

> **Feedback** is the process of returning part or all of the output signal to the input through a circuit.

Drawn as a block diagram, the idea is clear: the signal enters the **basic amplifier A** from the input and produces an output; part of the output travels back through the **feedback network F** to the input, where it combines with the input signal before being amplified again. The path closes on itself into a loop, so an amplifier with feedback is also called a **closed-loop amplifier**.

| Concept | Meaning |
| :--- | :--- |
| Open loop | No feedback path; output does not affect input, gain is simply `A` |
| Closed loop | A feedback path exists; output affects input, gain becomes `A_f` |
| Feedback network | The part of the circuit that "carries" the output back to the input |
| Feedback factor | `1 + AF`, the key measure of feedback strength — larger means stronger feedback |

> Memory tip: feedback is essentially **"telling the input what the result was"**. The general closed-loop gain is `A_f = A / (1 + AF)`, and most conclusions in this issue follow from it.

## Why Do We Need Feedback?

A directly built amplifier has four typical flaws: transistor `β` varies strongly with temperature, units of the same model differ widely, large signals cause nonlinear distortion, and the bandwidth is not wide enough. With **negative feedback**, we trade gain for a full set of performance improvements:

| Performance | No feedback | With negative feedback |
| :--- | :--- | :--- |
| Gain stability | Poor — gain changes as `β` changes | Stability improved by `1 + AF` |
| Nonlinear distortion | Large | Reduced to about `1/(1+AF)` |
| Bandwidth | Narrow | Widened to about `1 + AF` |
| Input / output resistance | Set by the circuit itself | Can be raised or lowered as needed |

- **Stable gain**: relative gain change shrinks to `ΔA_f/A_f = (ΔA/A)/(1+AF)`. With deep feedback the gain barely depends on device parameters.
- **Cleaner waveform**: distorted output is fed back and partly cancels at the input, noticeably reducing nonlinear distortion.
- **Wider bandwidth**: the upper cutoff rises and the lower cutoff falls, widening the usable frequency range.
- **Changed impedance**: series feedback raises input resistance, shunt feedback lowers it; voltage feedback lowers output resistance, current feedback raises it.

> Be clear about the cost: negative feedback **lowers** the gain in exchange for stability. There is no free lunch — the denominator in `A_f = A/(1+AF)` is the price. Deeper feedback means more gain lost but better stability.

## Types of Feedback

### 1. The Feedback Amplifier

**The entire amplifier with feedback applied**, also called a closed-loop amplifier. It has two parts:

- **Basic amplifier**: the core that does the amplifying (a single transistor, multiple stages, or even an op-amp)
- **Feedback network**: the path that carries the output back to the input

To decide whether a circuit is a feedback amplifier, check whether the output reaches the input through some path. If such a loop exists, it is a feedback amplifier.

### 2. The Feedback Circuit

The **feedback circuit** is the network just described — the circuit bridged between output and input specifically to carry the feedback signal.

- Usually built from **passive components** such as resistors and capacitors (divider resistors, emitter resistors)
- May also contain **active components** such as transistors
- It sets the feedback amount `F`; with deep negative feedback the gain is decided almost entirely by it (`A_f ≈ 1/F`)

> Tip: that unassuming resistor in the circuit is often the key to the feedback network. Whenever you see a component "bridging" output and input, suspect a feedback path.

### 3. Combining the Feedback Circuit and the Amplifier

Combining the basic amplifier `A` with the feedback network `F` forms a complete closed-loop system:

![Figure 1 Basic block diagram of a feedback amplifier](./assets/class2-4/feedback-block.webp)

The signal is subtracted from the feedback quantity at the summing point to produce the net input, which is then amplified. The basic relations are:

- Net input: `U_id = U_i − U_f`
- Closed-loop gain: `A_f = A / (1 + AF)`
- Feedback coefficient: `F = X_f / X_o` (feedback quantity divided by output quantity)

When `AF ≫ 1` the circuit enters **deep negative feedback**, where `A_f ≈ 1/F` — the gain depends only on the feedback network and almost not at all on the amplifier itself. This is why precision amplifiers all use deep negative feedback: a stable, accurate resistor network "disciplines" the unstable transistor.

## Judging the Feedback Type

Judging feedback type is the focus of this chapter and a frequent exam topic. Judge in four steps: **positive/negative → voltage/current → series/shunt → feedback or none**.

### 1. Positive Feedback

Feedback that **strengthens** the net input at the input side and increases the gain is positive feedback.

The method — **instantaneous polarity**:

1. Assume the input is positive at a given instant and mark it `+` on the diagram
2. Follow the signal path and deduce the instantaneous polarity at each point (common-emitter inverts, emitter follower does not)
3. Trace the output polarity back along the feedback path to the input
4. See whether the feedback adds to or cancels the input at the summing point

> Judgment rule: **back at the input, same direction means positive, opposite means negative**. Positive feedback makes the output grow and is used in oscillators; amplifiers generally avoid it.

Here is a complete judgment walkthrough using instantaneous polarity:

![Figure 2 Judging feedback polarity with instantaneous polarity](./assets/class2-4/feedback-polarity.webp)

### 2. Negative Feedback

Feedback that **weakens** the net input at the input side and reduces the gain is negative feedback.

Using instantaneous polarity: if the feedback signal has opposite polarity to the original input and cancels it (`U_id = U_i − U_f`), it is negative feedback. All the performance benefits described earlier refer to **negative feedback**.

> A quick intuition: if an increase in output "feeds back to suppress" the input, forming self-regulation, it is negative feedback; if the output increase "feeds back to encourage" the input and snowballs, it is positive feedback.

### 3. Voltage Feedback

Classified by **what is sampled at the output**. If the feedback signal is taken from the **output voltage**, it is voltage feedback.

- The feedback network is **in parallel** with the output, sampling voltage
- Judgment: **short the output for AC** (set `U_o = 0`); if the feedback signal disappears, it is voltage feedback
- Feature: **lowers output resistance**, stabilizes output voltage, suited to voltage amplification

> Memory tip: voltage feedback "watches the voltage" — short the output and the voltage is gone, so the feedback is gone too.

### 4. Current Feedback

If the feedback signal is taken from the **output current**, it is current feedback.

- The feedback network is **in series** with the output, sampling current
- Judgment: **open the output for AC** (set `I_o = 0`); if the feedback signal disappears, it is current feedback
- Feature: **raises output resistance**, stabilizes output current, suited to constant-current sources

> Memory tip: current feedback "watches the current" — open the output and the current stops, so the feedback stops too. This is the exact complement of the voltage-feedback test.

### 5. Series Feedback

Classified by **how signals are combined at the input**. If the feedback signal and the input signal are **added in series as voltages**, it is series feedback.

- The feedback quantity `U_f` sits in the input loop, net input voltage `U_id = U_i − U_f`
- Judgment: see whether the feedback connects to a **different node** from the input (one at the base, one at the emitter), forming a series voltage comparison
- Feature: **raises input resistance**, suited to sources with small internal resistance

### 6. Shunt Feedback

If the feedback signal and the input signal are **added in parallel as currents**, it is shunt feedback.

- The feedback quantity `I_f` joins the input current at the same node, net input current `I_id = I_i − I_f`
- Judgment: see whether the feedback connects to the **same node** as the input, the two currents merging there
- Feature: **lowers input resistance**, suited to sources with large internal resistance

> Memory tip: **series looks at voltage, shunt looks at current; series raises input resistance, shunt lowers it**. The four topologies are simply the two-by-two combinations of voltage/current with series/shunt.

### 7. Zero (No) Feedback

A circuit with **no feedback path**, where the output cannot influence the input in any way, is in the no-feedback (open-loop) state.

- A basic amplifier working alone has no feedback
- Once an emitter resistor is **bypassed** by a capacitor, AC feedback is cut off
- Judgment: trace outward from the output node; if no path leads back to the input, there is no feedback

> Pitfall: many circuits have **DC feedback but no AC feedback** — with the emitter resistor unbypassed, both DC and AC are fed back; add a bypass capacitor and AC feedback disappears while DC feedback remains. Always distinguish the **DC path** from the **AC path** when judging.

## Feedback Judgment Exercises

Use a fixed four-step routine: **check for feedback → positive or negative → voltage or current → series or shunt**. Here are three classic circuits.

**Exercise 1**: An emitter follower (common-collector circuit), output taken from the emitter, collector tied to the supply.

<details>
<summary>Answer</summary>
The emitter resistor feeds the entire output voltage back into the input loop; the sampled quantity is output voltage (short the output and feedback disappears) → **voltage feedback**. The feedback voltage is compared in series with the input voltage and weakens the net input → **series negative feedback**. Conclusion: **voltage-series negative feedback** (feedback coefficient 1, i.e. 100% feedback), featuring high input resistance and low output resistance, often used as a buffer.
</details>

**Exercise 2**: A voltage-divider biased amplifier whose emitter resistor `R_E` has no bypass capacitor.

<details>
<summary>Answer</summary>
The voltage across `R_E` is proportional to output current (open the output and feedback disappears) → **current feedback**. The feedback voltage `U_f = I_E·R_E` sits in series in the input loop and weakens the net input → **series negative feedback**. Conclusion: **current-series negative feedback** exists for both DC and AC, stabilizing the quiescent point and raising input resistance. Add a bypass capacitor across `R_E` and AC feedback is cut off, leaving only DC feedback.
</details>

**Exercise 3**: A resistor `R_f` between collector and base, output taken from the collector.

<details>
<summary>Answer</summary>
Feedback is taken from the collector voltage (short the output and feedback disappears) → **voltage feedback**. The feedback current joins the input current at the base node → **shunt feedback**. By instantaneous polarity, the common-emitter output is inverted and the signal returned to the base weakens the net input → **negative feedback**. Conclusion: **voltage-shunt negative feedback**, with both input and output resistance lowered.
</details>

> Judgment rule: **short the output to test voltage, open the output to test current; same node means shunt, different nodes means series; instantaneous polarity settles positive or negative**.

## Applications of Feedback

Feedback has two main lines of use: **negative feedback improves performance**, **positive feedback generates oscillation**.

### The Four Negative-Feedback Topologies

![Figure 3 Four negative-feedback topologies and their effect on resistance](./assets/class2-4/feedback-topologies.webp)

| Topology | Stabilizes | Input resistance | Output resistance | Typical use |
| :--- | :--- | :--- | :--- | :--- |
| Voltage-series | Output voltage | Raised | Lowered | Emitter follower, op-amp non-inverting |
| Voltage-shunt | Output voltage | Lowered | Lowered | Transimpedance amp, photoconversion |
| Current-series | Output current | Raised | Raised | Constant-current source, V-to-I converter |
| Current-shunt | Output current | Lowered | Raised | Current amplifier, I-to-I converter |

> Memory tip: **series vs shunt changes input resistance, voltage vs current changes output resistance** — to raise a given resistance, pick the matching topology.

### Typical Applications

- **Stable gain**: an op-amp has an open-loop gain of tens of thousands; deep negative feedback pins the gain precisely to a resistor ratio such as `1 + R_f/R_1`.
- **Emitter follower**: voltage-series negative feedback yields high input resistance and low output resistance, used for impedance matching between stages.
- **DC regulated supply**: the sampled output voltage is compared with a reference, and the error is fed back to adjust the pass transistor, keeping the output constant.
- **Constant-current source**: current negative feedback stabilizes output current for LED drivers and charging circuits.

### Applications of Positive Feedback

Although positive feedback makes an amplifier "run away", that very property can be used to **generate signals**:

- **Sine-wave oscillators**: LC and Wien-bridge oscillators rely on positive feedback to sustain oscillation, starting once phase and amplitude balance are met.
- **Schmitt trigger**: positive feedback creates hysteresis, turning slowly changing signals into square waves with sharp edges, used for wave shaping and noise immunity.
- **Regenerative amplification**: early radios used positive feedback to boost sensitivity (regenerative receivers).

> In one line: **negative feedback seeks stability, positive feedback seeks change**. Amplifiers need negative feedback for stable performance; oscillators need positive feedback to produce a waveform.

---

That is all for this issue. We covered the concept of feedback, the four judgment dimensions and typical applications. Next issue we move on to analyzing negative-feedback amplifier circuits. by and happy.

---

1. **Copyright**: © 2026 Kzure Lab. All rights reserved.
2. **Usage**: This article may be used for research. Send questions to chzurelab@outlook.com.
3. **Friend link**: www.codegin.top
