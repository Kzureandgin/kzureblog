# Dynamic Braking: Turning Motion into Heat

> Interlocking circuits answer "how do we start and reverse a motor". Many applications face a harder question: how do we stop it smoothly and reliably?
> Free coasting takes too long and plugging is harsh. **Dynamic braking** feeds direct current into the stator, creating a stationary magnetic field that turns the rotor's kinetic energy into heat in a resistor. It is smooth, controllable and widely used in machine tools and hoisting equipment.

## 1. What is dynamic braking

When a three-phase induction motor is disconnected from the AC supply, the rotor keeps spinning due to mechanical inertia. If we then feed **direct current** into the stator windings, the stator creates a **stationary, constant magnetic field**.

The rotating rotor conductors cut this stationary field and induce currents. Those currents interact with the field to produce an electromagnetic torque **opposite to the direction of rotation** — the braking torque.

The rotor's kinetic energy becomes electrical energy through induction, then dissipates as heat in the rotor circuit and the external braking resistor. Hence the name "dynamic braking", also called **DC braking**.

> Remember it in one line: **AC off, DC on, stationary field, reverse torque, kinetic energy into heat.**

## 2. How the main circuit is wired

A typical three-phase dynamic braking circuit includes:

- QS: isolator, the main power switch
- FU1: main fuses for short-circuit protection
- KM1: running contactor connecting the three-phase AC supply
- KM2: braking contactor connecting the DC supply
- FR: thermal relay for overload protection
- VC: rectifier converting AC to DC
- R: braking resistor dissipating braking energy
- M: three-phase induction motor

The stopping sequence:

1. Press stop; KM1 drops out and the motor leaves the AC supply.
2. KM1's normally closed auxiliary contact resets, preparing the braking circuit.
3. KM2 picks up; DC from VC, limited by R, enters the stator windings.
4. The rotor cuts the stationary field, producing braking torque and rapid deceleration.
5. When speed approaches zero, a time or speed relay operates, KM2 drops out, and braking ends.

| Component | Role | If missing |
| :--- | :--- | :--- |
| KM1 running contactor | Connects three-phase AC | Motor cannot run |
| KM2 braking contactor | Connects DC braking circuit | Only free coasting |
| VC rectifier | AC to DC | No stationary field |
| R braking resistor | Limits and dissipates braking current | Excess current damages windings and devices |
| Time/speed relay | Cuts DC at low speed | DC stays on and overheats windings |

## 3. Key control logic

The control circuit must guarantee that **KM1 and KM2 are never energized together**. The reason is direct: KM1 supplies AC and KM2 supplies DC; if both close, the DC source and AC source conflict on the stator windings, tripping breakers at best and destroying components at worst.

Therefore electrical interlocking is mandatory:

- A normally closed KM2 auxiliary contact is in series with the KM1 coil.
- A normally closed KM1 auxiliary contact is in series with the KM2 coil.

On top of that, the braking circuit follows "**break before make**":

- The stop button's NC contact first cuts power to KM1.
- Only after KM1 drops out and its NC auxiliary contact closes can KM2 be energized.
- This structurally eliminates any overlap between AC and DC.

> Interlocking is not optional — it is the precondition for safe dynamic braking.

## 4. Braking torque and resistor selection

Braking torque depends mainly on two factors:

- **Stator DC current**: more current means a stronger field and higher torque.
- **Rotor speed**: faster rotation induces more current and higher torque.

An important consequence: **dynamic braking is strong at high speed and weak at low speed**. As speed approaches zero, torque tends to zero, so dynamic braking alone cannot hold a motor at zero speed. Accurate positioning usually needs a mechanical brake.

Selecting resistor R balances two concerns:

- Too small: excessive DC current overheats the stator winding and rectifier.
- Too large: insufficient torque and unacceptably long stopping time.

In practice, estimate the DC current as a fraction of rated motor current, derive the resistance from rectified voltage and desired current, then fine-tune during commissioning against actual stopping time.

## 5. Dynamic braking vs plugging vs free coasting

| Item | Free coasting | Plugging | Dynamic braking |
| :--- | :--- | :--- | :--- |
| Method | Disconnect and coast | Swap two phases for reverse field | DC for stationary field |
| Stopping time | Long | Short | Short, adjustable |
| Shock | None | High electrical and mechanical shock | Low, smooth |
| Energy destination | Mechanical losses | Grid and resistors | Resistor heat |
| Low-speed capability | Weak | Strong, must cut off to prevent reversal | Weak, tends to zero near zero speed |
| Cost | Lowest | Low | Higher, needs rectifier and resistor |
| Typical use | Fans, pumps | Fast stop on small motors | Machine tools, hoists, frequent starts |

## 6. Common faults and troubleshooting

- **Motor coasts after stop**: check whether KM2 picks up, the rectifier outputs DC, and the braking resistor is not open.
- **Breaker trips during braking**: DC current too high, resistor too small, or failed interlocking causing AC/DC overlap.
- **Stopping takes too long**: resistor too large, rectifier voltage too low, or the time relay cuts DC too early.
- **Cannot hold at low speed**: inherent to dynamic braking; add a mechanical brake or speed relay.
- **Winding overheating**: time relay set too long, or frequent braking accumulating heat.

## 7. Summary

Dynamic braking is simple at heart: disconnect AC, feed DC, use a stationary field to create reverse torque, and dissipate kinetic energy as heat. It is faster than coasting and smoother than plugging, at the cost of a rectifier and resistor.

Three points to remember:

1. **KM1 and KM2 must be interlocked** — AC and DC must never enter the stator together.
2. **Strong at high speed, weak at low speed** — use mechanical means near zero.
3. **Match the braking resistor** — too small burns components, too large never stops.
