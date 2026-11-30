import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export class SceneView {
  constructor(container, size) {
    this.container = container;
    this.size = size;

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xdfe4ea);

    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.mouseButtons = {
      LEFT: null,
      MIDDLE: THREE.MOUSE.PAN,
      RIGHT: THREE.MOUSE.ROTATE,
    };
    this.resetCamera();

    this.scene.add(new THREE.AmbientLight(0xffffff, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 1.8);
    sun.position.set(0.6, 1, 0.4);
    this.scene.add(sun);

    this.grid = new THREE.GridHelper(size, size, 0x5c677d, 0xaab2c0);
    this.scene.add(this.grid);

    this.ground = new THREE.Mesh(
      new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    this.scene.add(this.ground);

    this.boxGeometry = new THREE.BoxGeometry(1, 1, 1);
    this.boxMaterial = new THREE.MeshLambertMaterial();
    this.mesh = null;
    this.instances = [];

    this.cursor = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 1.02, 1.02)),
      new THREE.LineBasicMaterial({ color: 0x111111 }),
    );
    this.cursor.visible = false;
    this.scene.add(this.cursor);

    this.raycaster = new THREE.Raycaster();

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();

    this.renderer.setAnimationLoop(() => {
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
    });
  }

  resetCamera() {
    const d = this.size;
    this.camera.position.set(d * 0.7, d * 0.75, d * 0.95);
    this.controls.target.set(0, d * 0.1, 0);
    this.controls.update();
  }

  toWorld(x, y, z) {
    const half = this.size / 2;
    return new THREE.Vector3(x - half + 0.5, y + 0.5, z - half + 0.5);
  }

  rebuild(model) {
    if (this.mesh) {
      this.scene.remove(this.mesh);
      this.mesh.dispose();
    }
    this.instances = [];
    this.mesh = new THREE.InstancedMesh(this.boxGeometry, this.boxMaterial, Math.max(model.count, 1));
    this.mesh.count = model.count;
    const matrix = new THREE.Matrix4();
    const color = new THREE.Color();
    model.forEach((x, y, z, hex) => {
      const index = this.instances.length;
      matrix.setPosition(this.toWorld(x, y, z));
      this.mesh.setMatrixAt(index, matrix);
      this.mesh.setColorAt(index, color.set(hex));
      this.instances.push([x, y, z]);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    this.mesh.computeBoundingSphere();
    this.scene.add(this.mesh);
  }

  pick(event) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const pointer = new THREE.Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(pointer, this.camera);

    if (this.mesh && this.mesh.count > 0) {
      const hit = this.raycaster.intersectObject(this.mesh)[0];
      if (hit) {
        const n = hit.face.normal;
        return {
          voxel: this.instances[hit.instanceId],
          normal: [Math.round(n.x), Math.round(n.y), Math.round(n.z)],
          cell: null,
        };
      }
    }

    const hit = this.raycaster.intersectObject(this.ground)[0];
    if (!hit) return null;
    const half = this.size / 2;
    const x = Math.floor(hit.point.x + half);
    const z = Math.floor(hit.point.z + half);
    if (x < 0 || z < 0 || x >= this.size || z >= this.size) return null;
    return { voxel: null, normal: [0, 1, 0], cell: [x, 0, z] };
  }

  showCursor(cell) {
    this.cursor.visible = Boolean(cell);
    if (cell) this.cursor.position.copy(this.toWorld(...cell));
  }

  capture() {
    const cursorVisible = this.cursor.visible;
    this.grid.visible = false;
    this.cursor.visible = false;
    this.renderer.render(this.scene, this.camera);
    const result = new Promise((resolve) => this.renderer.domElement.toBlob(resolve, 'image/png'));
    this.grid.visible = true;
    this.cursor.visible = cursorVisible;
    return result;
  }

  resize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (width === 0 || height === 0) return;
    this.renderer.setSize(width, height);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }
}
