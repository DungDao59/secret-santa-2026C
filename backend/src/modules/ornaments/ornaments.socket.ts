import { broadcast } from "../../config/socket";
import { EVENTS } from "../../shared/constants";
import { eventBus } from "../../shared/eventBus";

// Translates domain events into pushes; the service never knows a socket exists.
export function registerOrnamentSocket() {
  eventBus.on(EVENTS.ORNAMENT_CREATED, (dto) => broadcast(EVENTS.ORNAMENT_CREATED, dto));
  eventBus.on(EVENTS.ORNAMENT_DELETED, (payload) => broadcast(EVENTS.ORNAMENT_DELETED, payload));
}
