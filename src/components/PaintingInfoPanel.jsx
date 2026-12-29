import { useEffect, useRef } from 'react';
import { Calendar, ExternalLink, Sparkles, X } from 'lucide-react';
import { useGalleryStore } from '../store/useGalleryStore';
import { getPaintingArtworkTexture } from '../scene/textures';

function PaintingPreview({ painting }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || !painting) return;
    const tex = getPaintingArtworkTexture(painting);
    const ctx = canvasRef.current.getContext('2d');
    if (tex?.image) {
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      ctx.drawImage(tex.image, 0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  }, [painting]);

  return (
    <canvas
      ref={canvasRef}
      width={512}
      height={340}
      className="detail-preview-canvas"
    />
  );
}

// Module 5: Floating Achievement Information Panel
// 1. Compact floating card when approaching a painting (does not obstruct view).
// 2. Full detailed overlay when clicking the painting or pressing "View Details".
export function PaintingInfoPanel() {
  const mode = useGalleryStore((s) => s.mode);
  const nearbyPainting = useGalleryStore((s) => s.nearbyPainting);
  const selectedPainting = useGalleryStore((s) => s.selectedPainting);
  const setSelectedPainting = useGalleryStore((s) => s.setSelectedPainting);
  const contactOpen = useGalleryStore((s) => s.contactOpen);

  if (mode !== 'interior' || contactOpen) return null;

  return (
    <>
      {/* Compact floating proximity card */}
      {nearbyPainting && !selectedPainting && (
        <aside className="floating-panel" role="status" aria-live="polite">
          <div className="floating-panel-header">
            <span className="painting-badge">{nearbyPainting.code}</span>
            <span className="painting-category">{nearbyPainting.category}</span>
          </div>
          <h3 className="floating-panel-title">{nearbyPainting.title}</h3>
          <p className="floating-panel-desc">{nearbyPainting.description}</p>

          <div className="floating-panel-tags">
            {nearbyPainting.skills.slice(0, 4).map((skill) => (
              <span key={skill} className="skill-chip">
                {skill}
              </span>
            ))}
          </div>

          <div className="floating-panel-footer">
            <span className="floating-date">
              <Calendar size={13} />
              {nearbyPainting.date}
            </span>
            <button
              type="button"
              className="btn-link-gold"
              onClick={() => {
                if (document.pointerLockElement) document.exitPointerLock();
                setSelectedPainting(nearbyPainting);
              }}
            >
              <Sparkles size={13} />
              <span>View Details</span>
            </button>
          </div>
        </aside>
      )}

      {/* Detailed painting modal */}
      {selectedPainting && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedPainting(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedPainting.title}
        >
          <div className="detail-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setSelectedPainting(null)}
              aria-label="Close panel"
            >
              <X size={20} />
            </button>

            <div className="detail-modal-grid">
              <div className="detail-media">
                <PaintingPreview painting={selectedPainting} />
                <div className="detail-wing-label">{selectedPainting.wing}</div>
              </div>

              <div className="detail-content">
                <div className="floating-panel-header">
                  <span className="painting-badge">{selectedPainting.code}</span>
                  <span className="painting-category">{selectedPainting.category}</span>
                </div>

                <h2 className="detail-title">{selectedPainting.title}</h2>
                <div className="detail-meta">
                  <Calendar size={14} />
                  <span>{selectedPainting.date}</span>
                </div>

                <p className="detail-description">{selectedPainting.description}</p>

                <div className="detail-skills-block">
                  <h4>Technologies &amp; Skills</h4>
                  <div className="floating-panel-tags">
                    {selectedPainting.skills.map((skill) => (
                      <span key={skill} className="skill-chip">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {selectedPainting.link && (
                  <a
                    href={selectedPainting.link}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary detail-cta"
                  >
                    <span>{selectedPainting.linkLabel || 'Open Link'}</span>
                    <ExternalLink size={16} />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
