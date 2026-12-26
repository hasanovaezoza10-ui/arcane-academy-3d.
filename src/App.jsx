import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { PointerLockControls, Stars, Float, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

function Tower({ position, height = 5, radius = 0.8 }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow>
        <cylinderGeometry args={[radius, radius * 1.15, height, 8]} />
        <meshStandardMaterial color="#34384b" roughness={0.82} />
      </mesh>
      <mesh position={[0, height + 0.45, 0]} castShadow>
        <coneGeometry args={[radius * 1.35, 1.1, 8]} />
        <meshStandardMaterial color="#171d32" roughness={0.72} />
      </mesh>
      <mesh position={[0, height + 0.95, 0]}>
        <sphereGeometry args={[0.09, 12, 12]} />
        <meshBasicMaterial color="#f4c978" />
      </mesh>
    </group>
  )
}

function Academy() {
  const wandLight = useRef()
  const [lit, setLit] = useState(false)
  useEffect(() => {
    const onKey = (e) => { if (e.code === 'KeyF') setLit(v => !v) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  useFrame(({ camera }) => {
    if (wandLight.current) {
      wandLight.current.position.copy(camera.position)
      wandLight.current.position.add(new THREE.Vector3(0, -0.25, 0))
    }
  })
  return (
    <>
      <color attach="background" args={['#080d1b']} />
      <fog attach="fog" args={['#080d1b', 18, 62]} />
      <ambientLight intensity={0.42} />
      <directionalLight position={[8, 14, 5]} intensity={1.2} color="#b9c9ff" castShadow />
      <pointLight position={[0, 5, -8]} intensity={18} distance={24} color="#7e8fff" />
      <Stars radius={90} depth={45} count={2400} factor={4} saturation={0.3} fade speed={0.35} />
      <Sparkles count={100} scale={[32, 10, 32]} size={2.2} speed={0.25} color="#b9c8ff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} receiveShadow>
        <planeGeometry args={[180, 180]} />
        <meshStandardMaterial color="#151c2a" roughness={0.96} />
      </mesh>
      <gridHelper args={[100, 50, '#303b57', '#202a40']} position={[0, 0, 0]} />
      <group position={[0, 0, -12]}>
        <mesh position={[0, 3.5, 0]} castShadow>
          <boxGeometry args={[12, 7, 3]} />
          <meshStandardMaterial color="#45465a" roughness={0.8} />
        </mesh>
        <mesh position={[0, 7.35, 0]}>
          <coneGeometry args={[8, 2.2, 4]} />
          <meshStandardMaterial color="#202840" />
        </mesh>
        {[-5.4, 5.4].map(x => <Tower key={x} position={[x, 0, 0]} height={8} radius={1.05} />)}
        {[-3.5, 0, 3.5].map(x => (
          <mesh key={x} position={[x, 3.3, 1.53]}>
            <boxGeometry args={[1.05, 2.1, 0.12]} />
            <meshBasicMaterial color="#f1c778" />
          </mesh>
        ))}
      </group>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 8, 0, -7]}>
          <Tower position={[0, 0, 0]} height={4.5} radius={0.7} />
          <pointLight position={[0, 3.5, 1]} intensity={5} distance={8} color="#f4b95e" />
        </group>
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <Float key={i} speed={0.7 + i * 0.1} floatIntensity={0.5}>
          <mesh position={[(i - 3) * 3.8, 1.2 + (i % 3) * 0.5, -2 - (i % 2) * 4]}>
            <octahedronGeometry args={[0.12 + (i % 2) * 0.08]} />
            <meshBasicMaterial color="#9cb7ff" />
          </mesh>
        </Float>
      ))}
      <spotLight ref={wandLight} intensity={lit ? 45 : 0} distance={lit ? 18 : 0} angle={0.28} penumbra={0.6} color="#b9d7ff" />
      <PointerLockControls />
    </>
  )
}

export default function App() {
  const [started, setStarted] = useState(false)
  const [spell, setSpell] = useState(false)
  const [showHelp, setShowHelp] = useState(true)
  const toggleSpell = () => {
    setSpell(v => !v)
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyF' }))
  }
  return (
    <main className="game-shell">
      <Canvas shadows camera={{ position: [0, 1.7, 8], fov: 70 }} dpr={[1, 1.7]}>
        <Academy />
      </Canvas>
      <header className="topbar">
        <div className="brand-mark">✧</div>
        <div><div className="eyebrow">THE WORLD OF FORGOTTEN SPELLS</div><h1>ARCANE ACADEMY</h1></div>
        <div className="chapter">CHAPTER I <span>·</span> THE ARRIVAL</div>
      </header>
      {!started && (
        <section className="intro-card">
          <div className="crest">✦</div>
          <p className="eyebrow">YOUR STORY BEGINS</p>
          <h2>The gates have<br /><em>been waiting.</em></h2>
          <p className="intro-copy">An ancient academy. A forgotten power. A mystery written in the stars.</p>
          <button className="start-button" onClick={() => { setStarted(true); setShowHelp(true) }}>ENTER THE ACADEMY <span>↗</span></button>
          <p className="tiny-note">BEST EXPERIENCED WITH HEADPHONES</p>
        </section>
      )}
      {started && (
        <>
          <div className="crosshair">+</div>
          <div className="hud-left"><span className="status-dot" /> EXPLORATION MODE <small>• NIGHTFALL</small></div>
          <div className="spell-panel">
            <div className="spell-icon">✧</div>
            <div><strong>LUMOS</strong><small>LIGHT CHARM · F</small></div>
            <button onClick={toggleSpell} className={spell ? 'spell-button active' : 'spell-button'}>{spell ? 'ON' : 'CAST'}</button>
          </div>
          {showHelp && <div className="help-card"><button className="close-help" onClick={() => setShowHelp(false)}>×</button><strong>YOUR FIRST STEPS</strong><p><kbd>W A S D</kbd> Move around</p><p><kbd>MOUSE</kbd> Look around</p><p><kbd>F</kbd> Cast Lumos</p><p><kbd>ESC</kbd> Release cursor</p><small>Click inside the world to begin looking around.</small></div>}
          <button className="help-toggle" onClick={() => setShowHelp(v => !v)}>?</button>
          <div className="bottom-label">THE OLD COURTYARD <span>—</span> 001</div>
        </>
      )}
      <div className="vignette" />
    </main>
  )
}
