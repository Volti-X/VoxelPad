import { SceneView } from './ui/SceneView.js';

const GRID_SIZE = 32;

const viewport = document.getElementById('viewport');
new SceneView(viewport, GRID_SIZE);
