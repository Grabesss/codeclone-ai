import { describe, expect, it } from 'vitest';
import { PRODUCT_PRESETS } from '../src/engine/presets';
import { generateBlueprint } from '../src/engine/blueprintEngine';

describe('CodeClone AI — Blueprint Engine', () => {
  it('6 hazır 2026 YC şablonunun tamamını üretir', () => {
    expect(PRODUCT_PRESETS).toHaveLength(6);
    for (const preset of PRODUCT_PRESETS) {
      const res = generateBlueprint(
        preset.summary,
        ['kvkk', 'iyzico_tl', 'wcag_tr', 'ci_test_gate'],
        preset.id
      );
      expect(res.ok).toBe(true);
      if (!res.ok) continue;
      expect(res.blueprint.projectName).toBe(preset.name);
      expect(res.blueprint.architecture.tables.length).toBeGreaterThanOrEqual(3);
      expect(res.blueprint.architecture.endpoints.length).toBeGreaterThanOrEqual(3);
      expect(res.blueprint.auditScore).toBe(100);
      expect(res.blueprint.gradeBand).toBe('Yerelleştirilmiş & Yenilikçi (100+p)');
    }
  });

  it('modüller kapalıyken klon bandında (<=85p) kalır', () => {
    const res = generateBlueprint('Basit bir CRM klonu', []);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.blueprint.auditScore).toBeLessThanOrEqual(85);
    expect(res.blueprint.gradeBand).toBe('Klon (max 85p)');
    expect(res.blueprint.files.some((f) => f.path === 'docs/KVKK_UYUM.md')).toBe(false);
  });

  it('KVKK modülü açıldığında docs/KVKK_UYUM.md dosyasını ve PII maskelemeyi ekler', () => {
    const res = generateBlueprint('Klinik randevu sistemi', ['kvkk']);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.blueprint.files.some((f) => f.path === 'docs/KVKK_UYUM.md')).toBe(true);
    const routesFile = res.blueprint.files.find((f) => f.path === 'src/api/routes.ts');
    expect(routesFile?.content).toContain('TCKN_MASKED');
  });

  it('CI modülü açıldığında .github/workflows/ci.yml dosyasını ekler', () => {
    const res = generateBlueprint('API izleme aracı', ['ci_test_gate']);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.blueprint.files.some((f) => f.path === '.github/workflows/ci.yml')).toBe(true);
  });

  it('boş girdiyi güvenli şekilde reddeder', () => {
    const res = generateBlueprint('   ', ['kvkk']);
    expect(res.ok).toBe(false);
  });

  it('XSS içeren girdiyi reddeder', () => {
    const res = generateBlueprint('<script>alert(1)</script>', ['kvkk']);
    expect(res.ok).toBe(false);
  });
});
