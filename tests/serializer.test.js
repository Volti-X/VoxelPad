import { describe, expect, it } from 'vitest';
import { VoxelModel } from '../src/logic/VoxelModel.js';
import { deserialize, loadInto, serialize } from '../src/logic/serializer.js';

const project = (voxels, extra = {}) =>
  JSON.stringify({ format: 'voxelpad', version: 1, size: 8, voxels, ...extra });

describe('serializer', () => {
  it('сохранённый проект открывается без потерь', () => {
    const source = new VoxelModel(8);
    source.set(0, 0, 0, '#ff0000');
    source.set(7, 7, 7, '#00ff00');
    const target = new VoxelModel(8);
    loadInto(target, deserialize(serialize(source), 8));
    expect(target.count).toBe(2);
    expect(target.get(0, 0, 0)).toBe('#ff0000');
    expect(target.get(7, 7, 7)).toBe('#00ff00');
  });

  it('открытие проекта заменяет прежнее содержимое модели', () => {
    const model = new VoxelModel(8);
    model.set(5, 5, 5, '#ffffff');
    loadInto(model, deserialize(project([[1, 1, 1, '#ff0000']]), 8));
    expect(model.count).toBe(1);
    expect(model.has(5, 5, 5)).toBe(false);
  });

  it('пустой проект допустим', () => {
    expect(deserialize(project([]), 8)).toEqual([]);
  });

  it('принимает цвет, записанный прописными буквами', () => {
    expect(deserialize(project([[0, 0, 0, '#FF00AA']]), 8)).toEqual([[0, 0, 0, '#ff00aa']]);
  });

  it.each([
    ['не JSON', 'привет', 'не является документом JSON'],
    ['посторонний JSON', '{"name":"voxelpad"}', 'не является проектом VoxelPad'],
    ['массив вместо объекта', '[]', 'не является проектом VoxelPad'],
    ['другая версия', project([], { version: 2 }), 'не поддерживается'],
    ['нет списка вокселей', project(undefined), 'нет списка вокселей'],
    ['рабочая область больше доступной', project([], { size: 64 }), 'рассчитан на рабочую область'],
    ['воксель за границей', project([[8, 0, 0, '#ff0000']]), 'Некорректная запись вокселя № 1'],
    ['дробная координата', project([[0.5, 0, 0, '#ff0000']]), 'Некорректная запись вокселя № 1'],
    ['неверный цвет', project([[0, 0, 0, 'red']]), 'Некорректная запись вокселя № 1'],
    ['лишнее поле в записи', project([[0, 0, 0, '#ff0000', 1]]), 'Некорректная запись вокселя № 1'],
    ['повтор ячейки', project([[0, 0, 0, '#ff0000'], [0, 0, 0, '#00ff00']]), 'повторяет'],
  ])('отклоняет файл: %s', (_, text, message) => {
    expect(() => deserialize(text, 8)).toThrow(message);
  });
});
