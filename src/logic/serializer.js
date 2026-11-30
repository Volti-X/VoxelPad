export const FORMAT_NAME = 'voxelpad';
export const FORMAT_VERSION = 1;

const COLOR_PATTERN = /^#[0-9a-f]{6}$/i;

export function serialize(model) {
  const voxels = [];
  model.forEach((x, y, z, color) => voxels.push([x, y, z, color]));
  return JSON.stringify({
    format: FORMAT_NAME,
    version: FORMAT_VERSION,
    size: model.size,
    voxels,
  });
}

export function deserialize(text, size) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('Файл не является документом JSON');
  }
  if (data === null || typeof data !== 'object' || data.format !== FORMAT_NAME) {
    throw new Error('Файл не является проектом VoxelPad');
  }
  if (data.version !== FORMAT_VERSION) {
    throw new Error(`Версия формата ${data.version} не поддерживается`);
  }
  if (!Array.isArray(data.voxels)) {
    throw new Error('В проекте нет списка вокселей');
  }
  if (data.size > size) {
    throw new Error(`Проект рассчитан на рабочую область ${data.size}, доступна ${size}`);
  }

  const seen = new Set();
  return data.voxels.map((voxel, index) => {
    const valid =
      Array.isArray(voxel) &&
      voxel.length === 4 &&
      voxel.slice(0, 3).every((v) => Number.isInteger(v) && v >= 0 && v < size) &&
      typeof voxel[3] === 'string' &&
      COLOR_PATTERN.test(voxel[3]);
    if (!valid) throw new Error(`Некорректная запись вокселя № ${index + 1}`);
    const key = voxel.slice(0, 3).join(',');
    if (seen.has(key)) throw new Error(`Воксель № ${index + 1} повторяет уже записанную ячейку`);
    seen.add(key);
    return [voxel[0], voxel[1], voxel[2], voxel[3].toLowerCase()];
  });
}

export function loadInto(model, voxels) {
  model.batch(() => {
    model.clear();
    for (const [x, y, z, color] of voxels) model.set(x, y, z, color);
  });
}
