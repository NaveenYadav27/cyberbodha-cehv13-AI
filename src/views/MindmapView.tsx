import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Compass,
  FlaskConical,
  Maximize2,
  RotateCcw,
  Search,
  ShieldAlert,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  OFFICIAL_SYLLABUS_PENDING_NOTE,
  SUPPLEMENTARY_CURRICULUM_NODES,
  parseOfficialSyllabusImport,
} from '../data/curriculum';
import { CurriculumNode, TopicStatus } from '../types/app';
import { IS_PUBLIC_STUDENT_BUILD } from '../config/appMode';

const STATUS_META: Record<TopicStatus, { label: string; bg: string; border: string; badge: string }> = {
  not_started: { label: 'Not started', bg: '#ffffff', border: '#cbd5e1', badge: 'cb-badge-navy' },
  learning: { label: 'Learning', bg: '#eff6ff', border: '#2563eb', badge: 'cb-badge-blue' },
  practiced: { label: 'Practiced', bg: '#fffbeb', border: '#d97706', badge: 'cb-badge-amber' },
  completed: { label: 'Completed', bg: '#ecfdf5', border: '#059669', badge: 'cb-badge-green' },
  verified: { label: 'Verified', bg: '#d1fae5', border: '#047857', badge: 'cb-badge-green' },
};

export const MindmapView: React.FC = () => {
  const {
    state,
    activeCurriculum,
    navigate,
    importOfficialSyllabus,
    clearOfficialSyllabus,
  } = useApp();

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(state.navigation.currentTopicId || 'm02-foundations');
  const [showImportModal, setShowImportModal] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'active' | 'supplementary'>('active');

  const nodesToRender: CurriculumNode[] = useMemo(() => {
    if (viewMode === 'supplementary') return SUPPLEMENTARY_CURRICULUM_NODES;
    return activeCurriculum;
  }, [viewMode, activeCurriculum]);

  const rootNode = nodesToRender.find((n) => n.parentId === null) || nodesToRender[0];
  const childrenMap = useMemo(() => {
    const map: Record<string, CurriculumNode[]> = {};
    nodesToRender.forEach((n) => {
      if (n.parentId) {
        if (!map[n.parentId]) map[n.parentId] = [];
        map[n.parentId].push(n);
      }
    });
    Object.values(map).forEach((arr) => arr.sort((a, b) => a.order - b.order));
    return map;
  }, [nodesToRender]);

  // Compute clean hierarchical tree coordinates dynamically
  const layout = useMemo(() => {
    const positioned: { node: CurriculumNode; x: number; y: number; depth: number }[] = [];
    let currentY = 30;
    const visit = (node: CurriculumNode, depth: number): number => {
      const kids = collapsed[node.id] ? [] : childrenMap[node.id] || [];
      if (kids.length === 0) {
        positioned.push({ node, x: 34 + depth * 290, y: currentY, depth });
        currentY += 74;
        return currentY - 74;
      }
      const childYs: number[] = kids.map((k) => visit(k, depth + 1));
      const midY = (childYs[0] + childYs[childYs.length - 1]) / 2;
      positioned.push({ node, x: 34 + depth * 290, y: midY, depth });
      return midY;
    };
    if (rootNode) visit(rootNode, 0);
    return { positioned, height: Math.max(520, currentY + 40) };
  }, [rootNode, childrenMap, collapsed]);

  const posById = useMemo(() => {
    const m: Record<string, { x: number; y: number }> = {};
    layout.positioned.forEach((p) => {
      m[p.node.id] = { x: p.x, y: p.y };
    });
    return m;
  }, [layout]);

  const selectedNode =
    nodesToRender.find((n) => n.id === selectedId) ||
    nodesToRender.find((n) => n.parentId !== null) ||
    rootNode;

  const getNodeStatus = (id: string): TopicStatus =>
    state.topicProgress[id]?.status || 'not_started';

  const getBranchCompletion = (nodeId: string) => {
    const kids = childrenMap[nodeId] || [];
    if (kids.length === 0) {
      const st = getNodeStatus(nodeId);
      return st === 'verified' ? 100 : st === 'completed' ? 85 : st === 'practiced' ? 50 : st === 'learning' ? 25 : 0;
    }
    const done = kids.filter((k) => {
      const st = getNodeStatus(k.id);
      return st === 'completed' || st === 'verified';
    }).length;
    return Math.round((done / kids.length) * 100);
  };

  const handleImportSubmit = () => {
    const res = parseOfficialSyllabusImport(importText);
    if (!res.ok || !res.nodes) {
      setImportError(res.error || 'Import failed.');
      return;
    }
    importOfficialSyllabus(
      res.sourceTitle || 'Official CEH v13 Module 02 Syllabus',
      res.nodes,
      state.studentIdentity.displayName || 'Instructor'
    );
    setImportError(null);
    setShowImportModal(false);
    setImportText('');
    setViewMode('active');
    setSelectedId(res.nodes[0].id);
  };

  const ql = searchQuery.trim().toLowerCase();

  return (
    <div className="cb-stack">
      <div className="cb-page-header">
        <div>
          <h1 className="cb-page-title">
            Interactive Module 02 Mindmap
            {state.officialSyllabus.status === 'imported' && viewMode === 'active' ? (
              <span className="cb-badge cb-badge-official">Official Imported TOC</span>
            ) : (
              <span className="cb-badge cb-badge-supp">CyberBodha Supplementary Map</span>
            )}
          </h1>
          <p className="cb-page-subtitle">
            Pan, zoom, expand/collapse branches, search topics, track branch progress, and click any node to launch its 7-stage learning experience.
          </p>
        </div>

        <div className="cb-row">
          {state.officialSyllabus.status === 'imported' && (
            <div className="cb-row">
              <button
                type="button"
                className={`cb-btn cb-btn-sm ${viewMode === 'active' ? 'cb-btn-primary' : ''}`}
                onClick={() => setViewMode('active')}
              >
                Official Imported TOC
              </button>
              <button
                type="button"
                className={`cb-btn cb-btn-sm ${viewMode === 'supplementary' ? 'cb-btn-primary' : ''}`}
                onClick={() => setViewMode('supplementary')}
              >
                CyberBodha Supplementary Map
              </button>
            </div>
          )}
          {!IS_PUBLIC_STUDENT_BUILD && (
            <button
              type="button"
              className="cb-btn cb-btn-blue cb-btn-sm"
              onClick={() => setShowImportModal(true)}
            >
              <Upload size={14} /> Import Official EC-Council TOC
            </button>
          )}
        </div>
      </div>

      {state.officialSyllabus.status === 'pending' && (
        <div className="cb-card-amber cb-between">
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <ShieldAlert size={18} color="#b45309" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: 12.5, color: '#78350f' }}>
              <strong>Pending Dependency — Official EC-Council Module 02 Source TOC:</strong>{' '}
              {OFFICIAL_SYLLABUS_PENDING_NOTE}
            </div>
          </div>
        </div>
      )}

      {/* Mindmap Toolbar */}
      <div className="cb-card cb-between">
        <div className="cb-row" style={{ flex: 1, minWidth: 240 }}>
          <div style={{ position: 'relative', width: 280, maxWidth: '100%' }}>
            <Search
              size={14}
              style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }}
            />
            <input
              type="text"
              className="cb-input"
              style={{ paddingLeft: 30 }}
              placeholder="Search topic map (e.g. DNS, WHOIS, AI)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="cb-row" style={{ fontSize: 11.5 }}>
            {(['not_started', 'learning', 'practiced', 'completed', 'verified'] as TopicStatus[]).map((st) => (
              <span key={st} className={`cb-badge ${STATUS_META[st].badge}`}>
                {STATUS_META[st].label}
              </span>
            ))}
          </div>
        </div>

        <div className="cb-row">
          <button
            type="button"
            className="cb-btn cb-btn-sm"
            aria-label="Zoom out"
            onClick={() => setZoom((z) => Math.max(0.55, +(z - 0.15).toFixed(2)))}
          >
            <ZoomOut size={14} />
          </button>
          <span className="cb-mono" style={{ fontSize: 12, minWidth: 44, textAlign: 'center' }}>
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            className="cb-btn cb-btn-sm"
            aria-label="Zoom in"
            onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
          >
            <ZoomIn size={14} />
          </button>
          <button
            type="button"
            className="cb-btn cb-btn-sm"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
          >
            <RotateCcw size={13} /> Reset View
          </button>
          <button
            type="button"
            className="cb-btn cb-btn-sm"
            onClick={() => setCollapsed({})}
          >
            <Maximize2 size={13} /> Expand All
          </button>
        </div>
      </div>

      {/* Main Split: Interactive SVG Mindmap + Node Inspector */}
      <div className="cb-split-main">
        <div
          className="cb-svg-canvas"
          style={{
            height: 580,
            cursor: dragging ? 'grabbing' : 'grab',
            position: 'relative',
          }}
          onMouseDown={(e) => {
            if ((e.target as HTMLElement).closest('g[data-node]')) return;
            setDragging(true);
            setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
          }}
          onMouseMove={(e) => {
            if (!dragging) return;
            setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
          }}
          onMouseUp={() => setDragging(false)}
          onMouseLeave={() => setDragging(false)}
        >
          <div
            style={{
              position: 'absolute',
              top: 10,
              right: 12,
              zIndex: 5,
              fontSize: 11,
              color: 'var(--text-muted)',
              background: 'rgba(255,255,255,0.9)',
              padding: '3px 8px',
              borderRadius: 6,
              border: '1px solid var(--border-light)',
            }}
          >
            Drag canvas to pan • Click nodes to inspect • Click chevron to expand/collapse
          </div>

          <svg width="100%" height="100%" viewBox={`0 0 680 ${layout.height}`}>
            <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
              {/* Cross-concept pedagogical relationship arcs (dashed) */}
              {selectedNode &&
                selectedNode.relatedIds.map((relId) => {
                  const a = posById[selectedNode.id];
                  const b = posById[relId];
                  if (!a || !b) return null;
                  return (
                    <path
                      key={`rel-${relId}`}
                      d={`M ${a.x + 240} ${a.y + 28} C ${a.x + 310} ${a.y + 28}, ${b.x + 310} ${b.y + 28}, ${b.x + 240} ${b.y + 28}`}
                      fill="none"
                      stroke="#dc2626"
                      strokeWidth="1.5"
                      strokeDasharray="5 4"
                      opacity="0.7"
                    />
                  );
                })}

              {/* Parent-Child Official Hierarchy Edges */}
              {layout.positioned.map(({ node, x, y }) => {
                if (!node.parentId || !posById[node.parentId]) return null;
                const p = posById[node.parentId];
                return (
                  <path
                    key={`edge-${node.id}`}
                    d={`M ${p.x + 240} ${p.y + 28} C ${p.x + 268} ${p.y + 28}, ${x - 28} ${y + 28}, ${x} ${y + 28}`}
                    fill="none"
                    stroke="#94a3b8"
                    strokeWidth="1.8"
                  />
                );
              })}

              {/* Interactive Nodes */}
              {layout.positioned.map(({ node, x, y }) => {
                const status = getNodeStatus(node.id);
                const meta = STATUS_META[status];
                const isSelected = selectedNode?.id === node.id;
                const isHere = state.navigation.currentTopicId === node.id;
                const matchesSearch =
                  ql.length > 0 &&
                  (node.title.toLowerCase().includes(ql) ||
                    node.code.toLowerCase().includes(ql) ||
                    node.summary.toLowerCase().includes(ql));
                const dimmed = ql.length > 0 && !matchesSearch;
                const kids = childrenMap[node.id] || [];
                const branchPct = getBranchCompletion(node.id);

                return (
                  <g
                    key={node.id}
                    data-node={node.id}
                    transform={`translate(${x}, ${y})`}
                    opacity={dimmed ? 0.3 : 1}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedId(node.id)}
                  >
                    <rect
                      x="0"
                      y="0"
                      width="240"
                      height="56"
                      rx="8"
                      fill={node.parentId === null ? '#0f2544' : matchesSearch ? '#fef9c3' : meta.bg}
                      stroke={isSelected ? '#1d4ed8' : isHere ? '#dc2626' : meta.border}
                      strokeWidth={isSelected || isHere ? 2.5 : 1.3}
                    />
                    <text
                      x="12"
                      y="18"
                      fill={node.parentId === null ? '#93c5fd' : '#1d4ed8'}
                      fontSize="10.5"
                      fontWeight="700"
                    >
                      {node.code} {isHere ? '• YOU ARE HERE' : `• ${branchPct}%`}
                    </text>
                    <text
                      x="12"
                      y="36"
                      fill={node.parentId === null ? '#ffffff' : '#0f1f38'}
                      fontSize="11.5"
                      fontWeight="600"
                    >
                      {node.title.length > 31 ? node.title.slice(0, 30) + '…' : node.title}
                    </text>
                    {/* Branch mini progress bar */}
                    <rect x="12" y="44" width="185" height="4" rx="2" fill={node.parentId === null ? '#1e3a5f' : '#e2e8f0'} />
                    <rect
                      x="12"
                      y="44"
                      width={Math.round((185 * branchPct) / 100)}
                      height="4"
                      rx="2"
                      fill={node.parentId === null ? '#38bdf8' : '#059669'}
                    />

                    {/* Expand/Collapse button if node has children */}
                    {kids.length > 0 && (
                      <g
                        transform="translate(212, 16)"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCollapsed((prev) => ({ ...prev, [node.id]: !prev[node.id] }));
                        }}
                      >
                        <circle cx="10" cy="10" r="10" fill="#dbeafe" stroke="#2563eb" />
                        <text x="10" y="14" textAnchor="middle" fill="#1e3a8a" fontSize="12" fontWeight="800">
                          {collapsed[node.id] ? '+' : '−'}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {/* Right Node Inspector Panel */}
        {selectedNode && (
          <div className="cb-card cb-stack">
            <div className="cb-between">
              <span className="cb-badge cb-badge-blue">{selectedNode.code}</span>
              <span
                className={`cb-badge ${
                  selectedNode.provenance === 'official_imported'
                    ? 'cb-badge-official'
                    : 'cb-badge-supp'
                }`}
              >
                {selectedNode.provenance === 'official_imported'
                  ? 'Official Imported'
                  : 'CyberBodha Supplementary'}
              </span>
            </div>

            <h2 style={{ margin: 0, fontSize: 17, color: 'var(--navy-950)' }}>
              {selectedNode.title}
            </h2>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
              {selectedNode.summary}
            </p>

            <div className="cb-card-blue" style={{ padding: '10px 12px' }}>
              <div className="cb-between" style={{ fontSize: 12.5 }}>
                <span>Current Status</span>
                <span className={`cb-badge ${STATUS_META[getNodeStatus(selectedNode.id)].badge}`}>
                  {STATUS_META[getNodeStatus(selectedNode.id)].label}
                </span>
              </div>
              <div className="cb-between" style={{ fontSize: 12.5, marginTop: 6 }}>
                <span>Branch Progress</span>
                <strong>{getBranchCompletion(selectedNode.id)}%</strong>
              </div>
            </div>

            {selectedNode.prerequisites.length > 0 && (
              <div>
                <div className="cb-label">Prerequisites</div>
                <div className="cb-row">
                  {selectedNode.prerequisites.map((p) => {
                    const match = nodesToRender.find((n) => n.id === p);
                    return (
                      <span key={p} className="cb-badge cb-badge-navy">
                        {match ? `${match.code}: ${match.title}` : p}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {selectedNode.relatedIds.length > 0 && (
              <div>
                <div className="cb-label">Concept Connections (Dashed Red Links)</div>
                <div className="cb-row">
                  {selectedNode.relatedIds.map((rid) => {
                    const match = nodesToRender.find((n) => n.id === rid);
                    if (!match) return null;
                    return (
                      <button
                        key={rid}
                        type="button"
                        className="cb-btn cb-btn-sm"
                        onClick={() => setSelectedId(match.id)}
                      >
                        {match.code}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="cb-stack-sm" style={{ marginTop: 4 }}>
              {selectedNode.sevenStage && (
                <button
                  type="button"
                  className="cb-btn cb-btn-primary"
                  onClick={() => navigate('learn', { topicId: selectedNode.id, stage: 'learn' })}
                >
                  Open 7-Stage Learning Experience <ArrowRight size={14} />
                </button>
              )}
              {selectedNode.linkedConceptId && (
                <button
                  type="button"
                  className="cb-btn"
                  onClick={() => navigate('concepts', { conceptId: selectedNode.linkedConceptId })}
                >
                  <Compass size={14} /> Launch Interactive Visualization
                </button>
              )}
              {selectedNode.linkedLabId && (
                <button
                  type="button"
                  className="cb-btn"
                  onClick={() => navigate('labs', { labId: selectedNode.linkedLabId })}
                >
                  <FlaskConical size={14} /> Open Linked Guided Lab
                </button>
              )}
            </div>

            {/* Collapsible Accessible Tree Outline (Quick Navigation) */}
            <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: 10 }}>
              <div className="cb-label">Topic Hierarchy List</div>
              <div className="cb-stack-sm" style={{ maxHeight: 190, overflowY: 'auto' }}>
                {nodesToRender
                  .filter((n) => n.parentId !== null)
                  .map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      className="cb-btn cb-btn-ghost cb-btn-sm"
                      style={{
                        justifyContent: 'space-between',
                        background: selectedNode.id === n.id ? 'var(--blue-50)' : undefined,
                      }}
                      onClick={() => setSelectedId(n.id)}
                    >
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {collapsed[n.id] ? <ChevronRight size={12} /> : <ChevronDown size={12} />}{' '}
                        {n.code} {n.title}
                      </span>
                      <span className={`cb-badge ${STATUS_META[getNodeStatus(n.id)].badge}`}>
                        {STATUS_META[getNodeStatus(n.id)].label}
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Official EC-Council TOC Importer Modal */}
      {!IS_PUBLIC_STUDENT_BUILD && showImportModal && (
        <div className="cb-modal-backdrop" onClick={() => setShowImportModal(false)}>
          <div className="cb-modal cb-stack" onClick={(e) => e.stopPropagation()}>
            <div className="cb-between">
              <h2 style={{ margin: 0, fontSize: 18 }}>Import Official EC-Council Module 02 TOC</h2>
              <button type="button" className="cb-btn cb-btn-sm" onClick={() => setShowImportModal(false)}>
                Close
              </button>
            </div>
            <p className="cb-muted" style={{ margin: 0 }}>
              Paste your authorized Official EC-Council CEH v13 Module 02 Table of Contents as indented lines/Markdown bullets or structured JSON. Topics are stored verbatim in local IndexedDB without renaming, merging, or reordering.
            </p>
            <textarea
              className="cb-textarea cb-mono"
              rows={9}
              placeholder={`Example indented TOC format (paste official headings verbatim):\n- Footprinting Concepts\n  - What is Footprinting?\n  - Objectives of Footprinting\n- Footprinting through Search Engines\n  - ...`}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
            />
            {importError && (
              <div className="cb-card-alert" style={{ fontSize: 12.5 }}>
                {importError}
              </div>
            )}
            <div className="cb-between">
              {state.officialSyllabus.status === 'imported' ? (
                <button
                  type="button"
                  className="cb-btn cb-btn-danger cb-btn-sm"
                  onClick={() => {
                    clearOfficialSyllabus();
                    setShowImportModal(false);
                  }}
                >
                  Clear Imported Official TOC
                </button>
              ) : (
                <span className="cb-muted">Preserves exact source order &amp; terminology</span>
              )}
              <div className="cb-row">
                <button type="button" className="cb-btn" onClick={() => setShowImportModal(false)}>
                  Cancel
                </button>
                <button type="button" className="cb-btn cb-btn-primary" onClick={handleImportSubmit}>
                  <Upload size={14} /> Import Verbatim
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
