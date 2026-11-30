import { describe, expect, it } from 'vitest';
import { VoxelModel } from '../src/logic/VoxelModel.js';
import { applyChanges, computeChanges, pickColor } from '../src/logic/tools.js';

const RED = '#ff0000';
const BLUE = '#0000ff';
const ground = (x, z) => ({ voxel: null, normal: [0, 1, 0], cell: [x, 0, z] });
const face = (voxel, normal) => ({ voxel, normal, cell: null });

describe('инструмент «Добавить»', () => {
  it('ставит воксель на сетку', () => {
    const model = new VoxelModel(8);
    expect(computeChanges('add', ground(2, 3), model, RED)).toEqual([
      { x: 2, y: 0, z: 3, before: null, after: RED },
    ]);
  });

  it('пристраивает воксель к грани соседнего', () => {
    const model = new VoxelModel(8);
    model.set(2, 0, 3, RED);
    const changes = computeChanges('add', face([2, 0, 3], [0, 1, 0]), model, BLUE);
    expect(changes).toEqual([{ x: 2, y: 1, z: 3, before: null, after: BLUE }]);
  });

  it('не выходит за границу рабочей области', () => {
    const model = new VoxelModel(8);
    model.set(7, 0, 0, RED);
    expect(computeChanges('add', face([7, 0, 0], [1, 0, 0]), model, RED)).toEqual([]);
  });

  it('ничего не делает, если курсор вне сетки', () => {
    expect(computeChanges('add', null, new VoxelModel(8), RED)).toEqual([]);
  });
});

describe('инструмент «Удалить»', () => {
  it('убирает воксель под курсором', () => {
    const model = new VoxelModel(8);
    model.set(1, 1, 1, RED);
    const changes = computeChanges('remove', face([1, 1, 1], [0, 1, 0]), model, BLUE);
    expect(changes).toEqual([{ x: 1, y: 1, z: 1, before: RED, after: null }]);
  });

  it('ничего не делает на пустой сетке', () => {
    expect(computeChanges('remove', ground(0, 0), new VoxelModel(8), RED)).toEqual([]);
  });
});

describe('инструменты «Покрасить» и «Пипетка»', () => {
  it('меняет цвет вокселя', () => {
    const model = new VoxelModel(8);
    model.set(1, 1, 1, RED);
    const changes = computeChanges('paint', face([1, 1, 1], [0, 1, 0]), model, BLUE);
    expect(changes).toEqual([{ x: 1, y: 1, z: 1, before: RED, after: BLUE }]);
  });

  it('не создаёт изменение, если цвет тот же', () => {
    const model = new VoxelModel(8);
    model.set(1, 1, 1, RED);
    expect(computeChanges('paint', face([1, 1, 1], [0, 1, 0]), model, RED)).toEqual([]);
  });

  it('пипетка возвращает цвет вокселя и не меняет модель', () => {
    const model = new VoxelModel(8);
    model.set(1, 1, 1, RED);
    const pick = face([1, 1, 1], [0, 1, 0]);
    expect(pickColor(pick, model)).toBe(RED);
    expect(computeChanges('pipette', pick, model, BLUE)).toEqual([]);
    expect(pickColor(ground(0, 0), model)).toBeNull();
  });
});

describe('applyChanges', () => {
  it('выполняет и откатывает изменения', () => {
    const model = new VoxelModel(8);
    const changes = [{ x: 0, y: 0, z: 0, before: null, after: RED }];
    applyChanges(model, changes, 'after');
    expect(model.get(0, 0, 0)).toBe(RED);
    applyChanges(model, changes, 'before');
    expect(model.count).toBe(0);
  });
});
