# T9 Pushbutton and Contactor Double-Interlock Forward/Reverse Control Circuit

> Last issue we took apart the contactor-interlocked forward/reverse circuit: the normally closed auxiliary contacts of the two contactors block each other. It is safe, but operationally it only allows "forward—stop—reverse"; direct changeover is not possible.
> This issue adds another lock — the **normally closed contacts of compound push buttons**. Two layers of interlocking together form the **pushbutton and contactor double-interlock forward/reverse control circuit** commonly seen in factories. It keeps the reliability of hardware interlocking while allowing the motor to reverse direction directly while running.

## 1. Why Add a "Double Interlock"

### The limitation of contactor interlocking alone

The contactor interlock in T8 solves just one problem: **KM1 and KM2 must never pull in at the same time.** A normally closed auxiliary contact of KM1 is inserted into the KM2 coil circuit, and a normally closed auxiliary contact of KM2 is inserted into the KM1 coil circuit.

The problem is that while the motor runs forward, KM1 is pulled in, so the KM1 normally closed contact in the reverse circuit is **open**. Even if the reverse button SB3 is pressed, KM2 receives no power. The stop button SB1 must be pressed first; only after KM1 releases and its normally closed contact resets does the reverse circuit become ready again.

> Operating characteristic of contactor interlocking: **forward—stop—reverse, reverse—stop—forward.** Pressing the reverse button directly produces no response.

In addition, a contactor has an inherent mechanical release time. Residual magnetism in the core or a weak return spring can prolong that time. Pressing the reverse button immediately after stopping may produce "no response at first, works if pressed again a moment later" because the normally closed contact has not yet reset.

### What double interlocking solves

On top of contactor interlocking, double interlocking uses a pair of **compound buttons**: each start button carries both a normally open contact and a normally closed contact, mechanically linked inside the button.

- Pressing the forward button SB2: its **normally closed contact opens the reverse circuit first**, then its normally open contact closes the forward circuit;
- Pressing the reverse button SB3: its **normally closed contact opens the forward circuit first**, then its normally open contact closes the reverse circuit.

"Break before make" is guaranteed by the button's mechanical structure, so direction changes no longer require pressing stop. Contactor interlocking remains in place as an independent line of defense.

| Item | Contactor interlock (T8) | Pushbutton + contactor double interlock (T9) |
| :--- | :--- | :--- |
| Interlocking elements | NC auxiliary contacts of KM1 and KM2 | Contactor NC auxiliaries + compound button NC contacts |
| Changeover | Forward—stop—reverse | Direct reverse while running forward, and vice versa |
| Safety logic layers | 1 | 2, mutually independent |
| Operation | Extra stop step; release delay possible | Direct, responsive changeover |
| Applications | Infrequent reversal, strict operating sequence | Machine tables, hoisting equipment, frequent reversal |

> Memory tip: **the contactor interlock enforces "not both on"; the button interlock enforces "break the other direction first."** Only the two together make direct reversal safe.

## 2. Circuit Composition and Operation

### Main circuit

The main circuit is exactly the same as in T8: three-phase supply → disconnect switch QS → main fuses FU1 → KM1 / KM2 main contacts → thermal relay FR → motor M.

- KM1 connects in the L1—L2—L3 sequence for forward rotation;
- KM2 **swaps any two phases** at the incoming or outgoing end, feeding a reverse sequence for reverse rotation;
- The heating elements of FR are connected in series after the two paths merge and before the motor, so overload current passes through the same elements in either direction.

Double interlocking changes only the control circuit, not the main circuit.

### Control circuit

The control circuit is taken from two phase lines, passing in sequence through FU2, the normally closed contact of FR (95—96), and the normally closed stop button SB1. It then splits into forward and reverse branches.

Taking the forward branch as an example:

- **SB2 normally open contact**: forward start button;
- **KM1 normally open auxiliary contact**: connected in parallel with SB2 NO for self-holding;
- **SB3 normally closed contact**: the NC contact of the reverse button, inserted in the forward branch for pushbutton interlocking;
- **KM2 normally closed auxiliary contact**: inserted in the forward branch for contactor interlocking;
- **KM1 coil**: finally connected to the other phase line.

The reverse branch is fully symmetrical: SB3 NO in parallel with KM2 NO for self-holding, in series with SB2 NC (pushbutton interlock) and KM1 NC (contactor interlock), then the KM2 coil.

The logic expressions make this clearer:

```text
KM1 coil = FR(NC) · SB1(NC) · [SB2(NO) ∨ KM1(NO)] · SB3(NC) · KM2(NC)
KM2 coil = FR(NC) · SB1(NC) · [SB3(NO) ∨ KM2(NO)] · SB2(NC) · KM1(NC)
```

Two details matter:

1. **The self-holding contact is parallel only with its own start NO contact.** It must not bypass the interlocking contacts; otherwise a single button press would defeat the interlock.
2. **The button's NC contact must be inserted in the *other* coil circuit**: SB2 NC in the KM2 circuit, SB3 NC in the KM1 circuit. Putting it in its own circuit prevents starting or causes repeated chattering.

### Operating sequence

**Forward start:**

1. Press SB2 → its NC contact opens the reverse branch first → its NO contact closes;
2. Current flows FR(NC) → SB1(NC) → SB2(NO) → SB3(NC) → KM2(NC) → KM1 coil;
3. KM1 pulls in, its main contacts start the motor forward, and its NO auxiliary contact closes for self-holding;
4. KM1's NC auxiliary contact opens the reverse branch, engaging contactor interlocking;
5. Release SB2: its NO contact opens, but the KM1 self-holding contact keeps the coil energized. SB2's NC contact restores closed, while the reverse branch remains broken by KM1's NC auxiliary contact — KM2 cannot be energized by mistake.

**Direct reversal from forward:**

1. Press SB3 → its NC contact opens the forward branch first (pushbutton interlock acts first);
2. The KM1 coil de-energizes and releases → KM1 main contacts and self-holding contact open, and KM1's NC auxiliary contact resets;
3. SB3's NO contact closes → current flows through SB2(NC) → KM1(NC) → KM2 coil;
4. KM2 pulls in and the motor reverses; KM2's NO auxiliary contact self-holds and its NC auxiliary contact opens the forward branch;
5. Release SB3; KM2 stays in via self-holding. No stop button press is needed.

**Stop:**

Press SB1 (NC) → the common part of the control circuit opens → KM1 or KM2 coil de-energizes → main contacts open and self-holding is released. After SB1 is released, both start buttons' NO contacts are already open, so the motor will not restart on its own.

## 3. Wiring and Commissioning

### Step 1: Identify the compound button contacts

A compound button has NO and NC contact sets, usually with four or six terminals. Before wiring, use the continuity buzzer of a multimeter:

- The pair that conducts when untouched is **normally closed (NC)**;
- The pair that conducts only when pressed is **normally open (NO)**;
- The NO and NC contacts of the same button are mechanically linked. When pressed, NC opens first and NO closes afterwards.

> The most common mistake: wiring SB2's NC contact into KM1's own coil circuit. Pressing SB2 then opens its own forward circuit; releasing it restores the circuit, and the contactor chatters repeatedly.

### Step 2: Main circuit wiring

Same as T8, so it is not repeated here. The only checks: KM2 must swap **two phases**, not just one; FR heating elements must be after the two paths merge and before the motor.

### Step 3: Control circuit wiring

1. Wire the common path first: FU2 → FR(NC) → SB1(NC) → common node of the forward/reverse branches;
2. Forward branch: common node → SB2(NO) → SB3(NC) → KM2(NC) → KM1 coil → other phase;
3. Parallel one KM1 NO auxiliary contact with SB2(NO) for self-holding;
4. Reverse branch: common node → SB3(NO) → SB2(NC) → KM1(NC) → KM2 coil → other phase;
5. Parallel one KM2 NO auxiliary contact with SB3(NO) for self-holding.

The order of elements in a branch does not affect the logic, but the **NO/NC type and which circuit each contact belongs to** must be correct.

### Step 4: Power-off self-check

Always do this before energizing. A fixed sequence is recommended:

1. Measure coil resistance: across KM1 and KM2 there should be a DC resistance (typically hundreds of ohms to a few kilohms), never open-circuit or short-circuit;
2. Press SB2: the KM1 coil circuit should be **conductive**, while the KM2 coil circuit should be **open** — SB2's NC contact is in the reverse branch, so pressing it breaks the KM2 circuit first; this confirms pushbutton interlocking;
3. Manually press KM1's armature (simulating pull-in): the KM2 coil circuit should be **open**, proving KM1's NC auxiliary contact is really in series in the reverse circuit; it conducts again when the armature is released;
4. Press SB3: the KM2 coil circuit should be **conductive**, while the KM1 coil circuit should be **open**, symmetrically because SB3's NC contact breaks the forward branch;
5. Check self-holding: with SB2 pressed the KM1 coil circuit conducts and stays conductive after release, proving the KM1 NO auxiliary contact is correctly paralleled; check the reverse direction the same way.

> Self-check rule of thumb: **test coils, then button NC contacts, then simulate contactor NC contacts by hand, and finally verify self-holding.** These four steps catch the vast majority of wiring errors.

### Step 5: Power-on test run

1. Close QS and press SB2: KM1 pulls in and the motor runs forward; it keeps running after release;
2. While running forward, press SB3 directly: KM1 should release first and KM2 then pull in, reversing the motor — the two contactors must never pull in together and the control circuit must not trip;
3. While running reverse, press SB2 directly: it should switch back to forward in the same way;
4. Press SB1: the motor stops. Pressing either start button again starts the corresponding direction.

## 4. Common Faults

| Symptom | Possible cause | Check |
| :--- | :--- | :--- |
| Forward normal, reverse will not start | SB2 NC not reset or miswired; KM1 NC auxiliary not reset; SB3 NO poor contact; KM2 coil open | De-energized checks of SB2 NC, KM1 NC and KM2 coil resistance |
| Only forward—stop—reverse, no direct changeover | Pushbutton interlock not wired — only contactor interlock remains; or a compound button's NC contact used as NO | Check that SB2/SB3 NC contacts are in series with the *other* coil circuit |
| Contactor chatters when start is pressed | Button NC contact wired into its own coil circuit; or NO and NC contacts swapped | Measure point by point against the logic expression: "own NO starts, other's NC interlocks" |
| Control fuse blows during changeover | Button interlock wired as NO, or self-holding bypasses the interlock contacts, causing both contactors to compete | Disconnect power immediately; check interlock contact types and self-holding parallel points |
| Motor stops when start button is released | Self-holding contact not parallel with the start NO contact; or an NC auxiliary used for self-holding | Check the parallel position of KM1/KM2 NO auxiliaries |
| Short circuit still possible after main contacts weld | Auxiliary contacts do not truly reflect main-contact state; double interlock cannot clear a weld | Inspect main contacts; add mechanical interlocking between contactors if needed |

The last item deserves more explanation. Double interlocking improves changeover reliability, but it still depends on the premise that **auxiliary contacts truly reflect the state of the main contacts**. If KM1's main contacts are welded by an arc, its NC auxiliary contact may reset after the coil de-energizes, and pressing SB3 can still energize KM2, creating a phase-to-phase short circuit. For frequent changeover or higher safety levels, add **mechanical interlocking between the contactors**, plus regular inspection and arc-extinguishing maintenance.

## 5. Three Interlocking Methods at a Glance

| Method | Core elements | Direct changeover | Main advantage | Main limitation |
| :--- | :--- | :--- | :--- | :--- |
| Contactor interlock | Other contactor's NC auxiliary contact | No — stop first | Simple structure, high reliability | Extra stop step; release time affects changeover |
| Pushbutton interlock | Compound button's NC contact | Yes | Fast, intuitive changeover | Alone, limited by contact capacity and reliability |
| Double interlock | Both of the above | Yes | Two independent constraints; efficiency plus safety | More wiring; still must guard against welded main contacts |

> The one sentence most often asked in exams and practice: **double interlock = button NC in series with the other coil + contactor NC in series with the other coil + self-holding NO parallel only with its own start button.**

## 6. Self-Test

1. What extra type of contact does double interlocking add compared with contactor interlocking? What problem does it solve?

<details>
<summary>Answer</summary>
1. It adds the normally closed contacts of compound buttons. The reverse button opens the running direction's coil circuit before connecting its own direction, so the motor can change direction directly without pressing stop.
</details>

2. Write the logic expression for the KM1 coil and explain the roles of SB3 NC and KM2 NC.

<details>
<summary>Answer</summary>
2. KM1 = FR(NC) · SB1(NC) · [SB2(NO) ∨ KM1(NO)] · SB3(NC) · KM2(NC). SB3 NC is the pushbutton interlock: pressing reverse opens the forward circuit first. KM2 NC is the contactor interlock: whenever KM2 is pulled in, the forward circuit is physically cut off.
</details>

3. Why should the self-holding contact be parallel only with the start button's NO contact, not with the whole branch?

<details>
<summary>Answer</summary>
3. Self-holding only needs to keep feeding the coil after the start button is released. If the button interlock or contactor interlock contact were bypassed as well, the self-holding path would defeat the interlock and could allow both contactors to pull in simultaneously.
</details>

4. While running forward, what is the correct contact action sequence when SB3 is pressed?

<details>
<summary>Answer</summary>
4. SB3 NC opens → KM1 coil de-energizes and releases → KM1 main and self-holding contacts open, KM1 NC auxiliary resets → SB3 NO closes → KM2 energizes through SB2(NC) and KM1(NC) → KM2 self-holds and maintains reverse rotation.
</details>

5. Can double interlock completely prevent phase-to-phase short circuits? Why?

<details>
<summary>Answer</summary>
5. No. It relies on auxiliary contacts accurately reflecting main-contact state. If a contactor's main contacts are arc-welded, the main circuit remains conductive after the coil de-energizes, and the other contactor may pull in and cause a short circuit. Higher-safety applications need mechanical interlocking between contactors and regular maintenance.
</details>

---

That's all for this issue. Next time we continue with other basic building blocks of motor control. By and happy.

---

**Notes on Image and Drawing References**: The main circuit is identical to the contactor-interlocked forward/reverse circuit in T8 and can be compared with the composite-interlock diagrams in *Electrical Control and PLC Applications*. The contact arrangement for pushbutton and double interlocking follows standard control circuits in publicly available teaching materials. These sources are used for non-commercial teaching scenarios.

**References**

1. *Electrical Control and PLC Applications*, chapters on forward/reverse control of three-phase cage asynchronous motors.
2. Public factory electrical control courses: pushbutton and contactor double-interlock forward/reverse control circuits.
3. This series: T7 *Push Buttons, Jog and Self-Locking Control* and T8 *Study of the Contactor-Interlocked Forward/Reverse Control Circuit*.

Friendly Links:
1. Gin Group: codegin.top
2. my classroom: myclassroom.dpdns.org

© 2026 Kzure Lab & Gin
