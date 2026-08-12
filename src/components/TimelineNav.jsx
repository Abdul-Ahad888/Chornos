import React from 'react';

const ERAS = [
  { label: '3000 BC', id: 'ancient' },
  { label: '1200 AD', id: 'medieval' },
  { label: '1850', id: 'industrial' },
  { label: '2026', id: 'modern' },
  { label: '2150', id: 'future' },
  { label: '3000', id: 'space' },
  { label: '∞', id: 'final' },
];

export default function TimelineNav({ activeEra, onJump }) {
  return (
    <div className="timeline-nav">
      {ERAS.map((era, i) => (
        <div key={era.id} className="flex flex-col items-center">
          <div
            className={`timeline-dot ${activeEra === era.id ? 'active' : ''}`}
            onClick={() => onJump(i)}
          >
            <span className="timeline-label">{era.label}</span>
          </div>
          {i < ERAS.length - 1 && <div className="timeline-line" />}
        </div>
      ))}
    </div>
  );
}
