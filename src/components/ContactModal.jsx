import { Download, ExternalLink, Github, Globe, Linkedin, Mail, MapPin, X } from 'lucide-react';
import { DEVELOPER_PROFILE } from '../data/profile';
import { useGalleryStore } from '../store/useGalleryStore';

function downloadSampleResume() {
  const { name, title, contact } = DEVELOPER_PROFILE;
  const content = [
    `${name}`,
    `${title}`,
    `${contact.location} | ${contact.email}`,
    `GitHub: ${contact.github}`,
    `LinkedIn: ${contact.linkedin}`,
    `Website: ${contact.website}`,
    '',
    'SUMMARY',
    'Interactive 3D portfolio resume placeholder. Replace this file or set DEVELOPER_PROFILE.contact.resumeUrl in src/data/profile.js to your real PDF resume.',
    '',
    'FEATURED PROJECTS',
    '- LabZero: Interactive experimentation sandbox and developer workspace.',
    '- MindBloom: Personal knowledge and mental wellness web application.',
    '- The Grand Gallery: Interactive 3D virtual art gallery portfolio (React Three Fiber, Three.js, Zustand, Open-Meteo).',
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = contact.resumeFilename || 'Resume.txt';
  a.click();
  URL.revokeObjectURL(url);
}

// Module 8: Dedicated Contact & Exit section
export function ContactModal() {
  const contactOpen = useGalleryStore((s) => s.contactOpen);
  const setContactOpen = useGalleryStore((s) => s.setContactOpen);

  if (!contactOpen) return null;

  const { name, title, contact } = DEVELOPER_PROFILE;

  return (
    <div
      className="modal-backdrop"
      onClick={() => setContactOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Contact and Professional Links"
    >
      <div className="contact-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          onClick={() => setContactOpen(false)}
          aria-label="Close contact panel"
        >
          <X size={20} />
        </button>

        <div className="contact-header">
          <span className="painting-badge">EXIT &amp; CONNECT</span>
          <h2>{name}</h2>
          <p className="contact-role">{title}</p>
          <p className="contact-meta">
            <MapPin size={14} />
            <span>{contact.location}</span>
            <span>·</span>
            <span>{contact.availability}</span>
          </p>
        </div>

        <div className="contact-links-grid">
          <a href={contact.github} target="_blank" rel="noreferrer" className="contact-card">
            <Github size={20} />
            <div>
              <strong>GitHub</strong>
              <span>Code &amp; open-source projects</span>
            </div>
            <ExternalLink size={14} className="contact-ext" />
          </a>

          <a href={contact.linkedin} target="_blank" rel="noreferrer" className="contact-card">
            <Linkedin size={20} />
            <div>
              <strong>LinkedIn</strong>
              <span>Career profile &amp; network</span>
            </div>
            <ExternalLink size={14} className="contact-ext" />
          </a>

          <a href={`mailto:${contact.email}`} className="contact-card">
            <Mail size={20} />
            <div>
              <strong>Email</strong>
              <span>{contact.email}</span>
            </div>
            <ExternalLink size={14} className="contact-ext" />
          </a>

          <a href={contact.website} target="_blank" rel="noreferrer" className="contact-card">
            <Globe size={20} />
            <div>
              <strong>Website &amp; Profiles</strong>
              <span>Additional links &amp; writing</span>
            </div>
            <ExternalLink size={14} className="contact-ext" />
          </a>
        </div>

        <div className="contact-footer">
          {contact.resumeUrl && contact.resumeUrl !== '#resume-download' ? (
            <a href={contact.resumeUrl} download className="btn-primary">
              <Download size={16} />
              <span>Download Resume</span>
            </a>
          ) : (
            <button type="button" className="btn-primary" onClick={downloadSampleResume}>
              <Download size={16} />
              <span>Download Resume</span>
            </button>
          )}
          <button type="button" className="btn-secondary" onClick={() => setContactOpen(false)}>
            Continue Exploring
          </button>
        </div>
      </div>
    </div>
  );
}
