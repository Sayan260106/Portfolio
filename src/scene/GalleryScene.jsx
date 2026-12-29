import { Suspense } from 'react';
import { Environment, Lightformer } from '@react-three/drei';
import { ExteriorEntrance } from './ExteriorEntrance';
import { GalleryArchitecture } from './GalleryArchitecture';
import { PlayerController } from './PlayerController';
import { PaintingsGroup } from './PaintingsGroup';
import { StatuesAndFountain } from './StatuesAndFountain';
import { LivingWindow } from './LivingWindow';

export function GalleryScene() {
  return (
    <Suspense fallback={null}>
      {/* Baked procedural IBL environment so gold trims, brass railings & marble floors catch rich palace reflections */}
      <Environment resolution={256} frames={1} environmentIntensity={0.72}>
        {/* Cool overhead skylight band */}
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#dcebff"
          scale={[8, 28, 1]}
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* Cool rear window daylight sheet */}
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#cde2f8"
          scale={[16, 10, 1]}
          position={[0, 6, -18]}
          rotation={[0, 0, 0]}
        />
        {/* Warm golden chandelier / sconce side bounces */}
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#ffd79e"
          scale={[24, 5, 1]}
          position={[-16, 5, 0]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#ffd79e"
          scale={[24, 5, 1]}
          position={[16, 5, 0]}
          rotation={[0, -Math.PI / 2, 0]}
        />
        {/* Subtle warm floor bounce */}
        <Lightformer
          form="rect"
          intensity={0.7}
          color="#b9a58b"
          scale={[30, 32, 1]}
          position={[0, -2, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>

      {/* Balanced warm/cool museum hemisphere fill (lower ambient so shadows & AO stay rich) */}
      <hemisphereLight args={['#e8f0fa', '#7f6d58', 0.56]} />
      <ambientLight intensity={0.18} color="#fff1dc" />

      {/* Warm curated key light pools down the grand nave */}
      <pointLight position={[0, 9.8, 11.5]} intensity={38} distance={30} decay={2} color="#ffd9a0" />
      <pointLight position={[0, 9.4, 3.8]} intensity={34} distance={26} decay={2} color="#ffe3b8" />
      <pointLight position={[0, 9.8, -8.5]} intensity={42} distance={32} decay={2} color="#ffdfa8" />

      {/* Side wing warm museum gallery lighting */}
      <pointLight position={[-21, 7.2, 0]} intensity={34} distance={24} decay={2} color="#ffda9e" />
      <pointLight position={[21, 7.2, 0]} intensity={34} distance={24} decay={2} color="#ffda9e" />

      {/* Core Modules */}
      <LivingWindow />
      <ExteriorEntrance />
      <GalleryArchitecture />
      <PaintingsGroup />
      <StatuesAndFountain />
      <PlayerController />
    </Suspense>
  );
}
