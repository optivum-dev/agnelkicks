const DEFAULT_FREE_SHIPPING_THRESHOLD = 600;
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
const COOKIE_CONSENT_NAME = 'ak_cookie_consent';

const CLEAN_DOC_SLUGS = {
  'polityka-prywatnosci': 'polityka-prywatnosci',
  'regulamin': 'regulamin',
  'rodo': 'rodo',
  'polityka-zwrotow': 'polityka-zwrotow'
};

const BANNER_THEMES = {
  dark: 'bg-[#0A0A0C] text-white',
  rose: 'bg-rose-600 text-white',
  emerald: 'bg-emerald-700 text-white'
};

const ORDER_STATUSES = [
  'Zamówiono',
  'W przygotowaniu',
  'Wysłane',
  'Dostarczone',
  'Anulowane'
];

let FREE_SHIPPING_THRESHOLD = DEFAULT_FREE_SHIPPING_THRESHOLD;
let CATEGORIES = [];
let PRODUCTS = [];
let CARRIERS = [];
let PROMO_CODES = [];
let BANNERS = [];
let ADMIN_EMAILS = [];
let REGISTERED_EMAILS = [];
let PROFILE_NAMES = {};

let adminUploadedImageDataUrl = '';
let pendingUnverifiedCredentials = null;
let draftAdminSizes = [];

let editingProductId = null;
let editingCategorySlug = null;
let editingPromoCode = null;
let editingCarrierId = null;
let editingBannerId = null;
let editingAdminEmail = null;
let isApplyingRemoteFirestore = false;

const state = {
  view: 'catalog',
  checkoutStep: 'cart',
  activeProductId: null,
  category: 'all',
  sort: 'newest',
  search: '',
  adminProductSearch: '',
  adminProductCategory: 'all',
  wishlistOnly: false,
  inStockOnly: false,
  discountedOnly: false,
  selectedSizes: {},
  cart: [],
  wishlist: [],
  orders: [],
  promoCode: null,
  cookieConsent: null,
  currentUser: null,
  adminTab: 'product'
};

function exposeDebugState() {
  window.FREE_SHIPPING_THRESHOLD = FREE_SHIPPING_THRESHOLD;
  window.CATEGORIES = CATEGORIES;
  window.PRODUCTS = PRODUCTS;
  window.CARRIERS = CARRIERS;
  window.PROMO_CODES = PROMO_CODES;
  window.BANNERS = BANNERS;
  window.ADMIN_EMAILS = ADMIN_EMAILS;
  window.REGISTERED_EMAILS = REGISTERED_EMAILS;
  window.PROFILE_NAMES = PROFILE_NAMES;
  window.state = state;
}

/* ==================== PRÓG DARMOWEJ DOSTAWY ==================== */

function getFreeShippingThreshold() {
  const val = Number(FREE_SHIPPING_THRESHOLD);
  return Number.isFinite(val) && val >= 0 ? Math.round(val) : DEFAULT_FREE_SHIPPING_THRESHOLD;
}

function renderFreeShippingSettingsUI() {
  const threshold = getFreeShippingThreshold();
  const inp =
    document.getElementById('adminFreeShippingThresholdInput') ||
    document.getElementById('freeShippingThresholdInput');
  const lbl = document.getElementById('currentFreeShippingThresholdLabel');
  if (inp && document.activeElement !== inp) {
    inp.value = String(threshold);
  }
  if (lbl) {
    lbl.textContent = formatPLN(threshold);
  }
}

async function handleAdminSaveFreeShippingThreshold(event) {
  event.preventDefault();
  if (!isCurrentUserAdmin()) {
    showToast('Brak uprawnień administratora');
    return;
  }
  const inp =
    document.getElementById('adminFreeShippingThresholdInput') ||
    document.getElementById('freeShippingThresholdInput');
  const rawVal = Number(inp?.value);
  if (!Number.isFinite(rawVal) || rawVal < 0) {
    showToast('Podaj prawidłową kwotę darmowej dostawy (0 lub więcej)');
    return;
  }

  const cleanThreshold = Math.round(rawVal);
  try {
    FREE_SHIPPING_THRESHOLD = cleanThreshold;
    if (window.angelFirebaseStore?.saveFreeShippingThreshold) {
      await window.angelFirebaseStore.saveFreeShippingThreshold(cleanThreshold);
    } else if (window.angelFirebaseStore?.saveShippingConfig) {
      await window.angelFirebaseStore.saveShippingConfig({ freeShippingThreshold: cleanThreshold });
    }
    refreshAllViewsFromState();
    showToast(`Zapisano próg darmowej dostawy: ${formatPLN(cleanThreshold)}`);
  } catch (err) {
    console.error('Błąd zapisu progu darmowej dostawy:', err);
    showToast('Błąd zapisu progu darmowej dostawy');
  }
}

/* ==================== PLIKI COOKIES WYŁĄCZNIE W PRZEGLĄDARCE ==================== */

function readBrowserCookie(name) {
  const prefix = `${encodeURIComponent(name)}=`;
  const parts = String(document.cookie || '').split(';');
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i].trim();
    if (part.indexOf(prefix) === 0) {
      return decodeURIComponent(part.substring(prefix.length));
    }
  }
  return null;
}

function writeBrowserCookie(name, value, days = 180) {
  const maxAge = Math.max(0, Math.floor(days * 86400));
  const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
  const basePath = getStoreBasePath() || '/';
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=${basePath}; SameSite=Lax${secureFlag}`;
}

function loadBrowserCookieConsent() {
  const val = readBrowserCookie(COOKIE_CONSENT_NAME);
  state.cookieConsent = (val === 'all' || val === 'essential') ? val : null;
}

function renderCookieBanner() {
  const banner = document.getElementById('cookieBanner');
  if (!banner) return;
  if (state.cookieConsent === 'all' || state.cookieConsent === 'essential') {
    banner.classList.add('hidden');
  } else {
    banner.classList.remove('hidden');
  }
}

function acceptCookiesConsent(mode) {
  const choice = mode === 'essential' ? 'essential' : 'all';
  state.cookieConsent = choice;
  writeBrowserCookie(COOKIE_CONSENT_NAME, choice, 180);
  renderCookieBanner();
  showToast(
    choice === 'all'
      ? 'Zapisano zgodę na wszystkie pliki cookies w przeglądarce'
      : 'Zapisano zgodę na niezbędne pliki cookies w przeglądarce'
  );
}

/* ==================== PRZEKIEROWANIA W OBRĘBIE KATALOGU SKLEPU ==================== */

function getStoreBasePath() {
  const path = window.location.pathname || '/';
  const docSlugs = Object.keys(CLEAN_DOC_SLUGS);

  for (const slug of docSlugs) {
    if (path.endsWith(`/${slug}/`)) {
      return path.slice(0, -(slug.length + 2)) || '/';
    }
    if (path.endsWith(`/${slug}`)) {
      return path.slice(0, -(slug.length + 1)) || '/';
    }
  }

  return path.replace(/\/+$/, '') || '/';
}

function navigateCleanPage(cleanSlug, event) {
  if (event) event.preventDefault();
  const normalized = String(cleanSlug || '').replace(/^\/+|(\.html)$/gi, '').trim();
  const targetSlug = CLEAN_DOC_SLUGS[normalized];
  if (!targetSlug) return;

  const basePath = getStoreBasePath();
  const targetPath = `${basePath}/${targetSlug}`.replace(/\/{2,}/g, '/');
  try {
    history.pushState({ docSlug: targetSlug }, '', targetPath);
  } catch (_) {}

  window.location.assign(`${window.location.origin}${targetPath}`);
}

/* ==================== SLUGI / NORMALIZACJA DANYCH ==================== */

function slugifyText(str) {
  return String(str || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getProductSlug(product) {
  return slugifyText(product?.name) || product?.id || '';
}

function sanitizeCategoryItem(item) {
  if (typeof item === 'string') {
    const name = item.trim();
    const slug = slugifyText(name) || 'kategoria';
    return name ? { slug, name } : null;
  }
  if (!item || typeof item !== 'object') return null;

  const rawName =
    item.name ?? item.label ?? item.title ?? item.categoryName ?? item.category ?? item.slug ?? item.id ?? item._docId ?? '';
  const name = String(rawName).trim();
  const slug = slugifyText(item.slug || item.id || name || item._docId) || 'kategoria';

  return {
    ...item,
    id: slug,
    slug,
    name: name || slug
  };
}

function dedupeCategories(list) {
  const bySlug = new Map();
  (list || []).forEach((raw) => {
    const item = sanitizeCategoryItem(raw);
    if (!item) return;
    if (!bySlug.has(item.slug)) {
      bySlug.set(item.slug, item);
    } else {
      const prev = bySlug.get(item.slug);
      bySlug.set(item.slug, {
        ...prev,
        ...item,
        name: item.name || prev.name
      });
    }
  });
  return Array.from(bySlug.values());
}

/* ==================== KATEGORIE PRODUKTÓW ==================== */

function getCategoryLabel(slug) {
  if (!slug || slug === 'all') return 'Wszystkie towary';
  const cleanSlug = slugifyText(slug) || String(slug);
  const found = CATEGORIES.find((c) => c.slug === cleanSlug || c.slug === slug);
  return found ? found.name : String(slug);
}

function renderCategoriesUI() {
  const headerNav = document.getElementById('headerCategoriesNav');
  const pillsBar = document.getElementById('categoryPillsBar');
  const selectEl = document.getElementById('adminProdCategory');
  const adminCatFilterEl = document.getElementById('adminProductsCategoryFilter');

  if (headerNav) {
    headerNav.innerHTML = `
      <button type="button" data-nav-cat="all" onclick="openAllCatalogScreen(event)" class="nav-tab px-3 py-2 rounded-xl hover:bg-zinc-100 transition-colors ${
        state.category === 'all' ? 'text-[#0A0A0C] bg-zinc-100' : ''
      }">Wszystko</button>
      ${CATEGORIES.map(
        (c) => `
        <button type="button" data-nav-cat="${escapeXml(c.slug)}" onclick="selectCategory('${escapeXml(c.slug)}', true)" class="nav-tab px-3 py-2 rounded-xl hover:bg-zinc-100 transition-colors ${
          state.category === c.slug ? 'text-[#0A0A0C] bg-zinc-100' : ''
        }">${escapeXml(c.name)}</button>
      `
      ).join('')}
    `;
  }

  if (pillsBar) {
    pillsBar.innerHTML = `
      <button type="button" data-pill-cat="all" onclick="selectCategory('all', false)" class="cat-pill px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${
        state.category === 'all' ? 'bg-[#0A0A0C] text-white' : 'bg-white text-zinc-700 border border-zinc-200 hover:border-zinc-400'
      }">Wszystko</button>
      ${CATEGORIES.map(
        (c) => `
        <button type="button" data-pill-cat="${escapeXml(c.slug)}" onclick="selectCategory('${escapeXml(c.slug)}', false)" class="cat-pill px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${
          state.category === c.slug ? 'bg-[#0A0A0C] text-white' : 'bg-white text-zinc-700 border border-zinc-200 hover:border-zinc-400'
        }">${escapeXml(c.name)}</button>
      `
      ).join('')}
    `;
  }

  if (selectEl) {
    if (CATEGORIES.length === 0) {
      selectEl.innerHTML = `<option value="">Brak kategorii — utwórz w zakładce Kategorie</option>`;
    } else {
      const currentVal = selectEl.value;
      selectEl.innerHTML = CATEGORIES.map(
        (c) => `<option value="${escapeXml(c.slug)}">${escapeXml(c.name)}</option>`
      ).join('');
      if (currentVal && CATEGORIES.some((c) => c.slug === currentVal)) {
        selectEl.value = currentVal;
      } else {
        selectEl.value = CATEGORIES[0].slug;
      }
    }
  }

  if (adminCatFilterEl) {
    const prevFilter = state.adminProductCategory || 'all';
    adminCatFilterEl.innerHTML = `
      <option value="all">Wszystkie kategorie</option>
      ${CATEGORIES.map(
        (c) => `<option value="${escapeXml(c.slug)}">${escapeXml(c.name)}</option>`
      ).join('')}
    `;
    if (prevFilter === 'all' || CATEGORIES.some((c) => c.slug === prevFilter)) {
      adminCatFilterEl.value = prevFilter;
    } else {
      state.adminProductCategory = 'all';
      adminCatFilterEl.value = 'all';
    }
  }

  const heading = document.getElementById('catalogHeading');
  if (heading) {
    const base = getCategoryLabel(state.category);
    heading.textContent = state.wishlistOnly ? `${base} — Ulubione` : base;
  }

  renderAdminCategoriesList();
}

function startEditCategory(slug) {
  const cat = CATEGORIES.find((c) => c.slug === slug);
  if (!cat) return;
  editingCategorySlug = slug;
  const inp = document.getElementById('newCategoryNameInput');
  if (inp) inp.value = cat.name;
  document.getElementById('adminCategoryFormTitle').textContent = `Edytuj kategorię: ${cat.name}`;
  document.getElementById('submitCategoryFormBtn').textContent = 'Zapisz zmiany';
  document.getElementById('cancelEditCategoryBtn')?.classList.remove('hidden');
}

function cancelEditCategory() {
  editingCategorySlug = null;
  const inp = document.getElementById('newCategoryNameInput');
  if (inp) inp.value = '';
  document.getElementById('adminCategoryFormTitle').textContent = 'Nowa kategoria produktów';
  document.getElementById('submitCategoryFormBtn').textContent = '+ Zapisz kategorię';
  document.getElementById('cancelEditCategoryBtn')?.classList.add('hidden');
}

async function handleAdminSaveCategory(event) {
  event.preventDefault();
  const inp = document.getElementById('newCategoryNameInput');
  const name = (inp?.value || '').trim();
  const slug = slugifyText(name) || 'kategoria';
  if (!name) {
    showToast('Podaj poprawną nazwę kategorii');
    return;
  }

  try {
    if (editingCategorySlug) {
      const oldSlug = editingCategorySlug;
      const updatedCat = { slug, name };
      CATEGORIES = dedupeCategories(CATEGORIES.map((c) => (c.slug === oldSlug ? updatedCat : c)));

      if (oldSlug !== slug && window.angelFirebaseStore?.deleteCategory) {
        await window.angelFirebaseStore.deleteCategory(oldSlug);
      }
      if (window.angelFirebaseStore?.saveCategory) {
        await window.angelFirebaseStore.saveCategory(updatedCat);
      }

      const affectedProducts = PRODUCTS.filter((p) => p.category === oldSlug);
      PRODUCTS = PRODUCTS.map((p) => (p.category === oldSlug ? { ...p, category: slug } : p));
      for (const prod of affectedProducts) {
        await window.angelFirebaseStore?.saveProduct?.({ ...prod, category: slug });
      }

      if (state.category === oldSlug) state.category = slug;
      if (state.adminProductCategory === oldSlug) state.adminProductCategory = slug;
      cancelEditCategory();
      refreshAllViewsFromState();
      showToast('Zaktualizowano kategorię w bazie');
      return;
    }

    const newCat = { slug, name };
    CATEGORIES = dedupeCategories([...CATEGORIES, newCat]);
    if (window.angelFirebaseStore?.saveCategory) {
      await window.angelFirebaseStore.saveCategory(newCat);
    }
    cancelEditCategory();
    refreshAllViewsFromState();
    showToast(`Dodano kategorię: ${name}`);
  } catch (err) {
    console.error('Błąd zapisu kategorii:', err);
    showToast('Błąd zapisu kategorii do bazy');
  }
}

async function deleteCategoryBySlug(slug) {
  try {
    if (editingCategorySlug === slug) cancelEditCategory();
    CATEGORIES = CATEGORIES.filter((c) => c.slug !== slug);
    if (window.angelFirebaseStore?.deleteCategory) {
      await window.angelFirebaseStore.deleteCategory(slug);
    }
    if (state.category === slug) state.category = 'all';
    if (state.adminProductCategory === slug) state.adminProductCategory = 'all';
    refreshAllViewsFromState();
    showToast('Usunięto kategorię');
  } catch (err) {
    console.error('Błąd usuwania kategorii:', err);
    showToast('Błąd usuwania kategorii z bazy');
  }
}

function renderAdminCategoriesList() {
  const listEl = document.getElementById('adminCategoriesList');
  if (!listEl) return;

  if (CATEGORIES.length === 0) {
    listEl.innerHTML = `<div class="p-4 rounded-xl border border-zinc-200 text-xs text-zinc-500 text-center">Nie dodano jeszcze żadnej kategorii.</div>`;
    return;
  }

  listEl.innerHTML = CATEGORIES.map(
    (c) => `
    <div class="p-3 rounded-xl border border-zinc-200 bg-white flex items-center justify-between gap-2 text-xs">
      <div class="min-w-0">
        <span class="font-bold text-zinc-900">${escapeXml(c.name)}</span>
        <span class="text-[11px] text-zinc-400 ml-2">(${escapeXml(c.slug)})</span>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <button type="button" onclick="startEditCategory('${escapeXml(c.slug)}')" class="px-2.5 py-1 rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50 font-bold">
          Edytuj
        </button>
        <button type="button" onclick="deleteCategoryBySlug('${escapeXml(c.slug)}')" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold">
          Usuń
        </button>
      </div>
    </div>
  `
  ).join('');
}

/* ==================== SZYBKIE PRZECENIANIE / KODY RABATOWE ==================== */

function renderPromoScopeInputs(selectedPromo = null) {
  const scopeType = document.getElementById('promoScopeTypeField')?.value || 'single';
  document.getElementById('promoScopeSingleBox')?.classList.toggle('hidden', scopeType !== 'single');
  document.getElementById('promoScopeMultipleBox')?.classList.toggle('hidden', scopeType !== 'multiple');
  document.getElementById('promoScopeCategoryBox')?.classList.toggle('hidden', scopeType !== 'category');

  const singleSel = document.getElementById('promoSingleProductSelect');
  if (singleSel) {
    singleSel.innerHTML =
      PRODUCTS.length === 0
        ? `<option value="">Brak towarów</option>`
        : PRODUCTS.map((p) => `<option value="${escapeXml(p.id)}">${escapeXml(p.name)}</option>`).join('');
    if (selectedPromo?.productIds?.[0]) singleSel.value = selectedPromo.productIds[0];
  }

  const multiBox = document.getElementById('promoMultipleProductsCheckboxes');
  if (multiBox) {
    const preselected = new Set(selectedPromo?.productIds || []);
    multiBox.innerHTML =
      PRODUCTS.length === 0
        ? `<div class="text-xs text-zinc-500 p-2">Brak towarów</div>`
        : PRODUCTS.map(
            (p) => `
            <label class="flex items-center gap-2 text-xs font-semibold text-zinc-800 cursor-pointer p-1.5 rounded-lg hover:bg-zinc-50">
              <input type="checkbox" name="promoMultiProd" value="${escapeXml(p.id)}" ${preselected.has(p.id) ? 'checked' : ''} class="rounded border-zinc-300" />
              <span class="truncate">${escapeXml(p.name)}</span>
            </label>
          `
          ).join('');
  }

  const catSel = document.getElementById('promoCategorySelect');
  if (catSel) {
    catSel.innerHTML =
      CATEGORIES.length === 0
        ? `<option value="">Brak kategorii</option>`
        : CATEGORIES.map((c) => `<option value="${escapeXml(c.slug)}">${escapeXml(c.name)}</option>`).join('');
    if (selectedPromo?.categorySlug) catSel.value = selectedPromo.categorySlug;
  }
}

function startEditPromo(code) {
  const promo = PROMO_CODES.find((p) => p.code === code);
  if (!promo) return;
  editingPromoCode = code;
  document.getElementById('promoCodeField').value = promo.code;
  document.getElementById('promoDiscountTypeField').value = promo.discountType;
  document.getElementById('promoDiscountValueField').value = promo.value;
  document.getElementById('promoScopeTypeField').value = promo.scopeType;
  renderPromoScopeInputs(promo);
  document.getElementById('adminPromoFormTitle').textContent = `Edytuj kod: ${promo.code}`;
  document.getElementById('submitPromoFormBtn').textContent = 'Zapisz zmiany';
  document.getElementById('cancelEditPromoBtn')?.classList.remove('hidden');
}

function cancelEditPromo() {
  editingPromoCode = null;
  document.getElementById('promoCodeField').value = '';
  document.getElementById('promoDiscountValueField').value = '';
  document.getElementById('promoScopeTypeField').value = 'single';
  renderPromoScopeInputs(null);
  document.getElementById('adminPromoFormTitle').textContent = 'Nowy kod rabatowy / szybkie przecenianie';
  document.getElementById('submitPromoFormBtn').textContent = 'Zapisz kod rabatowy';
  document.getElementById('cancelEditPromoBtn')?.classList.add('hidden');
}

async function handleAdminSavePromoCode(event) {
  event.preventDefault();
  const code = (document.getElementById('promoCodeField')?.value || '').trim().toUpperCase();
  const discountType = document.getElementById('promoDiscountTypeField')?.value || 'percent';
  const value = Math.max(1, Number(document.getElementById('promoDiscountValueField')?.value || 0));
  const scopeType = document.getElementById('promoScopeTypeField')?.value || 'single';
  if (!code) return;

  let productIds = [];
  let categorySlug = '';

  if (scopeType === 'single') {
    const chosen = document.getElementById('promoSingleProductSelect')?.value || '';
    if (!chosen) {
      showToast('Wybierz towar');
      return;
    }
    productIds = [chosen];
  } else if (scopeType === 'multiple') {
    productIds = Array.from(document.querySelectorAll('input[name="promoMultiProd"]:checked')).map((el) => el.value);
    if (productIds.length === 0) {
      showToast('Zaznacz przynajmniej jeden towar');
      return;
    }
  } else if (scopeType === 'category') {
    categorySlug = document.getElementById('promoCategorySelect')?.value || '';
    if (!categorySlug) {
      showToast('Wybierz kategorię');
      return;
    }
  }

  try {
    const prevCode = editingPromoCode;
    const newEntry = { code, discountType, value, scopeType, productIds, categorySlug };
    PROMO_CODES = prevCode
      ? PROMO_CODES.map((p) => (p.code === prevCode ? newEntry : p))
      : [newEntry, ...PROMO_CODES.filter((p) => p.code !== code)];
    if (prevCode && state.promoCode === prevCode) state.promoCode = code;

    await window.angelFirebaseStore?.savePromo?.(newEntry, prevCode);
    cancelEditPromo();
    refreshAllViewsFromState();
    showToast(`Zapisano kod rabatowy ${code}`);
  } catch (err) {
    console.error('Błąd zapisu kodu rabatowego:', err);
    showToast('Błąd zapisu kodu rabatowego');
  }
}

async function deletePromoCodeByAdmin(code) {
  try {
    if (editingPromoCode === code) cancelEditPromo();
    PROMO_CODES = PROMO_CODES.filter((p) => p.code !== code);
    await window.angelFirebaseStore?.deletePromo?.(code);
    if (state.promoCode === code) state.promoCode = null;
    refreshAllViewsFromState();
    showToast('Usunięto kod rabatowy');
  } catch (err) {
    console.error('Błąd usuwania kodu rabatowego:', err);
  }
}

function describePromoScope(promo) {
  if (!promo) return '';
  if (promo.scopeType === 'single') {
    const p = PRODUCTS.find((item) => item.id === promo.productIds?.[0]);
    return `1 towar: ${p ? p.name : promo.productIds?.[0] || ''}`;
  }
  if (promo.scopeType === 'multiple') {
    const names = (promo.productIds || []).map((id) => PRODUCTS.find((item) => item.id === id)?.name).filter(Boolean);
    return `Kilka towarów (${names.length}): ${names.join(', ')}`;
  }
  return `Kategoria: ${getCategoryLabel(promo.categorySlug)}`;
}

function renderAdminPromoCodesList() {
  const listEl = document.getElementById('adminPromoCodesList');
  if (!listEl) return;

  if (PROMO_CODES.length === 0) {
    listEl.innerHTML = `<div class="p-4 rounded-xl border border-zinc-200 text-xs text-zinc-500 text-center">Brak kodów rabatowych.</div>`;
    return;
  }

  listEl.innerHTML = PROMO_CODES.map((pr) => {
    const discLabel = pr.discountType === 'percent' ? `-${pr.value}%` : `-${formatPLN(pr.value)}/szt.`;
    return `
      <div class="p-3 rounded-xl border border-zinc-200 bg-white flex items-center justify-between gap-3 text-xs">
        <div class="min-w-0">
          <div class="font-black text-zinc-900">${escapeXml(pr.code)} <span class="text-rose-600">${escapeXml(discLabel)}</span></div>
          <div class="text-[11px] text-zinc-500 truncate">${escapeXml(describePromoScope(pr))}</div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" onclick="startEditPromo('${escapeXml(pr.code)}')" class="px-2.5 py-1 rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50 font-bold">
            Edytuj
          </button>
          <button type="button" onclick="deletePromoCodeByAdmin('${escapeXml(pr.code)}')" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold">
            Usuń
          </button>
        </div>
      </div>
    `;
  }).join('');
}

/* ==================== PRZEWOŹNICY ==================== */

function startEditCarrier(carrierId) {
  const c = CARRIERS.find((item) => item.id === carrierId);
  if (!c) return;
  editingCarrierId = carrierId;
  document.getElementById('carrierNameInput').value = c.name;
  document.getElementById('carrierLockerFeeInput').value = c.lockerFee ?? 14;
  document.getElementById('carrierCourierFeeInput').value = c.courierFee ?? 24;
  document.getElementById('carrierSupportsLockerCheckbox').checked = Boolean(c.supportsLocker);
  document.getElementById('carrierSupportsCourierCheckbox').checked = Boolean(c.supportsCourier);
  document.getElementById('adminCarrierFormTitle').textContent = `Edytuj przewoźnika: ${c.name}`;
  document.getElementById('submitCarrierFormBtn').textContent = 'Zapisz zmiany';
  document.getElementById('cancelEditCarrierBtn')?.classList.remove('hidden');
}

function cancelEditCarrier() {
  editingCarrierId = null;
  document.getElementById('carrierNameInput').value = '';
  document.getElementById('carrierLockerFeeInput').value = '14';
  document.getElementById('carrierCourierFeeInput').value = '24';
  document.getElementById('carrierSupportsLockerCheckbox').checked = true;
  document.getElementById('carrierSupportsCourierCheckbox').checked = true;
  document.getElementById('adminCarrierFormTitle').textContent = 'Dodaj przewoźnika';
  document.getElementById('submitCarrierFormBtn').textContent = 'Zapisz przewoźnika';
  document.getElementById('cancelEditCarrierBtn')?.classList.add('hidden');
}

async function handleAdminSaveCarrier(event) {
  event.preventDefault();
  const name = (document.getElementById('carrierNameInput')?.value || '').trim();
  const lockerFee = Math.max(0, Number(document.getElementById('carrierLockerFeeInput')?.value || 0));
  const courierFee = Math.max(0, Number(document.getElementById('carrierCourierFeeInput')?.value || 0));
  const supportsLocker = Boolean(document.getElementById('carrierSupportsLockerCheckbox')?.checked);
  const supportsCourier = Boolean(document.getElementById('carrierSupportsCourierCheckbox')?.checked);

  if (!name) return;
  if (!supportsLocker && !supportsCourier) {
    showToast('Wybierz przynajmniej jedną opcję doręczenia');
    return;
  }

  try {
    const id = editingCarrierId || `carrier-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const carrierObj = { id, name, lockerFee, courierFee, supportsLocker, supportsCourier };
    CARRIERS = editingCarrierId ? CARRIERS.map((c) => (c.id === editingCarrierId ? carrierObj : c)) : [...CARRIERS, carrierObj];
    await window.angelFirebaseStore?.saveCarrier?.(carrierObj);
    cancelEditCarrier();
    refreshAllViewsFromState();
    showToast('Zapisano przewoźnika');
  } catch (err) {
    console.error('Błąd zapisu przewoźnika:', err);
    showToast('Błąd zapisu przewoźnika');
  }
}

async function deleteCarrierById(carrierId) {
  try {
    if (editingCarrierId === carrierId) cancelEditCarrier();
    CARRIERS = CARRIERS.filter((c) => c.id !== carrierId);
    await window.angelFirebaseStore?.deleteCarrier?.(carrierId);
    refreshAllViewsFromState();
    showToast('Usunięto przewoźnika');
  } catch (err) {
    console.error('Błąd usuwania przewoźnika:', err);
  }
}

function renderAdminCarriersList() {
  const listEl = document.getElementById('adminCarriersList');
  if (!listEl) return;

  if (CARRIERS.length === 0) {
    listEl.innerHTML = `<div class="p-4 rounded-xl border border-zinc-200 text-xs text-zinc-500 text-center">Nie dodano jeszcze żadnego przewoźnika.</div>`;
    return;
  }

  listEl.innerHTML = CARRIERS.map((c) => {
    const opts = [];
    if (c.supportsLocker) opts.push(`Punkt / Paczkomat (${formatPLN(c.lockerFee)})`);
    if (c.supportsCourier) opts.push(`Kurier (${formatPLN(c.courierFee)})`);
    return `
      <div class="p-3 rounded-xl border border-zinc-200 bg-white flex items-center justify-between gap-3 text-xs">
        <div class="min-w-0">
          <div class="font-black text-zinc-900">${escapeXml(c.name)}</div>
          <div class="text-[11px] text-zinc-500">${escapeXml(opts.join(' • '))}</div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" onclick="startEditCarrier('${escapeXml(c.id)}')" class="px-2.5 py-1 rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50 font-bold">
            Edytuj
          </button>
          <button type="button" onclick="deleteCarrierById('${escapeXml(c.id)}')" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold">
            Usuń
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function populateCheckoutCarriers() {
  const notice = document.getElementById('noCarriersNotice');
  const grid = document.getElementById('carrierControlsGrid');
  const carrierSel = document.getElementById('carrierSelect');
  const submitBtn = document.getElementById('submitOrderAndPayBtn');
  if (!carrierSel) return;

  if (CARRIERS.length === 0) {
    notice?.classList.remove('hidden');
    grid?.classList.add('hidden');
    document.getElementById('pickupPointBox')?.classList.add('hidden');
    document.getElementById('courierAddressBox')?.classList.add('hidden');
    if (submitBtn) submitBtn.disabled = true;
    renderPaymentSummary();
    return;
  }

  notice?.classList.add('hidden');
  grid?.classList.remove('hidden');
  if (submitBtn) submitBtn.disabled = false;

  const prev = carrierSel.value;
  carrierSel.innerHTML = CARRIERS.map((c) => `<option value="${escapeXml(c.id)}">${escapeXml(c.name)}</option>`).join('');
  if (prev && CARRIERS.some((c) => c.id === prev)) carrierSel.value = prev;
  syncDeliveryModesForSelectedCarrier();
}

function syncDeliveryModesForSelectedCarrier() {
  const carrierId = document.getElementById('carrierSelect')?.value;
  const carrier = CARRIERS.find((c) => c.id === carrierId) || CARRIERS[0];
  const modeSel = document.getElementById('deliveryModeSelect');
  if (!carrier || !modeSel) return;

  const modes = [];
  if (carrier.supportsLocker) modes.push({ value: 'locker', label: 'Punkt odbioru / Paczkomat' });
  if (carrier.supportsCourier) modes.push({ value: 'courier', label: 'Kurier' });

  const prevMode = modeSel.value;
  modeSel.innerHTML = modes.map((m) => `<option value="${m.value}">${m.label}</option>`).join('');
  if (prevMode && modes.some((m) => m.value === prevMode)) modeSel.value = prevMode;
  handleCarrierOrModeChange();
}

/* ==================== ROZMIARY ==================== */

function getProductSizeEntries(product) {
  return Array.isArray(product?.sizes) ? product.sizes : [];
}

function getStock(productId, size) {
  const prod = PRODUCTS.find((p) => p.id === productId);
  if (!prod || !Array.isArray(prod.sizes)) return 0;
  const entry = prod.sizes.find((s) => s.label === size);
  return entry ? Math.max(0, Number(entry.qty || 0)) : 0;
}

function getCartQtyForSize(productId, size) {
  const found = state.cart.find((item) => item.id === productId && item.size === size);
  return found ? found.qty : 0;
}

function getRemainingStock(productId, size) {
  return Math.max(0, getStock(productId, size) - getCartQtyForSize(productId, size));
}

function addCustomAdminSize() {
  const labelInp = document.getElementById('newSizeLabelInput');
  const qtyInp = document.getElementById('newSizeQtyInput');
  const label = (labelInp?.value || '').trim();
  const qty = Math.max(0, Math.floor(Number(qtyInp?.value ?? 0)));
  if (!label) {
    showToast('Wpisz nazwę lub numer rozmiaru');
    return;
  }

  const existing = draftAdminSizes.find((s) => s.label.toLowerCase() === label.toLowerCase());
  if (existing) existing.qty = qty;
  else draftAdminSizes.push({ label, qty });

  if (labelInp) labelInp.value = '';
  if (qtyInp) qtyInp.value = '';
  renderDraftAdminSizes();
}

function updateDraftAdminSizeQty(idx, newQty) {
  if (!draftAdminSizes[idx]) return;
  draftAdminSizes[idx].qty = Math.max(0, Math.floor(Number(newQty || 0)));
}

function removeDraftAdminSize(idx) {
  draftAdminSizes.splice(idx, 1);
  renderDraftAdminSizes();
}

function renderDraftAdminSizes() {
  const listEl = document.getElementById('adminCustomSizesList');
  if (!listEl) return;
  if (draftAdminSizes.length === 0) {
    listEl.innerHTML = `<div class="text-xs text-zinc-500 py-1">Nie dodano jeszcze żadnego rozmiaru.</div>`;
    return;
  }
  listEl.innerHTML = draftAdminSizes
    .map(
      (sz, idx) => `
      <div class="p-2.5 rounded-xl bg-white border border-zinc-200 flex items-center justify-between gap-2 text-xs">
        <span class="font-extrabold text-zinc-900">Rozmiar: ${escapeXml(sz.label)}</span>
        <div class="flex items-center gap-2">
          <label class="text-zinc-500 font-medium">Sztuk:</label>
          <input
            type="number"
            min="0"
            step="1"
            value="${Number(sz.qty) || 0}"
            onchange="updateDraftAdminSizeQty(${idx}, this.value)"
            class="w-16 px-2 py-1 rounded-lg border border-zinc-200 text-right font-bold text-zinc-900 focus:border-zinc-900 focus:outline-none"
          />
          <button type="button" onclick="removeDraftAdminSize(${idx})" class="px-2 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold">
            Usuń
          </button>
        </div>
      </div>
    `
    )
    .join('');
}

/* ==================== ADMINISTRATORZY (DOMYŚLNIE KLIENT, AWANS TYLKO PO DODANIU E-MAILA) ==================== */

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function isCurrentUserAdmin() {
  if (!state.currentUser || !state.currentUser.emailVerified) return false;
  const email = normalizeEmail(state.currentUser.email);
  return Boolean(email) && ADMIN_EMAILS.includes(email);
}

function startEditAdminEmail(email) {
  editingAdminEmail = normalizeEmail(email);
  const inp = document.getElementById('newAdminEmailInput');
  if (inp) inp.value = editingAdminEmail;
  document.getElementById('adminEmailFormTitle').textContent = `Edytuj administratora: ${editingAdminEmail}`;
  document.getElementById('submitAdminEmailBtn').textContent = 'Zapisz zmiany';
  document.getElementById('cancelEditAdminEmailBtn')?.classList.remove('hidden');
}

function cancelEditAdminEmail() {
  editingAdminEmail = null;
  const inp = document.getElementById('newAdminEmailInput');
  if (inp) inp.value = '';
  document.getElementById('adminEmailFormTitle').textContent = 'Nadaj uprawnienia administratora (dodaj adres e-mail klienta)';
  document.getElementById('submitAdminEmailBtn').textContent = 'Zapisz';
  document.getElementById('cancelEditAdminEmailBtn')?.classList.add('hidden');
}

async function handleAdminSaveEmail(event) {
  event.preventDefault();
  if (!isCurrentUserAdmin()) {
    showToast('Brak uprawnień administratora');
    return;
  }
  const clean = normalizeEmail(document.getElementById('newAdminEmailInput')?.value || '');
  if (!clean || !clean.includes('@')) return;

  try {
    if (editingAdminEmail) {
      const prev = editingAdminEmail;
      ADMIN_EMAILS = ADMIN_EMAILS.map((e) => (e === prev ? clean : e));
      await window.angelFirebaseStore?.saveAdminEmail?.(clean, prev);
      cancelEditAdminEmail();
      refreshAllViewsFromState();
      showToast(`Zaktualizowano administratora: ${clean}`);
      return;
    }

    if (!ADMIN_EMAILS.includes(clean)) {
      ADMIN_EMAILS.push(clean);
      await window.angelFirebaseStore?.saveAdminEmail?.(clean);
    }
    cancelEditAdminEmail();
    refreshAllViewsFromState();
    showToast(`Nadano uprawnienia administratora dla ${clean}`);
  } catch (err) {
    console.error('Błąd zapisu administratora:', err);
    showToast('Błąd zapisu administratora');
  }
}

async function removeAdminEmail(email) {
  if (!isCurrentUserAdmin()) {
    showToast('Brak uprawnień administratora');
    return;
  }
  const clean = normalizeEmail(email);
  const currentEmail = normalizeEmail(state.currentUser?.email);
  if (clean === currentEmail) {
    showToast('Nie możesz odebrać uprawnień samemu sobie');
    return;
  }
  try {
    if (editingAdminEmail === clean) cancelEditAdminEmail();
    ADMIN_EMAILS = ADMIN_EMAILS.filter((e) => e !== clean);
    await window.angelFirebaseStore?.deleteAdminEmail?.(clean);
    refreshAllViewsFromState();
    showToast(`Konto ${clean} ma teraz rolę Klient`);
  } catch (err) {
    console.error('Błąd usuwania administratora:', err);
  }
}

function renderAdminEmailsList() {
  const listEl = document.getElementById('adminEmailsList');
  if (!listEl) return;
  const currentEmail = normalizeEmail(state.currentUser?.email);

  if (ADMIN_EMAILS.length === 0) {
    listEl.innerHTML = `<div class="p-4 rounded-xl border border-zinc-200 text-xs text-zinc-500 text-center">Brak wpisów w kolekcji administratorów (wszyscy użytkownicy mają rolę Klient).</div>`;
    return;
  }

  listEl.innerHTML = ADMIN_EMAILS.map(
    (email) => `
    <div class="p-3 rounded-xl border border-zinc-200 bg-white flex items-center justify-between gap-2 text-xs">
      <span class="font-bold text-zinc-900">${escapeXml(email)}</span>
      <div class="flex items-center gap-2">
        ${email === currentEmail ? '<span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">Ty</span>' : ''}
        <button type="button" onclick="startEditAdminEmail('${escapeXml(email)}')" class="px-2.5 py-1 rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50 font-bold">
          Edytuj
        </button>
        ${
          email === currentEmail
            ? ''
            : `<button type="button" onclick="removeAdminEmail('${escapeXml(email)}')" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold">Usuń</button>`
        }
      </div>
    </div>
  `
  ).join('');
}

/* ==================== BANERY ==================== */

function renderTopBanners() {
  const container = document.getElementById('topBannersContainer');
  if (!container) return;

  const activeBanners = BANNERS.filter((b) => b.active !== false);
  if (activeBanners.length === 0) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = activeBanners
    .map((b) => {
      const themeClass = BANNER_THEMES[b.theme] || BANNER_THEMES.dark;
      const codeBadge = b.code
        ? `<span class="px-1.5 py-0.5 rounded bg-white/15 font-mono text-[11px] font-extrabold tracking-wider">${escapeXml(b.code)}</span>`
        : '';
      return `
        <div class="${themeClass} text-xs sm:text-sm py-2 px-4 text-center font-medium tracking-wide">
          <div class="max-w-7xl mx-auto flex items-center justify-center gap-2 flex-wrap">
            <span>${escapeXml(b.text)}</span>
            ${codeBadge}
          </div>
        </div>
      `;
    })
    .join('');
}

function startEditBanner(bannerId) {
  const b = BANNERS.find((item) => item.id === bannerId);
  if (!b) return;
  editingBannerId = bannerId;
  document.getElementById('adminBannerText').value = b.text;
  document.getElementById('adminBannerCode').value = b.code || '';
  document.getElementById('adminBannerTheme').value = b.theme || 'dark';
  document.getElementById('adminBannerFormTitle').textContent = 'Edytuj baner';
  document.getElementById('submitBannerFormBtn').textContent = 'Zapisz zmiany';
  document.getElementById('cancelEditBannerBtn')?.classList.remove('hidden');
}

function cancelEditBanner() {
  editingBannerId = null;
  document.getElementById('adminAddBannerForm')?.reset();
  document.getElementById('adminBannerFormTitle').textContent = 'Nowy baner na górze strony';
  document.getElementById('submitBannerFormBtn').textContent = 'Zapisz baner';
  document.getElementById('cancelEditBannerBtn')?.classList.add('hidden');
}

async function handleAdminSaveBanner(event) {
  event.preventDefault();
  const text = document.getElementById('adminBannerText')?.value.trim();
  const code = (document.getElementById('adminBannerCode')?.value || '').trim().toUpperCase();
  const theme = document.getElementById('adminBannerTheme')?.value || 'dark';
  if (!text) return;

  try {
    let bannerObj;
    if (editingBannerId) {
      const existing = BANNERS.find((b) => b.id === editingBannerId);
      bannerObj = { ...existing, id: editingBannerId, text, code, theme };
      BANNERS = BANNERS.map((b) => (b.id === editingBannerId ? bannerObj : b));
    } else {
      bannerObj = { id: `banner-${Date.now()}`, text, code, theme, active: true };
      BANNERS = [bannerObj, ...BANNERS];
    }

    await window.angelFirebaseStore?.saveBanner?.(bannerObj);
    cancelEditBanner();
    refreshAllViewsFromState();
    showToast('Zapisano baner');
  } catch (err) {
    console.error('Błąd zapisu banera:', err);
  }
}

async function toggleBannerActive(bannerId) {
  const b = BANNERS.find((item) => item.id === bannerId);
  if (!b) return;
  b.active = b.active === false ? true : false;
  await window.angelFirebaseStore?.saveBanner?.(b);
  refreshAllViewsFromState();
}

async function deleteBannerById(bannerId) {
  try {
    if (editingBannerId === bannerId) cancelEditBanner();
    BANNERS = BANNERS.filter((item) => item.id !== bannerId);
    await window.angelFirebaseStore?.deleteBanner?.(bannerId);
    refreshAllViewsFromState();
    showToast('Usunięto baner');
  } catch (err) {
    console.error('Błąd usuwania banera:', err);
  }
}

function renderAdminBannersList() {
  const listEl = document.getElementById('adminBannersList');
  if (!listEl) return;

  if (BANNERS.length === 0) {
    listEl.innerHTML = `<div class="p-4 rounded-xl border border-zinc-200 text-xs text-zinc-500 text-center">Brak dodanych banerów.</div>`;
    return;
  }

  listEl.innerHTML = BANNERS.map((b) => {
    const isActive = b.active !== false;
    return `
      <div class="p-3 rounded-xl border border-zinc-200 bg-white flex items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="text-xs font-bold text-zinc-900 truncate">${escapeXml(b.text)}</div>
          <div class="text-[11px] text-zinc-500 flex items-center gap-2 mt-0.5">
            <span>${isActive ? 'Widoczny' : 'Ukryty'}</span>
            ${b.code ? `<span>&bull; Kod: <strong>${escapeXml(b.code)}</strong></span>` : ''}
          </div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" onclick="toggleBannerActive('${escapeXml(b.id)}')" class="px-2.5 py-1 rounded-lg border border-zinc-200 text-xs font-bold text-zinc-700 hover:bg-zinc-50">
            ${isActive ? 'Ukryj' : 'Pokaż'}
          </button>
          <button type="button" onclick="startEditBanner('${escapeXml(b.id)}')" class="px-2.5 py-1 rounded-lg border border-zinc-200 text-xs font-bold text-zinc-700 hover:bg-zinc-50">
            Edytuj
          </button>
          <button type="button" onclick="deleteBannerById('${escapeXml(b.id)}')" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold">
            Usuń
          </button>
        </div>
      </div>
    `;
  }).join('');
}

/* ==================== CENY, RABAT I NAJNIŻSZA CENA Z 30 DNI ==================== */

function computeProductPricing(basePrice, discountType, discountValue, priceHistory = []) {
  const original = Math.max(0, Number(basePrice) || 0);
  const dVal = Math.max(0, Number(discountValue) || 0);

  let discountAmount = 0;
  if (discountType === 'percent' && dVal > 0) {
    discountAmount = Math.round(original * (Math.min(100, dVal) / 100));
  } else if (discountType === 'amount' && dVal > 0) {
    discountAmount = Math.min(original, dVal);
  }

  const hasDiscount = discountAmount > 0 && original > 0;
  const finalPrice = hasDiscount ? Math.max(0, original - discountAmount) : original;

  const cutoff = Date.now() - THIRTY_DAYS_MS;
  const recentPrices = (Array.isArray(priceHistory) ? priceHistory : [])
    .filter((entry) => Number(entry.recordedAt || 0) >= cutoff && Number(entry.price) > 0)
    .map((entry) => Number(entry.price));

  if (finalPrice > 0) recentPrices.push(finalPrice);
  const lowest30d = recentPrices.length > 0 ? Math.min(...recentPrices) : null;

  return { basePrice: original, finalPrice, hasDiscount, discountAmount, lowest30d };
}

function getEffectivePrice(product) {
  return computeProductPricing(product.basePrice, product.discountType, product.discountValue, product.priceHistory).finalPrice;
}

function renderPriceBlockHtml(product, sizeVariant = 'card') {
  const pricing = computeProductPricing(product.basePrice, product.discountType, product.discountValue, product.priceHistory);
  const mainPriceClass = sizeVariant === 'detail' ? 'text-2xl sm:text-3xl font-black text-zinc-900' : 'text-lg font-black text-zinc-900';
  const oldPriceClass = sizeVariant === 'detail' ? 'text-base font-semibold text-zinc-400 line-through' : 'text-xs font-semibold text-zinc-400 line-through';

  const thirtyDayHtml =
    pricing.lowest30d !== null
      ? `<p class="text-[11px] font-medium text-zinc-500 mt-1">Najniższa cena z ostatnich 30 dni: <strong class="text-zinc-700">${formatPLN(pricing.lowest30d)}</strong></p>`
      : '';

  if (pricing.hasDiscount) {
    const badgeLabel =
      product.discountType === 'percent'
        ? `-${Math.min(100, Number(product.discountValue) || 0)}%`
        : `-${formatPLN(pricing.discountAmount)}`;

    return `
      <div>
        <div class="flex items-baseline gap-2 flex-wrap">
          <span class="${mainPriceClass} text-rose-600">${formatPLN(pricing.finalPrice)}</span>
          <del class="${oldPriceClass}">${formatPLN(pricing.basePrice)}</del>
          <span class="px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 text-[11px] font-extrabold">${escapeXml(badgeLabel)}</span>
        </div>
        ${thirtyDayHtml}
      </div>
    `;
  }

  return `
    <div>
      <span class="${mainPriceClass}">${formatPLN(pricing.finalPrice)}</span>
      ${thirtyDayHtml}
    </div>
  `;
}

/* ==================== SYNCHRONIZACJA Z FIRESTORE ==================== */

function refreshAllViewsFromState() {
  exposeDebugState();

  if (state.category !== 'all' && !CATEGORIES.some((c) => c.slug === state.category)) {
    state.category = 'all';
  }
  if (state.adminProductCategory !== 'all' && !CATEGORIES.some((c) => c.slug === state.adminProductCategory)) {
    state.adminProductCategory = 'all';
  }

  renderFreeShippingSettingsUI();
  renderTopBanners();
  renderCategoriesUI();
  updateOrdersBadge();
  renderProductsGrid();
  updateCartUI();
  updateAuthHeaderUI();
  renderAuthModalState();

  if (state.view === 'admin') {
    syncAdminPanelAccessUI();
  }
  if (state.view === 'clientOrders') {
    syncClientOrdersScreen();
  }
  if (state.view === 'detail' && state.activeProductId) {
    if (PRODUCTS.some((p) => p.id === state.activeProductId)) {
      renderProductDetailContent(state.activeProductId);
    } else {
      openAllCatalogScreen();
    }
  }
  if (state.view === 'checkout') {
    if (state.checkoutStep === 'cart') renderCheckoutCartView();
    else if (state.checkoutStep === 'payment') populateCheckoutCarriers();
  }
}

function applyProductsFromCollection(items) {
  isApplyingRemoteFirestore = true;
  PRODUCTS = (items || []).map((p) => ({
    ...p,
    id: p.id || p._docId,
    category: slugifyText(p.category) || p.category || '',
    sizes: Array.isArray(p.sizes) ? p.sizes : [],
    priceHistory: Array.isArray(p.priceHistory) ? p.priceHistory : []
  }));
  PRODUCTS.forEach((p) => {
    if (!state.selectedSizes[p.id] && p.sizes.length > 0) {
      state.selectedSizes[p.id] = p.sizes[0].label;
    }
  });
  isApplyingRemoteFirestore = false;
  refreshAllViewsFromState();
}

function applyCategoriesFromCollection(items) {
  isApplyingRemoteFirestore = true;
  CATEGORIES = dedupeCategories(items || []);
  isApplyingRemoteFirestore = false;
  refreshAllViewsFromState();
}

function applyPromosFromCollection(items) {
  isApplyingRemoteFirestore = true;
  PROMO_CODES = (items || []).map((pr) => ({
    ...pr,
    code: String(pr.code || pr._docId || '').trim().toUpperCase()
  }));
  isApplyingRemoteFirestore = false;
  refreshAllViewsFromState();
}

function applyCarriersFromCollection(items) {
  isApplyingRemoteFirestore = true;
  CARRIERS = (items || []).map((c) => ({ ...c, id: c.id || c._docId }));
  isApplyingRemoteFirestore = false;
  refreshAllViewsFromState();
}

function applyBannersFromCollection(items) {
  isApplyingRemoteFirestore = true;
  BANNERS = (items || []).map((b) => ({ ...b, id: b.id || b._docId }));
  isApplyingRemoteFirestore = false;
  refreshAllViewsFromState();
}

function applyAdminsFromCollection(emails) {
  isApplyingRemoteFirestore = true;
  ADMIN_EMAILS = (emails || []).map(normalizeEmail).filter(Boolean);
  isApplyingRemoteFirestore = false;
  refreshAllViewsFromState();
}

function applyOrdersFromCollection(items) {
  isApplyingRemoteFirestore = true;
  state.orders = (items || []).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  isApplyingRemoteFirestore = false;
  refreshAllViewsFromState();
}

function applyUserWorkspaceData(ws) {
  if (!ws || typeof ws !== 'object') return;
  if (Array.isArray(ws.cart)) {
    state.cart = ws.cart
      .filter((item) => getStock(item.id, item.size) > 0)
      .map((item) => {
        const prod = PRODUCTS.find((p) => p.id === item.id);
        return {
          ...item,
          price: prod ? getEffectivePrice(prod) : item.price,
          qty: Math.min(item.qty, getStock(item.id, item.size))
        };
      });
  }
  if (Array.isArray(ws.wishlist)) {
    state.wishlist = ws.wishlist.filter((id) => PRODUCTS.some((p) => p.id === id));
  }
  if (typeof ws.promoCode === 'string' && PROMO_CODES.some((pr) => pr.code === ws.promoCode)) {
    state.promoCode = ws.promoCode;
  }
  updateCartUI();
  updateWishlistButtonUI();
  renderProductsGrid();
}

function saveUserWorkspaceState() {
  if (isApplyingRemoteFirestore) return;
  if (state.currentUser?.uid && window.angelFirebaseStore?.saveUserWorkspace) {
    window.angelFirebaseStore
      .saveUserWorkspace(state.currentUser.uid, {
        cart: state.cart,
        wishlist: state.wishlist,
        promoCode: state.promoCode
      })
      .catch((err) => console.error('Błąd zapisu danych użytkownika do Firestore:', err));
  }
}

window.onAngelCollectionsUpdated = function (snapshot = {}) {
  if (typeof snapshot.freeShippingThreshold === 'number') {
    isApplyingRemoteFirestore = true;
    FREE_SHIPPING_THRESHOLD = Math.max(0, Math.round(snapshot.freeShippingThreshold));
    isApplyingRemoteFirestore = false;
    refreshAllViewsFromState();
  }
  if (Array.isArray(snapshot.products)) applyProductsFromCollection(snapshot.products);
  if (Array.isArray(snapshot.categories)) applyCategoriesFromCollection(snapshot.categories);
  if (Array.isArray(snapshot.promos)) applyPromosFromCollection(snapshot.promos);
  if (Array.isArray(snapshot.carriers)) applyCarriersFromCollection(snapshot.carriers);
  if (Array.isArray(snapshot.banners)) applyBannersFromCollection(snapshot.banners);
  if (Array.isArray(snapshot.admins)) applyAdminsFromCollection(snapshot.admins);
  if (Array.isArray(snapshot.orders)) applyOrdersFromCollection(snapshot.orders);
  if (Array.isArray(snapshot.registeredEmails)) {
    REGISTERED_EMAILS = snapshot.registeredEmails.map(normalizeEmail).filter(Boolean);
    exposeDebugState();
  }
  if (snapshot.profileNames && typeof snapshot.profileNames === 'object') {
    isApplyingRemoteFirestore = true;
    PROFILE_NAMES = snapshot.profileNames;
    isApplyingRemoteFirestore = false;
    refreshAllViewsFromState();
  }
};

window.onAngelFirestoreError = function (colName, err) {
  showToast(`Błąd Firestore (${colName}): ${err?.message || err?.code || 'odczyt'}`);
};

async function initFirebaseStoreSync() {
  if (!window.angelFirebaseStore) return;
  try {
    if (typeof window.angelFirebaseStore.loadAllCollections === 'function') {
      const initial = await window.angelFirebaseStore.loadAllCollections();
      isApplyingRemoteFirestore = true;
      if (typeof initial.freeShippingThreshold === 'number') {
        FREE_SHIPPING_THRESHOLD = Math.max(0, Math.round(initial.freeShippingThreshold));
      }
      PRODUCTS = (initial.products || []).map((p) => ({
        ...p,
        id: p.id || p._docId,
        category: slugifyText(p.category) || p.category || '',
        sizes: Array.isArray(p.sizes) ? p.sizes : [],
        priceHistory: Array.isArray(p.priceHistory) ? p.priceHistory : []
      }));
      PRODUCTS.forEach((p) => {
        if (!state.selectedSizes[p.id] && p.sizes.length > 0) {
          state.selectedSizes[p.id] = p.sizes[0].label;
        }
      });
      CATEGORIES = dedupeCategories(initial.categories || []);
      PROMO_CODES = (initial.promos || []).map((pr) => ({
        ...pr,
        code: String(pr.code || pr._docId || '').trim().toUpperCase()
      }));
      CARRIERS = (initial.carriers || []).map((c) => ({ ...c, id: c.id || c._docId }));
      BANNERS = (initial.banners || []).map((b) => ({ ...b, id: b.id || b._docId }));
      ADMIN_EMAILS = (initial.admins || []).map(normalizeEmail).filter(Boolean);
      REGISTERED_EMAILS = (initial.registeredEmails || []).map(normalizeEmail).filter(Boolean);
      state.orders = (initial.orders || []).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      PROFILE_NAMES = initial.profileNames || {};
      isApplyingRemoteFirestore = false;
    }

    refreshAllViewsFromState();
    handleHashNavigation();
  } catch (err) {
    isApplyingRemoteFirestore = false;
    console.error('Błąd początkowego odczytu z Firestore:', err);
    showToast(`Błąd odczytu Firestore: ${err?.message || err?.code || 'sprawdź połączenie'}`);
  }

  window.angelFirebaseStore.subscribeToCollections?.({});
}

/* ==================== EKRANY APLIKACJI I PANEL ADMINISTRATORA ==================== */

function setActiveScreen(screenName) {
  state.view = screenName;
  document.getElementById('catalogScreen')?.classList.toggle('hidden', screenName !== 'catalog');
  document.getElementById('productDetailScreen')?.classList.toggle('hidden', screenName !== 'detail');
  document.getElementById('checkoutScreen')?.classList.toggle('hidden', screenName !== 'checkout');
  document.getElementById('adminPanelScreen')?.classList.toggle('hidden', screenName !== 'admin');
  document.getElementById('clientOrdersStatusScreen')?.classList.toggle('hidden', screenName !== 'clientOrders');
}

function openAllCatalogScreen(event) {
  if (event) event.preventDefault();
  state.activeProductId = null;
  state.category = 'all';
  state.wishlistOnly = false;

  const basePath = getStoreBasePath();
  const targetUrl = basePath === '/' ? `/${window.location.search}` : `${basePath}${window.location.search}`;
  try {
    history.replaceState(null, '', targetUrl);
  } catch (_) {}

  setActiveScreen('catalog');
  refreshAllViewsFromState();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openAdminPanelScreen() {
  if (window.location.hash !== '#panel-administratora') {
    history.replaceState(null, '', '#panel-administratora');
  }
  setActiveScreen('admin');
  renderDraftAdminSizes();
  updateAdminPricePreview();
  renderFreeShippingSettingsUI();
  syncAdminPanelAccessUI();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openClientOrdersStatusScreen() {
  if (window.location.hash !== '#statusy-zamówień-klientów') {
    history.replaceState(null, '', '#statusy-zamówień-klientów');
  }
  setActiveScreen('clientOrders');
  syncClientOrdersScreen();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderAllAdminLists() {
  renderCategoriesUI();
  renderDraftAdminSizes();
  renderAdminProductsManageList();
  renderAdminCategoriesList();
  renderPromoScopeInputs();
  renderAdminPromoCodesList();
  renderAdminCarriersList();
  renderFreeShippingSettingsUI();
  renderAdminBannersList();
  renderAdminEmailsList();
}

window.renderAllAdminLists = renderAllAdminLists;

function syncAdminPanelAccessUI() {
  const guardNotice = document.getElementById('adminGuardNotice');
  const guardTitle = document.getElementById('adminGuardTitle');
  const guardMsg = document.getElementById('adminGuardMessage');
  const authContent = document.getElementById('adminAuthorizedContent');
  if (!guardNotice || !authContent) return;

  if (!state.currentUser || !state.currentUser.emailVerified) {
    guardNotice.classList.remove('hidden');
    authContent.classList.add('hidden');
    if (guardTitle) guardTitle.textContent = 'Wymagane zweryfikowane logowanie administratora';
    if (guardMsg) guardMsg.textContent = 'Zaloguj się przez e-mail i hasło na zweryfikowane konto dodane przez administratora.';
    return;
  }

  if (!isCurrentUserAdmin()) {
    guardNotice.classList.remove('hidden');
    authContent.classList.add('hidden');
    if (guardTitle) guardTitle.textContent = 'Brak uprawnień administratora (rola: Klient)';
    if (guardMsg) guardMsg.textContent = `Konto ${state.currentUser.email} ma rolę Klient. Uprawnienia administratora nadaje administrator w panelu.`;
    return;
  }

  guardNotice.classList.add('hidden');
  authContent.classList.remove('hidden');
  renderAllAdminLists();
  switchAdminTab(state.adminTab);
}

function switchAdminTab(tab) {
  state.adminTab = tab;
  document.getElementById('adminProductSection')?.classList.toggle('hidden', tab !== 'product');
  document.getElementById('adminCategorySection')?.classList.toggle('hidden', tab !== 'category');
  document.getElementById('adminPromoSection')?.classList.toggle('hidden', tab !== 'promo');
  document.getElementById('adminCarrierSection')?.classList.toggle('hidden', tab !== 'carrier');
  document.getElementById('adminShippingSection')?.classList.toggle('hidden', tab !== 'shipping');
  document.getElementById('adminBannerSection')?.classList.toggle('hidden', tab !== 'banner');
  document.getElementById('adminAdminsSection')?.classList.toggle('hidden', tab !== 'admins');

  if (tab === 'shipping' || tab === 'carrier') {
    renderFreeShippingSettingsUI();
  }

  const map = {
    product: 'adminTabProductBtn',
    category: 'adminTabCategoryBtn',
    promo: 'adminTabPromoBtn',
    carrier: 'adminTabCarrierBtn',
    shipping: 'adminTabShippingBtn',
    banner: 'adminTabBannerBtn',
    admins: 'adminTabAdminsBtn'
  };

  Object.entries(map).forEach(([key, btnId]) => {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    btn.className =
      key === tab
        ? 'py-2.5 px-2 rounded-xl bg-white text-zinc-900 shadow-xs transition-all'
        : 'py-2.5 px-2 rounded-xl text-zinc-600 hover:text-zinc-900 transition-all';
  });
}

/* ==================== TOWARY ==================== */

function compressImageFile(file, maxSide = 800, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(typeof reader.result === 'string' ? reader.result : '');
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function handleAdminImageFileChange(event) {
  const file = event.target?.files?.[0];
  if (!file) return;
  try {
    adminUploadedImageDataUrl = await compressImageFile(file);
    const urlInput = document.getElementById('adminProdImageUrl');
    if (urlInput) urlInput.value = '';
    setAdminImagePreview(adminUploadedImageDataUrl);
  } catch (err) {
    console.warn('Błąd przetwarzania zdjęcia:', err);
    showToast('Nie udało się odczytać pliku zdjęcia');
  }
}

function handleAdminImageUrlChange(urlVal) {
  const trimmed = (urlVal || '').trim();
  if (trimmed) {
    adminUploadedImageDataUrl = '';
    const fileInput = document.getElementById('adminProdImageFile');
    if (fileInput) fileInput.value = '';
    setAdminImagePreview(trimmed);
  } else {
    setAdminImagePreview('');
  }
}

function setAdminImagePreview(src) {
  const box = document.getElementById('adminImagePreviewBox');
  const img = document.getElementById('adminImagePreviewImg');
  if (!box || !img) return;
  if (src) {
    img.src = src;
    box.classList.remove('hidden');
    box.classList.add('flex');
  } else {
    img.src = '';
    box.classList.add('hidden');
    box.classList.remove('flex');
  }
}

function updateAdminPricePreview() {
  const basePrice = Number(document.getElementById('adminBasePrice')?.value || 0);
  const discountType = document.getElementById('adminDiscountType')?.value || 'none';
  const discountValue = Number(document.getElementById('adminDiscountValue')?.value || 0);
  const pricing = computeProductPricing(basePrice, discountType, discountValue, []);
  const summaryEl = document.getElementById('adminPriceLiveSummary');
  if (!summaryEl) return;

  if (pricing.hasDiscount) {
    summaryEl.innerHTML = `
      <span class="text-rose-600 text-sm">${formatPLN(pricing.finalPrice)}</span>
      <del class="text-zinc-400 line-through font-semibold">${formatPLN(pricing.basePrice)}</del>
    `;
  } else {
    summaryEl.innerHTML = `<span class="text-zinc-900 text-sm">${formatPLN(pricing.finalPrice)}</span>`;
  }
}

function startEditProduct(productId) {
  const prod = PRODUCTS.find((p) => p.id === productId);
  if (!prod) return;
  editingProductId = productId;
  switchAdminTab('product');

  document.getElementById('adminProductFormTitle').textContent = `Edytuj towar: ${prod.name}`;
  document.getElementById('submitProductFormBtn').textContent = 'Zapisz zmiany towaru';
  document.getElementById('cancelEditProductBtn')?.classList.remove('hidden');

  document.getElementById('adminProdName').value = prod.name;
  document.getElementById('adminProdCategory').value = prod.category;
  document.getElementById('adminProdDesc').value = prod.description || '';
  document.getElementById('adminBasePrice').value = prod.basePrice;
  document.getElementById('adminDiscountType').value = prod.discountType || 'none';
  document.getElementById('adminDiscountValue').value = prod.discountValue || 0;

  adminUploadedImageDataUrl = '';
  document.getElementById('adminProdImageFile').value = '';
  const imgSrc = String(prod.image || '');
  document.getElementById('adminProdImageUrl').value = imgSrc.startsWith('data:') ? '' : imgSrc;
  setAdminImagePreview(imgSrc);
  if (imgSrc.startsWith('data:')) adminUploadedImageDataUrl = imgSrc;

  draftAdminSizes = (prod.sizes || []).map((s) => ({ label: s.label, qty: Number(s.qty || 0) }));
  renderDraftAdminSizes();
  updateAdminPricePreview();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function cancelEditProduct() {
  editingProductId = null;
  document.getElementById('adminAddProductForm')?.reset();
  adminUploadedImageDataUrl = '';
  setAdminImagePreview('');
  draftAdminSizes = [];
  renderDraftAdminSizes();
  updateAdminPricePreview();
  document.getElementById('adminProductFormTitle').textContent = 'Dodaj nowy towar';
  document.getElementById('submitProductFormBtn').textContent = 'Zapisz towar w sklepie';
  document.getElementById('cancelEditProductBtn')?.classList.add('hidden');
}

async function handleAdminSaveProduct(event) {
  event.preventDefault();
  const name = document.getElementById('adminProdName')?.value.trim();
  const category = slugifyText(document.getElementById('adminProdCategory')?.value || '') || '';
  const description = document.getElementById('adminProdDesc')?.value.trim() || '';
  const imageUrl = document.getElementById('adminProdImageUrl')?.value.trim() || '';
  const imageSrc = adminUploadedImageDataUrl || imageUrl;

  const basePrice = Math.max(1, Number(document.getElementById('adminBasePrice')?.value || 0));
  const discountType = document.getElementById('adminDiscountType')?.value || 'none';
  const discountValue = Math.max(0, Number(document.getElementById('adminDiscountValue')?.value || 0));

  if (!name) {
    showToast('Podaj nazwę towaru');
    return;
  }
  if (!category) {
    showToast('Najpierw utwórz kategorię w zakładce Kategorie');
    return;
  }
  if (!imageSrc) {
    showToast('Dodaj zdjęcie towaru (plik lub adres URL)');
    return;
  }

  const sizes = draftAdminSizes.map((s) => ({ label: s.label, qty: Math.max(0, Math.floor(Number(s.qty || 0))) }));
  const nowTs = Date.now();
  const pricing = computeProductPricing(basePrice, discountType, discountValue, []);

  try {
    if (editingProductId) {
      let updatedProduct = null;
      PRODUCTS = PRODUCTS.map((p) => {
        if (p.id !== editingProductId) return p;
        const history = Array.isArray(p.priceHistory) ? [...p.priceHistory] : [];
        history.push({ price: pricing.finalPrice, recordedAt: nowTs });
        updatedProduct = {
          ...p,
          name,
          category,
          description,
          image: imageSrc,
          basePrice,
          discountType,
          discountValue,
          priceHistory: history,
          sizes
        };
        return updatedProduct;
      });
      if (updatedProduct && window.angelFirebaseStore?.saveProduct) {
        await window.angelFirebaseStore.saveProduct(updatedProduct);
      }
      state.selectedSizes[editingProductId] = sizes.length > 0 ? sizes[0].label : '';
      cancelEditProduct();
      refreshAllViewsFromState();
      showToast('Zaktualizowano towar');
      return;
    }

    const id = `prod-${nowTs}-${Math.floor(Math.random() * 1000)}`;
    const newProduct = {
      id,
      name,
      category,
      description,
      image: imageSrc,
      basePrice,
      discountType,
      discountValue,
      priceHistory: [{ price: pricing.finalPrice, recordedAt: nowTs }],
      sizes,
      createdAt: nowTs
    };

    PRODUCTS = [newProduct, ...PRODUCTS];
    await window.angelFirebaseStore?.saveProduct?.(newProduct);
    state.selectedSizes[id] = sizes.length > 0 ? sizes[0].label : '';
    cancelEditProduct();
    refreshAllViewsFromState();
    showToast(`Dodano towar: ${name}`);
  } catch (err) {
    console.error('Błąd zapisu towaru:', err);
    showToast('Błąd zapisu towaru do bazy');
  }
}

async function deleteProductById(productId) {
  try {
    if (editingProductId === productId) cancelEditProduct();
    PRODUCTS = PRODUCTS.filter((p) => p.id !== productId);
    await window.angelFirebaseStore?.deleteProduct?.(productId);
    state.cart = state.cart.filter((item) => item.id !== productId);
    state.wishlist = state.wishlist.filter((id) => id !== productId);
    saveUserWorkspaceState();
    if (state.view === 'detail' && state.activeProductId === productId) openAllCatalogScreen();
    else refreshAllViewsFromState();
    showToast('Usunięto towar ze sklepu');
  } catch (err) {
    console.error('Błąd usuwania towaru:', err);
  }
}

function handleAdminProductsSearch(val) {
  state.adminProductSearch = val || '';
  renderAdminProductsManageList();
}

function handleAdminProductsCategoryFilter(catSlug) {
  state.adminProductCategory = catSlug || 'all';
  renderAdminProductsManageList();
}

function renderAdminProductsManageList() {
  const listEl = document.getElementById('adminProductsManageList');
  if (!listEl) return;

  const searchInp = document.getElementById('adminProductsSearchInput');
  if (searchInp && searchInp.value !== state.adminProductSearch) searchInp.value = state.adminProductSearch;

  const catFilterSel = document.getElementById('adminProductsCategoryFilter');
  if (catFilterSel && catFilterSel.value !== state.adminProductCategory) catFilterSel.value = state.adminProductCategory;

  let filtered = [...PRODUCTS];
  if (state.adminProductCategory && state.adminProductCategory !== 'all') {
    filtered = filtered.filter((p) => slugifyText(p.category) === state.adminProductCategory || p.category === state.adminProductCategory);
  }
  const q = (state.adminProductSearch || '').trim().toLowerCase();
  if (q) filtered = filtered.filter((p) => (p.name || '').toLowerCase().includes(q));

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="p-4 rounded-xl border border-zinc-200 text-xs text-zinc-500 text-center">Brak towarów spełniających kryteria.</div>`;
    return;
  }

  listEl.innerHTML = filtered
    .map(
      (p) => `
    <div class="p-3 rounded-xl border border-zinc-200 bg-white flex items-center justify-between gap-3 text-xs">
      <div class="flex items-center gap-3 min-w-0">
        <img src="${escapeXml(p.image)}" alt="${escapeXml(p.name)}" onerror="handleImageFallback(this)" class="w-11 h-11 rounded-lg object-cover bg-zinc-100 shrink-0" />
        <div class="min-w-0">
          <div class="font-bold text-zinc-900 truncate">${escapeXml(p.name)}</div>
          <div class="text-[11px] text-zinc-500">${escapeXml(getCategoryLabel(p.category))} &bull; ${formatPLN(getEffectivePrice(p))}</div>
        </div>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <button type="button" onclick="startEditProduct('${escapeXml(p.id)}')" class="px-2.5 py-1 rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50 font-bold">
          Edytuj
        </button>
        <button type="button" onclick="deleteProductById('${escapeXml(p.id)}')" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold">
          Usuń
        </button>
      </div>
    </div>
  `
    )
    .join('');
}

/* ==================== SZCZEGÓŁY PRODUKTU ==================== */

function openProductDetailScreen(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;
  const slug = getProductSlug(product);
  if (slug && window.location.hash !== `#${slug}`) history.replaceState(null, '', `#${slug}`);
  if (!state.selectedSizes[product.id] && product.sizes?.length) state.selectedSizes[product.id] = product.sizes[0].label;

  state.activeProductId = productId;
  setActiveScreen('detail');
  renderProductDetailContent(productId);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderProductDetailContent(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  const container = document.getElementById('productDetailContainer');
  if (!product || !container) return;

  const crumb = document.getElementById('detailBreadcrumbCategory');
  if (crumb) crumb.textContent = `${getCategoryLabel(product.category)} / ${product.name}`;

  const sizeEntries = getProductSizeEntries(product);
  const activeSize =
    state.selectedSizes[product.id] && sizeEntries.some((s) => s.label === state.selectedSizes[product.id])
      ? state.selectedSizes[product.id]
      : sizeEntries[0]?.label || '';

  const sizeStock = activeSize ? getStock(product.id, activeSize) : 0;
  const remainingStock = activeSize ? getRemainingStock(product.id, activeSize) : 0;
  const effectivePrice = getEffectivePrice(product);
  const isWished = state.wishlist.includes(product.id);
  const canAdminDelete = isCurrentUserAdmin();

  const sizesSectionHtml =
    sizeEntries.length > 0
      ? `
        <div>
          <div class="flex items-center justify-between text-xs mb-2">
            <span class="font-bold uppercase tracking-wider text-zinc-800">Dostępne rozmiary i liczba sztuk</span>
            ${
              activeSize
                ? `<span class="font-semibold ${sizeStock > 0 ? 'text-emerald-700' : 'text-rose-600'}">
                    Rozmiar ${escapeXml(activeSize)}: ${sizeStock} szt.
                  </span>`
                : ''
            }
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            ${sizeEntries
              .map((s) => {
                const st = getStock(product.id, s.label);
                const selected = s.label === activeSize;
                return `
                  <button
                    type="button"
                    onclick="selectDetailSize('${escapeXml(product.id)}', '${escapeXml(s.label)}')"
                    class="py-2.5 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-between gap-2 ${
                      selected
                        ? 'bg-[#0A0A0C] text-white border-[#0A0A0C]'
                        : 'bg-white text-zinc-800 border-zinc-200 hover:border-zinc-400'
                    }"
                  >
                    <span>${escapeXml(s.label)}</span>
                    <span class="text-[11px] font-semibold ${selected ? 'text-zinc-300' : st === 0 ? 'text-rose-500' : 'text-emerald-700'}">
                      ${st} szt.
                    </span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      `
      : `<p class="text-xs text-zinc-500">Brak przypisanych rozmiarów dla tego towaru.</p>`;

  const canBuy = Boolean(activeSize) && remainingStock > 0;

  container.innerHTML = `
    <div class="lg:col-span-6 bg-zinc-100 flex items-center justify-center min-h-[300px] sm:min-h-[420px]">
      <img
        src="${escapeXml(product.image)}"
        alt="${escapeXml(product.name)}"
        onerror="handleImageFallback(this)"
        class="w-full h-full object-cover"
      />
    </div>
    <div class="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-6">
      <div class="space-y-4">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-bold uppercase tracking-wider text-rose-600">
            ${escapeXml(getCategoryLabel(product.category))}
          </span>
          ${
            canAdminDelete
              ? `<div class="flex items-center gap-3">
                  <button type="button" onclick="startEditProduct('${escapeXml(product.id)}'); openAdminPanelScreen();" class="text-xs font-semibold text-zinc-500 hover:text-zinc-900">Edytuj</button>
                  <button type="button" onclick="deleteProductById('${escapeXml(product.id)}')" class="text-xs font-semibold text-zinc-400 hover:text-rose-600 transition-colors">Usuń towar</button>
                </div>`
              : ''
          }
        </div>

        <h2 class="text-2xl sm:text-3xl font-black text-zinc-900 leading-tight">${escapeXml(product.name)}</h2>

        ${renderPriceBlockHtml(product, 'detail')}

        <p class="text-sm text-zinc-600 leading-relaxed">
          ${escapeXml(product.description || 'Brak dodatkowego opisu.')}
        </p>

        ${sizesSectionHtml}
      </div>

      <div class="flex items-center gap-3 pt-2">
        <button
          type="button"
          ${canBuy ? `onclick="addToCart('${escapeXml(product.id)}', '${escapeXml(activeSize)}')"` : 'disabled'}
          class="flex-1 py-3.5 px-5 rounded-2xl bg-[#0A0A0C] hover:bg-rose-600 disabled:bg-zinc-300 disabled:cursor-not-allowed text-white text-sm font-bold transition-colors"
        >
          ${
            canBuy
              ? `Dodaj do koszyka (${escapeXml(activeSize)}) — ${formatPLN(effectivePrice)}`
              : activeSize
                ? `Brak sztuk w rozmiarze ${escapeXml(activeSize)}`
                : 'Niedostępny'
          }
        </button>

        <button
          type="button"
          onclick="toggleWishlist('${escapeXml(product.id)}', event); renderProductDetailContent('${escapeXml(product.id)}')"
          aria-label="Ulubione"
          class="p-3.5 rounded-2xl border border-zinc-200 hover:border-zinc-400 transition-colors ${
            isWished ? 'text-rose-600 bg-rose-50 border-rose-200' : 'text-zinc-600 bg-white'
          }"
        >
          <svg class="w-5 h-5" fill="${isWished ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      </div>
    </div>
  `;
}

function selectDetailSize(productId, size) {
  state.selectedSizes[productId] = size;
  renderProductDetailContent(productId);
  renderProductsGrid();
}

/* ==================== KATALOG I FILTRY ==================== */

function getFilteredProducts() {
  let list = [...PRODUCTS];

  if (state.category !== 'all') {
    list = list.filter((p) => slugifyText(p.category) === state.category || p.category === state.category);
  }
  if (state.wishlistOnly) {
    list = list.filter((p) => state.wishlist.includes(p.id));
  }
  if (state.inStockOnly) {
    list = list.filter((p) => {
      const entries = getProductSizeEntries(p);
      if (entries.length === 0) return false;
      const sz = state.selectedSizes[p.id] || entries[0].label;
      return getStock(p.id, sz) > 0;
    });
  }
  if (state.discountedOnly) {
    list = list.filter((p) => computeProductPricing(p.basePrice, p.discountType, p.discountValue, p.priceHistory).hasDiscount);
  }

  const q = state.search.trim().toLowerCase();
  if (q) {
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        getCategoryLabel(p.category).toLowerCase().includes(q)
    );
  }

  if (state.sort === 'price-asc') list.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
  else if (state.sort === 'price-desc') list.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
  else list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  return list;
}

function selectCategory(cat, ensureCatalogView = false) {
  state.category = cat;
  if (ensureCatalogView && state.view !== 'catalog') {
    state.activeProductId = null;
    setActiveScreen('catalog');
  }
  renderCategoriesUI();
  renderProductsGrid();
}

function handleSortChange(val) {
  state.sort = val;
  renderProductsGrid();
}

function toggleInStockOnly(checked) {
  state.inStockOnly = Boolean(checked);
  renderProductsGrid();
}

function toggleDiscountedOnly(checked) {
  state.discountedOnly = Boolean(checked);
  renderProductsGrid();
}

function handleSearch(val) {
  state.search = val;
  document.getElementById('clearSearchBtn')?.classList.toggle('hidden', !val.trim());
  renderProductsGrid();
}

function clearSearch() {
  const input = document.getElementById('searchInput');
  if (input) input.value = '';
  handleSearch('');
}

function toggleWishlistOnly() {
  state.wishlistOnly = !state.wishlistOnly;
  updateWishlistButtonUI();
  renderProductsGrid();
}

function resetAllFilters(event) {
  if (event) event.preventDefault();
  state.category = 'all';
  state.sort = 'newest';
  state.search = '';
  state.wishlistOnly = false;
  state.inStockOnly = false;
  state.discountedOnly = false;

  const searchInput = document.getElementById('searchInput');
  if (searchInput) searchInput.value = '';
  document.getElementById('clearSearchBtn')?.classList.add('hidden');
  const sortSel = document.getElementById('sortSelect');
  if (sortSel) sortSel.value = 'newest';
  const inStockCb = document.getElementById('inStockOnlyCheckbox');
  if (inStockCb) inStockCb.checked = false;
  const discCb = document.getElementById('discountedOnlyCheckbox');
  if (discCb) discCb.checked = false;

  renderCategoriesUI();
  updateWishlistButtonUI();
  renderProductsGrid();
}

function renderProductsGrid() {
  const grid = document.getElementById('productsGrid');
  const emptyState = document.getElementById('emptyState');
  const emptyTitle = document.getElementById('emptyStateTitle');
  const emptyDesc = document.getElementById('emptyStateDesc');
  const subheading = document.getElementById('catalogSubheading');
  if (!grid || !emptyState) return;

  const filtered = getFilteredProducts();

  if (subheading) {
    subheading.textContent =
      PRODUCTS.length === 0
        ? 'Brak dodanych towarów w katalogu'
        : `Wyświetlanie ${filtered.length} z ${PRODUCTS.length} towarów`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = '';
    emptyState.classList.remove('hidden');
    if (emptyTitle && emptyDesc) {
      if (PRODUCTS.length === 0) {
        emptyTitle.textContent = 'Katalog jest jeszcze pusty';
        emptyDesc.textContent = 'Brak produktów testowych. Katalog jest uzupełniany przez administratora sklepu.';
      } else {
        emptyTitle.textContent = 'Brak towarów spełniających kryteria';
        emptyDesc.textContent = 'Zmień frazę wyszukiwania, kategorię lub wyczyść aktywne filtry.';
      }
    }
    return;
  }

  emptyState.classList.add('hidden');

  grid.innerHTML = filtered
    .map((product) => {
      const sizeEntries = getProductSizeEntries(product);
      const chosenSize =
        state.selectedSizes[product.id] && sizeEntries.some((s) => s.label === state.selectedSizes[product.id])
          ? state.selectedSizes[product.id]
          : sizeEntries[0]?.label || '';
      const sizeStock = chosenSize ? getStock(product.id, chosenSize) : 0;
      const remaining = chosenSize ? getRemainingStock(product.id, chosenSize) : 0;
      const isWished = state.wishlist.includes(product.id);

      const sizeSelectHtml =
        sizeEntries.length > 0
          ? `
            <select
              aria-label="Rozmiar"
              onchange="setProductSize('${escapeXml(product.id)}', this.value)"
              class="w-32 px-2 py-2.5 rounded-xl bg-zinc-100 border border-zinc-200 text-xs font-bold text-zinc-800 focus:border-zinc-900 focus:outline-none shrink-0"
            >
              ${sizeEntries
                .map((s) => {
                  const st = getStock(product.id, s.label);
                  return `<option value="${escapeXml(s.label)}" ${s.label === chosenSize ? 'selected' : ''}>${escapeXml(s.label)} (${st} szt.)</option>`;
                })
                .join('')}
            </select>
          `
          : `<span class="text-[11px] font-semibold text-zinc-400 px-2">Brak rozmiarów</span>`;

      const canBuy = Boolean(chosenSize) && remaining > 0;

      return `
        <article class="card-hover bg-white rounded-3xl border border-zinc-200/85 overflow-hidden flex flex-col justify-between">
          <div>
            <div class="relative aspect-[4/3] w-full bg-zinc-100 overflow-hidden group">
              <img
                src="${escapeXml(product.image)}"
                alt="${escapeXml(product.name)}"
                onerror="handleImageFallback(this)"
                onclick="openProductDetailScreen('${escapeXml(product.id)}')"
                class="w-full h-full object-cover cursor-pointer group-hover:scale-105 transition-transform duration-500"
              />
              <button
                type="button"
                onclick="toggleWishlist('${escapeXml(product.id)}', event)"
                aria-label="Ulubione"
                class="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 hover:bg-white border border-zinc-200/80 flex items-center justify-center transition-transform active:scale-95 ${
                  isWished ? 'text-rose-600' : 'text-zinc-500 hover:text-rose-600'
                }"
              >
                <svg class="w-4 h-4" fill="${isWished ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>

            <div class="p-4 sm:p-5 pb-3 space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  ${escapeXml(getCategoryLabel(product.category))}
                </span>
                <span class="text-[11px] font-semibold ${sizeStock > 0 ? 'text-emerald-700' : 'text-zinc-500'}">
                  ${chosenSize ? `${sizeStock} szt. (${escapeXml(chosenSize)})` : 'Brak rozmiarów'}
                </span>
              </div>

              <h3
                onclick="openProductDetailScreen('${escapeXml(product.id)}')"
                class="font-extrabold text-base text-zinc-900 leading-snug cursor-pointer hover:text-rose-600 transition-colors line-clamp-2"
              >
                ${escapeXml(product.name)}
              </h3>

              ${renderPriceBlockHtml(product, 'card')}
            </div>
          </div>

          <div class="px-4 sm:px-5 pb-4 sm:pb-5 pt-1 flex items-center gap-2">
            ${sizeSelectHtml}
            <button
              type="button"
              ${canBuy ? `onclick="addToCart('${escapeXml(product.id)}')"` : 'disabled'}
              class="flex-1 py-2.5 px-3 rounded-xl bg-[#0A0A0C] hover:bg-rose-600 disabled:bg-zinc-300 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-bold transition-colors"
            >
              ${canBuy ? 'Do koszyka' : 'Brak'}
            </button>
          </div>
        </article>
      `;
    })
    .join('');
}

function setProductSize(productId, size) {
  state.selectedSizes[productId] = size;
  renderProductsGrid();
}

function handleImageFallback(imgEl) {
  if (!imgEl || imgEl.dataset.fallbackApplied) return;
  imgEl.dataset.fallbackApplied = '1';
  imgEl.src =
    'data:image/svg+xml;charset=UTF-8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="#18181b"/><text x="400" y="300" dominant-baseline="middle" text-anchor="middle" fill="#a1a1aa" font-family="Inter, sans-serif" font-size="24" font-weight="700">ANGEL KICKS</text></svg>`
    );
}

/* ==================== LOGOWANIE, ZAKŁADANIE KONTA, RESET HASŁA I PROFIL ==================== */

function getEffectiveUserDisplayName(user) {
  if (!user) return '';
  const emailKey = normalizeEmail(user.email);
  return PROFILE_NAMES[emailKey] || user.displayName || user.email || 'Użytkownik';
}

window.handleAuthStateChange = async function (user) {
  state.currentUser = user && user.emailVerified ? user : null;
  if (state.currentUser && window.angelFirebaseStore?.loadUserWorkspace) {
    try {
      const ws = await window.angelFirebaseStore.loadUserWorkspace(state.currentUser.uid);
      if (ws) applyUserWorkspaceData(ws);
    } catch (e) {
      console.warn('Odczyt danych użytkownika z Firestore:', e);
    }
  }
  refreshAllViewsFromState();
};

function updateAuthHeaderUI() {
  const labelEl = document.getElementById('authNavLabel');
  const dotEl = document.getElementById('authAvatarDot');
  if (!labelEl || !dotEl) return;

  if (state.currentUser && state.currentUser.emailVerified) {
    labelEl.textContent = getEffectiveUserDisplayName(state.currentUser);
    dotEl.className = isCurrentUserAdmin() ? 'w-2 h-2 rounded-full bg-rose-500' : 'w-2 h-2 rounded-full bg-emerald-500';
  } else {
    labelEl.textContent = 'Zaloguj';
    dotEl.className = 'w-2 h-2 rounded-full bg-zinc-300';
  }
}

function renderAuthModalState() {
  const loggedInView = document.getElementById('authLoggedInView');
  const formsView = document.getElementById('authFormsView');
  const titleEl = document.getElementById('authModalTitle');
  const roleBadge = document.getElementById('authUserRoleBadge');
  const storeMgmtBtn = document.getElementById('openStoreMgmtFromAccountBtn');
  const clientOrdersBtn = document.getElementById('openClientOrdersFromAccountBtn');
  const settingsNameInp = document.getElementById('profileDisplayNameInput');
  if (!loggedInView || !formsView || !titleEl) return;

  if (state.currentUser && state.currentUser.emailVerified) {
    const displayName = getEffectiveUserDisplayName(state.currentUser);
    titleEl.textContent = 'Profil';
    loggedInView.classList.remove('hidden');
    formsView.classList.add('hidden');
    const nameEl = document.getElementById('authUserName');
    const emailEl = document.getElementById('authUserEmail');
    if (nameEl) nameEl.textContent = displayName;
    if (emailEl) emailEl.textContent = state.currentUser.email || '';
    if (settingsNameInp) settingsNameInp.value = displayName;

    const admin = isCurrentUserAdmin();
    if (roleBadge) {
      if (admin) {
        roleBadge.textContent = 'Rola: Administrator';
        roleBadge.className = 'inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-rose-100 text-rose-700';
      } else {
        roleBadge.textContent = 'Rola: Klient';
        roleBadge.className = 'inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-800';
      }
    }
    storeMgmtBtn?.classList.toggle('hidden', !admin);
    clientOrdersBtn?.classList.toggle('hidden', !admin);
  } else {
    loggedInView.classList.add('hidden');
    formsView.classList.remove('hidden');
    storeMgmtBtn?.classList.add('hidden');
    clientOrdersBtn?.classList.add('hidden');
    document.getElementById('profileSettingsForm')?.classList.add('hidden');
  }
}

function toggleProfileSettingsPanel() {
  document.getElementById('profileSettingsForm')?.classList.toggle('hidden');
}

async function handleSaveProfileName(event) {
  event.preventDefault();
  if (!state.currentUser) return;
  const newName = (document.getElementById('profileDisplayNameInput')?.value || '').trim();
  if (!newName) return;

  const emailKey = normalizeEmail(state.currentUser.email);
  PROFILE_NAMES[emailKey] = newName;
  await window.angelFirebaseStore?.saveProfileNames?.(PROFILE_NAMES);

  try {
    await window.angelFirebaseAuth?.updateUserDisplayName?.(newName);
  } catch (e) {
    console.warn('Aktualizacja profilu:', e);
  }

  refreshAllViewsFromState();
  document.getElementById('profileSettingsForm')?.classList.add('hidden');
  showToast('Zapisano nazwę profilu');
}

function openAuthModal(tab = 'login') {
  clearAuthError();
  switchAuthTab(tab);
  renderAuthModalState();
  const overlay = document.getElementById('authModalOverlay');
  if (!overlay) return;
  overlay.classList.remove('hidden');
  overlay.classList.add('flex');
}

function closeAuthModal() {
  const overlay = document.getElementById('authModalOverlay');
  if (!overlay) return;
  overlay.classList.add('hidden');
  overlay.classList.remove('flex');
  clearAuthError();
}

function switchAuthTab(tab) {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const resetForm = document.getElementById('resetPasswordForm');
  const tabLogin = document.getElementById('tabLoginBtn');
  const tabRegister = document.getElementById('tabRegisterBtn');
  const tabReset = document.getElementById('tabResetBtn');
  const titleEl = document.getElementById('authModalTitle');
  clearAuthError();

  const mode = tab === 'register' ? 'register' : tab === 'reset' ? 'reset' : 'login';
  const activeTabClass = 'py-2 px-1.5 rounded-xl bg-white text-zinc-900 shadow-xs transition-all';
  const inactiveTabClass = 'py-2 px-1.5 rounded-xl text-zinc-600 hover:text-zinc-900 transition-all';

  loginForm?.classList.toggle('hidden', mode !== 'login');
  registerForm?.classList.toggle('hidden', mode !== 'register');
  resetForm?.classList.toggle('hidden', mode !== 'reset');

  if (tabLogin) tabLogin.className = mode === 'login' ? activeTabClass : inactiveTabClass;
  if (tabRegister) tabRegister.className = mode === 'register' ? activeTabClass : inactiveTabClass;
  if (tabReset) tabReset.className = mode === 'reset' ? activeTabClass : inactiveTabClass;

  if (titleEl && !state.currentUser) {
    if (mode === 'register') titleEl.textContent = 'Zakładanie konta';
    else if (mode === 'reset') titleEl.textContent = 'Resetowanie hasła';
    else titleEl.textContent = 'Logowanie';
  }

  if (mode === 'reset') {
    const loginEmailVal = (document.getElementById('loginEmail')?.value || '').trim();
    const resetEmailInp = document.getElementById('resetPasswordEmail');
    if (resetEmailInp && loginEmailVal && !resetEmailInp.value) {
      resetEmailInp.value = loginEmailVal;
    }
    resetEmailInp?.focus();
  }
}

function showAuthNotice(msg, allowResend = false) {
  const box = document.getElementById('authNoticeBox');
  const textEl = document.getElementById('authNoticeText');
  const resendBtn = document.getElementById('resendVerificationBtn');
  if (!box || !textEl) return;
  textEl.textContent = msg;
  box.classList.remove('hidden');
  resendBtn?.classList.toggle('hidden', !allowResend);
}

function showAuthError(msg) {
  const el = document.getElementById('authErrorText');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
}

function clearAuthError() {
  const el = document.getElementById('authErrorText');
  const box = document.getElementById('authNoticeBox');
  if (el) {
    el.textContent = '';
    el.classList.add('hidden');
  }
  box?.classList.add('hidden');
}

function mapAuthError(err) {
  switch (err?.code) {
    case 'auth/email-already-in-use':
      return 'Ten adres e-mail jest już zarejestrowany.';
    case 'auth/invalid-email':
      return 'Nieprawidłowy adres e-mail.';
    case 'auth/weak-password':
      return 'Hasło musi mieć co najmniej 6 znaków.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Nieprawidłowy e-mail lub hasło.';
    case 'auth/too-many-requests':
      return 'Zbyt wiele prób. Spróbuj ponownie za chwilę.';
    default:
      return err?.message || 'Błąd uwierzytelniania.';
  }
}

async function handleEmailLogin(event) {
  event.preventDefault();
  clearAuthError();
  const email = document.getElementById('loginEmail')?.value.trim();
  const password = document.getElementById('loginPassword')?.value || '';
  if (!window.angelFirebaseAuth?.loginWithEmail) {
    showAuthError('Moduł logowania nie jest jeszcze gotowy.');
    return;
  }
  try {
    pendingUnverifiedCredentials = { email, password };
    const user = await window.angelFirebaseAuth.loginWithEmail(email, password);
    pendingUnverifiedCredentials = null;
    await window.handleAuthStateChange(user);
    showToast('Zalogowano');
    closeAuthModal();
    if (window.location.hash === '#panel-administratora') openAdminPanelScreen();
    else if (window.location.hash === '#statusy-zamówień-klientów') openClientOrdersStatusScreen();
  } catch (err) {
    if (err?.code === 'auth/email-not-verified') {
      showAuthNotice(
        `Adres ${email} nie został jeszcze zweryfikowany. Logowanie będzie możliwe dopiero po kliknięciu linku w wiadomości e-mail (wysłaliśmy świeży link).`,
        true
      );
      return;
    }
    pendingUnverifiedCredentials = null;
    showAuthError(mapAuthError(err));
  }
}

function isEmailKnownInStoreBase(cleanEmail) {
  const known = new Set([
    ...(REGISTERED_EMAILS || []).map(normalizeEmail),
    ...(ADMIN_EMAILS || []).map(normalizeEmail),
    ...Object.keys(PROFILE_NAMES || {}).map(normalizeEmail)
  ].filter(Boolean));
  if (known.size === 0) return true;
  return known.has(cleanEmail);
}

async function handlePasswordResetRequest(event) {
  event.preventDefault();
  clearAuthError();
  const inp = document.getElementById('resetPasswordEmail');
  const email = normalizeEmail(inp?.value || '');
  if (!email || !email.includes('@')) {
    showAuthError('Podaj prawidłowy adres e-mail.');
    return;
  }
  if (!window.angelFirebaseAuth?.sendPasswordReset) {
    showAuthError('Moduł resetowania hasła nie jest jeszcze gotowy.');
    return;
  }
  if (!isEmailKnownInStoreBase(email)) {
    showAuthError('Podany adres e-mail nie występuje w bazie kont sklepu.');
    return;
  }

  try {
    await window.angelFirebaseAuth.sendPasswordReset(email);
    const loginEmailInp = document.getElementById('loginEmail');
    if (loginEmailInp) loginEmailInp.value = email;
    if (inp) inp.value = '';
    showAuthNotice(
      `Link do zresetowania hasła został wysłany na adres ${email}. Sprawdź skrzynkę odbiorczą (oraz folder SPAM).`,
      false
    );
    showToast('Wysłano link do resetu hasła');
  } catch (err) {
    if (err?.code === 'auth/user-not-found') {
      showAuthError('Podany adres e-mail nie występuje w bazie kont.');
      return;
    }
    showAuthError(mapAuthError(err));
  }
}

const handlePasswordReset = handlePasswordResetRequest;

async function handleResendVerification() {
  if (!pendingUnverifiedCredentials?.email || !pendingUnverifiedCredentials?.password) return;
  try {
    await window.angelFirebaseAuth?.resendVerificationForCredentials?.(
      pendingUnverifiedCredentials.email,
      pendingUnverifiedCredentials.password
    );
    showToast('Wysłano ponownie link weryfikacyjny');
  } catch (err) {
    showAuthError(mapAuthError(err));
  }
}

async function handleEmailRegister(event) {
  event.preventDefault();
  clearAuthError();
  const name = document.getElementById('registerName')?.value.trim();
  const email = normalizeEmail(document.getElementById('registerEmail')?.value || '');
  const password = document.getElementById('registerPassword')?.value || '';
  if (!window.angelFirebaseAuth?.registerWithEmail) {
    showAuthError('Moduł rejestracji nie jest jeszcze gotowy.');
    return;
  }
  try {
    pendingUnverifiedCredentials = { email, password };
    if (email && !REGISTERED_EMAILS.includes(email)) {
      REGISTERED_EMAILS.push(email);
      exposeDebugState();
    }
    if (email && name) {
      PROFILE_NAMES[email] = name;
      await window.angelFirebaseStore?.saveProfileNames?.(PROFILE_NAMES);
    }
    await window.angelFirebaseAuth.registerWithEmail(name, email, password);
    switchAuthTab('login');
    const loginEmailInp = document.getElementById('loginEmail');
    if (loginEmailInp) loginEmailInp.value = email;
    showAuthNotice(
      `Konto utworzone (domyślnie jako Klient). Wysłaliśmy link weryfikacyjny na ${email}. Zweryfikuj adres e-mail przed zalogowaniem.`,
      true
    );
  } catch (err) {
    showAuthError(mapAuthError(err));
  }
}

async function handleLogout() {
  clearAuthError();
  try {
    await window.angelFirebaseAuth?.logoutUser?.();
    showToast('Wylogowano');
    closeAuthModal();
  } catch (err) {
    showAuthError(mapAuthError(err));
  }
}

/* ==================== ULUBIONE, KOSZYK, KODY, ZAMÓWIENIE I PŁATNOŚĆ ==================== */

function toggleWishlist(productId, event) {
  if (event) event.stopPropagation();
  const idx = state.wishlist.indexOf(productId);
  if (idx === -1) {
    state.wishlist.push(productId);
    showToast('Dodano do ulubionych');
  } else {
    state.wishlist.splice(idx, 1);
    showToast('Usunięto z ulubionych');
  }
  saveUserWorkspaceState();
  updateWishlistButtonUI();
  renderProductsGrid();
}

function updateWishlistButtonUI() {
  const badge = document.getElementById('wishlistCountBadge');
  const btn = document.getElementById('wishlistFilterBtn');
  const icon = document.getElementById('wishlistNavIcon');
  if (badge) {
    badge.textContent = String(state.wishlist.length);
    badge.classList.toggle('hidden', state.wishlist.length === 0);
  }
  if (btn) {
    btn.classList.toggle('border-rose-500', state.wishlistOnly);
    btn.classList.toggle('bg-rose-50', state.wishlistOnly);
    btn.classList.toggle('text-rose-600', state.wishlistOnly);
  }
  if (icon) icon.setAttribute('fill', state.wishlistOnly ? 'currentColor' : 'none');
}

function addToCart(productId, customSize) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;
  const size = customSize || state.selectedSizes[productId] || product.sizes?.[0]?.label || '';
  if (!size) {
    showToast('Brak wybranego rozmiaru');
    return;
  }
  const maxStock = getStock(product.id, size);
  if (maxStock <= 0) {
    showToast(`Brak w rozmiarze ${size}`);
    return;
  }

  const price = getEffectivePrice(product);
  const existing = state.cart.find((item) => item.id === product.id && item.size === size);
  const currentQty = existing ? existing.qty : 0;
  if (currentQty + 1 > maxStock) {
    showToast(`Maksymalnie ${maxStock} szt.`);
    return;
  }

  if (existing) {
    existing.qty += 1;
    existing.price = price;
  } else {
    state.cart.push({ id: product.id, name: product.name, category: product.category, price, size, qty: 1, image: product.image });
  }

  saveUserWorkspaceState();
  updateCartUI();
  renderProductsGrid();
  if (state.view === 'detail' && state.activeProductId === product.id) renderProductDetailContent(product.id);
  showToast(`Dodano do koszyka (${product.name}, ${size})`);
}

function changeCartQty(index, delta) {
  const item = state.cart[index];
  if (!item) return;
  if (delta > 0 && item.qty + delta > getStock(item.id, item.size)) {
    showToast('Osiągnięto dostępny stan');
    return;
  }
  item.qty += delta;
  if (item.qty <= 0) state.cart.splice(index, 1);
  saveUserWorkspaceState();
  updateCartUI();
  renderCheckoutCartView();
  renderPaymentSummary();
  renderProductsGrid();
  if (state.view === 'detail' && state.activeProductId) renderProductDetailContent(state.activeProductId);
}

function removeCartItem(index) {
  state.cart.splice(index, 1);
  saveUserWorkspaceState();
  updateCartUI();
  renderCheckoutCartView();
  renderPaymentSummary();
  renderProductsGrid();
  if (state.view === 'detail' && state.activeProductId) renderProductDetailContent(state.activeProductId);
}

function doesItemMatchPromo(item, promo) {
  if (!promo) return false;
  const prod = PRODUCTS.find((p) => p.id === item.id);
  const itemCategory = slugifyText(item.category || prod?.category || '');
  if (promo.scopeType === 'single' || promo.scopeType === 'multiple') {
    return Array.isArray(promo.productIds) && promo.productIds.includes(item.id);
  }
  if (promo.scopeType === 'category') {
    return Boolean(promo.categorySlug) && itemCategory === slugifyText(promo.categorySlug);
  }
  return false;
}

function getSelectedDeliveryFee() {
  const threshold = getFreeShippingThreshold();
  const itemsSubtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  if (itemsSubtotal === 0 || CARRIERS.length === 0 || (threshold > 0 && itemsSubtotal >= threshold)) return 0;

  const carrierId = document.getElementById('carrierSelect')?.value || CARRIERS[0].id;
  const carrier = CARRIERS.find((c) => c.id === carrierId) || CARRIERS[0];
  const mode = document.getElementById('deliveryModeSelect')?.value || (carrier.supportsLocker ? 'locker' : 'courier');
  return mode === 'courier' ? Number(carrier.courierFee || 0) : Number(carrier.lockerFee || 0);
}

function calculateCartTotals() {
  const threshold = getFreeShippingThreshold();
  const itemsSubtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  let discount = 0;
  let promoMessage = '';

  const activePromo = state.promoCode ? PROMO_CODES.find((pr) => pr.code === state.promoCode) : null;
  if (activePromo) {
    const eligibleItems = state.cart.filter((item) => doesItemMatchPromo(item, activePromo));
    const eligibleSubtotal = eligibleItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const eligibleQty = eligibleItems.reduce((sum, item) => sum + item.qty, 0);

    if (eligibleSubtotal > 0) {
      discount =
        activePromo.discountType === 'percent'
          ? Math.round(eligibleSubtotal * (Math.min(100, activePromo.value) / 100))
          : Math.min(eligibleSubtotal, activePromo.value * eligibleQty);
      promoMessage = `${activePromo.code} (${describePromoScope(activePromo)}): −${formatPLN(discount)}`;
    } else {
      promoMessage = `Kod ${activePromo.code} nie obejmuje żadnego towaru w koszyku (${describePromoScope(activePromo)})`;
    }
  }

  const discountedSubtotal = Math.max(0, itemsSubtotal - discount);
  const shippingCost = getSelectedDeliveryFee();
  const total = discountedSubtotal + shippingCost;
  const remainingForFreeShipping = threshold > 0 ? Math.max(0, threshold - discountedSubtotal) : 0;
  const freeShippingProgress =
    threshold <= 0 ? 100 : Math.min(100, Math.round((discountedSubtotal / threshold) * 100));

  return { itemsSubtotal, discount, promoMessage, discountedSubtotal, shippingCost, total, remainingForFreeShipping, freeShippingProgress, threshold };
}

function applyCheckoutScreenPromo() {
  const code = (document.getElementById('checkoutPromoInput')?.value || '').trim().toUpperCase();
  const found = PROMO_CODES.find((pr) => pr.code === code);
  if (!code || !found) {
    showToast('Nieprawidłowy kod rabatowy');
    return;
  }
  state.promoCode = found.code;
  saveUserWorkspaceState();
  renderCheckoutCartView();
  showToast(`Zastosowano kod ${found.code}`);
}

function removePromoCode() {
  state.promoCode = null;
  const input = document.getElementById('checkoutPromoInput');
  if (input) input.value = '';
  saveUserWorkspaceState();
  renderCheckoutCartView();
  renderPaymentSummary();
}

function updateCartUI() {
  const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const totals = calculateCartTotals();

  const badge = document.getElementById('cartCountBadge');
  if (badge) badge.textContent = String(totalQty);
  const headerSub = document.getElementById('cartHeaderSubtotal');
  if (headerSub) headerSub.textContent = formatPLN(totals.itemsSubtotal);
  const drawerCount = document.getElementById('drawerItemCount');
  if (drawerCount) drawerCount.textContent = `${totalQty} szt.`;
  const subtotalEl = document.getElementById('cartSubtotalLabel');
  if (subtotalEl) subtotalEl.textContent = formatPLN(totals.itemsSubtotal);

  const freeText = document.getElementById('freeShippingText');
  const freeBar = document.getElementById('freeShippingBar');
  if (freeBar) freeBar.style.width = `${totals.freeShippingProgress}%`;
  if (freeText) {
    if (totals.threshold === 0) {
      freeText.textContent = 'Darmowa dostawa dla każdego zamówienia.';
    } else if (totals.itemsSubtotal === 0) {
      freeText.textContent = `Darmowa dostawa od ${formatPLN(totals.threshold)}.`;
    } else if (totals.remainingForFreeShipping > 0) {
      freeText.textContent = `Brakuje ${formatPLN(totals.remainingForFreeShipping)} do darmowej dostawy (od ${formatPLN(totals.threshold)})`;
    } else {
      freeText.textContent = 'Darmowa dostawa aktywna';
    }
  }

  const checkoutBtn = document.getElementById('checkoutBtn');
  if (checkoutBtn) checkoutBtn.disabled = state.cart.length === 0;

  const container = document.getElementById('cartItemsContainer');
  if (!container) return;

  if (state.cart.length === 0) {
    container.innerHTML = `<div class="text-center py-12 text-sm text-zinc-500">Koszyk jest pusty.</div>`;
    return;
  }

  container.innerHTML = state.cart
    .map(
      (item, idx) => `
      <div class="flex gap-3.5 p-3 rounded-2xl border border-zinc-200/80 bg-white">
        <img src="${escapeXml(item.image)}" alt="${escapeXml(item.name)}" onerror="handleImageFallback(this)" class="w-20 h-20 rounded-xl object-cover bg-zinc-100 shrink-0" />
        <div class="flex-1 min-w-0">
          <div class="flex items-start justify-between gap-2">
            <h4 class="font-bold text-sm text-zinc-900 truncate">${escapeXml(item.name)}</h4>
            <button type="button" onclick="removeCartItem(${idx})" class="text-zinc-400 hover:text-rose-600 text-xs font-bold">Usuń</button>
          </div>
          <p class="text-xs text-zinc-500 mt-0.5">Rozmiar: <strong class="text-zinc-800">${escapeXml(item.size)}</strong></p>
          <div class="mt-2.5 flex items-center justify-between">
            <div class="inline-flex items-center rounded-xl border border-zinc-200 bg-zinc-50">
              <button type="button" onclick="changeCartQty(${idx}, -1)" class="w-7 h-7 font-bold">−</button>
              <span class="px-2.5 text-xs font-bold">${item.qty}</span>
              <button type="button" onclick="changeCartQty(${idx}, 1)" class="w-7 h-7 font-bold">+</button>
            </div>
            <span class="text-sm font-black text-zinc-900">${formatPLN(item.price * item.qty)}</span>
          </div>
        </div>
      </div>
    `
    )
    .join('');
}

function openCartDrawer() {
  const overlay = document.getElementById('cartDrawerOverlay');
  const backdrop = document.getElementById('cartBackdrop');
  const panel = document.getElementById('cartPanel');
  if (!overlay || !backdrop || !panel) return;
  overlay.classList.remove('hidden');
  requestAnimationFrame(() => {
    backdrop.classList.remove('opacity-0');
    panel.classList.remove('translate-x-full');
  });
}

function closeCartDrawer() {
  const overlay = document.getElementById('cartDrawerOverlay');
  const backdrop = document.getElementById('cartBackdrop');
  const panel = document.getElementById('cartPanel');
  if (!overlay || !backdrop || !panel) return;
  backdrop.classList.add('opacity-0');
  panel.classList.add('translate-x-full');
  setTimeout(() => overlay.classList.add('hidden'), 300);
}

function openCheckoutScreen() {
  if (state.cart.length === 0) return;
  closeCartDrawer();
  state.checkoutStep = 'cart';
  document.getElementById('checkoutStepCartView')?.classList.remove('hidden');
  document.getElementById('checkoutStepPaymentView')?.classList.add('hidden');
  document.getElementById('checkoutOrderedView')?.classList.add('hidden');
  const ind = document.getElementById('checkoutStepIndicator');
  if (ind) ind.textContent = 'Krok 1: Koszyk i kod rabatowy';
  renderCheckoutCartView();
  setActiveScreen('checkout');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderCheckoutCartView() {
  const itemsBox = document.getElementById('checkoutScreenCartItems');
  const summaryBox = document.getElementById('checkoutScreenSummaryBox');
  const promoRow = document.getElementById('checkoutScreenPromoRow');
  const promoText = document.getElementById('checkoutScreenPromoText');
  if (!itemsBox || !summaryBox) return;

  itemsBox.innerHTML =
    state.cart.length === 0
      ? `<div class="text-sm text-zinc-500 py-6">Koszyk jest pusty.</div>`
      : state.cart
          .map(
            (item, idx) => `
          <div class="flex items-center justify-between gap-3 p-3 rounded-2xl border border-zinc-200 bg-zinc-50/60">
            <div class="flex items-center gap-3 min-w-0">
              <img src="${escapeXml(item.image)}" alt="${escapeXml(item.name)}" onerror="handleImageFallback(this)" class="w-14 h-14 rounded-xl object-cover bg-zinc-100 shrink-0" />
              <div class="min-w-0">
                <div class="font-bold text-sm text-zinc-900 truncate">${escapeXml(item.name)}</div>
                <div class="text-xs text-zinc-500">Rozmiar: <strong>${escapeXml(item.size)}</strong> &times; ${item.qty}</div>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="text-sm font-black text-zinc-900">${formatPLN(item.price * item.qty)}</span>
              <button type="button" onclick="removeCartItem(${idx})" class="text-xs font-bold text-rose-600 hover:underline">Usuń</button>
            </div>
          </div>
        `
          )
          .join('');

  const totals = calculateCartTotals();
  if (promoRow && promoText) {
    if (state.promoCode) {
      promoRow.classList.remove('hidden');
      promoRow.classList.add('flex');
      promoText.textContent = totals.promoMessage;
    } else {
      promoRow.classList.add('hidden');
      promoRow.classList.remove('flex');
    }
  }

  summaryBox.innerHTML = `
    <div class="flex justify-between text-zinc-600">
      <span>Wartość produktów</span>
      <span class="font-bold text-zinc-900">${formatPLN(totals.itemsSubtotal)}</span>
    </div>
    ${
      totals.discount > 0
        ? `<div class="flex justify-between text-emerald-700 font-bold">
            <span>Rabat</span>
            <span>−${formatPLN(totals.discount)}</span>
          </div>`
        : ''
    }
    <div class="flex justify-between text-base font-black text-zinc-900 pt-2 border-t border-zinc-200">
      <span>Razem (przed wyborem dostawy)</span>
      <span>${formatPLN(totals.discountedSubtotal)}</span>
    </div>
  `;
}

function goToPaymentStep() {
  if (state.cart.length === 0) {
    showToast('Koszyk jest pusty');
    return;
  }
  state.checkoutStep = 'payment';
  document.getElementById('checkoutStepCartView')?.classList.add('hidden');
  document.getElementById('checkoutStepPaymentView')?.classList.remove('hidden');
  const ind = document.getElementById('checkoutStepIndicator');
  if (ind) ind.textContent = 'Krok 2: Dostawa i płatność kartą';
  populateCheckoutCarriers();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function backToCheckoutCartStep() {
  state.checkoutStep = 'cart';
  document.getElementById('checkoutStepPaymentView')?.classList.add('hidden');
  document.getElementById('checkoutStepCartView')?.classList.remove('hidden');
  const ind = document.getElementById('checkoutStepIndicator');
  if (ind) ind.textContent = 'Krok 1: Koszyk i kod rabatowy';
  renderCheckoutCartView();
}

function handleCarrierOrModeChange() {
  if (CARRIERS.length === 0) {
    renderPaymentSummary();
    return;
  }

  const carrierId = document.getElementById('carrierSelect')?.value || CARRIERS[0].id;
  const carrier = CARRIERS.find((c) => c.id === carrierId) || CARRIERS[0];
  const mode = document.getElementById('deliveryModeSelect')?.value || (carrier.supportsLocker ? 'locker' : 'courier');

  const pickupBox = document.getElementById('pickupPointBox');
  const pickupLabel = document.getElementById('pickupPointLabel');
  const pickupInp = document.getElementById('pickupPointInput');
  const courierBox = document.getElementById('courierAddressBox');
  const courierInp = document.getElementById('courierAddressInput');

  if (mode === 'locker') {
    pickupBox?.classList.remove('hidden');
    courierBox?.classList.add('hidden');
    if (pickupLabel) pickupLabel.textContent = `Punkt odbioru / Paczkomat (${carrier.name}) *`;
    if (pickupInp) pickupInp.required = true;
    if (courierInp) courierInp.required = false;
  } else {
    pickupBox?.classList.add('hidden');
    courierBox?.classList.remove('hidden');
    if (pickupInp) pickupInp.required = false;
    if (courierInp) courierInp.required = true;
  }

  renderPaymentSummary();
}

function renderPaymentSummary() {
  const box = document.getElementById('paymentOrderSummaryBox');
  if (!box) return;
  const totals = calculateCartTotals();

  if (CARRIERS.length === 0) {
    box.innerHTML = `<div class="text-zinc-500">Brak skonfigurowanych przewoźników.</div>`;
    return;
  }

  const carrierId = document.getElementById('carrierSelect')?.value || CARRIERS[0].id;
  const carrier = CARRIERS.find((c) => c.id === carrierId) || CARRIERS[0];
  const mode = document.getElementById('deliveryModeSelect')?.value || (carrier.supportsLocker ? 'locker' : 'courier');
  const modeLabel = mode === 'locker' ? 'Punkt odbioru / Paczkomat' : 'Kurier';

  const shippingLabel =
    totals.threshold === 0
      ? 'Dostawa (darmowa dla każdego zamówienia)'
      : `Dostawa (gratis od ${formatPLN(totals.threshold)})`;

  box.innerHTML = `
    <div class="font-bold text-zinc-900">Dostawa: ${escapeXml(carrier.name)} — ${escapeXml(modeLabel)}</div>
    <div class="flex justify-between text-zinc-600 pt-1">
      <span>Produkty</span>
      <span class="font-semibold text-zinc-900">${formatPLN(totals.itemsSubtotal)}</span>
    </div>
    ${
      totals.discount > 0
        ? `<div class="flex justify-between text-emerald-700 font-semibold">
            <span>Rabat</span>
            <span>−${formatPLN(totals.discount)}</span>
          </div>`
        : ''
    }
    <div class="flex justify-between text-zinc-600">
      <span>${escapeXml(shippingLabel)}</span>
      <span class="font-semibold text-zinc-900">${totals.shippingCost === 0 ? 'GRATIS' : formatPLN(totals.shippingCost)}</span>
    </div>
    <div class="flex justify-between text-sm font-black text-zinc-900 pt-2 border-t border-zinc-200">
      <span>Do zapłaty</span>
      <span>${formatPLN(totals.total)}</span>
    </div>
  `;
}

async function submitCardOrder(event) {
  event.preventDefault();
  if (state.cart.length === 0 || CARRIERS.length === 0) return;

  for (const item of state.cart) {
    if (getStock(item.id, item.size) < item.qty) {
      showToast(`Brak wystarczającego stanu dla ${item.name} (${item.size})`);
      return;
    }
  }

  const carrierId = document.getElementById('carrierSelect')?.value || CARRIERS[0].id;
  const carrier = CARRIERS.find((c) => c.id === carrierId) || CARRIERS[0];
  const mode = document.getElementById('deliveryModeSelect')?.value || (carrier.supportsLocker ? 'locker' : 'courier');
  const modeLabel = mode === 'locker' ? 'Punkt odbioru / Paczkomat' : 'Kurier';
  const locationDetail =
    mode === 'locker'
      ? (document.getElementById('pickupPointInput')?.value || '').trim()
      : (document.getElementById('courierAddressInput')?.value || '').trim();

  if (!locationDetail) {
    showToast('Podaj punkt odbioru lub adres dostawy');
    return;
  }

  const totals = calculateCartTotals();
  const orderNum = `#AK-${Math.floor(10000 + Math.random() * 90000)}`;

  const touchedProductIds = new Set();
  state.cart.forEach((item) => {
    const prod = PRODUCTS.find((p) => p.id === item.id);
    if (prod && Array.isArray(prod.sizes)) {
      const szObj = prod.sizes.find((s) => s.label === item.size);
      if (szObj) {
        szObj.qty = Math.max(0, Number(szObj.qty || 0) - item.qty);
        touchedProductIds.add(prod.id);
      }
    }
  });

  for (const pid of touchedProductIds) {
    const updatedProd = PRODUCTS.find((p) => p.id === pid);
    if (updatedProd) await window.angelFirebaseStore?.saveProduct?.(updatedProd);
  }

  const orderObj = {
    id: orderNum,
    status: 'Zamówiono',
    date: new Date().toLocaleString('pl-PL'),
    updatedAt: Date.now(),
    customerName: state.currentUser ? getEffectiveUserDisplayName(state.currentUser) : 'Klient',
    customerEmail: state.currentUser?.email || '',
    delivery: `${carrier.name} — ${modeLabel} (${locationDetail})`,
    items: state.cart.map((i) => ({ ...i })),
    totals
  };

  state.orders.unshift(orderObj);
  await window.angelFirebaseStore?.saveOrder?.(orderObj);

  state.cart = [];
  state.promoCode = null;
  saveUserWorkspaceState();
  updateOrdersBadge();
  updateCartUI();
  renderProductsGrid();
  syncClientOrdersScreen();

  state.checkoutStep = 'ordered';
  document.getElementById('confirmedOrderIdText').textContent = orderNum;
  document.getElementById('checkoutStepCartView')?.classList.add('hidden');
  document.getElementById('checkoutStepPaymentView')?.classList.add('hidden');
  document.getElementById('checkoutOrderedView')?.classList.remove('hidden');
  const ind = document.getElementById('checkoutStepIndicator');
  if (ind) ind.textContent = 'Zamówiono';
  document.getElementById('paymentAndDeliveryForm')?.reset();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ==================== STATUSY ZAMÓWIEŃ ==================== */

function updateOrdersBadge() {
  const badge = document.getElementById('ordersCountBadge');
  if (!badge) return;
  badge.textContent = String(state.orders.length);
  badge.classList.toggle('hidden', state.orders.length === 0);
}

function openOrdersModal() {
  const listEl = document.getElementById('ordersHistoryList');
  if (listEl) {
    if (state.orders.length === 0) {
      listEl.innerHTML = `<div class="text-center py-10 text-sm text-zinc-500">Brak zamówień.</div>`;
    } else {
      listEl.innerHTML = state.orders
        .map(
          (ord) => `
          <div class="p-4 rounded-2xl border border-zinc-200 bg-zinc-50/70 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="font-black text-sm text-zinc-900">${escapeXml(ord.id)}</span>
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                ${escapeXml(ord.status || 'Zamówiono')}
              </span>
            </div>
            <div class="text-xs text-zinc-500">${escapeXml(ord.date)}</div>
            <div class="text-xs text-zinc-700 font-medium">${escapeXml(ord.delivery || '')}</div>
            <div class="border-t border-zinc-200 pt-2 space-y-1">
              ${(ord.items || [])
                .map(
                  (it) => `
                  <div class="flex justify-between text-xs text-zinc-800">
                    <span>${escapeXml(it.name)} (${escapeXml(it.size)}) &times; ${it.qty}</span>
                    <span class="font-bold">${formatPLN(it.price * it.qty)}</span>
                  </div>
                `
                )
                .join('')}
            </div>
            <div class="flex justify-between text-sm font-black text-zinc-900 pt-1 border-t border-zinc-200">
              <span>Razem</span>
              <span>${formatPLN(ord.totals?.total || 0)}</span>
            </div>
          </div>
        `
        )
        .join('');
    }
  }
  const overlay = document.getElementById('ordersModalOverlay');
  overlay?.classList.remove('hidden');
  overlay?.classList.add('flex');
}

function closeOrdersModal() {
  const overlay = document.getElementById('ordersModalOverlay');
  overlay?.classList.add('hidden');
  overlay?.classList.remove('flex');
}

async function updateClientOrderStatus(orderId, newStatus) {
  let updatedOrder = null;
  state.orders = state.orders.map((ord) => {
    if (ord.id !== orderId) return ord;
    updatedOrder = { ...ord, status: newStatus, updatedAt: Date.now() };
    return updatedOrder;
  });
  if (updatedOrder) await window.angelFirebaseStore?.saveOrder?.(updatedOrder);
  syncClientOrdersScreen();
  showToast(`Zmieniono status ${orderId}: ${newStatus}`);
}

function syncClientOrdersScreen() {
  const guard = document.getElementById('clientOrdersGuardNotice');
  const content = document.getElementById('clientOrdersAuthorizedContent');
  if (!guard || !content) return;

  if (!isCurrentUserAdmin()) {
    guard.classList.remove('hidden');
    content.classList.add('hidden');
    return;
  }

  guard.classList.add('hidden');
  content.classList.remove('hidden');

  if (state.orders.length === 0) {
    content.innerHTML = `<div class="bg-white rounded-3xl border border-zinc-200 p-8 text-center text-sm text-zinc-500">Brak zamówień klientów.</div>`;
    return;
  }

  content.innerHTML = state.orders
    .map(
      (ord) => `
      <div class="bg-white rounded-3xl border border-zinc-200 p-5 sm:p-6 space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100">
          <div>
            <div class="font-black text-base text-zinc-900">${escapeXml(ord.id)}</div>
            <div class="text-xs text-zinc-500">
              ${escapeXml(ord.customerName || 'Klient')} ${ord.customerEmail ? `(${escapeXml(ord.customerEmail)})` : ''} &bull; ${escapeXml(ord.date)}
            </div>
            <div class="text-xs text-zinc-700 font-medium mt-0.5">${escapeXml(ord.delivery || '')}</div>
          </div>

          <div class="flex items-center gap-2">
            <label for="statusSelect-${escapeXml(ord.id)}" class="text-xs font-bold text-zinc-600">Status:</label>
            <select
              id="statusSelect-${escapeXml(ord.id)}"
              onchange="updateClientOrderStatus('${escapeXml(ord.id)}', this.value)"
              class="px-3 py-2 rounded-xl border border-zinc-200 bg-zinc-50 text-xs font-extrabold text-zinc-900 focus:border-zinc-900 focus:outline-none"
            >
              ${ORDER_STATUSES.map(
                (st) => `<option value="${escapeXml(st)}" ${ord.status === st ? 'selected' : ''}>${escapeXml(st)}</option>`
              ).join('')}
            </select>
          </div>
        </div>

        <div class="space-y-1">
          ${(ord.items || [])
            .map(
              (it) => `
              <div class="flex justify-between text-xs text-zinc-800">
                <span>${escapeXml(it.name)} (${escapeXml(it.size)}) &times; ${it.qty}</span>
                <span class="font-bold">${formatPLN(it.price * it.qty)}</span>
              </div>
            `
            )
            .join('')}
        </div>

        <div class="flex justify-between text-sm font-black text-zinc-900 pt-2 border-t border-zinc-100">
          <span>Wartość zamówienia</span>
          <span>${formatPLN(ord.totals?.total || 0)}</span>
        </div>
      </div>
    `
    )
    .join('');
}

/* ==================== OBSŁUGA HASHA I ŚCIEŻEK ==================== */

function handleHashNavigation() {
  const cleanPath = String(window.location.pathname || '')
    .replace(/\/+$/, '')
    .split('/')
    .pop()
    .trim();

  if (cleanPath && CLEAN_DOC_SLUGS[cleanPath]) {
    const basePath = getStoreBasePath();
    const targetPath = `${basePath}/${CLEAN_DOC_SLUGS[cleanPath]}`.replace(/\/{2,}/g, '/');
    if (window.location.pathname !== targetPath) {
      window.location.replace(`${window.location.origin}${targetPath}`);
    }
    return;
  }

  const rawHash = decodeURIComponent(window.location.hash || '').replace(/^#/, '').trim();
  if (!rawHash) return;

  if (CLEAN_DOC_SLUGS[rawHash]) {
    navigateCleanPage(rawHash);
    return;
  }

  if (rawHash === 'panel-administratora') {
    openAdminPanelScreen();
    return;
  }

  if (rawHash === 'statusy-zamówień-klientów' || rawHash === 'statusy-zamowien-klientow') {
    openClientOrdersStatusScreen();
    return;
  }

  const matchedProduct = PRODUCTS.find((p) => getProductSlug(p) === rawHash || p.id === rawHash);
  if (matchedProduct) openProductDetailScreen(matchedProduct.id);
}

/* ==================== NARZĘDZIA POMOCNICZE ==================== */

function formatPLN(amount) {
  return `${Number(amount || 0).toLocaleString('pl-PL')} zł`;
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

let toastTimeout = null;
function showToast(msg) {
  const banner = document.getElementById('toastBanner');
  const textEl = document.getElementById('toastMessage');
  if (!banner || !textEl) return;
  textEl.textContent = msg;
  banner.classList.remove('opacity-0', 'translate-y-3');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    banner.classList.add('opacity-0', 'translate-y-3');
  }, 2600);
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeCartDrawer();
    closeOrdersModal();
    closeAuthModal();
  }
});

window.addEventListener('hashchange', handleHashNavigation);

(function init() {
  exposeDebugState();
  const yearSpan = document.getElementById('yearSpan');
  if (yearSpan) yearSpan.textContent = String(new Date().getFullYear());

  loadBrowserCookieConsent();
  renderCookieBanner();
  renderFreeShippingSettingsUI();
  renderTopBanners();
  renderCategoriesUI();
  renderDraftAdminSizes();
  updateAdminPricePreview();
  updateOrdersBadge();
  updateWishlistButtonUI();
  renderProductsGrid();
  updateCartUI();

  if (window.angelFirebaseStore) {
    initFirebaseStoreSync();
  } else {
    handleHashNavigation();
  }
})();
