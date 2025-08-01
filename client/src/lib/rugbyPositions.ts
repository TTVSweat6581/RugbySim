import * as THREE from "three";

export interface RugbyPosition {
  name: string;
  number: number;
  position: THREE.Vector3;
  role: "forward" | "back";
  skills: {
    speed: number;
    strength: number;
    passing: number;
    kicking: number;
    lineout: number;
    scrum: number;
  };
}

export const RUGBY_POSITIONS: RugbyPosition[] = [
  // Forwards (1-8)
  { name: "Loosehead Prop", number: 1, position: new THREE.Vector3(-40, 0, -1), role: "forward", 
    skills: { speed: 3, strength: 9, passing: 4, kicking: 2, lineout: 6, scrum: 9 } },
  { name: "Hooker", number: 2, position: new THREE.Vector3(-40, 0, 0), role: "forward",
    skills: { speed: 4, strength: 8, passing: 6, kicking: 3, lineout: 9, scrum: 8 } },
  { name: "Tighthead Prop", number: 3, position: new THREE.Vector3(-40, 0, 1), role: "forward",
    skills: { speed: 3, strength: 9, passing: 4, kicking: 2, lineout: 6, scrum: 9 } },
  { name: "Lock", number: 4, position: new THREE.Vector3(-38, 0, -2), role: "forward",
    skills: { speed: 5, strength: 8, passing: 5, kicking: 3, lineout: 9, scrum: 7 } },
  { name: "Lock", number: 5, position: new THREE.Vector3(-38, 0, 2), role: "forward",
    skills: { speed: 5, strength: 8, passing: 5, kicking: 3, lineout: 9, scrum: 7 } },
  { name: "Blindside Flanker", number: 6, position: new THREE.Vector3(-36, 0, -3), role: "forward",
    skills: { speed: 7, strength: 7, passing: 6, kicking: 4, lineout: 7, scrum: 6 } },
  { name: "Openside Flanker", number: 7, position: new THREE.Vector3(-36, 0, 3), role: "forward",
    skills: { speed: 8, strength: 6, passing: 7, kicking: 5, lineout: 6, scrum: 6 } },
  { name: "Number 8", number: 8, position: new THREE.Vector3(-34, 0, 0), role: "forward",
    skills: { speed: 6, strength: 7, passing: 7, kicking: 5, lineout: 5, scrum: 7 } },
  
  // Backs (9-15)
  { name: "Scrum-half", number: 9, position: new THREE.Vector3(-32, 0, 0), role: "back",
    skills: { speed: 7, strength: 4, passing: 9, kicking: 7, lineout: 2, scrum: 3 } },
  { name: "Fly-half", number: 10, position: new THREE.Vector3(-28, 0, 0), role: "back",
    skills: { speed: 6, strength: 4, passing: 8, kicking: 9, lineout: 2, scrum: 2 } },
  { name: "Left Wing", number: 11, position: new THREE.Vector3(-24, 0, -8), role: "back",
    skills: { speed: 9, strength: 5, passing: 6, kicking: 5, lineout: 1, scrum: 1 } },
  { name: "Inside Centre", number: 12, position: new THREE.Vector3(-22, 0, -2), role: "back",
    skills: { speed: 7, strength: 6, passing: 7, kicking: 6, lineout: 2, scrum: 2 } },
  { name: "Outside Centre", number: 13, position: new THREE.Vector3(-22, 0, 2), role: "back",
    skills: { speed: 8, strength: 5, passing: 8, kicking: 6, lineout: 2, scrum: 2 } },
  { name: "Right Wing", number: 14, position: new THREE.Vector3(-24, 0, 8), role: "back",
    skills: { speed: 9, strength: 5, passing: 6, kicking: 5, lineout: 1, scrum: 1 } },
  { name: "Full-back", number: 15, position: new THREE.Vector3(-18, 0, 0), role: "back",
    skills: { speed: 7, strength: 5, passing: 7, kicking: 8, lineout: 2, scrum: 1 } },
];

export const OPPONENT_POSITIONS: RugbyPosition[] = RUGBY_POSITIONS.map(pos => ({
  ...pos,
  position: new THREE.Vector3(-pos.position.x, pos.position.y, -pos.position.z)
}));

export interface RugbyPlay {
  name: string;
  type: "attacking" | "defensive" | "setpiece";
  formation: "spread" | "tight" | "lineout" | "scrum";
  description: string;
  positions: { [key: number]: THREE.Vector3 };
}

export const RUGBY_PLAYS: RugbyPlay[] = [
  {
    name: "Spread Attack",
    type: "attacking",
    formation: "spread",
    description: "Wide attacking formation to exploit space on the wings",
    positions: {
      9: new THREE.Vector3(-32, 0, 0),
      10: new THREE.Vector3(-28, 0, 1),
      11: new THREE.Vector3(-20, 0, -12),
      12: new THREE.Vector3(-22, 0, -3),
      13: new THREE.Vector3(-22, 0, 3),
      14: new THREE.Vector3(-20, 0, 12),
      15: new THREE.Vector3(-15, 0, 0)
    }
  },
  {
    name: "Pick and Go",
    type: "attacking", 
    formation: "tight",
    description: "Forward-dominated attack near the ruck",
    positions: {
      1: new THREE.Vector3(-35, 0, -1),
      2: new THREE.Vector3(-35, 0, 0),
      3: new THREE.Vector3(-35, 0, 1),
      6: new THREE.Vector3(-33, 0, -2),
      7: new THREE.Vector3(-33, 0, 2),
      8: new THREE.Vector3(-31, 0, 0)
    }
  },
  {
    name: "Defensive Line",
    type: "defensive",
    formation: "spread", 
    description: "Organized defensive line across the field",
    positions: {
      9: new THREE.Vector3(-30, 0, 0),
      10: new THREE.Vector3(-25, 0, 0),
      11: new THREE.Vector3(-22, 0, -10),
      12: new THREE.Vector3(-22, 0, -4),
      13: new THREE.Vector3(-22, 0, 4),
      14: new THREE.Vector3(-22, 0, 10),
      15: new THREE.Vector3(-18, 0, 0)
    }
  }
];

export function getPositionForNumber(number: number, team: "home" | "away"): THREE.Vector3 {
  const positions = team === "home" ? RUGBY_POSITIONS : OPPONENT_POSITIONS;
  const position = positions.find(p => p.number === number);
  return position ? position.position.clone() : new THREE.Vector3(0, 0, 0);
}

export function getSkillsForPosition(number: number): RugbyPosition["skills"] {
  const position = RUGBY_POSITIONS.find(p => p.number === number);
  return position ? position.skills : { speed: 5, strength: 5, passing: 5, kicking: 5, lineout: 5, scrum: 5 };
}