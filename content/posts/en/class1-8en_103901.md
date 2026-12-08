**Study of the Contactor-Interlocked Forward/Reverse Control Circuit**

> The forward/reverse control of a three-phase asynchronous motor is almost the **first hurdle** that every electrical beginner cannot avoid. In the circuit, forward and reverse differ only by the phase sequence of two power lines, but operationally there is a fatal problem: **if the two contactors pull in at the same time, the power supply will be directly short-circuited between phases**. Contactor interlocking is precisely the simplest hardware logic that blocks this short-circuit path. The following discussion is organized into four modules: first, why interlocking is indispensable; second, dismantling the circuit structure; third, moving to practical wiring; and finally, focusing on typical faults related to interlocking.

## Module 1: Why a Forward/Reverse Circuit “Is a Short-Circuit Device Without Interlocking”

The physical essence of motor reversal is not complicated: by swapping any two phases of the three-phase power supply connected to the motor, the direction of the rotating magnetic field reverses. In engineering, two contactors are used to accomplish this—KM1 connects the motor in the forward sequence L1—L2—L3, while KM2 swaps two of the phases and then connects the motor in reverse.

The problem lies precisely in the structure of “each contactor controls one direction.” If no constraint is added, once the main contacts of KM1 and KM2 close at the same time, L1 and L2 (or L1 and L3) will be directly shorted through the main contacts of the two contactors, forming a phase-to-phase short circuit. This short circuit does not pass through the motor windings, and the short-circuit current is extremely large. At best it burns the contacts; at worst it causes an arc short-circuit accident.

Therefore, the core safety proposition of the forward/reverse control circuit is only one:

> **At any instant, only one of the two contactors is allowed to be energized and pulled in.** The control action that realizes this constraint is called **interlocking**.

The specific method of contactor interlocking is:
> Insert one normally closed auxiliary contact of KM1 into the coil circuit of KM2.
> Insert one normally closed auxiliary contact of KM2 into the coil circuit of KM1.
> When KM1 is energized and pulled in, the KM1 normally closed contact connected in series in the KM2 circuit opens, and the KM2 coil circuit is cut off;
> Even if the button is pressed manually, KM2 cannot pull in.

This brings an important operating characteristic: **contactor interlocking can only realize “forward—stop—reverse” or “reverse—stop—forward.”** When the motor is running forward, pressing the reverse button directly will not cause the reverse contactor to act. The stop button must be pressed first, and only after the forward contactor is released and its normally closed contact resets does the reverse circuit regain the condition for energization. This is slightly “troublesome” operationally, but it is the price paid for reliability: even if the main contact of one contactor sticks due to arc welding, its normally closed auxiliary contact will not reset, so the other contactor still cannot be energized, and the short-circuit path is physically cut off.

## Module 2: Deconstructing the Circuit Structure—The “Division of Labor” Between the Main Circuit and the Control Circuit

It becomes much clearer to view the circuit as two lines: the main circuit and the control circuit.

**The main circuit** is responsible for “supplying power” and “changing phase sequence.” After the three-phase power supply passes through the disconnect switch QS and the main fuse FU1, it is split into two paths entering the main contacts of KM1 and KM2. The main contacts of KM1 connect to the thermal relay FR in the forward phase sequence and then to the motor; the main contacts of KM2 swap two phases at the incoming or outgoing end, so that when it pulls in, it feeds a reverse phase sequence to the motor. The heating elements of the thermal relay FR are connected in series in the main circuit and provide overload protection.

**The control circuit** is responsible for “commanding who pulls in.” Taking a typical 380 V control circuit as an example, the control loop is taken from two phase lines, passing in sequence through FU2, the normally closed contact of FR, and the normally closed contact of the stop button SB1, and then splits into two parallel branches for forward and reverse:

- **Forward branch**: SB2 normally open button → KM2 normally closed auxiliary contact → KM1 coil. Connected in parallel with SB2 is one normally open auxiliary contact of KM1, which provides self-holding.
- **Reverse branch**: SB3 normally open button → KM1 normally closed auxiliary contact → KM2 coil. Connected in parallel with SB3 is one normally open auxiliary contact of KM2, which provides self-holding.

The two pairs of contacts in the two branches that “insert the other contactor’s normally closed contact in series” are the interlocking contacts, and they are also the physical carrier of the entire circuit’s safety logic.

## Module 3: Practical Wiring—Sequence, Self-Check, and First Power-On

Before wiring, one thing must be made clear: **miswiring the interlocking contacts is the most common root cause for beginners of “it looks finished, but it short-circuits as soon as a button is pressed.”** The following is presented in a reproducible order.

**Step 1: Main circuit wiring.** Starting from the power supply end: QS → FU1 → split into two paths to the incoming ends of the main contacts of KM1 and KM2. The outgoing ends of KM1 are connected in the order L1—L2—L3 to the FR heating elements, and then to the motor U1—V1—W1. The outgoing ends of KM2 need **two phases swapped**: if the outgoing lines of KM1 are L1—L2—L3, then the outgoing lines of KM2 should be connected as L2—L1—L3 (or L3—L2—L1). Swapping only one phase is meaningless; **two phases** must be swapped to reverse the direction. The FR heating elements are connected in series after the outgoing lines of KM1/KM2 are combined and before the motor, ensuring that whether the motor runs forward or reverse, the overload current passes through the same set of heating elements.

**Step 2: Control circuit wiring.** First connect the common circuit: from the FU2 outgoing line → FR normally closed contact (95—96) → SB1 normally closed contact → control circuit common node. Then connect the forward branch: common node → SB2 normally open → KM2 normally closed auxiliary contact → KM1 coil A1, with KM1 coil A2 returning to the other phase power line. Then lead out from both ends of SB2 and connect the KM1 normally open auxiliary contact in parallel to complete self-holding. The reverse branch is connected in a completely symmetrical way: common node → SB3 normally open → KM1 normally closed auxiliary contact → KM2 coil, with the KM2 normally open auxiliary contact connected in parallel for self-holding.

**Step 3: Power-off self-check.** After wiring is completed, **do not energize it directly.** Set the multimeter to the resistance range or continuity buzzer range: measure across the KM1 coil; the reading should be the DC resistance of the coil (usually hundreds of ohms to several kilohms); measure across the KM2 coil in the same way. Then manually press the armature of KM1 (simulating pull-in). At this time, measure the KM2 coil circuit again; it should be **open**, indicating that the KM1 interlocking normally closed contact is indeed connected in series in the reverse circuit. Release the armature, and the KM2 circuit returns to continuity. This “manual simulation” step can screen out most wiring errors.

**Step 4: Power-on test run.** Close QS and press SB2: KM1 should pull in, the motor should run forward, and after releasing SB2, KM1 should remain held through self-holding. At this time, **press SB3 directly**: KM2 should not act, and the motor should maintain forward rotation—this is verifying the effectiveness of the interlock. Press SB1 to stop, and KM1 releases. Then press SB3: KM2 pulls in and the motor reverses. In the reverse state, pressing SB2 should likewise produce no response; press SB1 to stop and then press SB2 to restore forward rotation.

## Module 4: Typical Interlocking-Related Faults—Why “It Can Only Run Forward but Not Reverse”

Faults in contactor-interlocked circuits are often highly concentrated in phenomena such as “one direction works, the other does not” or “tripping during changeover.” The following are the categories most worthy of priority troubleshooting.

**Fault 1: Forward rotation is normal, but reverse rotation cannot start at all.**
When SB3 is pressed, the KM2 coil is not energized and the motor does not reverse. The most common causes, in order, are:
1. The KM1 interlocking normally closed contact does not reliably reset after KM1 is released (oxidized contacts, deformation, or dust), causing the reverse circuit to remain open; the SB3 normally open contact has poor contact;
2. The KM2 coil itself is open-circuited or mechanically jammed;
3. During wiring, the KM1 normally open contact (rather than normally closed) was mistakenly connected in series in the reverse circuit—in this case, the reverse circuit is instead conductive during forward rotation, and is instead cut off during forward rotation. The phenomenon will become “forward rotation also cannot start” or “it trips as soon as forward rotation is pressed.”

**Fault 2: When the reverse button is pressed, the control circuit is “intermittently on and off,” or the fuse blows.**
If the interlocking contact mistakenly uses the **own contactor’s** normally closed contact (for example, KM1’s normally closed contact is connected in series in KM1’s own coil circuit), not only does it fail to interlock, but after the start button is pressed, the control circuit will also exhibit repeated on-off oscillation. Another dangerous situation is mistakenly wiring the interlocking contact as a normally open contact: after the start button is pressed, the contactor “seems to be able to move,” but interlocking is completely ineffective. Once the two start buttons are pressed at the same time, a **phase-to-phase** short circuit occurs directly.

**Fault 3: The interlock “looks connected,” but actually does not work.**
This is a category whose root cause is not in the wiring but in the mechanical state of the contactor itself: if the main contact of KM1 **sticks** due to arc welding, the armature may release and the normally closed auxiliary contact may reset after the coil is de-energized, but the main contact still conducts. At this time, pressing the reverse button will cause KM2 to pull in normally, while the main contact of KM1 has not truly opened—the two power paths are connected simultaneously in the main circuit, and a short circuit occurs. This shows that **the reliability of electrical interlocking depends on the auxiliary contact truly reflecting the state of the main contact**, and when the main contact is mechanically stuck, this premise may be broken. Therefore, in occasions with higher safety levels, contactor interlocking is often used together with pushbutton mechanical interlocking to form double interlocking: the normally closed contact of the button first cuts off the other contactor’s coil circuit when pressed, and then connects the coil of the present direction, providing an independent layer of operational logic constraint.

**Fault 4: When changing direction, it must “wait a long time” before reverse rotation is possible.**
Contactor release has an inherent mechanical action time. Residual magnetism of the iron core or a weak return spring will prolong the release time. If the reverse button is pressed immediately after stopping, KM2 may fail to energize because the KM1 normally closed contact has not yet reset, appearing as “no response when pressed, and it works only after pressing again later.” This is usually not a wiring error but a contactor state problem.

During troubleshooting, it is recommended to follow a fixed sequence:
**First, de-energize and test coil continuity; then manually simulate the interlock; then verify the button contacts; and only finally suspect the contactor body.**
> The vast majority of interlocking circuit faults can be located at the step of “manually pressing the KM1 armature and measuring whether the KM2 circuit is cut off.”

**Notes on Image and Drawing References**: The circuit principles in this article can be compared with the section “Forward/Reverse Control Circuit of Three-Phase Asynchronous Motor with Composite Interlocking” in the open textbook *Electrical Control and PLC Applications* on archive.org (Figure 2-10 and related practical training wiring content). That resource is openly accessible in PDF form; the basic structure of the contactor-interlocked main circuit and control circuit can also be referred to in the schematic diagrams in publicly available technical articles on EEPW. The above sources are all publicly accessible teaching or technical materials and may be copied and cited for non-commercial teaching scenarios.

**References**

1. *Electrical Control and PLC Applications* (open textbook on archive.org), Project 2-3, “Forward/Reverse Control Circuit of Three-Phase Cage Asynchronous Motor” and Figure 2-10, “Forward/Reverse Control Circuit with Composite Interlocking.”
2. EEPW, “Schematic Diagram of the Contactor-Interlocked Forward/Reverse Control Circuit,” explanation of the contactor-interlocked circuit structure and interlocking principle.
3. Online open course *Basic Principles and Basic Links of Electrical Control Circuits*, definition of interlocking, distinction between electrical interlocking and mechanical interlocking, and their characteristics.
4. Chaoxing MOOC, relevant chapters of *Electrical Schematic Diagram of Contactor-Interlocked Forward/Reverse Control*, analysis of the operating characteristics of electrical interlocking (“forward—stop—reverse”) and reliability.
5. EEPW, “Double Interlocking Forward/Reverse Control Circuit Diagram,” functions of components and multimeter self-check methods.
6. Chaoxing MOOC, analysis of typical wiring errors in forward/reverse control circuits (misuse of the interlocking contact as the contactor’s own normally closed or normally open contact).
7. Chaoxing MOOC, fault troubleshooting of motor reversible control circuits (item-by-item troubleshooting methods for “can only run forward but not reverse”).
8. Baidu Baike, entry “Contactor Interlocking,” explanation of the risks of interlocking failure and main contact sticking.

Friendly Links:
1. Gin Group: codegin.top
2. my classroom: myclassroom.dpdns.org

© 2026 Kzure Lab & Gin