import { describe, expect, it } from 'vitest';
import { History } from '../src/logic/History.js';
import { VoxelModel } from '../src/logic/VoxelModel.js';

const RED = '#ff0000';
const BLUE = '#0000ff';
const add = (x, color = RED) => [{ x, y: 0, z: 0, before: null, after: color }];

describe('History', () => {
  it('отменяет и повторяет действие', () => {
    const model = new VoxelModel(8);
    const history = new History(model);
    history.execute(add(0));
    expect(model.count).toBe(1);
    expect(history.undo()).toBe(true);
    expect(model.count).toBe(0);
    expect(history.redo()).toBe(true);
    expect(model.get(0, 0, 0)).toBe(RED);
  });

  it('пустое действие в историю не попадает', () => {
    const history = new History(new VoxelModel(8));
    expect(history.execute([])).toBe(false);
    expect(history.canUndo).toBe(false);
  });

  it('новое действие стирает цепочку повторов', () => {
    const model = new VoxelModel(8);
    const history = new History(model);
    history.execute(add(0));
    history.undo();
    history.execute(add(1));
    expect(history.canRedo).toBe(false);
    expect(history.redo()).toBe(false);
  });

  it('отмена на пустой истории ничего не делает', () => {
    const history = new History(new VoxelModel(8));
    expect(history.undo()).toBe(false);
    expect(history.redo()).toBe(false);
  });

  it('возвращает прежний цвет после отмены перекраски', () => {
    const model = new VoxelModel(8);
    const history = new History(model);
    history.execute(add(0, RED));
    history.execute([{ x: 0, y: 0, z: 0, before: RED, after: BLUE }]);
    history.undo();
    expect(model.get(0, 0, 0)).toBe(RED);
  });

  it('хранит не больше заданного числа действий', () => {
    const model = new VoxelModel(8);
    const history = new History(model, 3);
    for (let x = 0; x < 5; x += 1) history.execute(add(x));
    let undone = 0;
    while (history.undo()) undone += 1;
    expect(undone).toBe(3);
    expect(model.count).toBe(2);
  });

  it('reset забывает все действия', () => {
    const history = new History(new VoxelModel(8));
    history.execute(add(0));
    history.reset();
    expect(history.canUndo).toBe(false);
  });
});
