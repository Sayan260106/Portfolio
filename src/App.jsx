import { Component } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { GalleryScene } from './scene/GalleryScene';
import { WelcomeOverlay } from './components/WelcomeOverlay';
import { HUD } from './components/HUD';
import { PaintingInfoPanel } from './components/PaintingInfoPanel';
import { ContactModal } from './components/ContactModal';
import { useWeatherEnvironment } from './hooks/useWeatherEnvironment';
import { useGalleryStore } from './store/useGalleryStore';

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unable to initialize 3D view.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fallback-screen">
          <div className="welcome-card">
            <h1>The Grand Gallery</h1>
            <p className="welcome-message">
              WebGL encountered an issue on this device: {this.state.message}
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => window.location.reload()}
            >
              Reload Gallery
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  useWeatherEnvironment();
  const mode = useGalleryStore((s) => s.mode);

  return (
    <div className="app-shell">
      <SceneErrorBoundary>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ fov: 56, near: 0.1, far: 220, position: [0, 3.8, 34.5] }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.02,
          }}
        >
          <GalleryScene />
        </Canvas>
      </SceneErrorBoundary>

      {/* Subtle filmic vignette & warm-highlight color grade overlay */}
      <div className="cinema-grade" aria-hidden="true" />

      <WelcomeOverlay />
      <HUD />
      <PaintingInfoPanel />
      <ContactModal />

      {mode === 'entering' && (
        <div className="entering-banner">Entering The Grand Gallery...</div>
      )}
    </div>
  );
}

export default App;
