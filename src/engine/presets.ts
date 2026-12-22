export type ModuleId = 'kvkk' | 'iyzico_tl' | 'wcag_tr' | 'ci_test_gate';

export interface InnovationModule {
  id: ModuleId;
  label: string;
  shortDesc: string;
  bonusPoints: number;
  hoursSaved: number;
}

export interface ProductPreset {
  id: string;
  name: string;
  category: string;
  sourceUrl: string;
  summary: string;
  targetUsers: string;
  tables: Array<{ name: string; columns: string[] }>;
  endpoints: Array<{ method: 'GET' | 'POST' | 'PATCH' | 'DELETE'; path: string; desc: string }>;
  coreFeatures: string[];
  turkishGap: string;
}

export const INNOVATION_MODULES: InnovationModule[] = [
  {
    id: 'kvkk',
    label: 'KVKK m.10/12 Uyum Paketi',
    shortDesc: 'Aydınlatma metni, veri minimizasyonu, PII maskeli loglama ve silme akışı',
    bonusPoints: 10,
    hoursSaved: 18,
  },
  {
    id: 'iyzico_tl',
    label: 'TL & İyzico / E-Arşiv',
    shortDesc: 'KDV dahil TL fiyatlama, taksit simülasyonu ve GİB uyumlu fatura şeması',
    bonusPoints: 8,
    hoursSaved: 14,
  },
  {
    id: 'wcag_tr',
    label: 'Türkçe UX & WCAG 2.1 AA',
    shortDesc: 'Tam Türkçe tarih/sayı yerelleştirmesi, klavye erişimi ve yüksek kontrast',
    bonusPoints: 6,
    hoursSaved: 10,
  },
  {
    id: 'ci_test_gate',
    label: 'CI/CD Sözleşme & Test Kapısı',
    shortDesc: 'GitHub Actions, otomatik sözleşme testi ve sıfır gizli anahtar taraması',
    bonusPoints: 8,
    hoursSaved: 12,
  },
];

export const PRODUCT_PRESETS: ProductPreset[] = [
  {
    id: 'randevu-akisi',
    name: 'RandevuAkışı',
    category: 'Sağlık & Hizmet SaaS',
    sourceUrl: 'https://www.ycombinator.com/rfs (AI Scheduling)',
    summary: 'Klinikler ve danışmanlık ofisleri için akıllı randevu, bekleme listesi ve hatırlatma otomasyonu.',
    targetUsers: 'Özel klinikler, diş hekimleri, psikologlar',
    tables: [
      { name: 'clinics', columns: ['id', 'name', 'city', 'tax_id', 'timezone'] },
      { name: 'appointments', columns: ['id', 'clinic_id', 'slot_at', 'status', 'channel'] },
      { name: 'consent_logs', columns: ['id', 'subject_ref', 'purpose', 'approved_at'] },
    ],
    endpoints: [
      { method: 'GET', path: '/api/slots?date=YYYY-MM-DD', desc: 'Müsait randevu dilimlerini getirir' },
      { method: 'POST', path: '/api/appointments', desc: 'Idempotency key ile çakışmasız randevu açar' },
      { method: 'PATCH', path: '/api/appointments/:id/cancel', desc: 'Randevuyu iptal edip bekleme listesine devreder' },
    ],
    coreFeatures: ['Çakışmasız slot motoru', 'SMS/WhatsApp hatırlatma şablonu', 'Bekleme listesi otomatik dolum'],
    turkishGap: 'Yabancı klonlar KVKK açık rıza kaydı ve Türkçe tatil takvimi içermiyor.',
  },
  {
    id: 'stok-nabiz',
    name: 'StokNabız',
    category: 'KOBİ E-Ticaret',
    sourceUrl: 'https://news.ycombinator.com (Inventory Copilots)',
    summary: 'Çok kanallı (Trendyol, Hepsiburada, Shopify) stok senkronizasyonu ve dinamik kâr uyarısı.',
    targetUsers: 'Yerli e-ticaret satıcıları ve butik üreticiler',
    tables: [
      { name: 'products', columns: ['id', 'sku', 'title', 'cost_try', 'vat_rate'] },
      { name: 'channel_stocks', columns: ['id', 'product_id', 'channel', 'qty', 'synced_at'] },
      { name: 'price_alerts', columns: ['id', 'product_id', 'margin_pct', 'triggered_at'] },
    ],
    endpoints: [
      { method: 'GET', path: '/api/inventory/low-stock', desc: 'Kritik eşiğin altındaki SKU listesini döndürür' },
      { method: 'POST', path: '/api/sync/webhook', desc: 'Pazaryeri siparişlerini tekilleştirip stoktan düşer' },
      { method: 'PATCH', path: '/api/products/:sku/margin', desc: 'Minimum KDV dahil kâr marjını günceller' },
    ],
    coreFeatures: ['Anlık stok kilidi', 'Komisyon + KDV kâr hesabı', 'Kritik stok uyarısı'],
    turkishGap: 'Pazaryeri komisyon oranları ve %10/%20 KDV katmanları yabancı araçlarda desteklenmiyor.',
  },
  {
    id: 'fatura-oto',
    name: 'FaturaOto',
    category: 'FinTech & Muhasebe',
    sourceUrl: 'https://www.ycombinator.com/rfs (AI Backoffice)',
    summary: 'E-Arşiv / E-Fatura taslak üretimi, PDF OCR ayrıştırma ve geciken tahsilat takibi.',
    targetUsers: 'Freelancer geliştiriciler, ajanslar, KOBİ muhasebe ekipleri',
    tables: [
      { name: 'invoices', columns: ['id', 'invoice_no', 'customer_vkn', 'subtotal_try', 'vat_try', 'status'] },
      { name: 'line_items', columns: ['id', 'invoice_id', 'description', 'qty', 'unit_price_try'] },
      { name: 'reminders', columns: ['id', 'invoice_id', 'scheduled_for', 'channel', 'sent'] },
    ],
    endpoints: [
      { method: 'POST', path: '/api/invoices/draft', desc: 'Kalemlerden KDV hesaplı taslak fatura üretir' },
      { method: 'GET', path: '/api/invoices/overdue', desc: 'Vadesi geçen faturaları yaşlandırmayla listeler' },
      { method: 'POST', path: '/api/invoices/:id/remind', desc: 'Türkçe tahsilat hatırlatma e-postası kuyruklar' },
    ],
    coreFeatures: ['VKN/TCKN doğrulama', 'Otomatik tevkifat/KDV hesabı', 'Vade yaşlandırma panosu'],
    turkishGap: 'GİB E-Arşiv alanları, stopaj/tevkifat oranları ve Türkçe IBAN kontrolleri yerelleştirme gerektirir.',
  },
  {
    id: 'destek-kalkani',
    name: 'DestekKalkanı',
    category: 'AI Müşteri Operasyonu',
    sourceUrl: 'https://www.ycombinator.com/rfs (Support Agents)',
    summary: 'Katalog dışı uydurma yapmadan yalnızca onaylı bilgi tabanından yanıt öneren destek masası.',
    targetUsers: 'SaaS destek ekipleri, eğitim platformları',
    tables: [
      { name: 'tickets', columns: ['id', 'subject', 'severity', 'state', 'correlation_id'] },
      { name: 'kb_articles', columns: ['id', 'title', 'category', 'content_md', 'verified_at'] },
      { name: 'eval_runs', columns: ['id', 'ticket_id', 'grounded', 'latency_ms', 'fallback_used'] },
    ],
    endpoints: [
      { method: 'POST', path: '/api/tickets/triage', desc: 'Öncelik ve kategori atamasını JSON şemasıyla yapar' },
      { method: 'GET', path: '/api/kb/search?q=', desc: 'Onaylı makalelerden alıntılı kanıt döndürür' },
      { method: 'POST', path: '/api/eval/run', desc: 'Halüsinasyon ve prompt injection oranını ölçer' },
    ],
    coreFeatures: ['Alıntısız iddia reddi', 'Prompt injection kalkanı', 'İnsan onaylı yanıt kuyruğu'],
    turkishGap: 'Türkçe eklemeli arama ve yerel tüketici mevzuatı yanıt şablonları fark yaratır.',
  },
  {
    id: 'mikro-crm',
    name: 'MikroCRM TR',
    category: 'B2B Satış',
    sourceUrl: 'https://news.ycombinator.com (Vertical CRM)',
    summary: 'Küçük yazılım ajansları için teklif, görüşme notu ve aşama takibini tek ekrana indiren CRM.',
    targetUsers: 'B2B yazılım evleri, danışmanlık ekipleri',
    tables: [
      { name: 'leads', columns: ['id', 'company', 'stage', 'deal_value_try', 'owner'] },
      { name: 'activities', columns: ['id', 'lead_id', 'kind', 'summary', 'occurred_at'] },
      { name: 'proposals', columns: ['id', 'lead_id', 'version', 'total_try', 'accepted_at'] },
    ],
    endpoints: [
      { method: 'GET', path: '/api/pipeline', desc: 'Aşama bazlı satış hunisi özetini getirir' },
      { method: 'POST', path: '/api/leads', desc: 'Yeni müşteri adayı kaydı oluşturur' },
      { method: 'PATCH', path: '/api/leads/:id/stage', desc: 'Fırsat aşamasını günceller' },
    ],
    coreFeatures: ['Kanban satış hunisi', 'Teklif sürümleme', 'Hızlı Türkçe görüşme özeti'],
    turkishGap: 'TL kur sabitleme notları, KDV hariç/dahil teklif ve İYS ticari ileti izin takibi eksiktir.',
  },
  {
    id: 'api-gozcu',
    name: 'ApiGözcü',
    category: 'DevTools & Gözlemlenebilirlik',
    sourceUrl: 'https://news.ycombinator.com (Uptime & Incident)',
    summary: 'Hafif p95 gecikme takibi, şema sapma (schema drift) uyarısı ve Türkçe olay sayfası üreteci.',
    targetUsers: 'Üniversite proje ekipleri, startup backend geliştiricileri',
    tables: [
      { name: 'monitors', columns: ['id', 'name', 'url', 'interval_sec', 'expected_status'] },
      { name: 'checks', columns: ['id', 'monitor_id', 'status_code', 'latency_ms', 'checked_at'] },
      { name: 'incidents', columns: ['id', 'monitor_id', 'severity', 'started_at', 'resolved_at'] },
    ],
    endpoints: [
      { method: 'GET', path: '/api/monitors/status', desc: 'Tüm uç noktaların anlık sağlık özetini verir' },
      { method: 'POST', path: '/api/monitors', desc: 'Yeni HTTP izleme kuralı tanımlar' },
      { method: 'POST', path: '/api/incidents/:id/resolve', desc: 'Olayı kapatıp MTTR süresini hesaplar' },
    ],
    coreFeatures: ['p95 gecikme eşiği', 'Otomatik şema sapma kontrolü', 'Türkçe durum sayfası'],
    turkishGap: 'Ekip içi Telegram/WhatsApp bildirim şablonları ve KVKK maskeli hata özetleri öne çıkar.',
  },
];
