import { tryMove, type GameState, type MoveOutcome, type Person } from './engine';

export type PendingMove = {
  person: Person;
  outcome: Extract<MoveOutcome, { kind: 'success' }>;
  committedMoveCount: number;
  sessionId: number;
};

export function committedMovesAfterOutcome(
  currentMoves: number,
  outcome: MoveOutcome,
): number {
  return outcome.kind === 'success' ? currentMoves + 1 : currentMoves;
}

export function canBeginMove(
  hasActiveMove: boolean,
  hasCompletedLevel: boolean,
): boolean {
  return !hasActiveMove && !hasCompletedLevel;
}

export function getHintCandidateIds(state: GameState): string[] {
  return [...state.people]
    .sort((left, right) => left.id.localeCompare(right.id))
    .filter((person) => tryMove(state, person.id)?.kind === 'success')
    .map((person) => person.id);
}

export function isCurrentMoveCompletion(
  pending: PendingMove | null,
  personId: string,
  completionSessionId: number,
  currentSessionId: number,
): pending is PendingMove {
  return Boolean(
    pending &&
      pending.person.id === personId &&
      pending.sessionId === completionSessionId &&
      currentSessionId === completionSessionId,
  );
}
