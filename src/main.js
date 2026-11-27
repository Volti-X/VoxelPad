import { VoxelModel } from './logic/VoxelModel.js';
import { applyChanges, computeChanges } from './logic/tools.js';
import { SceneView } from './ui/SceneView.js';
import { Toolbar } from './ui/Toolbar.js';

const GRID_SIZE = 32;
const CLICK_TOLERANCE = 4;

const state = {
  tool: 'add',
  color: '#4c9aff',
};

const model = new VoxelModel(GRID_SIZE);
const view = new SceneView(document.getElementById('viewport'), GRID_SIZE);
const toolbar = new Toolbar(document.getElementById('tools'), selectTool);

model.onChange(() => view.rebuild(model));
view.rebuild(model);
selectTool(state.tool);

function selectTool(toolId) {
  state.tool = toolId;
  toolbar.setActive(toolId);
}

function targetCell(pick) {
  if (!pick) return null;
  if (!pick.voxel) return pick.cell;
  if (state.tool !== 'add') return pick.voxel;
  const cell = pick.voxel.map((v, i) => v + pick.normal[i]);
  return model.inBounds(...cell) ? cell : null;
}

const canvas = view.renderer.domElement;
let pressedAt = null;

canvas.addEventListener('pointerdown', (event) => {
  if (event.button === 0) pressedAt = { x: event.clientX, y: event.clientY };
});

canvas.addEventListener('pointermove', (event) => {
  view.showCursor(targetCell(view.pick(event)));
});

canvas.addEventListener('pointerleave', () => view.showCursor(null));

canvas.addEventListener('pointerup', (event) => {
  if (event.button !== 0 || !pressedAt) return;
  const moved = Math.hypot(event.clientX - pressedAt.x, event.clientY - pressedAt.y);
  pressedAt = null;
  if (moved > CLICK_TOLERANCE) return;
  const changes = computeChanges(state.tool, view.pick(event), model, state.color);
  applyChanges(model, changes);
});

canvas.addEventListener('contextmenu', (event) => event.preventDefault());
