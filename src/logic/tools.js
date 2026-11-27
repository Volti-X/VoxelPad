export const TOOLS = {
  add: { id: 'add', title: 'Добавить' },
  remove: { id: 'remove', title: 'Удалить' },
};

export function computeChanges(toolId, pick, model, color) {
  if (!pick) return [];

  if (toolId === 'add') {
    const target = pick.voxel
      ? pick.voxel.map((v, i) => v + pick.normal[i])
      : pick.cell;
    if (!target) return [];
    const [x, y, z] = target;
    if (!model.inBounds(x, y, z) || model.has(x, y, z)) return [];
    return [{ x, y, z, before: null, after: color }];
  }

  if (toolId === 'remove') {
    if (!pick.voxel) return [];
    const [x, y, z] = pick.voxel;
    return [{ x, y, z, before: model.get(x, y, z), after: null }];
  }

  return [];
}

export function applyChanges(model, changes, direction = 'after') {
  for (const change of changes) {
    model.set(change.x, change.y, change.z, change[direction]);
  }
}
