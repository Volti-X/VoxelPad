import { applyChanges } from './tools.js';

export class History {
  constructor(model, limit = 200) {
    this.model = model;
    this.limit = limit;
    this.undoStack = [];
    this.redoStack = [];
  }

  get canUndo() {
    return this.undoStack.length > 0;
  }

  get canRedo() {
    return this.redoStack.length > 0;
  }

  execute(changes) {
    if (changes.length === 0) return false;
    applyChanges(this.model, changes, 'after');
    this.undoStack.push(changes);
    if (this.undoStack.length > this.limit) this.undoStack.shift();
    this.redoStack = [];
    return true;
  }

  undo() {
    const changes = this.undoStack.pop();
    if (!changes) return false;
    applyChanges(this.model, [...changes].reverse(), 'before');
    this.redoStack.push(changes);
    return true;
  }

  redo() {
    const changes = this.redoStack.pop();
    if (!changes) return false;
    applyChanges(this.model, changes, 'after');
    this.undoStack.push(changes);
    return true;
  }

  reset() {
    this.undoStack = [];
    this.redoStack = [];
  }
}
