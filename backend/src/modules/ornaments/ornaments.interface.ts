import { ornamentService } from "./ornaments.service";

// The only surface other modules may call.
export const ornamentsInterface = {
  removeOrnament: (id: string) => ornamentService.remove(id),
  removeAllOrnaments: () => ornamentService.removeAll(),
};
