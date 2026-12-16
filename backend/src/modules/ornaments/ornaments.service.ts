import { EVENTS } from "../../shared/constants";
import { ConflictError, NotFoundError } from "../../shared/errors";
import { eventBus } from "../../shared/eventBus";
import { paginate } from "../../shared/response";
import { toOrnamentDto } from "./ornaments.dto";
import { SLOT_COUNT } from "./ornaments.model";
import { ornamentRepository } from "./ornaments.repository";
import type { CreateOrnamentInput } from "./ornaments.validator";

// "Minh  Anh" and "minh anh" are the same person for the one-ornament rule.
const nameKey = (name: string) => name.normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();

export const ornamentService = {
  // Runs synchronously on one process, so the name check and slot pick can't race each other.
  create(input: CreateOrnamentInput) {
    const key = nameKey(input.name);
    if (ornamentRepository.nameTaken(key))
      throw new ConflictError("duplicate_name", "Someone with this name already hung an ornament. One each, please!");

    const used = new Set(ornamentRepository.usedSlots());
    const slot = Array.from({ length: SLOT_COUNT }, (_, i) => i).find((i) => !used.has(i));
    if (slot === undefined) throw new ConflictError("tree_full", "The tree is full! Ask an organiser for help.");

    const row = { id: crypto.randomUUID(), ...input, name_key: key, slot, created_at: Date.now() };
    ornamentRepository.insert(row);
    const { drawing, name_key, ...rest } = row;
    const dto = toOrnamentDto({ ...rest, has_drawing: drawing ? 1 : 0 });
    eventBus.emit(EVENTS.ORNAMENT_CREATED, dto);
    return dto;
  },

  list(page: number, limit: number) {
    const items = ornamentRepository.list(limit, (page - 1) * limit).map(toOrnamentDto);
    return { items, meta: paginate(page, limit, ornamentRepository.count()) };
  },

  get(id: string) {
    const row = ornamentRepository.findById(id);
    if (!row) throw new NotFoundError("Ornament");
    return toOrnamentDto(row);
  },

  drawing(id: string) {
    const bytes = ornamentRepository.findDrawing(id);
    if (!bytes) throw new NotFoundError("Drawing");
    return bytes;
  },

  // Pre-launch cleanup of test ornaments. Every screen drops them live.
  removeAll() {
    const ids = ornamentRepository.allIds();
    const removed = ornamentRepository.removeAll();
    for (const id of ids) eventBus.emit(EVENTS.ORNAMENT_DELETED, { id });
    return removed;
  },

  remove(id: string) {
    if (!ornamentRepository.remove(id)) throw new NotFoundError("Ornament");
    eventBus.emit(EVENTS.ORNAMENT_DELETED, { id });
  },
};
