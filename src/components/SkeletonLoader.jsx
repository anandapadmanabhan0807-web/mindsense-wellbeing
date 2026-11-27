import React from 'react';

export function PageSkeleton() {
  return (
    <div className="content-wrapper" aria-busy="true" aria-label="Loading page">
      <div className="page-header">
        <div className="skeleton" style={{ width: '90px', height: '14px', marginBottom: '10px' }} />
        <div className="skeleton" style={{ width: '240px', height: '28px', marginBottom: '8px' }} />
        <div className="skeleton" style={{ width: '360px', maxWidth: '100%', height: '16px' }} />
      </div>

      <div className="grid-3" style={{ marginBottom: '20px' }}>
        {[0, 1, 2].map(i => (
          <div key={i} className="glass-card" style={{ padding: '20px' }}>
            <div className="skeleton" style={{ width: '40%', height: '12px', marginBottom: '10px' }} />
            <div className="skeleton" style={{ width: '65%', height: '24px' }} />
          </div>
        ))}
      </div>

      <div className="glass-card" style={{ padding: '24px' }}>
        <div className="skeleton" style={{ width: '30%', height: '16px', marginBottom: '16px' }} />
        <div className="skeleton" style={{ width: '100%', height: '140px' }} />
      </div>
    </div>
  );
}

export function CardListSkeleton({ count = 3 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }} aria-busy="true" aria-label="Loading items">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div className="skeleton" style={{ width: '42%', height: '18px' }} />
            <div className="skeleton" style={{ width: '72px', height: '22px' }} />
          </div>
          <div className="skeleton" style={{ width: '100%', height: '14px', marginBottom: '8px' }} />
          <div className="skeleton" style={{ width: '78%', height: '14px' }} />
        </div>
      ))}
    </div>
  );
}

export function InsightsSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} aria-busy="true" aria-label="Computing insights">
      <div className="glass-card" style={{ padding: '24px' }}>
        <div className="skeleton" style={{ width: '110px', height: '12px', marginBottom: '10px' }} />
        <div className="skeleton" style={{ width: '60%', height: '24px', marginBottom: '10px' }} />
        <div className="skeleton" style={{ width: '85%', height: '15px' }} />
      </div>
      <div className="grid-2">
        <div className="glass-card" style={{ padding: '24px' }}>
          <div className="skeleton" style={{ width: '45%', height: '18px', marginBottom: '14px' }} />
          <div className="skeleton" style={{ width: '100%', height: '180px' }} />
        </div>
        <div className="glass-card" style={{ padding: '24px' }}>
          <div className="skeleton" style={{ width: '45%', height: '18px', marginBottom: '14px' }} />
          <div className="skeleton" style={{ width: '70%', height: '32px', marginBottom: '16px' }} />
          <div className="skeleton" style={{ width: '55%', height: '20px' }} />
        </div>
      </div>
    </div>
  );
}
