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

function Academy({ lit, crystalFound, portalEntered, onCrystalFound, onPortalEnter }) {
  const wandLight = useRef()
  const keys = useRef({})
  const direction = useRef(new THREE.Vector3())
  const right = useRef(new THREE.Vector3())
  const forward = useRef(new THREE.Vector3())
  useEffect(() => {
    const down = (event) => { keys.current[event.code] = true }
    const up = (event) => { keys.current[event.code] = false }
    const clear = () => { keys.current = {} }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clear)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clear)
    }
  }, [])
  useFrame(({ camera }, delta) => {
    if (document.pointerLockElement) {
      const k = keys.current
      const move = new THREE.Vector3()
      camera.getWorldDirection(direction.current)
      direction.current.y = 0
      direction.current.normalize()
      right.current.crossVectors(direction.current, camera.up).normalize()
      if (k.KeyW || k.ArrowUp) move.add(direction.current)
      if (k.KeyS || k.ArrowDown) move.sub(direction.current)
      if (k.KeyD || k.ArrowRight) move.add(right.current)
      if (k.KeyA || k.ArrowLeft) move.sub(right.current)
      if (move.lengthSq() > 0) {
        move.normalize().multiplyScalar(7 * Math.min(delta, 0.05))
        camera.position.add(move)
        camera.position.x = THREE.MathUtils.clamp(camera.position.x, -15, 15)
        camera.position.z = THREE.MathUtils.clamp(camera.position.z, -28, 12)
        camera.position.y = 1.7
      }
    }
    if (keys.current.KeyE && !keys.current._used) {
      if (!crystalFound && camera.position.distanceTo(new THREE.Vector3(0, 1.35, -5)) < 2.7) { onCrystalFound?.(); keys.current._used = true }
      else if (crystalFound && !portalEntered && camera.position.distanceTo(new THREE.Vector3(0, 1.7, -23)) < 3.2) { onPortalEnter?.(); keys.current._used = true }
    }
    if (!keys.current.KeyE) keys.current._used = false
    if (wandLight.current) {
      wandLight.current.position.copy(camera.position)
      wandLight.current.position.add(new THREE.Vector3(0, -0.22, 0))
      wandLight.current.quaternion.copy(camera.quaternion)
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
      <gridHelper args={[100, 50, '#303b57', '#202a40']} />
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
      {[-1, 1].map(side => (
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
      {!crystalFound && <group position={[0, 0, -5]}>
        <Float speed={1.2} floatIntensity={0.3}>
          <mesh position={[0, 1.35, 0]}>
            <octahedronGeometry args={[0.42, 0]} />
            <meshStandardMaterial color="#a9c5ff" emissive="#567bd9" emissiveIntensity={2.2} metalness={0.65} roughness={0.2} />
          </mesh>
          <pointLight position={[0, 1.4, 0]} intensity={8} distance={5} color="#8fb3ff" />
        </Float>
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.65, 0.85, 0.7, 8]} />
          <meshStandardMaterial color="#55516b" metalness={0.5} roughness={0.4} />
        </mesh>
      </group>}
      {crystalFound && !portalEntered && (
        <group position={[0, 0, -23]}>
          <mesh position={[0, 2.2, 0]}><torusGeometry args={[1.35, 0.16, 12, 48]} /><meshStandardMaterial color="#a9c5ff" emissive="#567bd9" emissiveIntensity={2.5} metalness={0.5} /></mesh>
          <mesh position={[0, 2.2, 0]}><torusGeometry args={[0.95, 0.07, 10, 48]} /><meshBasicMaterial color="#f3d59a" /></mesh>
          <pointLight position={[0, 2.2, 0]} intensity={18} distance={9} color="#8fb3ff" />
          <Sparkles count={45} position={[0, 2.2, 0]} scale={[3, 4, 1]} color="#c6d6ff" size={3} />
        </group>
      )}
      <spotLight ref={wandLight} intensity={lit ? 42 : 0} distance={lit ? 18 : 0} angle={0.3} penumbra={0.65} color="#b9d7ff" />
      <PointerLockControls />
    </>
  )
}

export default function App() {
  const [started, setStarted] = useState(false)
  const [spell, setSpell] = useState(false)
  const [showHelp, setShowHelp] = useState(true)
  const [crystalFound, setCrystalFound] = useState(false)
  const [portalEntered, setPortalEntered] = useState(false)
  useEffect(() => {
    const onKey = event => {
      if (event.code === 'KeyF' && !event.repeat) setSpell(value => !value)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return (
    <main className="game-shell">
      <Canvas shadows camera={{ position: [0, 1.7, 8], fov: 70 }} dpr={[1, 1.7]}>
        <Academy lit={spell} crystalFound={crystalFound} portalEntered={portalEntered} onCrystalFound={() => setCrystalFound(true)} onPortalEnter={() => setPortalEntered(true)} />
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
          <div className="quest-card"><span>✧ FIRST QUEST</span><strong>{portalEntered ? "CHAPTER COMPLETE" : crystalFound ? "Enter the glowing portal" : "Find the lost crystal"}</strong><small>{portalEntered ? "Your journey into the academy begins." : crystalFound ? "Follow the blue ring · Press E to enter" : "Explore the courtyard · Press E near the crystal"}</small></div>
          <div className="spell-panel">
            <div className="spell-icon">✧</div>
            <div><strong>LUMOS</strong><small>LIGHT CHARM · F</small></div>
            <button onClick={() => setSpell(value => !value)} className={spell ? 'spell-button active' : 'spell-button'}>{spell ? 'ON' : 'CAST'}</button>
          </div>
          {showHelp && <div className="help-card"><button className="close-help" onClick={() => setShowHelp(false)}>×</button><strong>YOUR FIRST STEPS</strong><p><kbd>W A S D</kbd> Move around</p><p><kbd>MOUSE</kbd> Look around</p><p><kbd>F</kbd> Cast Lumos</p><p><kbd>E</kbd> Collect nearby crystal</p><p><kbd>ESC</kbd> Release cursor</p><small>Click inside the world to begin looking around. Find the glowing crystal in the courtyard.</small></div>}
          <button className="help-toggle" onClick={() => setShowHelp(value => !value)}>?</button>
          {portalEntered && <div className="chapter-toast"><strong>✦ CHAPTER I COMPLETE ✦</strong><p>The academy doors open before you...</p><button onClick={() => { setPortalEntered(false); setCrystalFound(false); setStarted(false) }}>PLAY AGAIN</button></div>}
          <div className="bottom-label">THE OLD COURTYARD <span>—</span> 001</div>
        </>
      )}
      <div className="vignette" />
    </main>
  )
}
