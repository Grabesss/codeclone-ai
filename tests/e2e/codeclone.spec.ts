import { expect, test } from '@playwright/test';

test.describe('CodeClone AI E2E', () => {
  test('şablon seçimi, modül toggle, kod üretimi, 4 sekme ve güvenlik kontrolü', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(page.getByTestId('blueprint-title')).toContainText('RandevuAkışı');
    await expect(page.getByTestId('audit-score-pill')).toContainText('100/100');

    // Farklı şablon seç ve üret
    await page.getByTestId('preset-fatura-oto').click();
    await page.getByTestId('generate-btn').click();
    await expect(page.getByTestId('blueprint-title')).toContainText('FaturaOto');

    // Modül kapat -> skor düşmeli
    await page.getByTestId('module-kvkk').click();
    await page.getByTestId('generate-btn').click();
    await expect(page.getByTestId('audit-score-pill')).toContainText('90/100');

    // Sekme geçişleri
    await page.getByTestId('tab-files').click();
    await expect(page.getByTestId('view-files')).toBeVisible();
    await page.getByTestId('file-db/schema.sql').click();
    await expect(page.getByTestId('view-files')).toContainText('CREATE TABLE invoices');

    await page.getByTestId('tab-comparison').click();
    await expect(page.getByTestId('view-comparison')).toContainText('GİB E-Arşiv');

    await page.getByTestId('tab-audit').click();
    await expect(page.getByTestId('view-audit')).toContainText('KVKK');

    // XSS girişi güvenli şekilde engellenmeli
    await page.getByTestId('idea-input').fill('<script>alert(1)</script>');
    await page.getByTestId('generate-btn').click();
    await expect(page.getByTestId('error-box')).toBeVisible();
  });
});
