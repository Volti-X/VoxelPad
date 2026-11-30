import { describe, expect, it, vi } from 'vitest';
import { VoxelModel } from '../src/logic/VoxelModel.js';

describe('VoxelModel', () => {
  it('новая модель пуста', () => {
    const model = new VoxelModel(8);
    expect(model.count).toBe(0);
    expect(model.get(0, 0, 0)).toBeNull();
  });

  it('записывает и читает цвет вокселя', () => {
    const model = new VoxelModel(8);
    expect(model.set(1, 2, 3, '#ff0000')).toBe(true);
    expect(model.get(1, 2, 3)).toBe('#ff0000');
    expect(model.has(1, 2, 3)).toBe(true);
    expect(model.count).toBe(1);
  });

  it('очищает ячейку при записи null', () => {
    const model = new VoxelModel(8);
    model.set(1, 2, 3, '#ff0000');
    expect(model.set(1, 2, 3, null)).toBe(true);
    expect(model.has(1, 2, 3)).toBe(false);
  });

  it('не изменяет ячейки за пределами рабочей области', () => {
    const model = new VoxelModel(8);
    expect(model.set(8, 0, 0, '#ff0000')).toBe(false);
    expect(model.set(0, -1, 0, '#ff0000')).toBe(false);
    expect(model.set(0.5, 0, 0, '#ff0000')).toBe(false);
    expect(model.count).toBe(0);
  });

  it('сообщает подписчикам только о настоящих изменениях', () => {
    const model = new VoxelModel(8);
    const listener = vi.fn();
    model.onChange(listener);
    model.set(0, 0, 0, '#ff0000');
    model.set(0, 0, 0, '#ff0000');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('пакет изменений вызывает подписчиков один раз', () => {
    const model = new VoxelModel(8);
    const listener = vi.fn();
    model.onChange(listener);
    model.batch(() => {
      model.set(0, 0, 0, '#ff0000');
      model.set(1, 0, 0, '#00ff00');
      model.set(2, 0, 0, '#0000ff');
    });
    expect(model.count).toBe(3);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('пакет без изменений подписчиков не вызывает', () => {
    const model = new VoxelModel(8);
    const listener = vi.fn();
    model.onChange(listener);
    model.batch(() => model.set(99, 0, 0, '#ff0000'));
    expect(listener).not.toHaveBeenCalled();
  });

  it('отклоняет недопустимый размер рабочей области', () => {
    expect(() => new VoxelModel(0)).toThrow(RangeError);
    expect(() => new VoxelModel(2.5)).toThrow(RangeError);
  });
});
