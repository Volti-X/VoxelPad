export class VoxelModel {
  constructor(size = 32) {
    if (!Number.isInteger(size) || size < 1 || size > 128) {
      throw new RangeError('Размер рабочей области должен быть целым числом от 1 до 128');
    }
    this.size = size;
    this.voxels = new Map();
    this.listeners = new Set();
    this.batchDepth = 0;
    this.changedInBatch = false;
  }

  static key(x, y, z) {
    return `${x},${y},${z}`;
  }

  static parseKey(key) {
    return key.split(',').map(Number);
  }

  inBounds(x, y, z) {
    return [x, y, z].every((v) => Number.isInteger(v) && v >= 0 && v < this.size);
  }

  get(x, y, z) {
    return this.voxels.get(VoxelModel.key(x, y, z)) ?? null;
  }

  has(x, y, z) {
    return this.voxels.has(VoxelModel.key(x, y, z));
  }

  get count() {
    return this.voxels.size;
  }

  set(x, y, z, color) {
    if (!this.inBounds(x, y, z)) return false;
    const key = VoxelModel.key(x, y, z);
    const before = this.voxels.get(key) ?? null;
    if (before === color) return false;
    if (color === null) this.voxels.delete(key);
    else this.voxels.set(key, color);
    this.emit();
    return true;
  }

  clear() {
    if (this.voxels.size === 0) return;
    this.voxels.clear();
    this.emit();
  }

  forEach(fn) {
    for (const [key, color] of this.voxels) {
      const [x, y, z] = VoxelModel.parseKey(key);
      fn(x, y, z, color);
    }
  }

  onChange(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  batch(fn) {
    this.batchDepth += 1;
    try {
      fn();
    } finally {
      this.batchDepth -= 1;
      if (this.batchDepth === 0 && this.changedInBatch) {
        this.changedInBatch = false;
        this.emit();
      }
    }
  }

  emit() {
    if (this.batchDepth > 0) {
      this.changedInBatch = true;
      return;
    }
    for (const listener of this.listeners) listener(this);
  }
}
