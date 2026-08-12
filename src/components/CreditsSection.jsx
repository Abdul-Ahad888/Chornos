import React from 'react';

export default function CreditsSection() {
  return (
    <div style={{ height: '100vh', background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
      <div style={{ textAlign: 'center' }}>
        <div className="era-text" style={{ fontSize: 'clamp(1.2rem, 4vw, 2.5rem)', color: '#000', letterSpacing: '0.3em', marginBottom: '0.5rem', fontWeight: '100' }}>
          THE END IS THE BEGINNING
        </div>
        <div style={{ width: '60px', height: '1px', background: '#000', margin: '2rem auto' }} />
        <div className="era-text" style={{ fontSize: '0.65rem', color: '#555', letterSpacing: '0.5em', marginBottom: '0.5rem' }}>
          CREATED BY
        </div>
        <div className="era-text" style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)', color: '#000', letterSpacing: '0.2em', fontWeight: '100' }}>
          ABDUL AHAD
        </div>
        <div style={{ marginTop: '3rem', fontSize: '0.6rem', letterSpacing: '0.4em', color: '#aaa', fontFamily: 'Courier New' }}>
          A JOURNEY THROUGH TIME
        </div>
      </div>
    </div>
  );
}
