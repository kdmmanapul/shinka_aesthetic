import {
  BackSide,
  BoxGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  type MeshStandardMaterial,
  NeutralToneMapping,
  type Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Raycaster,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { createDepthMaterial, createFigureMaterial, MIST_FRAGMENT, ROOM_FRAGMENT, shared } from './materials';
import { createStand } from './stand';
import { type FigureState, NECK_CUT, PORTRAIT } from './state';

const MODELS = '/assets/models';
const RADIANS = Math.PI / 180;
/** The axis she turns on runs through the middle of her neck. */
const AXIS_Z = -0.03;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** A bright, plain room to light her by: a tall window to her left, pale walls, an oak floor. */
function lightRoom() {
  const scene = new Scene();
  const box = new BoxGeometry();
  const panel = (color: string, strength: number, size: number[], at: number[]) => {
    const mesh = new Mesh(
      box,
      new MeshBasicMaterial({ color: new Color(color).multiplyScalar(strength), side: DoubleSide }),
    );
    mesh.scale.set(size[0]!, size[1]!, size[2]!);
    mesh.position.set(at[0]!, at[1]!, at[2]!);
    scene.add(mesh);
  };
  const walls = new Mesh(
    box,
    new MeshBasicMaterial({ color: new Color('#d9cfc0').multiplyScalar(0.62), side: BackSide }),
  );
  walls.scale.set(10, 6, 10);
  scene.add(walls);
  panel('#fff6e8', 9, [0.1, 3.6, 3.4], [4.8, 0.6, 1.2]);
  panel('#fff3e2', 3.2, [3.2, 2.6, 0.1], [1.6, 1.4, 4.8]);
  panel('#f3ece0', 1.5, [0.1, 3, 4], [-4.8, 0.4, 1]);
  panel('#ffffff', 1.1, [8, 0.1, 8], [0, 2.95, 0]);
  panel('#b99f7f', 0.5, [10, 0.1, 10], [0, -2.95, 0]);
  return scene;
}

export class FigureRenderer {
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(24, 1, 0.05, 20);
  /** Turns with her. Everything inside keeps the figure's own coordinates. */
  private readonly turning = new Group();
  private readonly figure = new Group();
  private readonly sun = new DirectionalLight('#fff1dc', 2.6);
  private readonly turn = { value: new Matrix4() };
  private readonly room: ShaderMaterial;
  private readonly mist: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly stand = createStand();
  private readonly shadowPlane: Mesh;
  private head: Mesh | null = null;
  private body: Mesh | null = null;
  private lit = '';
  private readonly photo: { width: number; height: number };
  private readonly point = new Vector3();

  private constructor(
    private readonly gl: WebGLRenderer,
    photo: Texture,
  ) {
    const { scene, figure, turning, sun } = this;
    this.photo = photo.image as { width: number; height: number };
    this.room = new ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }',
      fragmentShader: ROOM_FRAGMENT,
      uniforms: {
        uRoom: { value: photo },
        uPhotoWidth: { value: this.photo.width },
        uFocus: { value: new Vector2(0.5, 0.5) },
        uSpan: { value: new Vector2(1, 1) },
        uBlur: { value: 0.3 },
        uTint: { value: new Color(1, 1, 1) },
        uVeil: { value: 0 },
        uPortrait: { value: 0 },
      },
    });
    const backdrop = new Mesh(new PlaneGeometry(2, 2), this.room);
    backdrop.frustumCulled = false;
    backdrop.renderOrder = -1;
    scene.add(backdrop);

    this.mist = new Mesh(
      backdrop.geometry,
      new ShaderMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
        vertexShader: this.room.vertexShader,
        fragmentShader: MIST_FRAGMENT,
        uniforms: { uMist: { value: 0 } },
      }),
    );
    this.mist.frustumCulled = false;
    this.mist.renderOrder = 10;
    scene.add(this.mist);

    turning.position.z = AXIS_Z;
    figure.position.z = -AXIS_Z;
    turning.add(figure);
    scene.add(turning);

    // Her feet rest on the floor in a soft pool of shade.
    this.shadowPlane = new Mesh(
      new PlaneGeometry(1.5, 1.1),
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        uniforms: { uStrength: { value: 0 } },
        vertexShader:
          'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform float uStrength; varying vec2 vUv;
          void main() {
            vec2 p = (vUv - 0.5) * 2.0;
            float near = exp(-dot(p * vec2(4.4, 4.2), p * vec2(4.4, 4.2)));
            float wide = exp(-dot(p * vec2(2.3, 2.6), p * vec2(2.3, 2.6)));
            gl_FragColor = vec4(vec3(0.16, 0.12, 0.09), (near * 0.5 + wide * 0.24) * uStrength);
          }`,
      }),
    );
    this.shadowPlane.rotation.x = -Math.PI / 2;
    this.shadowPlane.position.y = 0.001;
    figure.add(this.shadowPlane);

    this.stand.position.set(0.47, 0, -0.1);
    this.stand.visible = false;
    figure.add(this.stand);

    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.0016;
    sun.shadow.radius = 5;
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 6;
    scene.add(sun, sun.target);

    gl.shadowMap.enabled = true;
    gl.shadowMap.type = PCFShadowMap;
    gl.shadowMap.autoUpdate = false;
    gl.toneMapping = NeutralToneMapping;
    gl.toneMappingExposure = 1;

    const pmrem = new PMREMGenerator(gl);
    scene.environment = pmrem.fromScene(lightRoom(), 0.03).texture;
    scene.environmentIntensity = 0.86;
    pmrem.dispose();
  }

  /** Resolves once the portrait can be drawn without a pause. */
  static async create(canvas: HTMLCanvasElement) {
    const gl = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    const image = new Image();
    image.src = '/assets/images/room.avif';
    const [model] = await Promise.all([FigureRenderer.load('head'), image.decode()]);
    const photo = new Texture(image);
    photo.colorSpace = SRGBColorSpace;
    photo.minFilter = LinearMipmapLinearFilter;
    photo.needsUpdate = true;
    const renderer = new FigureRenderer(gl, photo);
    renderer.head = renderer.dress(model, 'head');
    await gl.compileAsync(renderer.scene, renderer.camera);
    return renderer;
  }

  private static async load(name: 'head' | 'body') {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const { scene } = await loader.loadAsync(`${MODELS}/${name}.glb`);
    return scene;
  }

  /** The full figure is fetched only once the portrait is standing. */
  async loadBody() {
    if (this.body) return;
    const model = await FigureRenderer.load('body');
    this.body = this.dress(model, 'body');
    this.stand.visible = true;
    await this.gl.compileAsync(this.scene, this.camera);
    this.lit = '';
  }

  get complete() {
    return this.body !== null;
  }

  private dress(model: Object3D, part: 'head' | 'body') {
    let dressed!: Mesh;
    const meshes: Mesh[] = [];
    model.updateMatrixWorld(true);
    model.traverse((object) => {
      if (object instanceof Mesh) meshes.push(object);
    });
    for (const mesh of meshes) {
      const source = mesh.material as MeshStandardMaterial;
      const uniforms = { uLocal: { value: mesh.matrixWorld.clone() }, uTurn: this.turn };
      const anisotropy = Math.min(8, this.gl.capabilities.getMaxAnisotropy());
      for (const map of [source.map, source.normalMap, source.emissiveMap]) {
        if (map) map.anisotropy = anisotropy;
      }
      mesh.material = createFigureMaterial(
        part,
        {
          color: source.map!,
          normal: source.normalMap!,
          surface: source.roughnessMap!,
          face: source.emissiveMap,
        },
        uniforms,
      );
      mesh.customDepthMaterial = createDepthMaterial(part, uniforms);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      dressed = mesh;
    }
    this.figure.add(model);
    return dressed;
  }

  resize(width: number, height: number) {
    this.gl.setSize(Math.round(width), Math.round(height), false);
  }

  /** Places the camera, the light and the room for one state. */
  private arrange(state: FigureState, sway: number) {
    const { camera, sun, turning, room } = this;
    const { width, height } = this.gl.domElement;
    const aspect = width / height;
    const portrait = aspect < PORTRAIT;

    turning.rotation.y = -(state.yaw + sway) * RADIANS;
    turning.updateMatrixWorld(true);
    this.turn.value.copy(turning.matrixWorld);

    const target = this.point
      .set(state.targetX, state.targetY, state.targetZ)
      .applyMatrix4(this.figure.matrixWorld);
    const pitch = state.pitch * RADIANS;
    camera.position.set(
      target.x,
      target.y + Math.sin(pitch) * state.distance,
      target.z + Math.cos(pitch) * state.distance,
    );
    camera.lookAt(target);
    camera.fov = state.fov;
    camera.aspect = aspect;
    camera.near = Math.max(0.02, state.distance * 0.2);
    camera.far = state.distance + 4;
    camera.updateProjectionMatrix();
    // On squarer windows she stays inside the frame.
    const aside = Math.min(state.shiftX, Math.max(0.2, aspect - 0.5)) / aspect;
    camera.projectionMatrix.elements[8] = -aside;
    camera.projectionMatrix.elements[9] = -state.shiftY;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld(true);

    const body = this.body ? state.body : 0;
    shared.uBody.value = body;
    shared.uPixel.value = (2 * Math.tan((state.fov * RADIANS) / 2) * state.distance) / height;
    shared.uMark.value = [state.markX, state.markY, state.markZ, state.markRadius];
    shared.uMarkStrength.value = state.markStrength;
    if (this.body) this.body.visible = body > 0.001;
    this.stand.visible = this.body !== null && state.stand > 0.01;
    this.stand.position.x = mix(1.3, 0.47, state.stand);
    (this.shadowPlane.material as ShaderMaterial).uniforms.uStrength!.value = body;

    // The window light swings round and warms through the day.
    const day = (state.hour - 9) / 9;
    const around = mix(50, 34, day) * RADIANS;
    const above = mix(34, 22, day) * RADIANS;
    const middle = mix(1.68, 1, body);
    const reach = mix(0.36, 1.12, body);
    sun.target.position.set(0, middle, 0);
    sun.position.set(
      Math.sin(around) * Math.cos(above) * 3,
      middle + Math.sin(above) * 3,
      Math.cos(around) * Math.cos(above) * 3,
    );
    sun.color.set('#fff4e4').lerp(new Color('#ffdcb0'), day);
    const view = sun.shadow.camera;
    const key = [turning.rotation.y, around, above, body, this.stand.position.x, this.body ? 1 : 0]
      .map((value) => value.toFixed(3))
      .join();
    if (key !== this.lit) {
      this.lit = key;
      view.left = view.bottom = -reach;
      view.right = view.top = reach;
      view.updateProjectionMatrix();
      this.gl.shadowMap.needsUpdate = true;
    }

    const { uFocus, uSpan, uBlur, uTint, uVeil, uPortrait } = room.uniforms;
    const photo = this.photo.width / this.photo.height;
    const span = uSpan!.value as Vector2;
    // Sized by the window's height, like the figure, so stills and live views agree at every width.
    const tall = Math.min(1 / state.roomZoom, photo / aspect);
    span.set((tall * aspect) / photo, tall);
    // The same part of the room stays behind her, wherever she stands in the frame.
    const behind = state.roomX + sway * 0.0012 - (aside / 2) * span.x;
    (uFocus!.value as Vector2).set(behind, state.roomY);
    uBlur!.value = state.blur;
    (uTint!.value as Color).setRGB(mix(1.06, 1.05, day), mix(1.06, 0.99, day), mix(1.07, 0.9, day));
    uVeil!.value = state.veil;
    uPortrait!.value = portrait ? 1 : 0;
    this.mist.visible = state.mist > 0.001;
    this.mist.material.uniforms.uMist!.value = state.mist;
  }

  render(state: FigureState, sway: number) {
    this.arrange(state, sway);
    this.gl.render(this.scene, this.camera);
  }

  /** Where on the figure a point of the canvas falls. Used while composing scenes. */
  pick(x: number, y: number): [number, number, number] | null {
    const ray = new Raycaster();
    const ndc = new Vector3(x * 2 - 1, 1 - y * 2, 0.5).unproject(this.camera);
    ray.set(this.camera.position, ndc.sub(this.camera.position).normalize());
    const [hit] = ray.intersectObject(this.figure, true).filter(({ object, point }) => {
      if (object === this.body || this.stand.getObjectById(object.id)) return shared.uBody.value > 0.5;
      if (object === this.shadowPlane) return false;
      return shared.uBody.value < 0.5 || this.figure.worldToLocal(point.clone()).y > NECK_CUT;
    });
    if (!hit) return null;
    const { x: a, y: b, z: c } = this.figure.worldToLocal(hit.point.clone());
    return [a, b, c];
  }

  dispose() {
    this.scene.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      object.geometry.dispose();
      for (const material of [object.material].flat()) {
        for (const value of Object.values(material)) if (value instanceof Texture) value.dispose();
        material.dispose();
      }
    });
    this.scene.environment?.dispose();
    this.gl.dispose();
  }
}
