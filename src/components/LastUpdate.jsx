import React from 'react';

function formatTime(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  return d.toLocaleString();
}

export default function LastUpdated({ lastUpdated, usingCache, isStale }) {
  return (
    <div style={{ fontSize: 12, color: isStale ? '#b45309' : '#475569' }}>
      <span>Last updated: {formatTime(lastUpdated)}</span>
      {usingCache && <span style={{ marginLeft: 8 }}>(Using cached rates)</span>}
      {isStale && <span style={{ marginLeft: 8 }}>(Data may be stale)</span>}
    </div>
  );
}
