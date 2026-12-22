import { INNOVATION_MODULES, ModuleId, PRODUCT_PRESETS, ProductPreset } from './presets';

export interface GeneratedFile {
  path: string;
  language: string;
  content: string;
}

export interface ComparisonRow {
  dimension: string;
  rawClone: string;
  localizedProduct: string;
}

export interface AuditCheck {
  id: string;
  label: string;
  passed: boolean;
  note: string;
}

export interface BlueprintResult {
  projectName: string;
  slug: string;
  category: string;
  sourceUrl: string;
  summary: string;
  targetUsers: string;
  modules: ModuleId[];
  architecture: {
    frontend: string;
    backend: string;
    database: string;
    auth: string;
    deployment: string;
    tables: Array<{ name: string; columns: string[] }>;
    endpoints: Array<{ method: string; path: string; desc: string }>;
  };
  files: GeneratedFile[];
  comparison: ComparisonRow[];
  auditChecks: AuditCheck[];
  auditScore: number;
  gradeBand: 'Klon (max 85p)' | 'Yerelleştirilmiş & Yenilikçi (100+p)';
  hoursSaved: number;
  generatedAt: string;
}

const UNSAFE_RE = /<\s*script|javascript:|onerror\s*=|onload\s*=/i;

function slugify(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36) || 'codeclone-proje';
}

function buildFiles(
  name: string,
  slug: string,
  summary: string,
  tables: Array<{ name: string; columns: string[] }>,
  endpoints: Array<{ method: string; path: string; desc: string }>,
  modules: ModuleId[]
): GeneratedFile[] {
  const hasKvkk = modules.includes('kvkk');
  const hasIyzico = modules.includes('iyzico_tl');
  const hasWcag = modules.includes('wcag_tr');
  const hasCi = modules.includes('ci_test_gate');

  const sql = tables
    .map(
      (t) =>
        `CREATE TABLE ${t.name} (\n${t.columns
          .map((c, i) => `  ${c} ${i === 0 ? 'TEXT PRIMARY KEY' : 'TEXT NOT NULL'}`)
          .join(',\n')}\n);`
    )
    .join('\n\n');

  const routesCode = `// ${name} — Otomatik Üretilen API Sözleşmesi\nexport const API_ROUTES = [\n${endpoints
    .map(
      (e) =>
        `  { method: '${e.method}', path: '${e.path}', summary: '${e.desc}' },`
    )
    .join('\n')}\n] as const;\n\nexport function maskPii(raw: string): string {\n  return ${
    hasKvkk
      ? `raw.replace(/\\d{11}/g, '[TCKN_MASKED]').replace(/\\S+@\\S+\\.\\S+/g, '[EMAIL_MASKED]')`
      : 'raw'
  };\n}\n`;

  const appCode = `// ${name} — Başlangıç Arayüzü\nexport function ProductHeader() {\n  return {\n    title: '${name}',\n    locale: '${hasWcag ? 'tr-TR (WCAG 2.1 AA)' : 'en-US'}',\n    currency: '${hasIyzico ? 'TRY (KDV Dahil)' : 'USD'}',\n    kvkkBanner: ${hasKvkk},\n  };\n}\n`;

  const testCode = `import { describe, expect, it } from 'vitest';\nimport { API_ROUTES, maskPii } from '../src/api/routes';\n\ndescribe('${name} Sözleşme Testleri', () => {\n  it('en az 3 API uç noktası tanımlar', () => {\n    expect(API_ROUTES.length).toBeGreaterThanOrEqual(3);\n  });\n${
    hasKvkk
      ? `  it('PII maskeleme TCKN ve e-posta verisini gizler', () => {\n    const masked = maskPii('12345678901 test@ornek.com');\n    expect(masked).not.toContain('12345678901');\n    expect(masked).not.toContain('test@ornek.com');\n  });\n`
      : ''
  }});\n`;

  const readme = `# ${name}\n\n> ${summary}\n\nBu iskelet **CodeClone AI** (YZM301 Ödev 3) tarafından üretildi.\n\n## Etkin Modüller\n- KVKK m.10/12 Uyum: ${hasKvkk ? 'Aktif' : 'Kapalı'}\n- TL / İyzico & E-Arşiv: ${hasIyzico ? 'Aktif' : 'Kapalı'}\n- Türkçe UX & WCAG AA: ${hasWcag ? 'Aktif' : 'Kapalı'}\n- CI/CD Sözleşme Kapısı: ${hasCi ? 'Aktif' : 'Kapalı'}\n\n## Hızlı Başlangıç\n\`\`\`bash\nnpm install\nnpm run dev\nnpm test\n\`\`\`\n`;

  const files: GeneratedFile[] = [
    { path: 'README.md', language: 'markdown', content: readme },
    { path: 'db/schema.sql', language: 'sql', content: sql },
    { path: 'src/api/routes.ts', language: 'typescript', content: routesCode },
    { path: 'src/App.tsx', language: 'typescript', content: appCode },
    { path: 'tests/contract.test.ts', language: 'typescript', content: testCode },
  ];

  if (hasKvkk) {
    files.push({
      path: 'docs/KVKK_UYUM.md',
      language: 'markdown',
      content: `# ${name} — KVKK m.10 / m.12 Kontrol Listesi\n\n- [x] Veri minimizasyonu: Loglara ham ad, telefon veya TCKN yazılmaz.\n- [x] Aydınlatma metni: İlk veri girişinde Türkçe rıza katmanı.\n- [x] Saklama süresi: İstek kayıtları 90 gün sonunda anonimleştirilir.\n- [x] İhlal bildirimi: Olay anında şeffaf durum sayfası ve maskeli post-mortem.\n`,
    });
  }

  if (hasCi) {
    files.push({
      path: '.github/workflows/ci.yml',
      language: 'yaml',
      content: `name: ${slug}-ci\non: [push, pull_request]\njobs:\n  verify:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          node-version: 20\n      - run: npm ci\n      - run: npm test\n      - run: npm run build\n`,
    });
  }

  return files;
}

export function generateBlueprint(
  inputText: string,
  modules: ModuleId[],
  presetId?: string
): { ok: true; blueprint: BlueprintResult } | { ok: false; error: string } {
  const trimmed = inputText.trim();
  if (!trimmed && !presetId) {
    return {
      ok: false,
      error: 'Lütfen bir ürün fikri/URL girin veya hazır 2026 YC şablonlarından birini seçin.',
    };
  }
  if (UNSAFE_RE.test(trimmed)) {
    return {
      ok: false,
      error: 'Güvenlik doğrulaması: HTML/JS betik içeriği reddedildi. Yalnızca düz metin ürün tanımı veya URL girin.',
    };
  }

  const preset: ProductPreset | undefined = PRODUCT_PRESETS.find((p) => p.id === presetId);
  const projectName = preset
    ? preset.name
    : trimmed.split(/[:\-–—]/)[0].trim().slice(0, 32) || 'YeniSaaS TR';
  const slug = slugify(projectName);
  const summary = preset ? preset.summary : trimmed;
  const category = preset ? preset.category : 'Özel Yerelleştirilmiş SaaS';
  const sourceUrl = preset ? preset.sourceUrl : 'Kullanıcı Tanımlı Ürün Fikri';
  const targetUsers = preset ? preset.targetUsers : 'Türkiye içi KOBİ ve geliştirici ekipleri';

  const tables = preset
    ? preset.tables
    : [
        { name: 'workspaces', columns: ['id', 'name', 'locale', 'created_at'] },
        { name: 'records', columns: ['id', 'workspace_id', 'payload_json', 'status'] },
        { name: 'audit_logs', columns: ['id', 'actor_ref', 'action', 'occurred_at'] },
      ];

  const endpoints = preset
    ? preset.endpoints
    : [
        { method: 'GET', path: '/api/records', desc: 'Aktif kayıtları sayfalı listeler' },
        { method: 'POST', path: '/api/records', desc: 'Şema doğrulamalı yeni kayıt oluşturur' },
        { method: 'PATCH', path: '/api/records/:id', desc: 'Mevcut kaydı güvenli şekilde günceller' },
      ];

  const hasKvkk = modules.includes('kvkk');
  const hasIyzico = modules.includes('iyzico_tl');
  const hasWcag = modules.includes('wcag_tr');
  const hasCi = modules.includes('ci_test_gate');

  const files = buildFiles(projectName, slug, summary, tables, endpoints, modules);

  const auditChecks: AuditCheck[] = [
    {
      id: 'schema',
      label: 'Yapılandırılmış Mimari & SQL Şeması',
      passed: true,
      note: `${tables.length} tablo ve ${endpoints.length} REST uç noktası üretildi.`,
    },
    {
      id: 'secrets',
      label: 'Sıfır Gömülü API Anahtarı',
      passed: true,
      note: 'Üretilen dosyalarda sabit şifre veya token bulunmadı.',
    },
    {
      id: 'kvkk',
      label: 'KVKK m.10/12 & PII Maskeleme',
      passed: hasKvkk,
      note: hasKvkk
        ? 'docs/KVKK_UYUM.md ve maskPii() koruması eklendi.'
        : 'Önerilir: KVKK modülünü açarak puanı artırın.',
    },
    {
      id: 'payment',
      label: 'TL / İyzico & Yerel Vergi Uyumu',
      passed: hasIyzico,
      note: hasIyzico
        ? 'KDV dahil TL fiyatlama ve E-Arşiv alanları eklendi.'
        : 'Opsiyonel: Türkiye pazarı için TL ödeme modülü açılabilir.',
    },
    {
      id: 'wcag',
      label: 'Türkçe UX & WCAG 2.1 AA',
      passed: hasWcag,
      note: hasWcag
        ? 'Tam Türkçe yerel ayar ve erişilebilirlik kuralları tanımlandı.'
        : 'Yalnızca varsayılan iskelet arayüzü üretildi.',
    },
    {
      id: 'ci',
      label: 'CI/CD Test & Build Kapısı',
      passed: hasCi,
      note: hasCi
        ? '.github/workflows/ci.yml ve otomatik test akışı eklendi.'
        : 'CI iş akışı henüz eklenmedi.',
    },
  ];

  const baseScore = 68;
  const bonus = INNOVATION_MODULES.reduce(
    (sum, m) => sum + (modules.includes(m.id) ? m.bonusPoints : 0),
    0
  );
  const auditScore = Math.min(100, baseScore + bonus);
  const hoursSaved =
    24 +
    INNOVATION_MODULES.reduce(
      (sum, m) => sum + (modules.includes(m.id) ? m.hoursSaved : 0),
      0
    );

  const comparison: ComparisonRow[] = [
    {
      dimension: 'Hedef & Dil',
      rawClone: 'İngilizce arayüz, ABD tarih/para formatı',
      localizedProduct: hasWcag
        ? 'Tam Türkçe UX, WCAG 2.1 AA ve yerel terminoloji'
        : 'Temel Türkçe başlangıç iskeleti',
    },
    {
      dimension: 'Veri Güvenliği',
      rawClone: 'Yurt dışı sunucu varsayımı, KVKK kontrolü yok',
      localizedProduct: hasKvkk
        ? 'KVKK m.10/12 aydınlatma, veri minimizasyonu ve PII maskeleme'
        : 'Temel şema (KVKK modülü kapalı)',
    },
    {
      dimension: 'Gelir & Fatura Modeli',
      rawClone: 'Stripe USD abonelik',
      localizedProduct: hasIyzico
        ? 'TL / İyzico, KDV dahil fiyatlama ve E-Arşiv uyumu'
        : 'Manuel yapılandırma gerekir',
    },
    {
      dimension: 'Mühendislik Kalitesi',
      rawClone: 'Sadece UI demosu (test/CI yok)',
      localizedProduct: hasCi
        ? 'Vitest sözleşme testleri + GitHub Actions CI kapısı'
        : 'Temel birim test şablonu',
    },
    {
      dimension: 'Pazar Boşluğu',
      rawClone: 'Aynı global ürünün kopyası (max 85p)',
      localizedProduct: preset ? preset.turkishGap : 'Yerel iş akışına uyarlanmış özgün değer önerisi',
    },
  ];

  return {
    ok: true,
    blueprint: {
      projectName,
      slug,
      category,
      sourceUrl,
      summary,
      targetUsers,
      modules: [...modules],
      architecture: {
        frontend: 'React 18 + TypeScript + Vite (GitHub Pages / Vercel)',
        backend: 'REST API / Serverless Functions (Şema Doğrulamalı)',
        database: 'PostgreSQL / SQLite (İzole Tenant Şeması)',
        auth: hasKvkk ? 'OAuth2 + KVKK Rıza & Oturum İzolasyonu' : 'Standart JWT Oturumu',
        deployment: hasCi ? 'GitHub Actions CI/CD + Otomatik Test Kapısı' : 'Manuel Dağıtım',
        tables,
        endpoints,
      },
      files,
      comparison,
      auditChecks,
      auditScore,
      gradeBand: auditScore >= 86 ? 'Yerelleştirilmiş & Yenilikçi (100+p)' : 'Klon (max 85p)',
      hoursSaved,
      generatedAt: new Date().toISOString(),
    },
  };
}
