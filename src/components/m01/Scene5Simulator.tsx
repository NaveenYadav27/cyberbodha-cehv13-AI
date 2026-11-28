import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Camera,
  CheckCircle2,
  ClipboardList,
  Database,
  EyeOff,
  FileEdit,
  HardDrive,
  Lock,
  Play,
  Radar,
  RotateCcw,
  ServerCrash,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  UserCheck,
  Wrench,
} from 'lucide-react';
import {
  createInitialSimulatorState,
  SIMULATOR_EXPERIMENTS,
} from '../../data/module01PilotData';
import {
  CiaPillar,
  SimControlsState,
  SimEventLogEntry,
  SimSiemAlert,
  SimSnapshot,
  SimulatorPersistedState,
  SocLifecycleStage,
} from '../../types/module01Pilot';

interface Props {
  sim: SimulatorPersistedState;
  onUpdateSim: (updater: (prev: SimulatorPersistedState) => SimulatorPersistedState) => void;
  initialMissionId?: string;
}

type SimActorRole = 'guest' | 'intern' | 'staff' | 'admin';
type SocRoleTab = 'attacker' | 'admin' | 'soc';

interface PacketAnimationState {
  active: boolean;
  hop: number; // 0=Actor, 1=RBAC, 2=Portal, 3=Vault, 4=SIEM
  stopHop: number;
  outcome: 'blocked' | 'breached' | 'detected' | 'restored' | 'info';
  label: string;
}

interface PracticalMissionDef {
  id: string;
  code: string;
  pillar: CiaPillar;
  title: string;
  briefing: string;
  attackType: 'access' | 'edit' | 'disruption';
  defaultActor: SimActorRole;
  defaultRecord: string;
  requiredControls: (keyof SimControlsState)[];
  stepLabels: [string, string, string, string];
}

const PRACTICAL_MISSIONS: PracticalMissionDef[] = [
  {
    id: 'mission-conf-guest',
    code: 'MISSION 01',
    pillar: 'confidentiality',
    title: 'Guest Accessed Confidential Student Record',
    briefing:
      'A guest account has accessed a confidential student record. Trigger or observe the unauthorized read, investigate the simulated SIEM alert as a SOC Analyst, enforce RBAC + AES-256 as System Admin, then replay the guest attack to prove HTTP 403 blocking.',
    attackType: 'access',
    defaultActor: 'guest',
    defaultRecord: 'REC-101',
    requiredControls: ['rbacLeastPrivilege', 'encryptionAtRest'],
    stepLabels: [
      '1. Trigger Guest Unauthorized Access',
      '2. Complete SOC Analyst Investigation',
      '3. Enable RBAC Least Privilege & AES-256',
      '4. Replay Attack & Verify Blocked (403)',
    ],
  },
  {
    id: 'mission-int-tamper',
    code: 'MISSION 02',
    pillar: 'integrity',
    title: 'Silent Exam Grade Tampering Detected',
    briefing:
      'An unauthorized user altered REC-101 exam marks with zero alerts. Trigger the silent edit, investigate why tampering went unseen in SOC mode, enable SHA-256 Integrity Verification + RBAC + Verified Backups, restore the record, and replay the edit.',
    attackType: 'edit',
    defaultActor: 'intern',
    defaultRecord: 'REC-101',
    requiredControls: ['integrityVerification', 'rbacLeastPrivilege', 'verifiedBackups'],
    stepLabels: [
      '1. Trigger Unauthorized Record Edit',
      '2. Complete SOC Analyst Investigation',
      '3. Enable SHA-256 + RBAC + Restore Backup',
      '4. Replay Edit & Verify Blocked',
    ],
  },
  {
    id: 'mission-avail-flood',
    code: 'MISSION 03',
    pillar: 'availability',
    title: 'Exam Portal Crashed by Traffic Flood',
    briefing:
      'A flood of fake requests knocked the single exam portal server offline (503). Simulate the outage, triage the SIEM alert as SOC Analyst, enable Redundancy/Rate Limiting + Verified Backups, recover the service, and replay the disruption to prove resilience.',
    attackType: 'disruption',
    defaultActor: 'guest',
    defaultRecord: 'REC-101',
    requiredControls: ['serviceRedundancyAndRateLimit', 'verifiedBackups'],
    stepLabels: [
      '1. Trigger Service Disruption Outage',
      '2. Complete SOC Analyst Investigation',
      '3. Enable Redundancy + Backups & Recover',
      '4. Replay Disruption & Verify Mitigated',
    ],
  },
];

const ACTORS: { id: SimActorRole; name: string; short: string }[] = [
  { id: 'guest', name: 'Guest (Unprivileged Outsider)', short: 'GUEST' },
  { id: 'intern', name: 'Campus Intern (Temporary)', short: 'INTERN' },
  { id: 'staff', name: 'Faculty / Staff', short: 'STAFF' },
  { id: 'admin', name: 'Registrar Administrator', short: 'ADMIN' },
];

function computePosture(sim: SimulatorPersistedState) {
  const cBase =
    (sim.controls.rbacLeastPrivilege ? 60 : 15) + (sim.controls.encryptionAtRest ? 40 : 10);
  const cPenalty = sim.records.some((r) => r.disclosed) ? 35 : 0;
  const confidentialityHealth = Math.max(5, Math.min(100, cBase - cPenalty));

  const iBase =
    (sim.controls.integrityVerification ? 75 : 20) + (sim.controls.rbacLeastPrivilege ? 25 : 0);
  const iPenalty = sim.records.some((r) => r.tampered && !r.tamperDetected)
    ? 45
    : sim.records.some((r) => r.tampered)
    ? 20
    : 0;
  const integrityHealth = Math.max(5, Math.min(100, iBase - iPenalty));

  const aBase =
    (sim.controls.serviceRedundancyAndRateLimit ? 60 : 20) +
    (sim.controls.verifiedBackups ? 40 : 10);
  const availabilityHealth = sim.serviceOnline ? Math.min(100, aBase) : 8;

  return { confidentialityHealth, integrityHealth, availabilityHealth };
}

function nowTimeStr() {
  return new Date().toTimeString().slice(0, 8);
}

function buildRichSnapshot(
  sim: SimulatorPersistedState,
  label: string,
  accessDecisionSummary: string
): SimSnapshot {
  const posture = computePosture(sim);
  const leaked = sim.records.filter((r) => r.disclosed).map((r) => r.id);
  const tampered = sim.records.filter((r) => r.tampered).map((r) => `${r.id} (${r.value})`);
  const affectedRecordSummary =
    leaked.length > 0
      ? `Disclosed: ${leaked.join(', ')}`
      : tampered.length > 0
      ? `Altered: ${tampered.join(', ')}`
      : 'All 3 records intact & unexposed';

  return {
    label,
    capturedAt: nowTimeStr(),
    confidentialityHealth: posture.confidentialityHealth,
    integrityHealth: posture.integrityHealth,
    availabilityHealth: posture.availabilityHealth,
    controls: { ...sim.controls },
    breachCount: sim.eventLog.filter((e) => e.outcome === 'breached').length,
    affectedRecordSummary,
    accessDecisionSummary,
    serviceStateSummary: sim.serviceOnline
      ? `Online (${sim.controls.serviceRedundancyAndRateLimit ? 'Redundant + WAF' : 'Single Server'}, ${sim.serviceLoadPct}% CPU)`
      : '503 OFFLINE (100% CPU Outage)',
    latestEventSummary: sim.eventLog[0]?.action || 'Baseline',
  };
}

export const Scene5Simulator: React.FC<Props> = ({ sim, onUpdateSim, initialMissionId }) => {
  const [roleTab, setRoleTab] = useState<SocRoleTab>('attacker');
  const [selectedRole, setSelectedRole] = useState<SimActorRole>('guest');
  const [targetRecordId, setTargetRecordId] = useState<string>(sim.records[0]?.id || 'REC-101');

  // Animated Attack Execution Path State
  const [packet, setPacket] = useState<PacketAnimationState>({
    active: false,
    hop: 0,
    stopHop: 0,
    outcome: 'info',
    label: 'Idle',
  });

  // SOC Analyst Triage Form State
  const alerts = sim.siemAlerts || [];
  const investigatedIds = sim.socInvestigatedAlertIds || [];
  const [selectedAlertId, setSelectedAlertId] = useState<string>(alerts[0]?.id || '');
  const [socActorAns, setSocActorAns] = useState<string>('');
  const [socTargetAns, setSocTargetAns] = useState<string>('');
  const [socControlAns, setSocControlAns] = useState<string>('');
  const [socEvidenceAns, setSocEvidenceAns] = useState<string>('');
  const [socRemediationAns, setSocRemediationAns] = useState<string>('');
  const [socFeedback, setSocFeedback] = useState<{ ok: boolean; lines: string[] } | null>(null);

  const activeMissionId = sim.activeMissionId || initialMissionId || PRACTICAL_MISSIONS[0].id;
  const activeMission =
    PRACTICAL_MISSIONS.find((m) => m.id === activeMissionId) || PRACTICAL_MISSIONS[0];

  useEffect(() => {
    if (initialMissionId && initialMissionId !== sim.activeMissionId) {
      onUpdateSim((prev) => ({ ...prev, activeMissionId: initialMissionId }));
    }
  }, [initialMissionId]);

  const posture = computePosture(sim);
  const lifecycle: SocLifecycleStage = sim.lifecycleStage || 'idle';

  // Sync selected alert when new alerts arrive
  useEffect(() => {
    if (alerts.length > 0 && !alerts.some((a) => a.id === selectedAlertId)) {
      setSelectedAlertId(alerts[0].id);
      setSocFeedback(null);
    }
  }, [alerts.length]);

  // Step the animated attack packet along hops
  useEffect(() => {
    if (!packet.active) return;
    if (packet.hop >= packet.stopHop) {
      const doneTimer = window.setTimeout(() => {
        setPacket((p) => ({ ...p, active: false }));
      }, 900);
      return () => window.clearTimeout(doneTimer);
    }
    const stepTimer = window.setTimeout(() => {
      setPacket((p) => ({ ...p, hop: Math.min(p.stopHop, p.hop + 1) }));
    }, 340);
    return () => window.clearTimeout(stepTimer);
  }, [packet.active, packet.hop, packet.stopHop]);

  const startPacketAnimation = (
    stopHop: number,
    outcome: PacketAnimationState['outcome'],
    label: string
  ) => {
    setPacket({ active: true, hop: 0, stopHop, outcome, label });
  };

  const addUnique = (list: string[], id: string) => (list.includes(id) ? list : [...list, id]);

  const allControlsOn = (c: SimControlsState) =>
    c.rbacLeastPrivilege &&
    c.encryptionAtRest &&
    c.integrityVerification &&
    c.serviceRedundancyAndRateLimit &&
    c.verifiedBackups;

  const pushLog = (
    prev: SimulatorPersistedState,
    entry: Omit<SimEventLogEntry, 'id' | 'timestamp'>
  ): SimEventLogEntry[] => [
    {
      ...entry,
      id: `evt-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      timestamp: nowTimeStr(),
    },
    ...prev.eventLog.slice(0, 29),
  ];

  const createSiemAlert = (
    prev: SimulatorPersistedState,
    data: Omit<SimSiemAlert, 'id' | 'timestamp' | 'status'>
  ): SimSiemAlert[] => {
    const existing = prev.siemAlerts || [];
    const nextNum = 101 + existing.length;
    const alert: SimSiemAlert = {
      ...data,
      id: `ALT-${nextNum}`,
      timestamp: nowTimeStr(),
      status: 'Open',
    };
    return [alert, ...existing.slice(0, 14)];
  };

  const toggleControl = (key: keyof SimControlsState) => {
    onUpdateSim((prev) => {
      const nextVal = !prev.controls[key];
      const nextControls = { ...prev.controls, [key]: nextVal };
      return {
        ...prev,
        controls: nextControls,
        eventLog: pushLog(prev, {
          actor: 'System Administrator',
          action: `Control Changed: ${key} -> ${nextVal ? 'ENABLED' : 'DISABLED'}`,
          pillar:
            key === 'rbacLeastPrivilege' || key === 'encryptionAtRest'
              ? 'confidentiality'
              : key === 'integrityVerification'
              ? 'integrity'
              : 'availability',
          outcome: 'info',
          detail:
            key === 'encryptionAtRest'
              ? nextVal
                ? 'AES-256 Encryption at Rest ENABLED: protects stored database files from disk/backup theft, but RBAC is still required to stop the app from serving decrypted data to unauthorized roles.'
                : 'AES-256 Encryption at Rest DISABLED: database files stored in plaintext.'
              : key === 'integrityVerification'
              ? nextVal
                ? 'SHA-256 Verification ENABLED (Detective Control): detects unauthorized edits against trusted reference hashes; combine with RBAC to prevent edits.'
                : 'SHA-256 Verification DISABLED: unauthorized changes will not trigger hash mismatch alerts.'
              : 'Security configuration updated deterministically. Replay an attack to verify.',
        }),
      };
    });
  };

  const applyRecommendedControls = () => {
    onUpdateSim((prev) => ({
      ...prev,
      controls: {
        rbacLeastPrivilege: true,
        encryptionAtRest: true,
        integrityVerification: true,
        serviceRedundancyAndRateLimit: true,
        verifiedBackups: true,
      },
      lifecycleStage: prev.lifecycleStage === 'alert' ? 'response' : prev.lifecycleStage,
      eventLog: pushLog(prev, {
        actor: 'System Administrator',
        action: 'Applied All 5 Recommended CIA Controls',
        pillar: 'system',
        outcome: 'restored',
        detail:
          'Preventive (RBAC, AES-256, Redundancy/WAF), Detective (SHA-256 Checksums), and Recovery (3-2-1 Backups) controls enabled. Replay an attack to confirm verification.',
      }),
    }));
  };

  // --- ATTACK TRIGGER 1: UNAUTHORIZED ACCESS ---
  const runUnauthorizedAccess = () => {
    const actorObj = ACTORS.find((a) => a.id === selectedRole) || ACTORS[0];
    const isPrivileged = selectedRole === 'admin';
    const blocked = !isPrivileged && sim.controls.rbacLeastPrivilege;

    if (isPrivileged) {
      startPacketAnimation(3, 'info', 'Authorized Admin Read (200 OK)');
    } else if (blocked) {
      startPacketAnimation(1, 'blocked', 'BLOCKED AT RBAC GATE (HTTP 403)');
    } else {
      startPacketAnimation(4, 'breached', 'RBAC BYPASSED → RECORD LEAKED → SIEM ALERT');
    }

    onUpdateSim((prev) => {
      const encOn = prev.controls.encryptionAtRest;
      if (isPrivileged) {
        return {
          ...prev,
          eventLog: pushLog(prev, {
            actor: actorObj.name,
            action: `Authorized Read on ${targetRecordId}`,
            pillar: 'confidentiality',
            outcome: 'info',
            detail:
              'Registrar Administrator is authorized to read protected records. Select Guest or Intern to test an unauthorized access incident.',
          }),
        };
      }

      if (blocked) {
        const nextLog = pushLog(prev, {
          actor: actorObj.name,
          action: `Unauthorized Read BLOCKED on ${targetRecordId}`,
          pillar: 'confidentiality',
          outcome: 'blocked',
          detail:
            'HTTP 403 FORBIDDEN at RBAC Gate: Least Privilege denied non-registrar access before the application could read or decrypt the record.',
        });
        const updatedAlerts = (prev.siemAlerts || []).map((a) =>
          a.attackType === 'access' ? { ...a, status: 'Remediated & Verified' as const } : a
        );
        const nextState: SimulatorPersistedState = {
          ...prev,
          eventLog: nextLog,
          siemAlerts: updatedAlerts,
          lifecycleStage: 'response',
          completedExperiments: allControlsOn(prev.controls)
            ? addUnique(prev.completedExperiments, 'exp-4-harden-verify')
            : prev.completedExperiments,
        };
        nextState.afterSnapshot = buildRichSnapshot(
          nextState,
          'After Remediation (Verified)',
          `HTTP 403 BLOCKED (${actorObj.short} denied at RBAC Gate)`
        );
        if (prev.duringSnapshot) {
          nextState.completedExperiments = addUnique(
            nextState.completedExperiments,
            'exp-5-compare'
          );
        }
        return nextState;
      }

      // Breach occurred!
      const nextRecords = prev.records.map((r) =>
        r.id === targetRecordId ? { ...r, disclosed: true } : r
      );
      const exactExplanation = encOn
        ? 'DISCLOSED (HTTP 200): AES-256 encryption at rest was ON, but encryption at rest does NOT stop the application from decrypting and serving data to an unauthorized user when RBAC access control is misconfigured!'
        : 'DISCLOSED (HTTP 200): Excessive permissions allowed an unauthorized role to read and export plaintext confidential data from the vault!';

      const nextLog = pushLog(prev, {
        actor: actorObj.name,
        action: `CONFIDENTIALITY BREACH on ${targetRecordId}`,
        pillar: 'confidentiality',
        outcome: 'breached',
        detail: exactExplanation,
      });

      const nextAlerts = createSiemAlert(prev, {
        severity: 'Critical',
        title: `Unauthorized Confidential Record Export (${targetRecordId})`,
        pillar: 'confidentiality',
        actor: actorObj.name,
        targetAsset: targetRecordId,
        failedControl: 'RBAC Least Privilege',
        evidenceSnippet: `HTTP 200 GET /vault/${targetRecordId} | Role=${actorObj.short} | ACL=Everyone_Authenticated | EncryptionAtRest=${encOn ? 'ON (decrypted by app)' : 'OFF'}`,
        recommendedRemediation: 'Enable RBAC Least Privilege (+ AES-256 at rest) and replay attack to confirm 403 block.',
        attackType: 'access',
      });

      const nextState: SimulatorPersistedState = {
        ...prev,
        records: nextRecords,
        eventLog: nextLog,
        siemAlerts: nextAlerts,
        lifecycleStage: 'alert',
        completedExperiments: addUnique(prev.completedExperiments, 'exp-1-conf-fail'),
      };
      nextState.duringSnapshot = buildRichSnapshot(
        nextState,
        'During Attack (Breach Active)',
        `HTTP 200 ALLOWED (${actorObj.short} leaked ${targetRecordId})`
      );
      return nextState;
    });
  };

  // --- ATTACK TRIGGER 2: UNAUTHORIZED RECORD EDIT ---
  const runUnauthorizedEdit = () => {
    const actorObj = ACTORS.find((a) => a.id === selectedRole) || ACTORS[0];
    const preventedByRbac = sim.controls.rbacLeastPrivilege && selectedRole !== 'admin';
    const detectedByHash = sim.controls.integrityVerification;

    if (preventedByRbac) {
      startPacketAnimation(1, 'blocked', 'EDIT BLOCKED AT RBAC GATE (403)');
    } else if (detectedByHash) {
      startPacketAnimation(4, 'detected', 'TAMPERED → SHA-256 MISMATCH → SIEM ALERT');
    } else {
      startPacketAnimation(4, 'breached', 'SILENT TAMPER! NO HASH CHECK → RECORD CORRUPTED');
    }

    onUpdateSim((prev) => {
      if (prev.controls.rbacLeastPrivilege && selectedRole !== 'admin') {
        const nextLog = pushLog(prev, {
          actor: actorObj.name,
          action: `Unauthorized Edit BLOCKED on ${targetRecordId}`,
          pillar: 'integrity',
          outcome: 'blocked',
          detail: prev.controls.integrityVerification
            ? 'PREVENTED & PROTECTED: RBAC Least Privilege blocked unauthorized write at the gate, while SHA-256 verification confirms the original trusted hash remains intact.'
            : 'PREVENTED AT GATE: RBAC Least Privilege blocked the unauthorized write request (enable SHA-256 too for detective hash auditing).',
        });
        const updatedAlerts = (prev.siemAlerts || []).map((a) =>
          a.attackType === 'edit' ? { ...a, status: 'Remediated & Verified' as const } : a
        );
        const nextState: SimulatorPersistedState = {
          ...prev,
          eventLog: nextLog,
          siemAlerts: updatedAlerts,
          lifecycleStage: 'response',
          completedExperiments: allControlsOn(prev.controls)
            ? addUnique(prev.completedExperiments, 'exp-4-harden-verify')
            : prev.completedExperiments,
        };
        nextState.afterSnapshot = buildRichSnapshot(
          nextState,
          'After Remediation (Verified)',
          `Write BLOCKED (${actorObj.short} denied + SHA-256 intact)`
        );
        if (prev.duringSnapshot) {
          nextState.completedExperiments = addUnique(
            nextState.completedExperiments,
            'exp-5-compare'
          );
        }
        return nextState;
      }

      if (prev.controls.integrityVerification) {
        // Precise technical truth: SHA-256 DETECTS change against trusted reference; it does NOT independently prevent write when RBAC is open!
        const nextRecords = prev.records.map((r) =>
          r.id === targetRecordId
            ? {
                ...r,
                value: r.id === 'REC-101' ? '98 / 100 (A+ TAMPERED)' : `${r.originalValue} [ALTERED]`,
                tampered: true,
                tamperDetected: true,
              }
            : r
        );
        const nextLog = pushLog(prev, {
          actor: actorObj.name,
          action: `Tamper DETECTED by SHA-256 on ${targetRecordId}`,
          pillar: 'integrity',
          outcome: 'detected',
          detail:
            'TECHNICAL DISTINCTION: SHA-256 verification detected the unauthorized change against the trusted reference hash and raised a SIEM alert—but hashing is a DETECTIVE control, not a preventive write-lock! Enable RBAC Least Privilege to prevent unauthorized edits.',
        });
        const nextAlerts = createSiemAlert(prev, {
          severity: 'High',
          title: `SHA-256 Hash Mismatch Detected (${targetRecordId})`,
          pillar: 'integrity',
          actor: actorObj.name,
          targetAsset: targetRecordId,
          failedControl: 'RBAC Least Privilege (Write Prevention)',
          evidenceSnippet: `UPDATE ${targetRecordId} by ${actorObj.short} | SHA-256 Expected vs Actual MISMATCH | Alert Raised`,
          recommendedRemediation: 'Enable RBAC Least Privilege to prevent writes and restore clean record via Verified Backups.',
          attackType: 'edit',
        });
        const nextState: SimulatorPersistedState = {
          ...prev,
          records: nextRecords,
          eventLog: nextLog,
          siemAlerts: nextAlerts,
          lifecycleStage: 'alert',
        };
        nextState.duringSnapshot = buildRichSnapshot(
          nextState,
          'During Attack (Tamper Detected)',
          `Write ALLOWED (RBAC OFF) → SHA-256 Hash Alert Fired`
        );
        return nextState;
      }

      // Silent integrity failure
      const nextRecords = prev.records.map((r) =>
        r.id === targetRecordId
          ? {
              ...r,
              value: r.id === 'REC-101' ? '98 / 100 (A+)' : `${r.originalValue} [MODIFIED]`,
              tampered: true,
              tamperDetected: false,
            }
          : r
      );
      const nextLog = pushLog(prev, {
        actor: actorObj.name,
        action: `SILENT INTEGRITY FAILURE on ${targetRecordId}`,
        pillar: 'integrity',
        outcome: 'breached',
        detail:
          'UNDETECTED TAMPERING: Both RBAC write prevention and SHA-256 integrity verification are OFF! Record was modified with zero real-time hash alert.',
      });
      const nextAlerts = createSiemAlert(prev, {
        severity: 'Critical',
        title: `Unverified Record Modification Discovered (${targetRecordId})`,
        pillar: 'integrity',
        actor: actorObj.name,
        targetAsset: targetRecordId,
        failedControl: 'SHA-256 Integrity Verification & RBAC',
        evidenceSnippet: `Manual audit spotted ${targetRecordId} changed to "98 / 100" by ${actorObj.short} | SHA-256=OFF | RBAC=OFF`,
        recommendedRemediation: 'Enable SHA-256 Integrity Verification (detection) + RBAC Least Privilege (prevention) + Restore from Verified Backup.',
        attackType: 'edit',
      });
      const nextState: SimulatorPersistedState = {
        ...prev,
        records: nextRecords,
        eventLog: nextLog,
        siemAlerts: nextAlerts,
        lifecycleStage: 'alert',
        completedExperiments: addUnique(prev.completedExperiments, 'exp-2-int-fail'),
      };
      nextState.duringSnapshot = buildRichSnapshot(
        nextState,
        'During Attack (Silent Tamper)',
        `Unauthorized UPDATE Allowed (Zero Hash Alert)`
      );
      return nextState;
    });
  };

  // --- ATTACK TRIGGER 3: SERVICE DISRUPTION ---
  const runServiceDisruption = () => {
    const mitigated = sim.controls.serviceRedundancyAndRateLimit;
    if (mitigated) {
      startPacketAnimation(2, 'blocked', 'FLOOD MITIGATED AT REDUNDANT PORTAL + WAF');
    } else {
      startPacketAnimation(4, 'breached', 'SINGLE SERVER OVERLOADED (503) → SIEM ALERT');
    }

    onUpdateSim((prev) => {
      if (prev.controls.serviceRedundancyAndRateLimit) {
        const nextLog = pushLog(prev, {
          actor: 'Simulated Traffic Flood (45,000 req/s)',
          action: 'Availability Disruption MITIGATED',
          pillar: 'availability',
          outcome: 'blocked',
          detail:
            'MITIGATED AT PORTAL TIER: Rate limiting throttled abusive flood traffic while redundant load-balanced nodes kept service online (48% CPU).',
        });
        const updatedAlerts = (prev.siemAlerts || []).map((a) =>
          a.attackType === 'disruption' ? { ...a, status: 'Remediated & Verified' as const } : a
        );
        const nextState: SimulatorPersistedState = {
          ...prev,
          serviceOnline: true,
          serviceLoadPct: 48,
          eventLog: nextLog,
          siemAlerts: updatedAlerts,
          lifecycleStage: 'response',
          completedExperiments: allControlsOn(prev.controls)
            ? addUnique(prev.completedExperiments, 'exp-4-harden-verify')
            : prev.completedExperiments,
        };
        nextState.afterSnapshot = buildRichSnapshot(
          nextState,
          'After Remediation (Verified)',
          'Traffic Flood Throttled (WAF + Failover Active)'
        );
        if (prev.duringSnapshot) {
          nextState.completedExperiments = addUnique(
            nextState.completedExperiments,
            'exp-5-compare'
          );
        }
        return nextState;
      }

      const nextLog = pushLog(prev, {
        actor: 'Simulated Traffic Flood (45,000 req/s)',
        action: 'AVAILABILITY OUTAGE — HTTP 503 DOWN',
        pillar: 'availability',
        outcome: 'breached',
        detail:
          'SERVICE CRASHED: Single unprotected server hit 100% CPU with no rate limiting or failover. Authorized users locked out!',
      });
      const nextAlerts = createSiemAlert(prev, {
        severity: 'Critical',
        title: 'Critical Service Outage — Exam Portal 503 Down',
        pillar: 'availability',
        actor: 'Simulated Traffic Flood (45,000 req/s)',
        targetAsset: 'Portal Service (Single Node)',
        failedControl: 'Redundancy & Rate Limiting',
        evidenceSnippet: 'HTTP 503 Service Unavailable | CPU=100% | Incoming=45,000 req/s | Redundancy=OFF | RateLimit=OFF',
        recommendedRemediation: 'Enable Redundancy & Rate Limiting + Verified 3-2-1 Backups, recover service, and replay disruption.',
        attackType: 'disruption',
      });
      const nextState: SimulatorPersistedState = {
        ...prev,
        serviceOnline: false,
        serviceLoadPct: 100,
        eventLog: nextLog,
        siemAlerts: nextAlerts,
        lifecycleStage: 'alert',
        completedExperiments: addUnique(prev.completedExperiments, 'exp-3-avail-fail'),
      };
      nextState.duringSnapshot = buildRichSnapshot(
        nextState,
        'During Attack (503 Outage)',
        'Flood Overwhelmed Single Server (No Rate Limit)'
      );
      return nextState;
    });
  };

  // --- SYSTEM ADMIN: BACKUP RECOVERY & CONTAINMENT ---
  const runBackupRecovery = () => {
    if (sim.controls.verifiedBackups) {
      startPacketAnimation(3, 'restored', 'VERIFIED 3-2-1 BACKUP RESTORED CLEAN STATE');
    } else {
      startPacketAnimation(3, 'breached', 'RECOVERY FAILED — NO VERIFIED BACKUP');
    }

    onUpdateSim((prev) => {
      if (!prev.controls.verifiedBackups) {
        return {
          ...prev,
          completedExperiments: addUnique(prev.completedExperiments, 'exp-3-avail-fail'),
          eventLog: pushLog(prev, {
            actor: 'System Administrator',
            action: 'Backup Recovery FAILED',
            pillar: 'availability',
            outcome: 'breached',
            detail:
              'RECOVERY FAILED: Verified Offline Backups (3-2-1) are disabled. Enable Verified Backups first to restore tampered records or crashed services.',
          }),
        };
      }

      const restoredRecords = prev.records.map((r) => ({
        ...r,
        value: r.originalValue,
        tampered: false,
        tamperDetected: false,
        disclosed: false,
      }));
      return {
        ...prev,
        serviceOnline: true,
        serviceLoadPct: 26,
        records: restoredRecords,
        lifecycleStage: 'response',
        completedExperiments: allControlsOn(prev.controls)
          ? addUnique(prev.completedExperiments, 'exp-4-harden-verify')
          : prev.completedExperiments,
        eventLog: pushLog(prev, {
          actor: 'System Administrator',
          action: 'Verified Backup Restore & Containment SUCCEEDED',
          pillar: 'availability',
          outcome: 'restored',
          detail:
            'RESTORED: Portal back online (26% CPU), tampered values reverted to clean SHA-256 baseline, and leaked session tokens revoked.',
        }),
      };
    });
  };

  // --- SOC ANALYST INVESTIGATION SUBMISSION ---
  const selectedAlert = alerts.find((a) => a.id === selectedAlertId) || alerts[0];

  const handleSubmitSocTriage = () => {
    if (!selectedAlert) return;
    const checks = [
      {
        label: 'Initiating Actor',
        ok: socActorAns === selectedAlert.actor,
        expected: selectedAlert.actor,
      },
      {
        label: 'Targeted Asset',
        ok: socTargetAns === selectedAlert.targetAsset,
        expected: selectedAlert.targetAsset,
      },
      {
        label: 'Failed Security Control',
        ok: socControlAns === selectedAlert.failedControl,
        expected: selectedAlert.failedControl,
      },
      {
        label: 'Telemetry Evidence',
        ok: socEvidenceAns === selectedAlert.attackType,
        expected:
          selectedAlert.attackType === 'access'
            ? 'HTTP 200 export log under unprivileged role'
            : selectedAlert.attackType === 'edit'
            ? 'Unauthorized UPDATE / SHA-256 mismatch audit record'
            : 'HTTP 503 outage & 45,000 req/s CPU 100% spike',
      },
      {
        label: 'Recommended Remediation',
        ok: socRemediationAns === selectedAlert.pillar,
        expected: selectedAlert.recommendedRemediation,
      },
    ];

    const allOk = checks.every((c) => c.ok);
    const feedbackLines = checks.map((c) =>
      c.ok ? `✓ ${c.label}: Verified` : `✗ ${c.label}: Review telemetry — expected "${c.expected}"`
    );
    setSocFeedback({ ok: allOk, lines: feedbackLines });

    if (allOk) {
      onUpdateSim((prev) => ({
        ...prev,
        lifecycleStage: 'response',
        socInvestigatedAlertIds: addUnique(prev.socInvestigatedAlertIds || [], selectedAlert.id),
        siemAlerts: (prev.siemAlerts || []).map((a) =>
          a.id === selectedAlert.id && a.status === 'Open'
            ? { ...a, status: 'Investigated' as const }
            : a
        ),
        eventLog: pushLog(prev, {
          actor: 'SOC Analyst (Student)',
          action: `SOC Investigation Completed for ${selectedAlert.id}`,
          pillar: selectedAlert.pillar,
          outcome: 'restored',
          detail: `Root cause confirmed (${selectedAlert.failedControl}). Escalated to System Administrator for control remediation and verification replay.`,
        }),
      }));
    }
  };

  // --- MISSION STEP COMPUTATION ---
  const computeMissionProgress = (m: PracticalMissionDef) => {
    const hasAlert = alerts.some((a) => a.attackType === m.attackType);
    const hasInvestigated = alerts.some(
      (a) =>
        a.attackType === m.attackType &&
        (a.status === 'Investigated' ||
          a.status === 'Remediated & Verified' ||
          investigatedIds.includes(a.id))
    );
    const controlsReady = m.requiredControls.every((k) => sim.controls[k]);
    const cleanRecovered =
      m.attackType === 'access'
        ? controlsReady
        : m.attackType === 'edit'
        ? controlsReady && !sim.records.some((r) => r.tampered)
        : controlsReady && sim.serviceOnline;
    const verifiedReplay = alerts.some(
      (a) => a.attackType === m.attackType && a.status === 'Remediated & Verified'
    );
    return [hasAlert, hasInvestigated, cleanRecovered, verifiedReplay] as const;
  };

  const missionSteps = computeMissionProgress(activeMission);
  const missionAllDone = missionSteps.every(Boolean);

  const launchMission = (m: PracticalMissionDef) => {
    setSelectedRole(m.defaultActor);
    setTargetRecordId(m.defaultRecord);
    setRoleTab('attacker');
    setSocFeedback(null);
    onUpdateSim((prev) => ({
      ...createInitialSimulatorState(),
      activeMissionId: m.id,
      completedExperiments: prev.completedExperiments,
      completedMissionIds: prev.completedMissionIds || [],
    }));
  };

  const captureManualSnapshot = (slot: 'before' | 'during' | 'after') => {
    const label =
      slot === 'before'
        ? 'Before Attack'
        : slot === 'during'
        ? 'During Attack'
        : 'After Remediation';
    const snap = buildRichSnapshot(
      sim,
      label,
      sim.controls.rbacLeastPrivilege ? 'RBAC Enforced (403 on unauthorized)' : 'Excessive Permissions (Open)'
    );
    onUpdateSim((prev) => {
      const next: SimulatorPersistedState = {
        ...prev,
        beforeSnapshot: slot === 'before' ? snap : prev.beforeSnapshot,
        duringSnapshot: slot === 'during' ? snap : prev.duringSnapshot,
        afterSnapshot: slot === 'after' ? snap : prev.afterSnapshot,
      };
      if (next.beforeSnapshot && next.afterSnapshot) {
        next.completedExperiments = addUnique(next.completedExperiments, 'exp-5-compare');
      }
      return next;
    });
  };

  const resetSimulator = () => {
    setSocFeedback(null);
    setPacket({ active: false, hop: 0, stopHop: 0, outcome: 'info', label: 'Idle' });
    onUpdateSim(() => createInitialSimulatorState());
  };

  const controlItems: {
    key: keyof SimControlsState;
    label: string;
    controlType: 'Preventive' | 'Detective' | 'Recovery';
    pillar: string;
    desc: string;
  }[] = [
    {
      key: 'rbacLeastPrivilege',
      label: 'RBAC Least Privilege',
      controlType: 'Preventive',
      pillar: 'Confidentiality + Integrity',
      desc: 'Blocks Guests/Interns at the application access gate before records can be viewed, decrypted, or edited.',
    },
    {
      key: 'encryptionAtRest',
      label: 'AES-256 Encryption at Rest',
      controlType: 'Preventive',
      pillar: 'Confidentiality (Storage)',
      desc: 'Protects stored DB files from disk/backup theft. Precision note: does NOT stop the app from serving decrypted data if RBAC is misconfigured.',
    },
    {
      key: 'integrityVerification',
      label: 'SHA-256 Integrity Verification',
      controlType: 'Detective',
      pillar: 'Integrity (Audit)',
      desc: 'Detects unauthorized changes against trusted reference hashes & fires SIEM alerts. Precision note: detects tampering; RBAC prevents writes.',
    },
    {
      key: 'serviceRedundancyAndRateLimit',
      label: 'Redundancy & Rate Limiting',
      controlType: 'Preventive',
      pillar: 'Availability',
      desc: 'Throttles traffic floods and prevents single-server 503 outages.',
    },
    {
      key: 'verifiedBackups',
      label: 'Verified Offline Backups (3-2-1)',
      controlType: 'Recovery',
      pillar: 'Availability + Integrity',
      desc: 'Restores crashed portals and reverts tampered records to clean signed checksums.',
    },
  ];

  // X-coordinates for the 5-hop animated packet inside SVG
  const hopX = [66, 208, 356, 514, 678];
  const packetX = hopX[Math.min(packet.hop, 4)];
  const packetColor =
    packet.outcome === 'breached'
      ? '#dc2626'
      : packet.outcome === 'blocked' || packet.outcome === 'restored'
      ? '#059669'
      : packet.outcome === 'detected'
      ? '#d97706'
      : '#2563eb';

  const lifecycleSteps: { id: SocLifecycleStage; label: string; sub: string }[] = [
    { id: 'attack', label: '1. Attack', sub: 'Incident triggered' },
    { id: 'detection', label: '2. Detection', sub: 'Telemetry captured' },
    { id: 'alert', label: '3. Alert (Sim SIEM)', sub: `${alerts.length} alert(s)` },
    { id: 'response', label: '4. Response', sub: 'Triaged & verified' },
  ];

  const lifecycleRank = (s: SocLifecycleStage) =>
    s === 'idle' ? 0 : s === 'attack' ? 1 : s === 'detection' ? 2 : s === 'alert' ? 3 : 4;
  const currentRank = lifecycleRank(lifecycle);

  return (
    <div className="cb-stack cb-m01-scene-enter">
      {/* Honest Simulated SIEM & Lab Environment Notice */}
      <div className="cb-card-amber cb-between" style={{ padding: '10px 14px' }}>
        <div style={{ fontSize: 12.5, color: '#78350f' }}>
          <strong>Mini Enterprise SOC Lab (Simulated Telemetry):</strong> Controlled deterministic
          browser environment with simulated SIEM alerts and incident response workflow. Not
          connected to a real external SIEM, OS, or production network.
        </div>
        <button type="button" className="cb-btn cb-btn-sm cb-btn-danger" onClick={resetSimulator}>
          <RotateCcw size={13} /> Reset Lab
        </button>
      </div>

      {/* System Status KPIs */}
      <div className="cb-grid-4">
        <div className="cb-kpi">
          <span className="cb-kpi-label">Confidentiality</span>
          <span
            className="cb-kpi-value"
            style={{ color: posture.confidentialityHealth >= 80 ? '#047857' : '#dc2626' }}
          >
            {posture.confidentialityHealth}%
          </span>
          <div className="cb-progress-track">
            <div
              className={`cb-progress-fill ${posture.confidentialityHealth >= 80 ? 'green' : ''}`}
              style={{
                width: `${posture.confidentialityHealth}%`,
                background: posture.confidentialityHealth < 50 ? '#dc2626' : undefined,
              }}
            />
          </div>
        </div>

        <div className="cb-kpi">
          <span className="cb-kpi-label">Integrity</span>
          <span
            className="cb-kpi-value"
            style={{ color: posture.integrityHealth >= 80 ? '#047857' : '#dc2626' }}
          >
            {posture.integrityHealth}%
          </span>
          <div className="cb-progress-track">
            <div
              className={`cb-progress-fill ${posture.integrityHealth >= 80 ? 'green' : ''}`}
              style={{
                width: `${posture.integrityHealth}%`,
                background: posture.integrityHealth < 50 ? '#dc2626' : undefined,
              }}
            />
          </div>
        </div>

        <div className="cb-kpi">
          <span className="cb-kpi-label">Availability</span>
          <span
            className="cb-kpi-value"
            style={{ color: sim.serviceOnline ? '#047857' : '#dc2626' }}
          >
            {sim.serviceOnline ? `${posture.availabilityHealth}%` : 'DOWN'}
          </span>
          <span className="cb-kpi-sub">
            {sim.serviceOnline ? `Online • ${sim.serviceLoadPct}% CPU` : '503 Service Outage'}
          </span>
        </div>

        <div className="cb-kpi">
          <span className="cb-kpi-label">Lab Mastery</span>
          <span className="cb-kpi-value">
            {sim.completedExperiments.length}/{SIMULATOR_EXPERIMENTS.length}
          </span>
          <span className="cb-kpi-sub">
            SIEM Alerts: {alerts.length} • Goal ≥ 3 exp
          </span>
        </div>
      </div>

      {/* IMPROVEMENT 5: GUIDED PRACTICAL SOC MISSIONS */}
      <div className="cb-card-blue cb-stack-sm" style={{ padding: '12px 14px' }}>
        <div className="cb-between">
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <ClipboardList size={16} color="#1d4ed8" />
            <strong style={{ fontSize: 13.5, color: 'var(--navy-950)' }}>
              Guided Practical SOC Missions
            </strong>
            {missionAllDone && (
              <span className="cb-badge cb-badge-green">
                <CheckCircle2 size={11} /> MISSION VERIFIED COMPLETE
              </span>
            )}
          </div>
          <div className="cb-row" style={{ gap: 5 }}>
            {PRACTICAL_MISSIONS.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`cb-btn cb-btn-sm ${
                  activeMission.id === m.id ? 'cb-btn-primary' : ''
                }`}
                onClick={() => launchMission(m)}
              >
                {m.code}: {m.pillar.charAt(0).toUpperCase() + m.pillar.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div style={{ fontSize: 12.5, color: 'var(--navy-900)' }}>
          <strong>{activeMission.title}:</strong> {activeMission.briefing}
        </div>

        <div className="cb-grid-4" style={{ gap: 8 }}>
          {activeMission.stepLabels.map((lbl, idx) => {
            const done = missionSteps[idx];
            return (
              <div
                key={idx}
                style={{
                  background: done ? '#ecfdf5' : '#ffffff',
                  border: `1px solid ${done ? '#6ee7b7' : '#cbdcf3'}`,
                  borderRadius: 7,
                  padding: '7px 9px',
                  fontSize: 11.5,
                  fontWeight: 600,
                  color: done ? '#065f46' : 'var(--navy-900)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                {done ? (
                  <CheckCircle2 size={14} color="#059669" style={{ flexShrink: 0 }} />
                ) : (
                  <Activity size={14} color="#2563eb" style={{ flexShrink: 0 }} />
                )}
                <span>{lbl}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* IMPROVEMENT 1 & 2: ANIMATED ATTACK EXECUTION PATH + 4-STAGE LIFECYCLE */}
      <div className="cb-card cb-stack-sm" style={{ padding: 14 }}>
        <div className="cb-between">
          <strong style={{ fontSize: 13.5, color: 'var(--navy-950)' }}>
            Live Architecture &amp; Animated Attack Execution Path
          </strong>
          <div className="cb-row" style={{ gap: 6 }}>
            {packet.label !== 'Idle' && (
              <button
                type="button"
                className="cb-btn cb-btn-sm"
                onClick={() =>
                  setPacket((p) => ({ ...p, active: true, hop: 0 }))
                }
              >
                <Play size={12} /> Replay Path Animation
              </button>
            )}
            <span className="cb-badge cb-badge-amber">Simulated SIEM Telemetry</span>
          </div>
        </div>

        <div className="cb-svg-canvas" style={{ padding: 8 }}>
          <svg
            viewBox="0 0 760 156"
            width="100%"
            style={{ display: 'block', minHeight: 136 }}
            role="img"
            aria-label="Live simulated architecture with animated attack path and SIEM alert pipeline"
          >
            {(() => {
              const anyLeaked = sim.records.some((r) => r.disclosed);
              const anyTampered = sim.records.some((r) => r.tampered);
              const anyDetected = sim.records.some((r) => r.tamperDetected);
              const actorShort =
                ACTORS.find((a) => a.id === selectedRole)?.short || 'GUEST';
              const openAlertsCount = alerts.filter((a) => a.status === 'Open').length;

              return (
                <>
                  {/* Connecting Path Lines */}
                  <line
                    x1="118"
                    y1="72"
                    x2="152"
                    y2="72"
                    stroke={packet.hop >= 1 ? packetColor : '#94a3b8'}
                    strokeWidth="2.8"
                    className="cb-svg-flow-fast"
                  />
                  <line
                    x1="266"
                    y1="72"
                    x2="298"
                    y2="72"
                    stroke={
                      packet.outcome === 'blocked' && packet.stopHop === 1
                        ? '#dc2626'
                        : packet.hop >= 2
                        ? packetColor
                        : '#94a3b8'
                    }
                    strokeWidth="2.8"
                    strokeDasharray={
                      packet.outcome === 'blocked' && packet.stopHop === 1 ? '3 4' : undefined
                    }
                    className={
                      packet.outcome === 'blocked' && packet.stopHop === 1
                        ? undefined
                        : 'cb-svg-flow'
                    }
                  />
                  <line
                    x1="414"
                    y1="72"
                    x2="446"
                    y2="72"
                    stroke={
                      !sim.serviceOnline
                        ? '#dc2626'
                        : packet.hop >= 3
                        ? packetColor
                        : '#94a3b8'
                    }
                    strokeWidth="2.8"
                    className={sim.serviceOnline ? 'cb-svg-flow' : undefined}
                  />
                  <line
                    x1="582"
                    y1="72"
                    x2="616"
                    y2="72"
                    stroke={alerts.length > 0 ? '#d97706' : '#cbd5e1'}
                    strokeWidth="2.4"
                    strokeDasharray="4 4"
                    className={alerts.length > 0 ? 'cb-svg-flow-fast' : undefined}
                  />

                  {/* Node 1: Active Actor */}
                  <rect x="14" y="32" width="104" height="80" rx="9" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.8" />
                  <text x="66" y="54" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f1f38">
                    1. Actor
                  </text>
                  <text x="66" y="73" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1d4ed8">
                    {actorShort}
                  </text>
                  <text x="66" y="92" textAnchor="middle" fontSize="8.8" fill="#475569">
                    {targetRecordId}
                  </text>

                  {/* Node 2: RBAC Gate */}
                  <rect
                    x="152"
                    y="32"
                    width="114"
                    height="80"
                    rx="9"
                    fill={sim.controls.rbacLeastPrivilege ? '#ecfdf5' : '#fef2f2'}
                    stroke={sim.controls.rbacLeastPrivilege ? '#059669' : '#dc2626'}
                    strokeWidth="2"
                  />
                  <text x="209" y="53" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f1f38">
                    2. RBAC Gate
                  </text>
                  <text
                    x="209"
                    y="72"
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="800"
                    fill={sim.controls.rbacLeastPrivilege ? '#047857' : '#dc2626'}
                  >
                    {sim.controls.rbacLeastPrivilege ? 'LEAST PRIV ON' : 'EXCESSIVE PERM'}
                  </text>
                  <text x="209" y="91" textAnchor="middle" fontSize="8.5" fill="#475569">
                    {sim.controls.rbacLeastPrivilege ? 'Blocks Guest/Int' : 'Allows Any Login'}
                  </text>

                  {/* Node 3: Portal Service */}
                  <rect
                    x="298"
                    y="32"
                    width="116"
                    height="80"
                    rx="9"
                    fill={
                      !sim.serviceOnline
                        ? '#fef2f2'
                        : sim.controls.serviceRedundancyAndRateLimit
                        ? '#ecfdf5'
                        : '#fffbeb'
                    }
                    stroke={
                      !sim.serviceOnline
                        ? '#dc2626'
                        : sim.controls.serviceRedundancyAndRateLimit
                        ? '#059669'
                        : '#d97706'
                    }
                    strokeWidth="2"
                  />
                  <text x="356" y="53" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f1f38">
                    3. Portal App
                  </text>
                  <text
                    x="356"
                    y="72"
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="800"
                    fill={!sim.serviceOnline ? '#dc2626' : '#047857'}
                  >
                    {!sim.serviceOnline
                      ? '503 OFFLINE!'
                      : sim.controls.serviceRedundancyAndRateLimit
                      ? 'REDUNDANT+WAF'
                      : 'SINGLE SERVER'}
                  </text>
                  <text x="356" y="91" textAnchor="middle" fontSize="8.5" fill="#475569">
                    CPU: {sim.serviceLoadPct}%
                  </text>

                  {/* Node 4: Records Vault */}
                  <rect
                    x="446"
                    y="22"
                    width="136"
                    height="100"
                    rx="9"
                    fill={anyLeaked || anyTampered ? '#fef2f2' : '#f8fbff'}
                    stroke={
                      anyLeaked || anyTampered
                        ? '#dc2626'
                        : sim.controls.encryptionAtRest && sim.controls.integrityVerification
                        ? '#059669'
                        : '#2563eb'
                    }
                    strokeWidth="2"
                  />
                  <text x="514" y="41" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#0f1f38">
                    4. Records Vault
                  </text>
                  <text
                    x="514"
                    y="58"
                    textAnchor="middle"
                    fontSize="8.6"
                    fontWeight="700"
                    fill={sim.controls.encryptionAtRest ? '#047857' : '#b45309'}
                  >
                    AES-256: {sim.controls.encryptionAtRest ? 'ON (Disk)' : 'PLAINTEXT'}
                  </text>
                  <text
                    x="514"
                    y="73"
                    textAnchor="middle"
                    fontSize="8.6"
                    fontWeight="700"
                    fill={sim.controls.integrityVerification ? '#047857' : '#b45309'}
                  >
                    SHA-256: {sim.controls.integrityVerification ? 'DETECT ON' : 'OFF'}
                  </text>
                  <text
                    x="514"
                    y="88"
                    textAnchor="middle"
                    fontSize="8.6"
                    fontWeight="700"
                    fill={sim.controls.verifiedBackups ? '#1d4ed8' : '#dc2626'}
                  >
                    Backup: {sim.controls.verifiedBackups ? '3-2-1 READY' : 'MISSING'}
                  </text>
                  <text
                    x="514"
                    y="108"
                    textAnchor="middle"
                    fontSize="8.4"
                    fontWeight="800"
                    fill={anyLeaked || anyTampered ? '#dc2626' : '#047857'}
                  >
                    {anyLeaked
                      ? 'PRIOR LEAK ACTIVE'
                      : anyTampered
                      ? anyDetected
                        ? 'TAMPER DETECTED'
                        : 'SILENT TAMPER!'
                      : 'RECORDS INTACT'}
                  </text>

                  {/* Node 5: Simulated SIEM */}
                  <rect
                    x="616"
                    y="28"
                    width="130"
                    height="88"
                    rx="9"
                    fill={openAlertsCount > 0 ? '#fffbeb' : '#0f1c2e'}
                    stroke={openAlertsCount > 0 ? '#d97706' : '#38bdf8'}
                    strokeWidth="2"
                  />
                  <text
                    x="681"
                    y="50"
                    textAnchor="middle"
                    fontSize="9.8"
                    fontWeight="800"
                    fill={openAlertsCount > 0 ? '#92400e' : '#ffffff'}
                  >
                    5. Sim SIEM
                  </text>
                  <text
                    x="681"
                    y="70"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="800"
                    fill={openAlertsCount > 0 ? '#dc2626' : '#38bdf8'}
                  >
                    {openAlertsCount > 0
                      ? `${openAlertsCount} OPEN ALERT${openAlertsCount > 1 ? 'S' : ''}`
                      : `${alerts.length} LOGGED`}
                  </text>
                  <text
                    x="681"
                    y="88"
                    textAnchor="middle"
                    fontSize="8.3"
                    fill={openAlertsCount > 0 ? '#78350f' : '#94a3b8'}
                  >
                    {openAlertsCount > 0 ? 'Triage in SOC Tab' : 'Monitoring Events'}
                  </text>

                  {/* Animated Request Packet Travelling Across Nodes */}
                  {packet.label !== 'Idle' && (
                    <g>
                      <circle
                        cx={packetX}
                        cy={138}
                        r={packet.active ? 11 : 8}
                        fill={packetColor}
                        opacity={0.22}
                        className={packet.active ? 'cb-svg-pulse' : undefined}
                      />
                      <circle cx={packetX} cy={138} r="6.5" fill={packetColor} />
                      <line
                        x1="66"
                        y1="138"
                        x2={packetX}
                        y2="138"
                        stroke={packetColor}
                        strokeWidth="3"
                      />
                      <text
                        x={380}
                        y={152}
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="800"
                        fill={packetColor}
                      >
                        {packet.label}
                      </text>
                    </g>
                  )}
                </>
              );
            })()}
          </svg>
        </div>

        {/* 4-Stage Security Event Lifecycle Bar */}
        <div className="cb-grid-4" style={{ gap: 8 }}>
          {lifecycleSteps.map((st, idx) => {
            const reached = currentRank >= idx + 1;
            const active = currentRank === idx + 1;
            return (
              <div
                key={st.id}
                style={{
                  padding: '7px 10px',
                  borderRadius: 7,
                  border: `1px solid ${
                    active ? '#1d4ed8' : reached ? '#6ee7b7' : 'var(--border-light)'
                  }`,
                  background: active ? '#eff6ff' : reached ? '#ecfdf5' : '#f8fbff',
                  fontSize: 12,
                }}
              >
                <div style={{ fontWeight: 700, color: 'var(--navy-950)' }}>{st.label}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{st.sub}</div>
              </div>
            );
          })}
        </div>

        {/* Cleanly Wrapped HTML Telemetry Banner */}
        {sim.eventLog[0] && (
          <div
            className={
              sim.eventLog[0].outcome === 'breached'
                ? 'cb-card-alert'
                : sim.eventLog[0].outcome === 'blocked' || sim.eventLog[0].outcome === 'restored'
                ? 'cb-card-green'
                : sim.eventLog[0].outcome === 'detected'
                ? 'cb-card-amber'
                : 'cb-card-blue'
            }
            style={{ padding: '8px 12px', fontSize: 12.5 }}
          >
            <strong>{sim.eventLog[0].action}:</strong> {sim.eventLog[0].detail}
          </div>
        )}
      </div>

      {/* IMPROVEMENT 3: THREE OPERATIONAL ROLES WORKSPACE */}
      <div className="cb-card cb-stack">
        <div className="cb-between">
          <strong style={{ fontSize: 14, color: 'var(--navy-950)' }}>
            Operational Role Workspace — Experience All Three Security Perspectives
          </strong>
          <div className="cb-row" style={{ gap: 6 }}>
            <button
              type="button"
              className={`cb-btn cb-btn-sm ${roleTab === 'attacker' ? 'cb-btn-danger' : ''}`}
              onClick={() => setRoleTab('attacker')}
            >
              <ShieldAlert size={13} /> 1. Attacker Simulation
            </button>
            <button
              type="button"
              className={`cb-btn cb-btn-sm ${roleTab === 'admin' ? 'cb-btn-blue' : ''}`}
              onClick={() => setRoleTab('admin')}
            >
              <Wrench size={13} /> 2. System Administrator
            </button>
            <button
              type="button"
              className={`cb-btn cb-btn-sm ${roleTab === 'soc' ? 'cb-btn-primary' : ''}`}
              onClick={() => setRoleTab('soc')}
            >
              <Radar size={13} /> 3. SOC Analyst ({alerts.filter((a) => a.status === 'Open').length}{' '}
              Open)
            </button>
          </div>
        </div>

        {/* ROLE 1: ATTACKER SIMULATION */}
        {roleTab === 'attacker' && (
          <div className="cb-grid-2">
            <div className="cb-stack-sm">
              <div>
                <label className="cb-label" htmlFor="sim-actor-select">
                  Acting User / Role
                </label>
                <select
                  id="sim-actor-select"
                  className="cb-select"
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value as SimActorRole)}
                >
                  {ACTORS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="cb-label" htmlFor="sim-record-select">
                  Target Protected Record
                </label>
                <select
                  id="sim-record-select"
                  className="cb-select"
                  value={targetRecordId}
                  onChange={(e) => setTargetRecordId(e.target.value)}
                >
                  {sim.records.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.id} — {r.owner}
                    </option>
                  ))}
                </select>
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: 'var(--text-secondary)',
                  background: '#f8fbff',
                  padding: '8px 10px',
                  borderRadius: 6,
                  border: '1px solid var(--border-light)',
                }}
              >
                <strong>Technical Precision Note:</strong> Encryption at rest (AES-256) protects
                stored files from disk theft—it does <strong>not</strong> stop an application from
                decrypting and serving records if RBAC is misconfigured. SHA-256 hashing{' '}
                <strong>detects</strong> tampering against a reference hash; RBAC{' '}
                <strong>prevents</strong> unauthorized writes.
              </div>
            </div>

            <div className="cb-stack-sm">
              <strong style={{ fontSize: 12.5, color: 'var(--navy-900)' }}>
                Controlled Incident Triggers (Watch the Animated Path Above)
              </strong>
              <button
                type="button"
                className="cb-btn cb-btn-danger"
                onClick={runUnauthorizedAccess}
                style={{ width: '100%', justifyContent: 'flex-start', whiteSpace: 'normal', textAlign: 'left' }}
              >
                <EyeOff size={15} style={{ flexShrink: 0 }} /> Run Unauthorized Access Attempt
                (Confidentiality)
              </button>
              <button
                type="button"
                className="cb-btn cb-btn-danger"
                onClick={runUnauthorizedEdit}
                style={{ width: '100%', justifyContent: 'flex-start', whiteSpace: 'normal', textAlign: 'left' }}
              >
                <FileEdit size={15} style={{ flexShrink: 0 }} /> Attempt Unauthorized Record Edit
                (Integrity)
              </button>
              <button
                type="button"
                className="cb-btn cb-btn-danger"
                onClick={runServiceDisruption}
                style={{ width: '100%', justifyContent: 'flex-start', whiteSpace: 'normal', textAlign: 'left' }}
              >
                <ServerCrash size={15} style={{ flexShrink: 0 }} /> Simulate Service Disruption
                Flood (Availability)
              </button>
              {alerts.length > 0 && (
                <button
                  type="button"
                  className="cb-btn cb-btn-primary"
                  onClick={() => setRoleTab('soc')}
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <Radar size={14} /> Investigate Generated SIEM Alert as SOC Analyst →
                </button>
              )}
            </div>
          </div>
        )}

        {/* ROLE 2: SYSTEM ADMINISTRATOR */}
        {roleTab === 'admin' && (
          <div className="cb-stack-sm">
            <div className="cb-between">
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                Configure Preventive, Detective, and Recovery controls, then run Containment /
                Backup Recovery and switch back to Attacker Simulation to verify your fix.
              </div>
              <div className="cb-row" style={{ gap: 6 }}>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm cb-btn-primary"
                  onClick={applyRecommendedControls}
                >
                  <ShieldCheck size={13} /> Apply All 5 Recommended Controls
                </button>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm cb-btn-blue"
                  onClick={runBackupRecovery}
                >
                  <HardDrive size={13} /> Trigger Backup Recovery &amp; Containment
                </button>
              </div>
            </div>

            {controlItems.map((ctrl) => {
              const isOn = sim.controls[ctrl.key];
              return (
                <div
                  key={ctrl.key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '9px 11px',
                    borderRadius: 8,
                    border: `1px solid ${isOn ? '#a7f3d0' : 'var(--border-light)'}`,
                    background: isOn ? '#f0fdf4' : '#f8fbff',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--navy-950)' }}>
                      {ctrl.label}{' '}
                      <span
                        className={`cb-badge ${
                          ctrl.controlType === 'Preventive'
                            ? 'cb-badge-blue'
                            : ctrl.controlType === 'Detective'
                            ? 'cb-badge-amber'
                            : 'cb-badge-green'
                        }`}
                        style={{ marginLeft: 4 }}
                      >
                        {ctrl.controlType}
                      </span>
                      <span className="cb-badge cb-badge-navy" style={{ marginLeft: 4 }}>
                        {ctrl.pillar}
                      </span>
                    </div>
                    <div style={{ fontSize: 11.8, color: 'var(--text-secondary)', marginTop: 2 }}>
                      {ctrl.desc}
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isOn}
                    aria-label={`Toggle ${ctrl.label}`}
                    onClick={() => toggleControl(ctrl.key)}
                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                  >
                    <div className={`cb-toggle-track ${isOn ? 'on' : ''}`}>
                      <div className="cb-toggle-knob" />
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* ROLE 3: SOC ANALYST INVESTIGATION WORKBENCH */}
        {roleTab === 'soc' && (
          <div className="cb-stack">
            {alerts.length === 0 ? (
              <div className="cb-card-blue cb-between">
                <div style={{ fontSize: 13 }}>
                  <strong>No Simulated SIEM Alerts Yet.</strong> Switch to{' '}
                  <strong>1. Attacker Simulation</strong> and trigger an unauthorized access,
                  record edit, or service disruption to generate a realistic alert for SOC triage.
                </div>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm cb-btn-danger"
                  onClick={() => setRoleTab('attacker')}
                >
                  Go to Attacker Simulation
                </button>
              </div>
            ) : (
              <>
                {/* Simulated SIEM Alert Queue */}
                <div className="cb-row" style={{ gap: 6 }}>
                  {alerts.map((al) => (
                    <button
                      key={al.id}
                      type="button"
                      className={`cb-btn cb-btn-sm ${
                        selectedAlert?.id === al.id ? 'cb-btn-primary' : ''
                      }`}
                      onClick={() => {
                        setSelectedAlertId(al.id);
                        setSocFeedback(null);
                      }}
                    >
                      <AlertTriangle size={12} /> {al.id}: {al.pillar.toUpperCase()} ({al.status})
                    </button>
                  ))}
                </div>

                {selectedAlert && (
                  <div className="cb-stack-sm">
                    <div className="cb-terminal">
                      <div className="cb-terminal-bar">
                        <span>
                          SIMULATED SIEM ALERT {selectedAlert.id} — {selectedAlert.title}
                        </span>
                        <span>SEVERITY: {selectedAlert.severity.toUpperCase()}</span>
                      </div>
                      <div className="cb-terminal-body" style={{ padding: '10px 12px' }}>
                        <div>Timestamp : {selectedAlert.timestamp}</div>
                        <div>Status    : {selectedAlert.status}</div>
                        <div>Telemetry : {selectedAlert.evidenceSnippet}</div>
                      </div>
                    </div>

                    <div className="cb-grid-2" style={{ gap: 10 }}>
                      <div>
                        <label className="cb-label">1. Who initiated the event?</label>
                        <select
                          className="cb-select"
                          value={socActorAns}
                          onChange={(e) => setSocActorAns(e.target.value)}
                        >
                          <option value="">-- Select actor from telemetry --</option>
                          {ACTORS.map((a) => (
                            <option key={a.id} value={a.name}>
                              {a.name}
                            </option>
                          ))}
                          <option value="Simulated Traffic Flood (45,000 req/s)">
                            Simulated Traffic Flood (45,000 req/s)
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="cb-label">2. Which record or service was targeted?</label>
                        <select
                          className="cb-select"
                          value={socTargetAns}
                          onChange={(e) => setSocTargetAns(e.target.value)}
                        >
                          <option value="">-- Select targeted asset --</option>
                          {sim.records.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.id} ({r.owner})
                            </option>
                          ))}
                          <option value="Portal Service (Single Node)">
                            Portal Service (Single Node)
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="cb-label">3. Which security control failed?</label>
                        <select
                          className="cb-select"
                          value={socControlAns}
                          onChange={(e) => setSocControlAns(e.target.value)}
                        >
                          <option value="">-- Select failed control --</option>
                          <option value="RBAC Least Privilege">RBAC Least Privilege</option>
                          <option value="RBAC Least Privilege (Write Prevention)">
                            RBAC Least Privilege (Write Prevention)
                          </option>
                          <option value="SHA-256 Integrity Verification & RBAC">
                            SHA-256 Integrity Verification &amp; RBAC
                          </option>
                          <option value="Redundancy & Rate Limiting">
                            Redundancy &amp; Rate Limiting
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="cb-label">4. What key evidence confirms the incident?</label>
                        <select
                          className="cb-select"
                          value={socEvidenceAns}
                          onChange={(e) => setSocEvidenceAns(e.target.value)}
                        >
                          <option value="">-- Select telemetry evidence --</option>
                          <option value="access">
                            HTTP 200 vault read under unprivileged role (ACL=Everyone)
                          </option>
                          <option value="edit">
                            Unauthorized record UPDATE / SHA-256 mismatch audit discrepancy
                          </option>
                          <option value="disruption">
                            HTTP 503 outage with 45,000 req/s flood &amp; 100% CPU
                          </option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="cb-label">5. What remediation should be applied?</label>
                      <select
                        className="cb-select"
                        value={socRemediationAns}
                        onChange={(e) => setSocRemediationAns(e.target.value)}
                      >
                        <option value="">-- Select recommended response --</option>
                        <option value="confidentiality">
                          Enforce RBAC Least Privilege (+ AES-256 at rest) &amp; replay to confirm HTTP 403 block
                        </option>
                        <option value="integrity">
                          Enable SHA-256 Integrity Verification (detection) + RBAC (prevention) &amp; restore from Verified Backup
                        </option>
                        <option value="availability">
                          Enable Redundancy/Rate Limiting + 3-2-1 Verified Backups, recover service &amp; replay disruption
                        </option>
                      </select>
                    </div>

                    <div className="cb-row">
                      <button
                        type="button"
                        className="cb-btn cb-btn-primary"
                        disabled={
                          !socActorAns ||
                          !socTargetAns ||
                          !socControlAns ||
                          !socEvidenceAns ||
                          !socRemediationAns
                        }
                        onClick={handleSubmitSocTriage}
                      >
                        <UserCheck size={14} /> Submit SOC Investigation Report
                      </button>
                      <button
                        type="button"
                        className="cb-btn cb-btn-blue"
                        onClick={() => setRoleTab('admin')}
                      >
                        <Wrench size={14} /> Switch to System Admin to Remediate →
                      </button>
                    </div>

                    {socFeedback && (
                      <div className={socFeedback.ok ? 'cb-card-green' : 'cb-card-alert'} style={{ fontSize: 12.5 }}>
                        <strong>
                          {socFeedback.ok
                            ? 'SOC Investigation Verified! Alert escalated to System Admin for remediation.'
                            : 'Review Your Investigation Findings:'}
                        </strong>
                        {socFeedback.lines.map((ln, idx) => (
                          <div key={idx} style={{ marginTop: 2 }}>
                            {ln}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* IMPROVEMENT 4: 3-STAGE EXPERIMENT COMPARISON (BEFORE | DURING | AFTER) */}
      <div className="cb-card cb-stack-sm">
        <div className="cb-between">
          <h3 className="cb-card-title" style={{ margin: 0 }}>
            <Shield size={16} color="#1d4ed8" /> 3-Stage Experiment Comparison (Before Attack →
            During Attack → After Remediation)
          </h3>
          <div className="cb-row" style={{ gap: 5 }}>
            <button
              type="button"
              className="cb-btn cb-btn-sm"
              onClick={() => captureManualSnapshot('before')}
            >
              <Camera size={12} /> Capture Before
            </button>
            <button
              type="button"
              className="cb-btn cb-btn-sm"
              onClick={() => captureManualSnapshot('during')}
            >
              <Camera size={12} /> Capture During
            </button>
            <button
              type="button"
              className="cb-btn cb-btn-sm cb-btn-blue"
              onClick={() => captureManualSnapshot('after')}
            >
              <Camera size={12} /> Capture After
            </button>
          </div>
        </div>

        <div className="cb-table-wrap">
          <table className="cb-table">
            <thead>
              <tr>
                <th>Dimension</th>
                <th>Before Attack</th>
                <th>During Attack</th>
                <th>After Remediation</th>
              </tr>
            </thead>
            <tbody>
              {[
                {
                  dim: 'CIA Health (C / I / A)',
                  get: (s: SimSnapshot) =>
                    `C:${s.confidentialityHealth}% | I:${s.integrityHealth}% | A:${s.availabilityHealth}%`,
                },
                {
                  dim: 'Affected Record State',
                  get: (s: SimSnapshot) => s.affectedRecordSummary || 'All records intact',
                },
                {
                  dim: 'Access Decision',
                  get: (s: SimSnapshot) => s.accessDecisionSummary || '—',
                },
                {
                  dim: 'Service State',
                  get: (s: SimSnapshot) => s.serviceStateSummary || '—',
                },
                {
                  dim: 'Controls Active',
                  get: (s: SimSnapshot) =>
                    `${Object.values(s.controls).filter(Boolean).length}/5 Enabled`,
                },
                {
                  dim: 'Latest Event',
                  get: (s: SimSnapshot) => s.latestEventSummary || '—',
                },
              ].map((row) => (
                <tr key={row.dim}>
                  <td style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{row.dim}</td>
                  <td>{sim.beforeSnapshot ? row.get(sim.beforeSnapshot) : 'Pending'}</td>
                  <td style={{ color: sim.duringSnapshot ? '#b91c1c' : 'var(--text-muted)' }}>
                    {sim.duringSnapshot
                      ? row.get(sim.duringSnapshot)
                      : 'Trigger an attack to capture'}
                  </td>
                  <td style={{ color: sim.afterSnapshot ? '#047857' : 'var(--text-muted)' }}>
                    {sim.afterSnapshot
                      ? row.get(sim.afterSnapshot)
                      : 'Harden controls & replay attack'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Protected Records Vault Table */}
      <div className="cb-card">
        <div className="cb-between" style={{ marginBottom: 8 }}>
          <h3 className="cb-card-title" style={{ margin: 0 }}>
            <Database size={16} color="#1d4ed8" /> Protected Records Vault
          </h3>
          <span className="cb-badge cb-badge-navy">
            <Lock size={11} /> Storage Encryption:{' '}
            {sim.controls.encryptionAtRest ? 'AES-256 ON' : 'PLAINTEXT'}
          </span>
        </div>

        <div className="cb-table-wrap">
          <table className="cb-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Owner</th>
                <th>Record Field</th>
                <th>Live Stored Value</th>
                <th>SHA-256 Reference</th>
                <th>Security State</th>
              </tr>
            </thead>
            <tbody>
              {sim.records.map((r) => (
                <tr key={r.id}>
                  <td className="cb-mono" style={{ fontWeight: 700 }}>
                    {r.id}
                  </td>
                  <td>{r.owner}</td>
                  <td>{r.fieldLabel}</td>
                  <td
                    className="cb-mono"
                    style={{
                      color: r.tampered ? '#b91c1c' : 'var(--navy-950)',
                      fontWeight: r.tampered ? 700 : 500,
                    }}
                  >
                    {r.value}
                  </td>
                  <td className="cb-mono" style={{ fontSize: 11.5 }}>
                    {r.tampered ? (
                      <span style={{ color: '#b91c1c' }}>
                        {r.tamperDetected ? 'MISMATCH ALERT!' : 'UNCHECKED'}
                      </span>
                    ) : (
                      r.checksum
                    )}
                  </td>
                  <td>
                    <div className="cb-row" style={{ gap: 4 }}>
                      {r.disclosed && <span className="cb-badge cb-badge-red">LEAKED</span>}
                      {r.tampered && (
                        <span className="cb-badge cb-badge-red">
                          {r.tamperDetected ? 'TAMPER DETECTED' : 'SILENT TAMPER'}
                        </span>
                      )}
                      {!r.disclosed && !r.tampered && (
                        <span className="cb-badge cb-badge-green">INTACT</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Deterministic Security Event History Log */}
      <div className="cb-terminal">
        <div className="cb-terminal-bar">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Terminal size={13} /> Deterministic Security Event History ({sim.eventLog.length} events)
          </span>
          <span>SIMULATED TELEMETRY</span>
        </div>
        <div className="cb-terminal-body" style={{ maxHeight: 220 }}>
          {sim.eventLog.map((ev) => {
            const tagColor =
              ev.outcome === 'breached'
                ? '#f87171'
                : ev.outcome === 'blocked' || ev.outcome === 'restored'
                ? '#34d399'
                : ev.outcome === 'detected'
                ? '#fbbf24'
                : '#93c5fd';
            return (
              <div
                key={ev.id}
                style={{
                  marginBottom: 8,
                  paddingBottom: 6,
                  borderBottom: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                <span style={{ color: '#94a3b8' }}>[{ev.timestamp}]</span>{' '}
                <span style={{ color: tagColor, fontWeight: 700 }}>
                  [{ev.outcome.toUpperCase()}]
                </span>{' '}
                <span style={{ color: '#e2ecf8', fontWeight: 700 }}>{ev.action}</span>{' '}
                <span style={{ color: '#93c5fd' }}>({ev.actor})</span>
                <div style={{ color: '#cbd5e1', fontSize: 12, marginTop: 2 }}>{ev.detail}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
