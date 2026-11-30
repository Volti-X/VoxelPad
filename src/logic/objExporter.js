const FACES = [
  { normal: [1, 0, 0], corners: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] },
  { normal: [-1, 0, 0], corners: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]] },
  { normal: [0, 1, 0], corners: [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]] },
  { normal: [0, -1, 0], corners: [[0, 0, 1], [0, 0, 0], [1, 0, 0], [1, 0, 1]] },
  { normal: [0, 0, 1], corners: [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]] },
  { normal: [0, 0, -1], corners: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]] },
];

function materialName(color) {
  return `color_${color.slice(1)}`;
}

export function exportObj(model, mtlFileName = 'model.mtl') {
  const half = model.size / 2;
  const vertexIndex = new Map();
  const vertexLines = [];
  const facesByColor = new Map();
  let faceCount = 0;

  const indexOf = (x, y, z) => {
    const key = `${x},${y},${z}`;
    let index = vertexIndex.get(key);
    if (index === undefined) {
      index = vertexIndex.size + 1;
      vertexIndex.set(key, index);
      vertexLines.push(`v ${x - half} ${y} ${z - half}`);
    }
    return index;
  };

  model.forEach((x, y, z, color) => {
    FACES.forEach((face, faceNumber) => {
      const [nx, ny, nz] = face.normal;
      if (model.has(x + nx, y + ny, z + nz)) return;
      const indices = face.corners.map(([dx, dy, dz]) => indexOf(x + dx, y + dy, z + dz));
      if (!facesByColor.has(color)) facesByColor.set(color, []);
      facesByColor.get(color).push(`f ${indices.map((i) => `${i}//${faceNumber + 1}`).join(' ')}`);
      faceCount += 1;
    });
  });

  const obj = [
    '# VoxelPad',
    `mtllib ${mtlFileName}`,
    'o model',
    ...vertexLines,
    ...FACES.map((face) => `vn ${face.normal.join(' ')}`),
  ];
  const mtl = ['# VoxelPad'];
  for (const [color, faces] of facesByColor) {
    obj.push(`usemtl ${materialName(color)}`, ...faces);
    const rgb = [1, 3, 5].map((i) => (parseInt(color.slice(i, i + 2), 16) / 255).toFixed(4));
    mtl.push(`newmtl ${materialName(color)}`, `Kd ${rgb.join(' ')}`, 'Ka 0 0 0', 'Ks 0 0 0', 'd 1', '');
  }

  return { obj: obj.join('\n') + '\n', mtl: mtl.join('\n') + '\n', faceCount };
}
