import type { Priority, Status } from '../db/types.js';

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; reason: string };

const TITLE_MAX = 200;
const DESC_MAX = 2000;

export function validateTitle(input: string): ValidationResult<string> {
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    return { ok: false, reason: 'El título es obligatorio y debe tener entre 1 y 200 caracteres' };
  }
  if (trimmed.length > TITLE_MAX) {
    return { ok: false, reason: `El título excede el límite de ${TITLE_MAX} caracteres` };
  }
  return { ok: true, value: trimmed };
}

export function validateDescription(input: string): ValidationResult<string | null> {
  if (input === '') return { ok: true, value: null };
  if (input.length > DESC_MAX) {
    return { ok: false, reason: `La descripción excede el límite de ${DESC_MAX} caracteres` };
  }
  return { ok: true, value: input };
}

export function validatePriority(input: string | undefined): ValidationResult<Priority> {
  if (input === undefined) return { ok: true, value: 'medium' };
  if (input === 'high' || input === 'medium' || input === 'low') {
    return { ok: true, value: input };
  }
  return { ok: false, reason: 'Prioridad inválida. Usa: high | medium | low' };
}

export function validateStatus(input: string | undefined): ValidationResult<Status> {
  if (input === undefined) return { ok: true, value: 'todo' };
  if (input === 'todo' || input === 'in-progress' || input === 'done') {
    return { ok: true, value: input };
  }
  return { ok: false, reason: 'Estado inválido. Usa: todo | in-progress | done' };
}

export function validateTransition(from: Status, to: Status): ValidationResult<Status> {
  if (from === to) {
    return { ok: false, reason: `La tarea ya está en estado "${from}"` };
  }

  const allowed: Record<Status, Status[]> = {
    todo: ['in-progress'],
    'in-progress': ['done', 'todo'],
    done: ['todo'],
  };

  if (allowed[from].includes(to)) {
    return { ok: true, value: to };
  }

  if (from === 'todo' && to === 'done') {
    return {
      ok: false,
      reason: 'No se puede pasar de "todo" a "done" directamente. Pasa primero por "in-progress".',
    };
  }

  return {
    ok: false,
    reason: `Transición no permitida: ${from} → ${to}`,
  };
}
