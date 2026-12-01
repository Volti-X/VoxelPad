import { downloadFile, loadLocal, openFile, saveLocal } from './data/storage.js';
import { History } from './logic/History.js';
import { VoxelModel } from './logic/VoxelModel.js';
import { exportObj } from './logic/objExporter.js';
import { deserialize, loadInto, serialize } from './logic/serializer.js';
import { TOOLS, computeChanges, pickColor } from './logic/tools.js';
import { ActionBar } from './ui/ActionBar.js';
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
const history = new History(model);
const view = new SceneView(document.getElementById('viewport'), GRID_SIZE);
const toolbar = new Toolbar(document.getElementById('tools'), selectTool);
const palette = new Palette(document.getElementById('palette'), selectColor);
const status = new StatusBar(document.getElementById('status'));
const actions = new ActionBar(document.getElementById('actions'), [
  { id: 'new', title: 'Новый', run: newProject },
  { id: 'open', title: 'Открыть', run: openProject },
  { id: 'save', title: 'Сохранить', hint: 'Ctrl+S', run: saveProject },
  { id: 'export-obj', title: 'Экспорт OBJ', hint: 'Модель для трёхмерных редакторов и игровых движков', run: exportModel },
  { id: 'export-png', title: 'Экспорт PNG', hint: 'Изображение текущего вида', run: exportImage },
  { id: 'undo', title: 'Отменить', hint: 'Ctrl+Z', run: undo },
  { id: 'redo', title: 'Повторить', hint: 'Ctrl+Y', run: redo },
  { id: 'camera', title: 'Вид по умолчанию', hint: 'Home', run: () => view.resetCamera() },
]);

restoreAutosave();
model.onChange(() => saveLocal(serialize(model)));
refresh();
selectTool(state.tool);
selectColor(state.color);
status.setCell(null);

function refresh() {
  view.rebuild(model);
  status.setCount(model.count);
  actions.setEnabled('export-obj', model.count > 0);
  actions.setEnabled('undo', history.canUndo);
  actions.setEnabled('redo', history.canRedo);
}

function undo() {
  if (history.undo()) refresh();
}

function redo() {
  if (history.redo()) refresh();
}

function newProject() {
  if (model.count > 0 && !window.confirm('Очистить рабочую область? Несохранённая модель будет потеряна.')) return;
  model.clear();
  history.reset();
  refresh();
  status.setMessage('Создан новый проект');
}

function saveProject() {
  downloadFile('model.voxelpad.json', serialize(model));
  status.setMessage('Проект сохранён в файл model.voxelpad.json');
}

function exportModel() {
  const { obj, mtl, faceCount } = exportObj(model, 'model.mtl');
  downloadFile('model.obj', obj, 'text/plain');
  downloadFile('model.mtl', mtl, 'text/plain');
  status.setMessage(`Экспортировано граней: ${faceCount} (файлы model.obj и model.mtl)`);
}

async function exportImage() {
  downloadFile('model.png', await view.capture());
  status.setMessage('Изображение сохранено в файл model.png');
}

async function openProject() {
  const text = await openFile('.json');
  if (text === null) return;
  try {
    loadInto(model, deserialize(text, GRID_SIZE));
    history.reset();
    refresh();
    status.setMessage(`Проект открыт, вокселей: ${model.count}`);
  } catch (error) {
    status.setMessage(`Не удалось открыть проект: ${error.message}`);
  }
}

function restoreAutosave() {
  const text = loadLocal();
  if (!text) return;
  try {
    loadInto(model, deserialize(text, GRID_SIZE));
    status.setMessage('Восстановлена модель из автосохранения');
  } catch {
  }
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
  if (history.execute(computeChanges(state.tool, pick, model, state.color))) refresh();
});

canvas.addEventListener('contextmenu', (event) => event.preventDefault());

window.addEventListener('keydown', (event) => {
  if (event.target instanceof HTMLInputElement) return;
  const key = event.key.toLowerCase();
  if (!(event.ctrlKey || event.metaKey)) {
    const tool = Object.values(TOOLS).find((item) => event.code === `Key${item.key}`);
    if (tool) selectTool(tool.id);
    else if (key === 'home') view.resetCamera();
    return;
  }
  if (key === 's') {
    event.preventDefault();
    saveProject();
  } else if (key === 'z' && !event.shiftKey) {
    event.preventDefault();
    undo();
  } else if (key === 'y' || (key === 'z' && event.shiftKey)) {
    event.preventDefault();
    redo();
  }
});
