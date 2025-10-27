import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { initializeApp } from "firebase/app";
import { getDatabase, ref, set } from "firebase/database";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAPVHj-3MtKhOOxGPXHOQVkZgmDCICrv2o",
  authDomain: "robopilot-cjmfp.firebaseapp.com",
  databaseURL: "https://robopilot-cjmfp-default-rtdb.firebaseio.com",
  projectId: "robopilot-cjmfp",
  storageBucket: "robopilot-cjmfp.appspot.com",
  messagingSenderId: "27274783626",
  appId: "1:27274783626:web:730082c7cc46418a22f673"
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getDatabase(firebaseApp);

function Base() {
  return (
    <mesh position={[0, -5, 0]}>
      <cylinderGeometry args={[20, 20, 10, 32]} />
      <meshStandardMaterial color="#000000" roughness={0.5} metalness={0.3} />

    </mesh>
  );
}

const ArmSegment = ({ length, rotation, position }) => {
  const ref = useRef();
  useFrame(() => {
    if (ref.current) {
      ref.current.rotation.x = rotation.x;
      ref.current.rotation.z = rotation.z;
    }
  });
  return (
    <group position={position} ref={ref}>
      <mesh position={[length / 2, 0, 0]}>
        <boxGeometry args={[length, 12, 12]} />
        <meshStandardMaterial color="#A0153E" roughness={0.5} metalness={0.3}  />
      </mesh>
    </group>
  );
};

const Gripper = ({ open }) => {
  const gap = open ? 12 : 4;
  return (
    <group>
      <mesh position={[0, gap / 2, 0]}>
        <boxGeometry args={[10, 4, 10]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[0, -gap / 2, 0]}>
        <boxGeometry args={[10, 4, 10]} />
        <meshStandardMaterial color="#222" />
      </mesh>
    </group>
  );
};

const RobotArm = ({ angles, gipperOpen }) => {
  const theta1 = THREE.MathUtils.degToRad(angles[0]);
  const theta2 = THREE.MathUtils.degToRad(angles[1]);
  const theta3 = THREE.MathUtils.degToRad(angles[2]+90);

  const L1 = 100, L2 = 100;
  const x1 = L1 * Math.cos(-theta2);
  const y1 = L1 * Math.sin(-theta2);

  return (
    <group rotation={[0, theta1, 0]}>
      <Base />
      <ArmSegment length={L1} rotation={{ x: 0, z: -theta2 }} position={[0, 0, 0]} />
      <group position={[x1, y1, 0]} rotation={[0, 0, -theta2]}>
        <ArmSegment length={L2} rotation={{ x: 0, z: -theta3 }} position={[0, 0, 0]} />
        <group
          position={[L2 * Math.cos(-theta3), L2 * Math.sin(-theta3), 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <Gripper open={gipperOpen} />
        </group>
      </group>
    </group>
  );
};

export default function App() {
  const [angles, setAngles] = useState([90, 90, 90]);
  const [xyz, setXyz] = useState({ x: 0, y: 0, z: 0 });
  const [gipperOpen, setGipperOpen] = useState(false);
  const [controlMode, setControlMode] = useState("FK");
  const [setPoints, setSetPoints] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);

  const sendToFirebase = (xyz, gripperOpen) => {
    set(ref(db, "robotArm"), {
      x: xyz[0],
      y: xyz[1],
      z: xyz[2],
      gripperOpen: gripperOpen,
    });
  };
  

  useEffect(() => {
    sendToFirebase(angles, gipperOpen);
  }, [angles, gipperOpen]);

  const calculateXYZ = (angles) => {
    const [theta1, theta2, theta3] = angles.map(a => THREE.MathUtils.degToRad(a));
    const L1 = 100, L2 = 100;
    const x = Math.round((L1 * Math.cos(theta2) + L2 * Math.cos(theta2 + theta3)) * Math.cos(theta1));
    const y = Math.round((L1 * Math.cos(theta2) + L2 * Math.cos(theta2 + theta3)) * Math.sin(theta1));
    const z = Math.round(L1 * Math.sin(theta2) + L2 * Math.sin(theta2 + theta3));
    return { x, y, z };
  };

  const calculateAnglesFromXYZ = (x, y, z) => {
    const L1 = 100, L2 = 100;
    const theta1 = Math.atan2(y, x);
    const r = Math.sqrt(x * x + y * y);
    const d = Math.sqrt(r * r + z * z);
    const cosTheta3 = (d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2);
    const theta3 = Math.acos(Math.max(-1, Math.min(1, cosTheta3)));
    const angleA = Math.atan2(z, r);
    const angleB = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    const theta2 = angleA + angleB;
    return [
      Math.round(THREE.MathUtils.radToDeg(theta1)),
      Math.round(THREE.MathUtils.radToDeg(theta2)),
      Math.round(THREE.MathUtils.radToDeg(theta3)),
    ];
  };

  const handleSliderChange = (index, value) => {
    const updated = [...angles];
    updated[index] = parseFloat(value);
    setAngles(updated);
    const pos = calculateXYZ(updated);
    setXyz(pos);
  };

  const handleXYZChange = (axis, value) => {
    const updated = { ...xyz, [axis]: parseFloat(value) };
    setXyz(updated);
    const newAngles = calculateAnglesFromXYZ(updated.x, updated.y, updated.z);
    setAngles(newAngles);
  };

  const addSetPoint = () => {
    setSetPoints((prev) => [...prev, { angles: [...angles], gipperOpen }]);
  };

  const removeSetPoint = (index) => {
    setSetPoints((prev) => prev.filter((_, i) => i !== index));
  };

  const playSetPoints = () => {
  if (isPlaying || setPoints.length === 0) return;
  setIsPlaying(true);
  let index = 0;
  let currentAngles = [...angles];

  const animateAxis = (from, to, axis, onComplete) => {
    let startTime = Date.now();
    const duration = 1000;

    const step = () => {
      const progress = Math.min((Date.now() - startTime) / duration, 1);
      const updated = [...currentAngles];
      updated[axis] = from + (to - from) * progress;
      setAngles(updated);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        currentAngles = [...updated];
        onComplete();
      }
    };
    step();
  };

  const animateToPoint = (targetAngles, gipperState, next) => {
    const diffs = [0, 1, 2].filter(i => currentAngles[i] !== targetAngles[i]);
    const animateNext = (i = 0) => {
      if (i >= diffs.length) {
        setGipperOpen(gipperState);
        return next();
      }
      const axis = diffs[i];
      animateAxis(currentAngles[axis], targetAngles[axis], axis, () => animateNext(i + 1));
    };
    animateNext();
  };

  const animateSequence = () => {
    if (index >= setPoints.length) {
      setIsPlaying(false);
      return;
    }
    const { angles: targetAngles, gipperOpen: targetGipperState } = setPoints[index];
    animateToPoint(targetAngles, targetGipperState, () => {
      index++;
      setTimeout(() => {
        animateSequence(); // 4-second delay before calling the next point
      }, 4000); // 4 seconds delay (4000 ms)
    });
  };

  animateSequence();
};
  

  const stopPlayback = () => setIsPlaying(false);
  const resetToHome = () => {
    setAngles([90, 90, 90]);
    setXyz({ x: 0, y: 0, z: 0 });
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: "#1111" }}>
      <div style={{ width: 300, padding: 20, background: "#FF204E" }}>
        <h2>Control Panel</h2>
        <label>Control Mode:</label><br />
        <select value={controlMode} onChange={(e) => setControlMode(e.target.value)}>
          <option value="FK">Forward Kinematics</option>
          <option value="IK">Inverse Kinematics</option>
        </select>

        {controlMode === "FK" && (
          <>
            <br />
            {angles.map((angle, i) => (
              <div key={i}>
                <label>Servo {i + 1}: {angle-90}°</label><br />
                <input type="range" min="90" max="180" value={angle }
                  onChange={(e) => handleSliderChange(i, e.target.value)} className="slider" />
              </div>
            ))}
            <p>XYZ: ({xyz.x}, {xyz.y}, {xyz.z})</p>
          </>
        )}

        {controlMode === "IK" && (
          <>
            <label>X: <input type="number" value={xyz.x} onChange={(e) => handleXYZChange("x", e.target.value)} /></label><br />
            <label>Y: <input type="number" value={xyz.y} onChange={(e) => handleXYZChange("y", e.target.value)} /></label><br />
            <label>Z: <input type="number" value={xyz.z} onChange={(e) => handleXYZChange("z", e.target.value)} /></label><br />
            <p>Angles: {angles.join(", ")}</p>
          </>
        )}

        <button onClick={() => setGipperOpen((prev) => !prev)} style={{
          marginTop: 10,
          padding: 10,
          backgroundColor: gipperOpen ? "green" : "blue",
          color: "white"
        }}>
          {gipperOpen ? "Gripper Open" : "Gripper Closed"}
        </button>

        <br /><br />
        <b><label>Playback Function</label></b><br />
        <button onClick={addSetPoint}>Add Set Point</button>
        <ul>
          {setPoints.map((point, index) => (
            <li key={index}>
              Point {index + 1}: Angles {point.angles.join(", ")} | Gripper: {point.gipperOpen ? "Open" : "Closed"}
              <button onClick={() => removeSetPoint(index)}>Remove</button>
            </li>
          ))}
        </ul>
        <button onClick={playSetPoints}>Play</button>
        <button onClick={stopPlayback} disabled={!isPlaying}>Stop</button>
        <button onClick={resetToHome}>Home</button>
      </div>

      <div style={{ flex: 1 }}>
      <Canvas camera={{ position: [0, -150, 250], up: [0, -1, 0], fov: 50 }}>
  <ambientLight intensity={1.2} color={"#ffffff"} />
  <directionalLight
    position={[150, 200, 150]}
    intensity={1.5}
    castShadow
    shadow-mapSize-width={1024}
    shadow-mapSize-height={1024}
  />
  <pointLight position={[0, 200, 200]} intensity={2} />
  <OrbitControls />
  <gridHelper args={[300, 30]} />
  <axesHelper args={[150]} />
  <RobotArm angles={angles} gipperOpen={gipperOpen} />
</Canvas>
      </div>
    </div>
  );
}
