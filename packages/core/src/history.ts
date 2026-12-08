export interface HistoryEntry<TState> {
  label: string;
  before: TState;
  after: TState;
  timestamp: number;
}

/**
 * Deterministic Undo/Redo manager based on immutable state transitions.
 */
export class HistoryManager<TState> {
  private undoStack: HistoryEntry<TState>[] = [];
  private redoStack: HistoryEntry<TState>[] = [];
  private readonly maxDepth: number;

  constructor(maxDepth = 100) {
    this.maxDepth = Math.max(1, maxDepth);
  }

  record(label: string, before: TState, after: TState): void {
    this.undoStack.push({
      label,
      before,
      after,
      timestamp: Date.now(),
    });
    if (this.undoStack.length > this.maxDepth) {
      this.undoStack.shift();
    }
    this.redoStack = [];
  }

  undo(): TState | null {
    const entry = this.undoStack.pop();
    if (!entry) return null;
    this.redoStack.push(entry);
    return entry.before;
  }

  redo(): TState | null {
    const entry = this.redoStack.pop();
    if (!entry) return null;
    this.undoStack.push(entry);
    return entry.after;
  }

  canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  getUndoCount(): number {
    return this.undoStack.length;
  }

  getRedoCount(): number {
    return this.redoStack.length;
  }

  getLastActionLabel(): string | null {
    const last = this.undoStack[this.undoStack.length - 1];
    return last ? last.label : null;
  }

  clear(): void {
    this.undoStack = [];
    this.redoStack = [];
  }
}
