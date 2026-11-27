/**
 * Lightweight Real-User Performance Monitor (Web Vitals via native PerformanceObserver)
 * Zero external scripts or third-party telemetry.
 */
export function initPerfMonitor() {
  if (typeof window === 'undefined' || typeof PerformanceObserver === 'undefined') return;

  const vitals = (window.__MINDSENSE_VITALS__ = window.__MINDSENSE_VITALS__ || {});

  const observe = (type, onEntry) => {
    try {
      const po = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) onEntry(entry);
      });
      po.observe({ type, buffered: true });
    } catch {
      // Unsupported entry type in this browser
    }
  };

  observe('largest-contentful-paint', (entry) => {
    vitals.lcpMs = Math.round(entry.startTime);
  });

  let clsScore = 0;
  observe('layout-shift', (entry) => {
    if (!entry.hadRecentInput) {
      clsScore += entry.value;
      vitals.cls = Number(clsScore.toFixed(4));
    }
  });

  observe('navigation', (entry) => {
    vitals.ttfbMs = Math.round(entry.responseStart - entry.requestStart);
    vitals.domReadyMs = Math.round(entry.domContentLoadedEventEnd);
  });
}
