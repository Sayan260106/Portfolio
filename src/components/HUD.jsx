import {
  CloudSun,
  Compass,
  Mail,
  MapPin,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGalleryStore } from '../store/useGalleryStore';
import { QUICK_LOCATIONS } from '../scene/galleryLayout';

// Minimalist interior HUD providing area orientation, quick wing travel,
// Reset to Entrance, Contact & Resume, Weather/Location button, and Audio toggle.
export function HUD() {
  const mode = useGalleryStore((s) => s.mode);
  const currentArea = useGalleryStore((s) => s.currentArea);
  const triggerReset = useGalleryStore((s) => s.triggerReset);
  const setTeleportTarget = useGalleryStore((s) => s.setTeleportTarget);
  const setContactOpen = useGalleryStore((s) => s.setContactOpen);
  const audioEnabled = useGalleryStore((s) => s.audioEnabled);
  const toggleAudio = useGalleryStore((s) => s.toggleAudio);
  const weather = useGalleryStore((s) => s.weather);
  const requestLocationRefresh = useGalleryStore((s) => s.requestLocationRefresh);

  if (mode !== 'interior') return null;

  return (
    <div className="hud-layer">
      {/* Top bar: current room + quick actions */}
      <div className="hud-top">
        <div className="hud-chip area-chip">
          <Compass size={15} />
          <span>{currentArea}</span>
        </div>

        <div className="hud-actions">
          <button
            type="button"
            className="hud-btn"
            onClick={requestLocationRefresh}
            title="Update living window sky using your location & Open-Meteo weather"
          >
            {weather.status === 'live' ? <CloudSun size={15} /> : <MapPin size={15} />}
            <span className="hud-btn-label">
              {weather.status === 'loading'
                ? 'Locating...'
                : weather.status === 'live'
                ? `${weather.tempC}°C · ${weather.label}`
                : 'Use My Sky'}
            </span>
          </button>

          <button
            type="button"
            className="hud-btn"
            onClick={toggleAudio}
            title={audioEnabled ? 'Mute fountain ambience' : 'Play fountain ambience'}
            aria-label={audioEnabled ? 'Mute fountain ambience' : 'Play fountain ambience'}
          >
            {audioEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>

          <button
            type="button"
            className="hud-btn"
            onClick={triggerReset}
            title="Return to gallery entrance (R)"
          >
            <RotateCcw size={15} />
            <span className="hud-btn-label">Reset</span>
          </button>

          <button
            type="button"
            className="hud-btn hud-btn-accent"
            onClick={() => {
              if (document.pointerLockElement) document.exitPointerLock();
              setContactOpen(true);
            }}
          >
            <Mail size={15} />
            <span className="hud-btn-label">Contact</span>
          </button>
        </div>
      </div>

      {/* Bottom bar: controls legend + quick wing jumps */}
      <div className="hud-bottom">
        <div className="hud-chip controls-chip">
          <span>
            <strong>WASD</strong> Move
          </span>
          <span>
            <strong>Shift</strong> Sprint
          </span>
          <span>
            <strong>Drag / Mouse</strong> Look
          </span>
          <span>
            <strong>R</strong> Reset
          </span>
        </div>

        <div className="hud-wing-jumps">
          {QUICK_LOCATIONS.map((loc) => (
            <button
              key={loc.id}
              type="button"
              className="wing-pill"
              onClick={() => setTeleportTarget(loc)}
            >
              {loc.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
