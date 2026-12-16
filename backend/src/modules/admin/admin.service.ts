import { ornamentsInterface } from "../ornaments/ornaments.interface";

// Model-less module: moderation actions go through other modules' interfaces only.
export const adminService = {
  deleteOrnament: (id: string) => ornamentsInterface.removeOrnament(id),
  clearTree: () => ornamentsInterface.removeAllOrnaments(),
};
