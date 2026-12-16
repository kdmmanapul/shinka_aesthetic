import {
  CapsuleGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three';

/** An infusion stand with a clear bag, in the same units as the figure. Drawn here, not generated. */
export function createStand() {
  const group = new Group();
  const steel = new MeshStandardMaterial({ color: '#d4d2cd', metalness: 0.9, roughness: 0.28 });
  const rubber = new MeshStandardMaterial({ color: '#8f8b84', roughness: 0.7 });
  const bag = new MeshPhysicalMaterial({
    color: '#f4f5f2',
    roughness: 0.18,
    transparent: true,
    opacity: 0.42,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
  });
  const fluid = new MeshPhysicalMaterial({
    color: '#efe6cf',
    roughness: 0.1,
    transparent: true,
    opacity: 0.4,
  });
  const line = new MeshPhysicalMaterial({
    color: '#f1efe9',
    roughness: 0.2,
    transparent: true,
    opacity: 0.75,
  });

  const add = (mesh: Mesh, x = 0, y = 0, z = 0) => {
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };

  add(new Mesh(new CylinderGeometry(0.0085, 0.0085, 1.2, 24), steel), 0, 0.66);
  add(new Mesh(new CylinderGeometry(0.006, 0.006, 0.86, 24), steel), 0, 1.66);
  add(new Mesh(new CylinderGeometry(0.0125, 0.0125, 0.045, 24), rubber), 0, 1.26);
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2 + 0.3;
    const [x, z] = [Math.cos(angle), Math.sin(angle)];
    const leg = add(
      new Mesh(new CylinderGeometry(0.0075, 0.0075, 0.26, 16), steel),
      x * 0.13,
      0.055,
      z * 0.13,
    );
    leg.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(x, -0.09, z).normalize());
    add(new Mesh(new SphereGeometry(0.019, 20, 14), rubber), x * 0.258, 0.02, z * 0.258);
  }
  // Two arms with hooks.
  for (const side of [-1, 1]) {
    const arm = new CatmullRomCurve3([
      new Vector3(0, 2.07, 0),
      new Vector3(side * 0.05, 2.088, 0),
      new Vector3(side * 0.1, 2.076, 0),
      new Vector3(side * 0.112, 2.092, 0),
    ]);
    add(new Mesh(new TubeGeometry(arm, 24, 0.0045, 10), steel));
  }
  // The bag hangs from the arm nearer to her.
  const hang = -0.1;
  add(new Mesh(new TorusGeometry(0.011, 0.0018, 8, 24), line), hang, 2.063);
  const pouch = add(new Mesh(new CapsuleGeometry(0.052, 0.12, 10, 32), bag), hang, 1.94);
  pouch.scale.set(1, 1, 0.42);
  const inside = add(new Mesh(new CapsuleGeometry(0.047, 0.078, 10, 32), fluid), hang, 1.915);
  inside.scale.set(1, 1, 0.38);
  add(new Mesh(new CylinderGeometry(0.006, 0.006, 0.03, 16), line), hang, 1.815);
  add(new Mesh(new CapsuleGeometry(0.0105, 0.032, 8, 20), bag), hang, 1.775);
  const drop = new CatmullRomCurve3([
    new Vector3(hang, 1.75, 0),
    new Vector3(hang - 0.004, 1.5, 0.012),
    new Vector3(hang - 0.03, 1.24, 0.03),
    new Vector3(hang - 0.02, 1.0, 0.035),
    new Vector3(hang + 0.05, 0.9, 0.03),
    new Vector3(hang + 0.1, 1.02, 0.012),
  ]);
  add(new Mesh(new TubeGeometry(drop, 80, 0.0028, 8), line));
  group.traverse((object) => {
    if (object instanceof Mesh) object.castShadow = object.material === steel;
  });
  return group;
}
