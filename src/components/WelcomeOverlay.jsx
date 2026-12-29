import { ArrowRight, Compass, Mail } from 'lucide-react';
import { DEVELOPER_PROFILE } from '../data/profile';
import { useGalleryStore } from '../store/useGalleryStore';

// Module 1: Exterior entrance welcome overlay with developer's name,
// welcome message, and Enter Gallery CTA.
export function WelcomeOverlay() {
  const mode = useGalleryStore((s) => s.mode);
  const triggerEnter = useGalleryStore((s) => s.triggerEnter);
  const setContactOpen = useGalleryStore((s) => s.setContactOpen);

  if (mode !== 'exterior') return null;

  return (
    <div className="welcome-overlay">
      <div className="welcome-card">
        <div className="welcome-eyebrow">
          <Compass size={14} />
          <span>Interactive 3D Portfolio</span>
        </div>

        <h1 className="welcome-name">{DEVELOPER_PROFILE.name}</h1>
        <p className="welcome-role">{DEVELOPER_PROFILE.title}</p>

        <div className="gold-divider" />

        <h2 className="welcome-heading">{DEVELOPER_PROFILE.welcomeTitle}</h2>
        <p className="welcome-message">{DEVELOPER_PROFILE.welcomeMessage}</p>

        <div className="welcome-actions">
          <button type="button" className="btn-primary" onClick={triggerEnter}>
            <span>Enter Gallery</span>
            <ArrowRight size={18} />
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setContactOpen(true)}
          >
            <Mail size={16} />
            <span>Contact &amp; Resume</span>
          </button>
        </div>

        <p className="welcome-hint">
          Use <strong>WASD</strong> to walk · <strong>Mouse</strong> to look · Click any painting for details
        </p>
      </div>
    </div>
  );
}
