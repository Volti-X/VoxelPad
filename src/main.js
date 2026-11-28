import { VoxelModel } from './logic/VoxelModel.js';
import { TOOLS, applyChanges, computeChanges, pickColor } from './logic/tools.js';
import { Palette } from './ui/Palette.js';
import { SceneView } from './ui/SceneView.js';
import { StatusBar } from './ui/StatusBar.js';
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
const palette = new Palette(document.getElementById('palette'), selectColor);
const status = new StatusBar(document.getElementById('status'));

model.onChange(refresh);
refresh();
selectTool(state.tool);
selectColor(state.color);
status.setCell(null);

function refresh() {
  view.rebuild(model);
  status.setCount(model.count);
}

function selectTool(toolId) {
  state.tool = toolId;
  toolbar.setActive(toolId);
  status.setTool(TOOLS[toolId].title);
}

function selectColor(color) {
  state.color = color;
  palette.setActive(color);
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
  const cell = targetCell(view.pick(event));
  view.showCursor(cell);
  status.setCell(cell);
});

canvas.addEventListener('pointerleave', () => {
  view.showCursor(null);
  status.setCell(null);
});

canvas.addEventListener('pointerup', (event) => {
  if (event.button !== 0 || !pressedAt) return;
  const moved = Math.hypot(event.clientX - pressedAt.x, event.clientY - pressedAt.y);
  pressedAt = null;
  if (moved > CLICK_TOLERANCE) return;
  const pick = view.pick(event);
  if (state.tool === 'pipette') {
    const color = pickColor(pick, model);
    if (color) selectColor(color);
    return;
  }
  applyChanges(model, computeChanges(state.tool, pick, model, state.color));
});

canvas.addEventListener('contextmenu', (event) => event.preventDefault());
