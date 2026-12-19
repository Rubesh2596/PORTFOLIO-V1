import type { P } from "./sim.ts";
export const tasks = [
  { x: -5, z: -10, title: "Jump onto the gold relay crate", height: 1.24 },
  { x: -10.5, z: -16, title: "Find the missing radio in the cottage" },
  { x: 0, z: -56, title: "Ride to the north junction" },
  { x: 9, z: 60.55, title: "Climb the four signal platforms", height: 2.86 },
  { x: 0, z: 224, title: "Deliver the signal to the pier" },
];
export function complete(stage: number, p: P, chosen: number) {
  const task = tasks[stage];
  return (
    !!task &&
    Math.hypot(p.x - task.x, p.z - task.z) <
      (task.height ? 1.18 : chosen === 3 ? 5 : 2.5) &&
    (!task.height || (p.y >= task.height && p.v === 0)) &&
    (stage !== 2 || !!p.ride)
  );
}
