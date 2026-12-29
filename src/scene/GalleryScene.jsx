import { Suspense } from 'react';
import { ExteriorEntrance } from './ExteriorEntrance';
import { GalleryArchitecture } from './GalleryArchitecture';
import { PlayerController } from './PlayerController';
import { PaintingsGroup } from './PaintingsGroup';
import { StatuesAndFountain } from './StatuesAndFountain';
import { LivingWindow } from './LivingWindow';

export function GalleryScene() {
  return (
    <Suspense fallback={null}>
      {/* Global gallery museum lighting rig */}
      <hemisphereLight args={['#fff9ef', '#b8a992', 0.85]} />
      <ambientLight intensity={0.32} color="#fff6e8" />

      {/* Main Hall warm gallery wash */}
      <pointLight position={[0, 10.2, 11]} intensity={42} distance={36} decay={2} color="#fff2d6" />
      <pointLight position={[0, 10.2, 0]} intensity={42} distance={36} decay={2} color="#fff2d6" />
      <pointLight position={[0, 10.2, -10]} intensity={45} distance={38} decay={2} color="#fff4dc" />

      {/* Side wing warm lights */}
      <pointLight position={[-21, 7.2, 0]} intensity={40} distance={26} decay={2} color="#fff1d4" />
      <pointLight position={[21, 7.2, 0]} intensity={40} distance={26} decay={2} color="#fff1d4" />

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
