import { EVENTS } from "../../shared/constants";
import { NotFoundError } from "../../shared/errors";
import { eventBus } from "../../shared/eventBus";
import { paginate } from "../../shared/response";
import { toOrnamentDto } from "./ornaments.dto";
import { ornamentRepository } from "./ornaments.repository";
import type { CreateOrnamentInput } from "./ornaments.validator";

export const ornamentService = {
  create(input: CreateOrnamentInput) {
    const row = { id: crypto.randomUUID(), ...input, created_at: Date.now() };
    ornamentRepository.insert(row);
    const dto = toOrnamentDto(row);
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

  remove(id: string) {
    if (!ornamentRepository.remove(id)) throw new NotFoundError("Ornament");
    eventBus.emit(EVENTS.ORNAMENT_DELETED, { id });
  },
};
