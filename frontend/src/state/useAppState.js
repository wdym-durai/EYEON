/**
 * useAppState — central shared state hook for EYE ON
 *
 * Owns: incidents, logs, toasts, demo mode
 * All pages read from and write to this single source of truth.
 *
 * Connectivity strategy:
 *   - Backend available  → use the real API.
 *   - Backend unavailable → transparent Local Mock Mode adapter:
 *       incidents are created/updated locally and persisted to localStorage,
 *       so simulated events are never discarded and survive page refreshes.
 */
import { useState, useCallback, useRef } from 'react';

const BACKEND = 'https://sentinelgrid-2l30.onrender.com';
const LS_KEY = 'eyeon-incidents-v1';
const LS_MAX = 200;

// ── Local persistence helpers ────────────────────────────────────────────────
function loadLocalIncidents() {
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalIncidents(list) {
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(list.slice(0, LS_MAX)));
  } catch {
    /* storage unavailable (private mode) — in-session state still works */
  }
}

function clearLocalIncidents() {
  try { window.localStorage.removeItem(LS_KEY); } catch { /* noop */ }
}

function newId() {
  try { return `local-${crypto.randomUUID()}`; }
  catch { return `local-${Date.now()}-${Math.random().toString(16).slice(2)}`; }
}

// Merge backend incidents with locally persisted ones (local wins for its ids).
function mergeIncidents(remote = [], local = []) {
  const byId = new Map();
  remote.forEach(i => byId.set(i.id, i));
  local.forEach(i => byId.set(i.id, i)); // local overrides same id (verified state)
  return [...byId.values()];
}

// ── Deterministic mock data helpers ─────────────────────────────────────────
let _riskCounter = 0;
export function mockRiskScore(severity) {
  _riskCounter++;
  const base = { HIGH: 75, MEDIUM: 45, LOW: 20, CRITICAL: 92 }[severity] ?? 50;
  return Math.min(99, base + ((_riskCounter * 7) % 18));
}

export const INCIDENT_TYPES = [
  { label: 'Unusual Activity',       severity: 'HIGH',   cameraId: 'CAM-001', location: { lat: 40.7128, lng: -74.006,  label: 'Zone A — Main Entrance (Simulated)' },    evidenceUrl: '/sample-evidence/sample1.svg' },
  { label: 'Perimeter Proximity',    severity: 'MEDIUM', cameraId: 'CAM-002', location: { lat: 40.7158, lng: -74.009,  label: 'Zone B — North Perimeter (Simulated)' },   evidenceUrl: '/sample-evidence/sample2.svg' },
  { label: 'Unattended Object',      severity: 'MEDIUM', cameraId: 'CAM-003', location: { lat: 40.7100, lng: -74.003,  label: 'Zone C — Parking Area (Simulated)' },      evidenceUrl: '/sample-evidence/sample3.svg' },
  { label: 'Restricted Area Access', severity: 'HIGH',   cameraId: 'CAM-004', location: { lat: 40.7140, lng: -74.013,  label: 'Zone D — Server Room Entry (Simulated)' }, evidenceUrl: '/sample-evidence/sample1.svg' },
  { label: 'Loitering Pattern',      severity: 'LOW',    cameraId: 'CAM-005', location: { lat: 40.7090, lng: -73.998,  label: 'Zone E — South Corridor (Simulated)' },    evidenceUrl: '/sample-evidence/sample2.svg' },
];

export function triggerExplanation(type, severity) {
  const map = {
    'Unusual Activity':       `Predefined motion pattern detected in Zone A. Exceeds baseline threshold for time-of-day model. Severity: ${severity}.`,
    'Perimeter Proximity':    `Object trajectory approached restricted boundary at Zone B. Distance threshold breached. Severity: ${severity}.`,
    'Unattended Object':      `Stationary object detected for extended period in Zone C. No associated owner present. Severity: ${severity}.`,
    'Restricted Area Access': `Entry event detected at Zone D access point outside of authorised hours. Severity: ${severity}.`,
    'Loitering Pattern':      `Repeated movement pattern detected in Zone E corridor over ${3 + Math.round(Math.random()*7)} minutes. Severity: ${severity}.`,
  };
  return map[type] ?? `Predefined safety-related event flagged for human verification. Severity: ${severity}.`;
}

// Normalize backend title ("Unusual Activity Detected") → incident type label
function titleToType(title = '') {
  return title
    .replace(' Detected', '').replace(' Alert', '')
    .replace(' Flagged', '').replace(' — Ring Device', '').trim();
}

function enrich(incident, typeLabel) {
  return {
    ...incident,
    riskScore: mockRiskScore(incident.severity),
    triggerReason: triggerExplanation(typeLabel ?? titleToType(incident.title), incident.severity),
  };
}

export function useAppState() {
  const [incidents, setIncidentsState]     = useState([]);
  const [logs, setLogs]                     = useState([]);
  const [toasts, setToasts]                 = useState([]);
  const [loading, setLoading]               = useState(true);
  const [backendMode, setBackendMode]       = useState('connecting...');
  const [demoRunning, setDemoRunning]       = useState(false);
  const demoActiveRef                       = useRef(false); // double-run guard
  const incidentsRef                        = useRef([]);    // latest list, safe for sync reads

  // Single commit path: updates ref + React state + persistence atomically.
  const commitIncidents = useCallback((nextList) => {
    const next = Array.isArray(nextList) ? nextList : incidentsRef.current;
    incidentsRef.current = next;
    saveLocalIncidents(next);
    setIncidentsState(next);
  }, []);

  // ── Toast notifications ───────────────────────────────────────────────────
  const addToast = useCallback((message, type = 'info') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // ── Activity log ──────────────────────────────────────────────────────────
  const addLog = useCallback((type, incident, operator = null) => {
    setLogs(prev => [{
      id: `${Date.now()}-${Math.random()}`,
      type,
      incidentTitle: incident.title,
      operator,
      timestamp: new Date().toISOString(),
    }, ...prev]);
  }, []);

  // Seed the activity log once from whatever incidents are present.
  const seedLogs = useCallback((list) => {
    setLogs(prev => {
      if (prev.length > 0) return prev;
      return list.map(inc => ({
        id: `seed-${inc.id}`,
        type: inc.status === 'VERIFIED' ? 'verified' : inc.status === 'DISMISSED' ? 'dismissed' : 'preloaded',
        incidentTitle: inc.title,
        operator: inc.verifiedBy || null,
        timestamp: inc.createdAt,
      }));
    });
  }, []);

  // ── Fetch incidents (backend first, localStorage fallback) ────────────────
  const fetchIncidents = useCallback(async () => {
    const local = loadLocalIncidents().map(i => enrich(i));
    try {
      const r = await fetch(`${BACKEND}/incidents`);
      if (!r.ok) throw new Error(r.status);
      const d = await r.json();
      const remote = (d.incidents || []).map(i => enrich(i));
      const merged = mergeIncidents(remote, local)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      commitIncidents(merged);
      seedLogs(merged);
    } catch {
      // Backend unreachable → Local Mock Mode with persisted incidents.
      setBackendMode('local mock');
      commitIncidents(
        local.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      );
      seedLogs(incidentsRef.current);
    } finally {
      setLoading(false);
    }
  }, [commitIncidents, seedLogs]);

  // ── Create incident — backend POST, local adapter on failure ──────────────
  const createIncident = useCallback(async (eventType) => {
    let created = null;
    let offline = false;

    try {
      const r = await fetch(`${BACKEND}/incidents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType:   eventType.label,
          severity:    eventType.severity,
          cameraId:    eventType.cameraId,
          location:    eventType.location,
          evidenceUrl: eventType.evidenceUrl,
        }),
      });
      if (!r.ok) throw new Error(r.status);
      const d = await r.json();
      created = d.incident;
    } catch {
      // Local Mock Mode adapter — never discard the event.
      offline = true;
      const now = new Date().toISOString();
      created = {
        id:               newId(),
        title:            eventType.label,
        description:      `[SIMULATED] Predefined safety-related event flagged for human verification. Event type: "${eventType.label}". Created in Local Mock Mode — no backend connection.`,
        severity:         eventType.severity,
        status:           'OPEN',
        location:         eventType.location,
        evidenceUrl:      eventType.evidenceUrl,
        cameraId:         eventType.cameraId,
        createdAt:        now,
        updatedAt:        now,
        verifiedBy:       null,
        simulatedInput:   true,
        source:           'simulator',
      };
    }

    const enriched = enrich(created, eventType.label);

    // Shared dashboard state + persistence; idempotent by incident id.
    const current = incidentsRef.current;
    if (!current.some(i => i.id === enriched.id)) {
      commitIncidents([enriched, ...current]);
    }

    addLog('created', enriched);
    addToast(
      offline
        ? `Incident created locally (LOCAL MOCK MODE): ${enriched.title}`
        : `Incident created: ${enriched.title}`,
      offline ? 'info' : 'warning',
    );
    return enriched;
  }, [addLog, addToast]);

  // ── Verify / Dismiss — backend PUT, local fallback ─────────────────────────
  const updateIncident = useCallback(async (id, action, operatorName = 'Operator 1') => {
    const applyUpdate = (incident) => ({
      ...incident,
      status:     action,
      verifiedBy: operatorName,
      updatedAt:  new Date().toISOString(),
    });

    let updated = null;
    let offline = false;

    try {
      const r = await fetch(`${BACKEND}/incidents/${encodeURIComponent(id)}/verify`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, operatorName }),
      });
      if (!r.ok) throw new Error(r.status);
      const d = await r.json();
      updated = d.incident;
    } catch {
      // Local Mock Mode adapter — apply the human decision locally.
      offline = true;
      const found = incidentsRef.current.find(i => i.id === id) || null;
      updated = found ? applyUpdate(found) : null;
      if (updated) {
        commitIncidents(
          incidentsRef.current.map(i => (i.id === id ? updated : i))
        );
      }
    }

    if (!updated) {
      addToast('Incident not found for status change.', 'error');
      return null;
    }

    const enriched = enrich(updated);
    if (!offline) {
      commitIncidents(
        incidentsRef.current.map(i => (i.id === id ? enriched : i))
      );
    }

    addLog(action === 'VERIFIED' ? 'verified' : 'dismissed', enriched, operatorName);
    addToast(
      offline
        ? `Incident ${action.toLowerCase()} locally (LOCAL MOCK MODE).`
        : `Incident ${action.toLowerCase()}.`,
      action === 'VERIFIED' ? 'success' : 'info',
    );
    return enriched;
  }, [addLog, addToast]);

  // ── Backend health — real status, honest fallback ──────────────────────────
  const fetchHealth = useCallback(() => {
    fetch(`${BACKEND}/health`)
      .then(r => r.json())
      .then(d => setBackendMode(d.mode || 'Unknown'))
      .catch(() => setBackendMode('local mock')); // honest: app still works locally
  }, []);

  // ── Demo Story Mode ───────────────────────────────────────────────────────
  const startDemo = useCallback(async () => {
    if (demoActiveRef.current) return; // prevents duplicate runs
    demoActiveRef.current = true;
    setDemoRunning(true);
    addLog('demo_start', { title: 'Demo Story Mode started' });
    addToast('Demo Story Mode activated', 'info');

    const steps = [
      async () => {
        addToast('Step 1 — Perimeter proximity event detected', 'warning');
        return createIncident(INCIDENT_TYPES[1]);
      },
      async () => {
        addToast('Step 2 — Related restricted-area event detected', 'warning');
        return createIncident(INCIDENT_TYPES[3]);
      },
      async (inc) => {
        if (!inc) return null;
        addToast('Step 3 — Operator reviewing incident…', 'info');
        await delay(1500);
        return inc;
      },
      async (inc) => {
        if (!inc) return null;
        addToast('Step 4 — Operator verifies incident', 'success');
        return updateIncident(inc.id, 'VERIFIED', 'Demo Operator');
      },
    ];

    let prev = null;
    for (const step of steps) {
      prev = await step(prev);
      await delay(2200);
    }

    addToast('Demo complete. Dashboard updated.', 'success');
    addLog('demo_end', { title: 'Demo Story Mode completed' });
    demoActiveRef.current = false;
    setDemoRunning(false);
  }, [createIncident, updateIncident, addLog, addToast]);

  const stopDemo = useCallback(() => {
    demoActiveRef.current = false;
    setDemoRunning(false);
  }, []);

  const resetDemo = useCallback(async () => {
    stopDemo();
    clearLocalIncidents();
    incidentsRef.current = [];
    setLogs([]); // clear BEFORE refetch so seeding is fresh
    setIncidentsState([]);
    setLoading(true);
    await fetchIncidents();
    addToast('Demo data reset.', 'info');
  }, [stopDemo, fetchIncidents, addToast]);

  return {
    incidents,
    logs, addLog, seedLogs,
    toasts, addToast, dismissToast,
    loading, backendMode, setBackendMode,
    demoRunning,
    fetchIncidents, fetchHealth,
    createIncident, updateIncident,
    startDemo, stopDemo, resetDemo,
  };
}

function delay(ms) { return new Promise(res => setTimeout(res, ms)); }
