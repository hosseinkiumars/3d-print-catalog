import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Box } from "@mui/material";

/*
 * Hero 3D printer (plan T6c — re-light): softer warm environment, a
 * warm-tinted ground with contact shadow instead of the flat grey plate.
 * Interaction (mouse parallax / scroll tilt) is unchanged; animation is
 * frozen when prefers-reduced-motion is set.
 */

const GREY = "#8a8a8a";
const ORANGE = "#d86b32";

const SIZE = 3.2;
const BAR = 0.15;
const BEAM_LENGTH = SIZE + BAR;

/* ================================= */
/* Beam */
/* ================================= */

function Beam({ position, size, color }) {
  return (
    <mesh position={position} castShadow>
      <boxGeometry args={size} />

      <meshStandardMaterial
        color={color}
        roughness={0.55}
        metalness={0.1}
      />
    </mesh>
  );
}

/* ================================= */
/* Wire Cube */
/* ================================= */

function WireCube({ targetRotation, animate }) {
  const group = useRef();

  const h = SIZE / 2;

  useFrame(() => {
    if (!group.current) return;

    if (!animate.current) return;

    /*
     * Smooth interpolation
     *
     * مقدار کمتر:
     * حرکت آرام‌تر
     *
     * مقدار بیشتر:
     * واکنش سریع‌تر
     */

    const smoothness = 0.05;

    group.current.rotation.x +=
      (targetRotation.current.x -
        group.current.rotation.x) *
      smoothness;

    group.current.rotation.y +=
      (targetRotation.current.y -
        group.current.rotation.y) *
      smoothness;
  });

  return (
    <group ref={group}>

      {/* ================================= */}
      {/* TOP */}
      {/* ================================= */}

      {/* Front Top — ORANGE */}

      <Beam
        position={[0, h, h]}
        size={[BEAM_LENGTH, BAR, BAR]}
        color={ORANGE}
      />

      {/* Back Top */}

      <Beam
        position={[0, h, -h]}
        size={[BEAM_LENGTH, BAR, BAR]}
        color={GREY}
      />

      {/* Top Left */}

      <Beam
        position={[-h, h, 0]}
        size={[BAR, BAR, BEAM_LENGTH]}
        color={GREY}
      />

      {/* Top Right — ORANGE */}

      <Beam
        position={[h, h, 0]}
        size={[BAR, BAR, BEAM_LENGTH]}
        color={ORANGE}
      />

      {/* ================================= */}
      {/* BOTTOM */}
      {/* ================================= */}

      {/* Front Bottom */}

      <Beam
        position={[0, -h, h]}
        size={[BEAM_LENGTH, BAR, BAR]}
        color={GREY}
      />

      {/* Back Bottom */}

      <Beam
        position={[0, -h, -h]}
        size={[BEAM_LENGTH, BAR, BAR]}
        color={GREY}
      />

      {/* Bottom Left */}

      <Beam
        position={[-h, -h, 0]}
        size={[BAR, BAR, BEAM_LENGTH]}
        color={GREY}
      />

      {/* Bottom Right */}

      <Beam
        position={[h, -h, 0]}
        size={[BAR, BAR, BEAM_LENGTH]}
        color={GREY}
      />

      {/* ================================= */}
      {/* VERTICAL */}
      {/* ================================= */}

      {/* Front Left */}

      <Beam
        position={[-h, 0, h]}
        size={[BAR, BEAM_LENGTH, BAR]}
        color={GREY}
      />

      {/* Front Right — ORANGE */}

      <Beam
        position={[h, 0, h]}
        size={[BAR, BEAM_LENGTH, BAR]}
        color={ORANGE}
      />

      {/* Back Left */}

      <Beam
        position={[-h, 0, -h]}
        size={[BAR, BEAM_LENGTH, BAR]}
        color={GREY}
      />

      {/* Back Right */}

      <Beam
        position={[h, 0, -h]}
        size={[BAR, BEAM_LENGTH, BAR]}
        color={GREY}
      />

    </group>
  );
}

/* ================================= */
/* Camera */
/* ================================= */

function CameraSetup() {
  const { camera } = useThree();

  useEffect(() => {
    /*
     * دوربین از سمت رأس
     * (+X, +Y, +Z)
     */

    camera.position.set(8, 5, 9);

    camera.lookAt(0, 0, 0);

    camera.updateProjectionMatrix();
  }, [camera]);

  return null;
}

/* ================================= */
/* Scene */
/* ================================= */

function Scene({ targetRotation, animate }) {
  return (
    <>
      <CameraSetup />

      {/* Re-light: softer warm key, cool fill, gentle rim. */}

      <ambientLight intensity={0.9} color="#fff4e8" />

      <directionalLight
        position={[4, 5, 6]}
        intensity={1.6}
        color="#ffe9d2"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      <directionalLight
        position={[-4, 2, -4]}
        intensity={0.6}
        color="#dfe8f2"
      />

      {/* Ground plane for the contact shadow. */}
      <mesh
        position={[0, -SIZE / 2 - BAR, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[30, 30]} />

        <shadowMaterial opacity={0.16} color="#3a2a1a" />
      </mesh>
      <WireCube
        targetRotation={targetRotation}
        animate={animate}
      />
    </>
  );
}

/* ================================= */
/* Main Component */
/* ================================= */

function InteractivePrinter() {
  const targetRotation = useRef({
    x: 0,
    y: 0,
  });

  const animate = useRef(true);

  const isMobile = useRef(false);

  useEffect(() => {
    /* ================================= */
    /* Reduced Motion */
    /* ================================= */

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const syncMotion = () => {
      animate.current = !reducedMotion.matches;
    };

    syncMotion();

    reducedMotion.addEventListener(
      "change",
      syncMotion
    );

    /* ================================= */
    /* Detect Device */
    /* ================================= */

    const checkDevice = () => {
      isMobile.current =
        window.matchMedia(
          "(pointer: coarse)"
        ).matches;
    };

    checkDevice();

    window.addEventListener(
      "resize",
      checkDevice
    );

    /* ================================= */
    /* Desktop Mouse */
    /* ================================= */

    const handleMouseMove = (event) => {
      if (isMobile.current) return;

      const x =
        event.clientX /
          window.innerWidth -
        0.5;

      const y =
        event.clientY /
          window.innerHeight -
        0.5;

      targetRotation.current.x =
        -y * 0.35;

      targetRotation.current.y =
        x * 0.35;
    };

    /* ================================= */
    /* Desktop Mouse Leave */
    /* ================================= */

    const handleMouseLeave = () => {
      if (isMobile.current) return;

      targetRotation.current.x = 0;
      targetRotation.current.y = 0;
    };

    /* ================================= */
    /* Mobile Scroll */
    /* ================================= */

    const handleScroll = () => {
      if (!isMobile.current) return;

      const scrollY = window.scrollY;

      /*
       * مقدار چرخش بر اساس scroll
       */

      const maxRotation = 0.35;

      const rotationX = Math.min(
        scrollY * 0.001,
        maxRotation
      );

      const rotationY = Math.min(
        scrollY * 0.0007,
        maxRotation
      );

      targetRotation.current.x =
        rotationX;

      targetRotation.current.y =
        rotationY;
    };

    /* ================================= */
    /* Events */
    /* ================================= */

    window.addEventListener(
      "mousemove",
      handleMouseMove
    );

    window.addEventListener(
      "scroll",
      handleScroll,
      { passive: true }
    );

    document.addEventListener(
      "mouseleave",
      handleMouseLeave
    );

    /* ================================= */
    /* Cleanup */
    /* ================================= */

    return () => {
      reducedMotion.removeEventListener(
        "change",
        syncMotion
      );

      window.removeEventListener(
        "mousemove",
        handleMouseMove
      );

      window.removeEventListener(
        "scroll",
        handleScroll
      );

      document.removeEventListener(
        "mouseleave",
        handleMouseLeave
      );

      window.removeEventListener(
        "resize",
        checkDevice
      );
    };
  }, []);

  return (
    <Box
      sx={{
        minHeight: {
          xs: 300,
          sm: 400,
          md: 500,
        },

        position: "relative",

        overflow: "hidden",

        borderRadius: 4,

        backgroundColor: "var(--img-placeholder)",

        boxShadow: "var(--card-shadow-hover)",
      }}
    >
      <Canvas
        camera={{
          position: [8, 5, 9],
          fov: 32,
        }}
        dpr={[1, 1.5]}
        shadows
        gl={{
          antialias: true,
          alpha: true,
        }}
        style={{
          position: "absolute",

          inset: 0,

          width: "100%",

          height: "100%",
        }}
      >
        <Scene
          targetRotation={targetRotation}
          animate={animate}
        />
      </Canvas>

      {/* ================================= */}
      {/* Caption */}
      {/* ================================= */}

      <Box
        sx={{
          position: "absolute",

          bottom: 24,

          right: 24,

          fontSize: "0.7rem",

          fontWeight: 700,

          letterSpacing: "0.1em",

          color: "text.secondary",

          pointerEvents: "none",

          userSelect: "none",
        }}
      >
        DESIGN / CREATE / PRINT
      </Box>
    </Box>
  );
}

export default InteractivePrinter;
