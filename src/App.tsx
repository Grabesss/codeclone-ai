import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  FileCode2,
  GitCompare,
  Layers,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { INNOVATION_MODULES, ModuleId, PRODUCT_PRESETS } from './engine/presets';
import { BlueprintResult, generateBlueprint } from './engine/blueprintEngine';

type TabId = 'architecture' | 'files' | 'comparison' | 'audit';

export default function App() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(PRODUCT_PRESETS[0].id);
  const [ideaInput, setIdeaInput] = useState<string>(PRODUCT_PRESETS[0].summary);
  const [modules, setModules] = useState<ModuleId[]>([
    'kvkk',
    'iyzico_tl',
    'wcag_tr',
    'ci_test_gate',
  ]);
  const [error, setError] = useState<string | null>(null);
  const [blueprint, setBlueprint] = useState<BlueprintResult>(() => {
    const initial = generateBlueprint(
      PRODUCT_PRESETS[0].summary,
      ['kvkk', 'iyzico_tl', 'wcag_tr', 'ci_test_gate'],
      PRODUCT_PRESETS[0].id
    );
    return initial.ok ? initial.blueprint : (null as unknown as BlueprintResult);
  });
  const [activeTab, setActiveTab] = useState<TabId>('architecture');
  const [activeFilePath, setActiveFilePath] = useState<string>('README.md');
  const [copied, setCopied] = useState(false);

  const activeFile = useMemo(() => {
    return (
      blueprint.files.find((f) => f.path === activeFilePath) ?? blueprint.files[0]
    );
  }, [blueprint, activeFilePath]);

  function toggleModule(id: ModuleId) {
    setModules((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  }

  function handlePresetSelect(presetId: string) {
    const preset = PRODUCT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setSelectedPresetId(presetId);
    setIdeaInput(preset.summary);
    setError(null);
  }

  function handleGenerate() {
    const presetMatch = PRODUCT_PRESETS.find((p) => p.summary === ideaInput.trim())?.id;
    const res = generateBlueprint(ideaInput, modules, presetMatch);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setError(null);
    setBlueprint(res.blueprint);
    setActiveFilePath(res.blueprint.files[0].path);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
  }

  function handleDownloadJson() {
    const blob = new Blob([JSON.stringify(blueprint, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${blueprint.slug}-blueprint.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="studio-shell">
      <header className="studio-header">
        <div className="brand">
          <span className="brand-icon">
            <Code2 size={17} color="#fff" />
          </span>
          <div>
            <strong>CodeClone AI</strong>
            <span className="brand-sub">YZM301 Ödev 3 · 2026 YC RFS & Yerelleştirme Stüdyosu</span>
          </div>
        </div>
        <div className="header-badges">
          <span className="score-pill" data-testid="audit-score-pill">
            Kalite Skoru: <strong>{blueprint.auditScore}/100</strong>
          </span>
          <button
            type="button"
            className="btn-outline"
            onClick={handleDownloadJson}
            data-testid="download-json-btn"
          >
            <Download size={14} />
            <span>JSON İndir</span>
          </button>
        </div>
      </header>

      <main className="studio-grid">
        {/* Left control column */}
        <aside className="control-panel">
          <section className="panel-card">
            <h2>1. 2026 YC / HN Şablonları</h2>
            <div className="preset-grid">
              {PRODUCT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`preset-${preset.id}`}
                  className={`preset-btn ${selectedPresetId === preset.id ? 'active' : ''}`}
                  onClick={() => handlePresetSelect(preset.id)}
                >
                  <strong>{preset.name}</strong>
                  <span>{preset.category}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="panel-card">
            <h2>2. Ürün Tanımı veya Fikir</h2>
            <textarea
              data-testid="idea-input"
              value={ideaInput}
              onChange={(e) => {
                setIdeaInput(e.target.value);
                setSelectedPresetId('');
              }}
              placeholder="Örn: KOBİ'ler için KVKK uyumlu yapay zekâ fatura takip uygulaması"
              rows={3}
            />
          </section>

          <section className="panel-card">
            <h2>3. Yerelleştirme & Yenilik Modülleri</h2>
            <div className="module-list">
              {INNOVATION_MODULES.map((mod) => {
                const active = modules.includes(mod.id);
                return (
                  <button
                    key={mod.id}
                    type="button"
                    data-testid={`module-${mod.id}`}
                    className={`module-item ${active ? 'active' : ''}`}
                    onClick={() => toggleModule(mod.id)}
                  >
                    <span className="mod-check">{active && <Check size={12} />}</span>
                    <div className="mod-copy">
                      <strong>
                        {mod.label} <span className="mod-pts">+{mod.bonusPoints}p</span>
                      </strong>
                      <p>{mod.shortDesc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {error && (
            <div className="error-box" data-testid="error-box">
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            className="btn-generate"
            data-testid="generate-btn"
            onClick={handleGenerate}
          >
            <Sparkles size={16} />
            <span>Mimari & Klon Üret</span>
          </button>
        </aside>

        {/* Right output workspace */}
        <section className="output-panel">
          <div className="summary-strip">
            <div>
              <span className="tiny-label">{blueprint.category}</span>
              <h1 data-testid="blueprint-title">{blueprint.projectName}</h1>
              <p>{blueprint.summary}</p>
            </div>
            <div className="strip-stats">
              <div className="stat-box">
                <span>Değerlendirme Bandı</span>
                <strong className={blueprint.auditScore >= 86 ? 'good' : 'warn'}>
                  {blueprint.gradeBand}
                </strong>
              </div>
              <div className="stat-box">
                <span>Tahmini Tasarruf</span>
                <strong>{blueprint.hoursSaved} saat</strong>
              </div>
            </div>
          </div>

          <nav className="tab-bar" role="tablist">
            <button
              type="button"
              role="tab"
              data-testid="tab-architecture"
              className={activeTab === 'architecture' ? 'active' : ''}
              onClick={() => setActiveTab('architecture')}
            >
              <Layers size={14} /> Mimari & API
            </button>
            <button
              type="button"
              role="tab"
              data-testid="tab-files"
              className={activeTab === 'files' ? 'active' : ''}
              onClick={() => setActiveTab('files')}
            >
              <FileCode2 size={14} /> Üretilen Kodlar ({blueprint.files.length})
            </button>
            <button
              type="button"
              role="tab"
              data-testid="tab-comparison"
              className={activeTab === 'comparison' ? 'active' : ''}
              onClick={() => setActiveTab('comparison')}
            >
              <GitCompare size={14} /> Klon vs. Yenilik
            </button>
            <button
              type="button"
              role="tab"
              data-testid="tab-audit"
              className={activeTab === 'audit' ? 'active' : ''}
              onClick={() => setActiveTab('audit')}
            >
              <ShieldCheck size={14} /> Kalite Kapısı ({blueprint.auditScore})
            </button>
          </nav>

          <div className="tab-content">
            {activeTab === 'architecture' && (
              <div className="arch-view" data-testid="view-architecture">
                <div className="stack-grid">
                  <div className="stack-card">
                    <span>Frontend</span>
                    <strong>{blueprint.architecture.frontend}</strong>
                  </div>
                  <div className="stack-card">
                    <span>Backend / API</span>
                    <strong>{blueprint.architecture.backend}</strong>
                  </div>
                  <div className="stack-card">
                    <span>Veritabanı</span>
                    <strong>{blueprint.architecture.database}</strong>
                  </div>
                  <div className="stack-card">
                    <span>Kimlik & Güvenlik</span>
                    <strong>{blueprint.architecture.auth}</strong>
                  </div>
                </div>

                <div className="two-col">
                  <div className="detail-card">
                    <h3>Veritabanı Tabloları</h3>
                    {blueprint.architecture.tables.map((t) => (
                      <div key={t.name} className="table-row">
                        <strong>{t.name}</strong>
                        <div className="col-chips">
                          {t.columns.map((c) => (
                            <span key={c}>{c}</span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="detail-card">
                    <h3>REST API Uç Noktaları</h3>
                    {blueprint.architecture.endpoints.map((ep) => (
                      <div key={ep.path} className="endpoint-row">
                        <span className={`method method-${ep.method}`}>{ep.method}</span>
                        <div>
                          <code>{ep.path}</code>
                          <p>{ep.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'files' && (
              <div className="files-view" data-testid="view-files">
                <div className="file-tree">
                  {blueprint.files.map((f) => (
                    <button
                      key={f.path}
                      type="button"
                      data-testid={`file-${f.path}`}
                      className={`file-btn ${activeFile.path === f.path ? 'active' : ''}`}
                      onClick={() => setActiveFilePath(f.path)}
                    >
                      <FileCode2 size={13} />
                      <span>{f.path}</span>
                    </button>
                  ))}
                </div>
                <div className="code-pane">
                  <div className="code-head">
                    <code>{activeFile.path}</code>
                    <button type="button" className="btn-copy" onClick={handleCopy}>
                      {copied ? <Check size={13} /> : <Copy size={13} />}
                      <span>{copied ? 'Kopyalandı' : 'Kopyala'}</span>
                    </button>
                  </div>
                  <pre>
                    <code>{activeFile.content}</code>
                  </pre>
                </div>
              </div>
            )}

            {activeTab === 'comparison' && (
              <div className="comp-view" data-testid="view-comparison">
                <table className="comp-table">
                  <thead>
                    <tr>
                      <th>Boyut</th>
                      <th>Ham Klon (max 85p)</th>
                      <th>Yerelleştirilmiş Yenilik (100+p)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {blueprint.comparison.map((row) => (
                      <tr key={row.dimension}>
                        <td><strong>{row.dimension}</strong></td>
                        <td className="muted">{row.rawClone}</td>
                        <td className="highlight">{row.localizedProduct}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'audit' && (
              <div className="audit-view" data-testid="view-audit">
                {blueprint.auditChecks.map((chk) => (
                  <div key={chk.id} className={`audit-row ${chk.passed ? 'pass' : 'fail'}`}>
                    {chk.passed ? (
                      <CheckCircle2 size={17} color="#10b981" />
                    ) : (
                      <XCircle size={17} color="#f59e0b" />
                    )}
                    <div>
                      <strong>{chk.label}</strong>
                      <p>{chk.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
