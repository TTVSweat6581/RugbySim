import * as THREE from "three";

export const FIELD_DIMENSIONS = {
  length: 100,
  width: 60,
  tryLineToGoal: 3,
  twentyTwoLine: 22,
};

export const RUGBY_RULES = {
  tryPoints: 5,
  conversionPoints: 2,
  penaltyPoints: 3,
  dropGoalPoints: 3,
  matchDuration: 300, // 5 minutes in seconds
};

export function checkCollision(pos1: THREE.Vector3, pos2: THREE.Vector3, threshold: number = 2): boolean {
  return pos1.distanceTo(pos2) < threshold;
}

export function isInTryZone(position: THREE.Vector3, team: "home" | "away"): boolean {
  if (team === "home") {
    return position.x > 45;
  } else {
    return position.x < -45;
  }
}

export function isInField(position: THREE.Vector3): boolean {
  return position.x >= -50 && position.x <= 50 && position.z >= -30 && position.z <= 30;
}

export function calculateKickDirection(playerPos: THREE.Vector3, targetPos: THREE.Vector3): THREE.Vector3 {
  const direction = targetPos.clone().sub(playerPos);
  direction.normalize();
  return direction;
}

export function getRandomFieldPosition(): THREE.Vector3 {
  return new THREE.Vector3(
    (Math.random() - 0.5) * 90, // Stay within field bounds
    0,
    (Math.random() - 0.5) * 50
  );
}
