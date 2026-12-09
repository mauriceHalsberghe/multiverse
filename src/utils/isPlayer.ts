import type { IntersectionEnterPayload, IntersectionExitPayload } from "@react-three/rapier";

export const PLAYER_MAIN_COLLIDER_NAME = 'player-main-collider';

export const isPlayer = (payload: IntersectionEnterPayload | IntersectionExitPayload) =>
    payload.other.rigidBodyObject?.name === 'player' &&
    payload.other.colliderObject?.name === PLAYER_MAIN_COLLIDER_NAME;