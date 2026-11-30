import { describe, expect, it } from 'vitest';
import { VoxelModel } from '../src/logic/VoxelModel.js';
import { exportObj } from '../src/logic/objExporter.js';

const lines = (text, prefix) => text.split('\n').filter((line) => line.startsWith(prefix));

describe('exportObj', () => {
  it('один воксель даёт куб: 8 вершин и 6 граней', () => {
    const model = new VoxelModel(8);
    model.set(0, 0, 0, '#ff0000');
    const { obj, faceCount } = exportObj(model);
    expect(lines(obj, 'v ')).toHaveLength(8);
    expect(lines(obj, 'f ')).toHaveLength(6);
    expect(faceCount).toBe(6);
  });

  it('грань между соседними вокселями не записывается', () => {
    const model = new VoxelModel(8);
    model.set(0, 0, 0, '#ff0000');
    model.set(1, 0, 0, '#ff0000');
    const { obj, faceCount } = exportObj(model);
    expect(faceCount).toBe(10);
    expect(lines(obj, 'v ')).toHaveLength(12);
  });

  it('для каждого цвета создаётся свой материал', () => {
    const model = new VoxelModel(8);
    model.set(0, 0, 0, '#ff0000');
    model.set(3, 0, 0, '#0000ff');
    const { obj, mtl } = exportObj(model, 'scene.mtl');
    expect(obj).toContain('mtllib scene.mtl');
    expect(lines(obj, 'usemtl ')).toEqual(['usemtl color_ff0000', 'usemtl color_0000ff']);
    expect(mtl).toContain('newmtl color_ff0000\nKd 1.0000 0.0000 0.0000');
    expect(mtl).toContain('newmtl color_0000ff\nKd 0.0000 0.0000 1.0000');
  });

  it('обход вершин каждой грани согласован с её нормалью', () => {
    const model = new VoxelModel(8);
    model.set(2, 1, 3, '#ff0000');
    const { obj } = exportObj(model);
    const vertices = lines(obj, 'v ').map((line) => line.split(' ').slice(1).map(Number));
    const normals = lines(obj, 'vn ').map((line) => line.split(' ').slice(1).map(Number));
    for (const line of lines(obj, 'f ')) {
      const refs = line.split(' ').slice(1).map((ref) => ref.split('//').map(Number));
      const [a, b, c] = refs.slice(0, 3).map(([v]) => vertices[v - 1]);
      const u = b.map((value, i) => value - a[i]);
      const w = c.map((value, i) => value - b[i]);
      const cross = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      expect(cross.map((value) => value + 0)).toEqual(normals[refs[0][1] - 1]);
    }
  });

  it('пустая модель экспортируется без граней', () => {
    const { obj, mtl, faceCount } = exportObj(new VoxelModel(8));
    expect(faceCount).toBe(0);
    expect(lines(obj, 'f ')).toHaveLength(0);
    expect(lines(mtl, 'newmtl ')).toHaveLength(0);
  });
});
