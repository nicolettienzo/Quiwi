import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, Grid, ContactShadows } from "@react-three/drei";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { MARCA } from "../brand/marca";
import { marcarPronto } from "../lib/carregamento";

/* Extruda o símbolo vetorial da Quiwi em 3D */
function criarGeometrias() {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg">` +
    `<path d="${MARCA.corpo} ${MARCA.sementes.join(" ")}" fill-rule="evenodd"/>` +
    `<path d="${MARCA.cauda}"/></svg>`;
  const { paths } = new SVGLoader().parse(svg);
  const prof = 15;
  const opcoes = {
    depth: prof,
    bevelEnabled: true,
    bevelThickness: 3.4,
    bevelSize: 2.6,
    bevelOffset: -2.6,
    bevelSegments: 5,
    curveSegments: 14,
  };
  const geos = paths.map((p) => {
    let g = new THREE.ExtrudeGeometry(SVGLoader.createShapes(p), opcoes);
    g.translate(-MARCA.centro.x, -MARCA.centro.y, -prof / 2);
    g.rotateX(Math.PI); // SVG tem Y para baixo
    g.deleteAttribute("normal");
    g.deleteAttribute("uv");
    g = mergeVertices(g, 1e-3);
    g.computeVertexNormals();
    return g;
  });
  return { corpo: geos[0], cauda: geos[1] };
}

const EIXOS = [
  new THREE.Vector3(1, 0, 0),
  new THREE.Vector3(0, 1, 0),
  new THREE.Vector3(0, 0, 1),
];

function Simbolo({ progresso, ponteiro, eixosRef, onTriangulos }) {
  const geos = useMemo(criarGeometrias, []);
  const grupo = useRef();
  const corpo = useRef();
  const cauda = useRef();
  const { camera } = useThree();
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), q: new THREE.Quaternion() }), []);

  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#1BC404",
        roughness: 0.24,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
        sheen: 0.5,
        sheenColor: new THREE.Color("#BCE29F"),
        sheenRoughness: 0.45,
        specularIntensity: 0.6,
      }),
    []
  );

  useEffect(() => {
    const tris = (geos.corpo.index.count + geos.cauda.index.count) / 3;
    onTriangulos?.(Math.round(tris));
    // avisa a tela de carregamento depois que a cena desenhou os primeiros quadros
    const id = requestAnimationFrame(() => requestAnimationFrame(() => marcarPronto("cena")));
    return () => cancelAnimationFrame(id);
  }, [geos, onTriangulos]);

  useFrame((state, dt) => {
    const g = grupo.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const p = progresso?.get?.() ?? 0;
    const vp = state.viewport;
    const largo = vp.aspect > 1.15;

    // posição responsiva: à direita no desktop; no celular, centralizado no "palco" acima do texto
    let alvoX = 0;
    let alvoYBase = 0.1;
    let esc = 0.0175;
    if (largo) {
      alvoX = Math.min(vp.width * 0.24, 2.7);
    } else {
      const alturaTela = window.innerHeight;
      const palcoPx = alturaTela * 0.34;
      const centroPx = 84 + palcoPx / 2;
      alvoYBase = (0.5 - centroPx / state.size.height) * vp.height;
      esc = Math.min(((palcoPx * 0.72) / state.size.height) * vp.height / MARCA.simbolo.h, (vp.width * 0.62) / MARCA.simbolo.w);
    }
    esc *= 1 - p * 0.25;
    g.position.x = THREE.MathUtils.damp(g.position.x, alvoX, 4, dt);
    g.position.y = alvoYBase + Math.sin(t * 1.1) * 0.06 - p * 0.6;
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, esc, 6, dt));

    // rotação: respira sozinho + segue o mouse + gira com a rolagem
    const rotY = ponteiro.current.x * 0.45 + Math.sin(t * 0.32) * 0.38 - 0.3 + p * 2.4;
    const rotX = -ponteiro.current.y * 0.22 + 0.1 + p * 0.5;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, rotY, 2.6, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, rotX, 2.6, dt);

    // a cauda do Q "clica" de tempos em tempos
    const ciclo = (t % 4.6) / 4.6;
    const pulso = ciclo > 0.84 ? Math.sin(((ciclo - 0.84) / 0.16) * Math.PI) : 0;
    if (cauda.current) {
      cauda.current.position.set(-pulso * 3.2, pulso * 3.2, -pulso * 4);
    }
    if (corpo.current) corpo.current.scale.setScalar(1 - pulso * 0.018);

    // mini-gizmo de eixos (HTML) acompanha a rotação
    const els = eixosRef?.current;
    if (els?.length) {
      tmp.q.copy(camera.quaternion).invert();
      EIXOS.forEach((e, i) => {
        tmp.v.copy(e).applyQuaternion(g.quaternion).applyQuaternion(tmp.q);
        const linha = els[i];
        if (!linha) return;
        const x = 22 + tmp.v.x * 15;
        const y = 22 - tmp.v.y * 15;
        linha.line?.setAttribute("x2", x.toFixed(2));
        linha.line?.setAttribute("y2", y.toFixed(2));
        linha.dot?.setAttribute("cx", x.toFixed(2));
        linha.dot?.setAttribute("cy", y.toFixed(2));
        linha.dot?.setAttribute("opacity", (0.55 + tmp.v.z * 0.45).toFixed(2));
      });
    }
  });

  return (
    <group ref={grupo} scale={0.0175}>
      <mesh ref={corpo} geometry={geos.corpo} material={material} castShadow />
      <mesh ref={cauda} geometry={geos.cauda} material={material} castShadow />
    </group>
  );
}

function usePonteiro() {
  const ref = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const mover = (e) => {
      ref.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      ref.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", mover, { passive: true });
    return () => window.removeEventListener("pointermove", mover);
  }, []);
  return ref;
}

export default function HeroScene({ progresso, ativo, eixosRef, onTriangulos }) {
  const ponteiro = usePonteiro();
  return (
    <Canvas
      className="hero__canvas"
      frameloop={ativo ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.55, 7.4], fov: 32, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping }}
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 4]} intensity={1.3} />
      <pointLight position={[-3, -0.5, 2.5]} intensity={8} distance={12} color="#86C65C" />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 4, 4]} scale={[9, 2.5, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={1.4} position={[-5, 1, 1.5]} scale={[5, 3, 1]} color="#E8F6DC" />
        <Lightformer form="rect" intensity={1.1} position={[5, 0.5, 0.5]} scale={[5, 2, 1]} color="#BCE29F" />
        <Lightformer form="circle" intensity={3.2} position={[2.2, 2.6, 3]} scale={1.1} color="#ffffff" />
        <Lightformer form="rect" intensity={1} position={[0, -3, 2]} scale={[9, 4, 1]} color="#1BC404" />
      </Environment>

      <Simbolo progresso={progresso} ponteiro={ponteiro} eixosRef={eixosRef} onTriangulos={onTriangulos} />

      <ContactShadows position={[0, -1.58, 0]} opacity={0.55} scale={10} blur={2.8} far={3.4} resolution={512} color="#000000" />
      <Grid
        position={[0, -1.6, 0]}
        args={[40, 40]}
        cellSize={0.4}
        cellThickness={0.7}
        cellColor="#1c3a0e"
        sectionSize={2}
        sectionThickness={1.1}
        sectionColor="#3B6E1D"
        fadeDistance={18}
        fadeStrength={1.6}
        infiniteGrid
      />
    </Canvas>
  );
}
