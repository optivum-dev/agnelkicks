<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Angel Kicks — Sklep Sneakers &amp; Streetwear</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
          },
          colors: {
            brand: {
              dark: '#0A0A0C',
              surface: '#131318',
              accent: '#E11D48',
              accentHover: '#BE123C',
            }
          }
        }
      }
    };
  </script>
  <link rel="stylesheet" href="style.css" />
  <style>
    body { font-family: 'Inter', system-ui, -apple-system, sans-serif; }
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
    .card-hover { transition: transform 0.25s ease, box-shadow 0.25s ease; }
    .card-hover:hover { transform: translateY(-4px); box-shadow: 0 20px 35px -15px rgba(10, 10, 12, 0.14); }
    .drawer-backdrop { transition: opacity 0.3s ease; }
    .drawer-panel { transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1); }
  </style>
</head>
<body class="min-h-screen flex flex-col bg-[#F8F8FA] text-[#0A0A0C]">

  <!-- Dynamiczne banery dodawane przez administratora -->
  <div id="topBannersContainer" class="empty:hidden divide-y divide-white/10"></div>

  <!-- Główna nawigacja -->
  <header class="sticky top-0 z-40 glass-nav border-b border-zinc-200/80 bg-white/90 backdrop-blur">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16 sm:h-20 gap-3">
        <!-- Logo Angel Kicks -->
        <a href="./" onclick="openAllCatalogScreen(event)" class="flex items-center gap-2.5 shrink-0 group">
          <div class="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#0A0A0C] text-white flex items-center justify-center shadow-sm group-hover:bg-rose-600 transition-colors">
            <svg class="w-6 h-6" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M4.5 19.5C4.5 18.2 5.4 17.2 6.7 17L10.8 16.4L15.4 11.2C16.1 10.4 17.3 10.3 18.1 11L19.4 12.1L17.9 13.8L19.2 14.9L20.7 13.2L22.1 14.4L20.8 15.9L22.1 17L23.4 15.5L26.8 17.6C27.5 18 27.9 18.8 27.9 19.6V21.5H4.5V19.5Z" fill="currentColor"/>
              <path d="M4.5 23.2H27.9" stroke="#FB7185" stroke-width="2.2" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="leading-tight">
            <div class="font-black text-base sm:text-lg tracking-tight text-[#0A0A0C]">
              ANGEL KICKS
            </div>
            <p class="text-[11px] sm:text-xs text-zinc-500 font-medium hidden sm:block">Sneakers &amp; Streetwear</p>
          </div>
        </a>

        <!-- Dynamiczne zakładki kategorii -->
        <nav id="headerCategoriesNav" class="hidden lg:flex items-center gap-1 text-sm font-semibold text-zinc-700" aria-label="Kategorie główne"></nav>

        <!-- Akcje: Profil / Konto + Zamówienia + Ulubione + Koszyk -->
        <div class="flex items-center gap-2 shrink-0">
          <button
            id="authNavBtn"
            type="button"
            onclick="openAuthModal('login')"
            class="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-800 text-xs sm:text-sm font-bold transition-colors"
          >
            <span id="authAvatarDot" class="w-2 h-2 rounded-full bg-zinc-300"></span>
            <span id="authNavLabel" class="max-w-[140px] truncate">Zaloguj</span>
          </button>

          <button
            id="ordersHistoryBtn"
            type="button"
            onclick="openOrdersModal()"
            title="Statusy zamówień"
            class="relative p-2.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 transition-colors"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <span id="ordersCountBadge" class="hidden -top-1.5 -right-1.5 absolute min-w-[18px] h-[18px] px-1 rounded-full bg-zinc-900 text-white text-[10px] font-bold flex items-center justify-center">0</span>
          </button>

          <button
            id="wishlistFilterBtn"
            type="button"
            onclick="toggleWishlistOnly()"
            title="Ulubione"
            class="relative p-2.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 transition-colors"
          >
            <svg id="wishlistNavIcon" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            <span id="wishlistCountBadge" class="hidden -top-1.5 -right-1.5 absolute min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">0</span>
          </button>

          <button
            type="button"
            onclick="openCartDrawer()"
            class="relative flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#0A0A0C] hover:bg-zinc-800 text-white text-sm font-semibold transition-all shadow-sm active:scale-[0.98]"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            <span class="hidden sm:inline">Koszyk</span>
            <span id="cartHeaderSubtotal" class="hidden xl:inline text-xs text-zinc-300 font-medium">0 zł</span>
            <span id="cartCountBadge" class="min-w-[20px] h-5 px-1.5 rounded-full bg-rose-600 text-white text-xs font-bold flex items-center justify-center">0</span>
          </button>
        </div>
      </div>
    </div>
  </header>

  <main class="flex-1">
    <!-- EKRAN 1: Katalog wszystkich towarów -->
    <section id="catalogScreen" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <span class="text-xs font-bold uppercase tracking-wider text-rose-600">Katalog sklepu</span>
          <h1 id="catalogHeading" class="text-2xl sm:text-4xl font-black tracking-tight text-[#0A0A0C]">Wszystkie towary</h1>
          <p id="catalogSubheading" class="text-sm text-zinc-500 mt-1">Brak dodanych towarów w katalogu</p>
        </div>

        <!-- Wyszukiwarka i filtry -->
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-wrap">
          <div class="relative min-w-[220px] sm:w-64">
            <svg class="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8" />
              <path stroke-linecap="round" d="m21 21-4.35-4.35" />
            </svg>
            <input
              id="searchInput"
              type="search"
              placeholder="Szukaj po nazwie lub opisie..."
              oninput="handleSearch(this.value)"
              class="w-full pl-9 pr-8 py-2.5 text-sm bg-white rounded-xl border border-zinc-200 focus:border-zinc-900 focus:outline-none"
            />
            <button
              id="clearSearchBtn"
              type="button"
              onclick="clearSearch()"
              title="Wyczyść"
              class="hidden absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-800 p-0.5"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <label class="inline-flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-zinc-200 text-xs sm:text-sm font-semibold text-zinc-700 cursor-pointer select-none">
            <input id="inStockOnlyCheckbox" type="checkbox" onchange="toggleInStockOnly(this.checked)" class="rounded border-zinc-300 text-rose-600 focus:ring-rose-500" />
            <span>Tylko dostępne</span>
          </label>

          <label class="inline-flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-zinc-200 text-xs sm:text-sm font-semibold text-zinc-700 cursor-pointer select-none">
            <input id="discountedOnlyCheckbox" type="checkbox" onchange="toggleDiscountedOnly(this.checked)" class="rounded border-zinc-300 text-rose-600 focus:ring-rose-500" />
            <span>Tylko z rabatem</span>
          </label>

          <select
            id="sortSelect"
            onchange="handleSortChange(this.value)"
            class="px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-sm font-semibold text-zinc-800 focus:border-zinc-900 focus:outline-none cursor-pointer"
          >
            <option value="newest">Sortuj: Najnowsze</option>
            <option value="price-asc">Cena: rosnąco</option>
            <option value="price-desc">Cena: malejąco</option>
          </select>
        </div>
      </div>

      <!-- Dynamiczny pasek filtrów kategorii -->
      <div id="categoryPillsBar" class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-6 border-b border-zinc-200/80" role="tablist" aria-label="Filtry kategorii"></div>

      <!-- Stan pustego katalogu / braku wyników -->
      <div id="emptyState" class="rounded-3xl bg-white border border-zinc-200 p-10 text-center my-6">
        <div class="w-12 h-12 rounded-2xl bg-zinc-100 text-zinc-600 flex items-center justify-center mx-auto mb-3 font-black text-lg">
          AK
        </div>
        <h2 id="emptyStateTitle" class="text-lg font-extrabold text-zinc-900">Katalog jest jeszcze pusty</h2>
        <p id="emptyStateDesc" class="text-sm text-zinc-500 mt-1 max-w-md mx-auto">
          Brak produktów testowych. Katalog jest uzupełniany przez administratora sklepu.
        </p>
        <div class="mt-5 flex items-center justify-center gap-2.5 flex-wrap">
          <button type="button" onclick="resetAllFilters(event)" class="px-5 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-sm font-bold transition-colors">
            Resetuj filtry
          </button>
        </div>
      </div>

      <!-- Siatka produktów -->
      <div id="productsGrid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6"></div>
    </section>

    <!-- EKRAN 2: Szczegóły wybranego produktu (#nazwa-towaru) -->
    <section id="productDetailScreen" class="hidden max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div class="mb-6 flex items-center justify-between gap-4 flex-wrap">
        <button
          type="button"
          onclick="openAllCatalogScreen(event)"
          class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-100 border border-zinc-200 text-sm font-bold text-zinc-800 transition-colors"
        >
          <span>&larr; Wróć do wszystkich towarów</span>
        </button>
        <span id="detailBreadcrumbCategory" class="text-xs font-bold uppercase tracking-wider text-zinc-500"></span>
      </div>

      <div id="productDetailContainer" class="bg-white rounded-3xl border border-zinc-200/90 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12"></div>
    </section>

    <!-- EKRAN 3: Ekran zamówienia (koszyk + kod rabatowy) oraz płatności i dostawy -->
    <section id="checkoutScreen" class="hidden max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div class="mb-6 flex items-center justify-between gap-4 flex-wrap">
        <button
          type="button"
          onclick="openAllCatalogScreen(event)"
          class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-100 border border-zinc-200 text-sm font-bold text-zinc-800 transition-colors"
        >
          <span>&larr; Wróć do sklepu</span>
        </button>
        <div id="checkoutStepIndicator" class="text-xs font-bold uppercase tracking-wider text-rose-600">
          Krok 1: Koszyk i kod rabatowy
        </div>
      </div>

      <!-- Krok 1: Koszyk i kod rabatowy -->
      <div id="checkoutStepCartView" class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-7 bg-white rounded-3xl border border-zinc-200 p-6 space-y-4">
          <h1 class="text-2xl font-black text-zinc-900">Zamówienie — koszyk</h1>
          <div id="checkoutScreenCartItems" class="space-y-3"></div>
        </div>

        <div class="lg:col-span-5 bg-white rounded-3xl border border-zinc-200 p-6 space-y-4 h-fit">
          <h2 class="text-lg font-black text-zinc-900">Kod rabatowy i podsumowanie</h2>

          <div class="flex gap-2">
            <input
              id="checkoutPromoInput"
              type="text"
              placeholder="Wpisz kod rabatowy"
              onkeydown="if(event.key==='Enter'){event.preventDefault();applyCheckoutScreenPromo();}"
              class="flex-1 px-3.5 py-2.5 rounded-xl border border-zinc-200 text-xs font-bold uppercase focus:border-zinc-900 focus:outline-none"
            />
            <button
              type="button"
              onclick="applyCheckoutScreenPromo()"
              class="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold"
            >
              Zastosuj
            </button>
          </div>

          <div id="checkoutScreenPromoRow" class="hidden items-center justify-between text-xs bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-3 py-2">
            <span id="checkoutScreenPromoText" class="font-bold"></span>
            <button type="button" onclick="removePromoCode()" class="text-rose-600 font-bold hover:underline">Usuń</button>
          </div>

          <div id="checkoutScreenSummaryBox" class="space-y-2 pt-2 border-t border-zinc-200 text-xs"></div>

          <button
            type="button"
            onclick="goToPaymentStep()"
            class="w-full py-3.5 rounded-2xl bg-[#0A0A0C] hover:bg-rose-600 text-white text-sm font-bold transition-colors"
          >
            Przejdź do płatności
          </button>
        </div>
      </div>

      <!-- Krok 2: Dane karty płatniczej i sposób dostawy -->
      <div id="checkoutStepPaymentView" class="hidden bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8">
        <div class="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-zinc-200 flex-wrap">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-rose-600">Krok 2 z 2</span>
            <h1 class="text-2xl font-black text-zinc-900">Dostawa i płatność kartą</h1>
          </div>
          <button
            type="button"
            onclick="backToCheckoutCartStep()"
            class="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-700 hover:bg-zinc-50"
          >
            &larr; Wróć do koszyka
          </button>
        </div>

        <form id="paymentAndDeliveryForm" onsubmit="submitCardOrder(event)" class="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div class="lg:col-span-7 space-y-6">
            <div class="space-y-3">
              <label class="block text-xs font-bold uppercase tracking-wider text-zinc-700">Sposób dostawy</label>
              <div id="noCarriersNotice" class="hidden p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
                Administrator nie dodał jeszcze żadnego przewoźnika.
              </div>
              <div id="carrierControlsGrid" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label for="carrierSelect" class="block text-xs font-semibold text-zinc-600 mb-1">Przewoźnik</label>
                  <select
                    id="carrierSelect"
                    onchange="syncDeliveryModesForSelectedCarrier()"
                    class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm font-bold focus:border-zinc-900 focus:outline-none"
                  ></select>
                </div>

                <div>
                  <label for="deliveryModeSelect" class="block text-xs font-semibold text-zinc-600 mb-1">Opcja doręczenia</label>
                  <select
                    id="deliveryModeSelect"
                    onchange="handleCarrierOrModeChange()"
                    class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm font-bold focus:border-zinc-900 focus:outline-none"
                  ></select>
                </div>
              </div>

              <div id="pickupPointBox" class="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-2">
                <label id="pickupPointLabel" for="pickupPointInput" class="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Punkt odbioru / Paczkomat *
                </label>
                <input
                  id="pickupPointInput"
                  type="text"
                  placeholder="Kod paczkomatu lub adres punktu odbioru"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm focus:border-zinc-900 focus:outline-none"
                />
              </div>

              <div id="courierAddressBox" class="hidden p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-2">
                <label for="courierAddressInput" class="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Adres doręczenia kurierskiego *
                </label>
                <input
                  id="courierAddressInput"
                  type="text"
                  placeholder="Ulica, numer domu/mieszkania, kod pocztowy i miasto"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm focus:border-zinc-900 focus:outline-none"
                />
              </div>
            </div>

            <div class="p-4 sm:p-5 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-4">
              <div class="text-xs font-bold uppercase tracking-wider text-zinc-700">Dane karty płatniczej</div>

              <div>
                <label for="cardNumberInput" class="block text-xs font-semibold text-zinc-600 mb-1">Numer karty *</label>
                <input
                  id="cardNumberInput"
                  type="text"
                  inputmode="numeric"
                  required
                  minlength="12"
                  maxlength="24"
                  placeholder="0000 0000 0000 0000"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm font-mono font-bold focus:border-zinc-900 focus:outline-none"
                />
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label for="cardExpiryInput" class="block text-xs font-semibold text-zinc-600 mb-1">Ważność (MM/RR) *</label>
                  <input
                    id="cardExpiryInput"
                    type="text"
                    required
                    maxlength="5"
                    placeholder="12/28"
                    class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm font-mono font-bold focus:border-zinc-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label for="cardCvvInput" class="block text-xs font-semibold text-zinc-600 mb-1">Kod CVV/CVC *</label>
                  <input
                    id="cardCvvInput"
                    type="password"
                    inputmode="numeric"
                    required
                    minlength="3"
                    maxlength="4"
                    placeholder="123"
                    class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm font-mono font-bold focus:border-zinc-900 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          <div class="lg:col-span-5 space-y-4">
            <div id="paymentOrderSummaryBox" class="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-2 text-xs"></div>

            <button
              id="submitOrderAndPayBtn"
              type="submit"
              class="w-full py-4 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-black transition-colors shadow-sm"
            >
              Zamawiam i płacę
            </button>
          </div>
        </form>
      </div>

      <!-- Krok 3: Potwierdzenie "Zamówiono" -->
      <div id="checkoutOrderedView" class="hidden bg-white rounded-3xl border border-zinc-200 p-8 sm:p-12 text-center space-y-4">
        <div class="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto font-black text-xl">
          OK
        </div>
        <h1 class="text-3xl font-black text-zinc-900">Zamówiono</h1>
        <p class="text-sm text-zinc-600">
          Numer zamówienia: <strong id="confirmedOrderIdText" class="text-zinc-900">#AK-00000</strong>
        </p>
        <div class="pt-3 flex items-center justify-center gap-3 flex-wrap">
          <button
            type="button"
            onclick="openOrdersModal()"
            class="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold"
          >
            Statusy zamówień
          </button>
          <button
            type="button"
            onclick="openAllCatalogScreen(event)"
            class="px-5 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-bold"
          >
            Wróć do sklepu
          </button>
        </div>
      </div>
    </section>

    <!-- EKRAN 4: Pełnoekranowy Panel Administratora (#panel-administratora) -->
    <section id="adminPanelScreen" class="hidden max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div class="mb-6 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <span class="text-xs font-bold uppercase tracking-wider text-rose-600">#panel-administratora</span>
          <h1 class="text-2xl sm:text-4xl font-black tracking-tight text-[#0A0A0C]">Panel zarządzania sklepem</h1>
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onclick="openClientOrdersStatusScreen()"
            class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-rose-600 text-white text-xs sm:text-sm font-bold transition-colors"
          >
            <span>#statusy-zamówień-klientów</span>
          </button>
          <button
            type="button"
            onclick="openAllCatalogScreen(event)"
            class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-100 border border-zinc-200 text-xs sm:text-sm font-bold text-zinc-800 transition-colors"
          >
            <span>&larr; Wróć do sklepu</span>
          </button>
        </div>
      </div>

      <!-- Blokada dla niezalogowanych lub zwykłych użytkowników -->
      <div id="adminGuardNotice" class="hidden rounded-3xl bg-rose-50 border border-rose-200 p-6 sm:p-8 space-y-3">
        <div class="text-base font-extrabold text-rose-900" id="adminGuardTitle">Dostęp tylko dla administratora</div>
        <p class="text-sm text-rose-800 leading-relaxed" id="adminGuardMessage">
          Zaloguj się na zweryfikowane konto administratora sklepu, aby zarządzać sklepem.
        </p>
        <div class="flex items-center gap-2.5 pt-2">
          <button type="button" onclick="openAuthModal('login');" class="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold">
            Zaloguj się
          </button>
          <button type="button" onclick="openAllCatalogScreen(event)" class="px-5 py-2.5 rounded-xl bg-white border border-rose-200 text-rose-900 text-xs font-bold">
            Wróć do sklepu
          </button>
        </div>
      </div>

      <!-- Treść panelu dostępna po odblokowaniu -->
      <div id="adminAuthorizedContent" class="hidden bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8 space-y-6">
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 p-1 rounded-2xl bg-zinc-100 border border-zinc-200/80 text-xs font-bold gap-1">
          <button id="adminTabProductBtn" type="button" onclick="switchAdminTab('product')" class="py-2.5 px-2 rounded-xl bg-white text-zinc-900 shadow-xs transition-all">
            Towary
          </button>
          <button id="adminTabCategoryBtn" type="button" onclick="switchAdminTab('category')" class="py-2.5 px-2 rounded-xl text-zinc-600 hover:text-zinc-900 transition-all">
            Kategorie
          </button>
          <button id="adminTabPromoBtn" type="button" onclick="switchAdminTab('promo')" class="py-2.5 px-2 rounded-xl text-zinc-600 hover:text-zinc-900 transition-all">
            Szybkie rabaty
          </button>
          <button id="adminTabCarrierBtn" type="button" onclick="switchAdminTab('carrier')" class="py-2.5 px-2 rounded-xl text-zinc-600 hover:text-zinc-900 transition-all">
            Przewoźnicy
          </button>
          <button id="adminTabBannerBtn" type="button" onclick="switchAdminTab('banner')" class="py-2.5 px-2 rounded-xl text-zinc-600 hover:text-zinc-900 transition-all">
            Banery
          </button>
          <button id="adminTabAdminsBtn" type="button" onclick="switchAdminTab('admins')" class="py-2.5 px-2 rounded-xl text-zinc-600 hover:text-zinc-900 transition-all">
            Administratorzy
          </button>
        </div>

        <!-- ZAKŁADKA 1: Towary -->
        <div id="adminProductSection" class="space-y-8">
          <form id="adminAddProductForm" onsubmit="handleAdminSaveProduct(event)" class="space-y-4">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <h2 id="adminProductFormTitle" class="text-lg font-black text-zinc-900">Dodaj nowy towar</h2>
              <button
                id="cancelEditProductBtn"
                type="button"
                onclick="cancelEditProduct()"
                class="hidden px-3.5 py-1.5 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-700 hover:bg-zinc-50"
              >
                Anuluj edycję
              </button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="adminProdName" class="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1">Nazwa towaru *</label>
                <input id="adminProdName" type="text" required placeholder="np. Air Jordan 4 Retro" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-zinc-900 focus:outline-none" />
              </div>
              <div>
                <label for="adminProdCategory" class="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1">Kategoria *</label>
                <select id="adminProdCategory" required class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm font-medium bg-white focus:border-zinc-900 focus:outline-none"></select>
              </div>
            </div>

            <div>
              <label for="adminProdDesc" class="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1">Opis produktu</label>
              <textarea id="adminProdDesc" rows="2" placeholder="Opis materiałów, kroju i detali..." class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-zinc-900 focus:outline-none"></textarea>
            </div>

            <div class="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-3">
              <div class="text-xs font-bold uppercase tracking-wider text-zinc-700">Zdjęcie towaru *</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label for="adminProdImageFile" class="block text-xs font-semibold text-zinc-600 mb-1">Wybierz plik zdjęcia (JPG, PNG, WEBP)</label>
                  <input id="adminProdImageFile" type="file" accept="image/*" onchange="handleAdminImageFileChange(event)" class="block w-full text-xs text-zinc-600 file:mr-2.5 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-zinc-900 file:text-white hover:file:bg-zinc-800 cursor-pointer" />
                </div>
                <div>
                  <label for="adminProdImageUrl" class="block text-xs font-semibold text-zinc-600 mb-1">Lub wklej adres URL zdjęcia</label>
                  <input id="adminProdImageUrl" type="url" oninput="handleAdminImageUrlChange(this.value)" placeholder="https://..." class="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs focus:border-zinc-900 focus:outline-none" />
                </div>
              </div>
              <div id="adminImagePreviewBox" class="hidden items-center gap-3 pt-1">
                <img id="adminImagePreviewImg" src="" alt="Podgląd zdjęcia" class="w-16 h-16 rounded-xl object-cover border border-zinc-200 bg-white" />
                <span class="text-xs text-zinc-600 font-medium">Podgląd wybranego zdjęcia</span>
              </div>
            </div>

            <div class="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-3">
              <div class="text-xs font-bold uppercase tracking-wider text-zinc-700">Cena, rabat i automatyczna najniższa cena z ostatnich 30 dni</div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label for="adminBasePrice" class="block text-xs font-semibold text-zinc-600 mb-1">Cena bazowa (zł) *</label>
                  <input id="adminBasePrice" type="number" min="1" step="1" required oninput="updateAdminPricePreview()" placeholder="np. 800" class="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-white text-sm font-bold focus:border-zinc-900 focus:outline-none" />
                </div>
                <div>
                  <label for="adminDiscountType" class="block text-xs font-semibold text-zinc-600 mb-1">Typ rabatu</label>
                  <select id="adminDiscountType" onchange="updateAdminPricePreview()" class="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-bold focus:border-zinc-900 focus:outline-none">
                    <option value="none">Brak rabatu</option>
                    <option value="percent">Rabat procentowy (%)</option>
                    <option value="amount">Rabat kwotowy (zł)</option>
                  </select>
                </div>
                <div>
                  <label for="adminDiscountValue" class="block text-xs font-semibold text-zinc-600 mb-1">Wartość rabatu</label>
                  <input id="adminDiscountValue" type="number" min="0" step="1" value="0" oninput="updateAdminPricePreview()" class="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-white text-sm font-bold focus:border-zinc-900 focus:outline-none" />
                </div>
              </div>

              <div id="adminPriceLivePreview" class="pt-2 border-t border-zinc-200/80 text-xs flex flex-wrap items-center justify-between gap-2">
                <span class="text-zinc-500">Podgląd ceny w sklepie:</span>
                <div id="adminPriceLiveSummary" class="flex items-center gap-2 flex-wrap font-bold text-zinc-900">
                  <span>0 zł</span>
                </div>
              </div>
            </div>

            <div class="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-3">
              <div class="text-xs font-bold uppercase tracking-wider text-zinc-700">Rozmiary i liczba sztuk</div>
              <div class="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  id="newSizeLabelInput"
                  type="text"
                  placeholder="Rozmiar (np. 42, XL)"
                  class="sm:col-span-6 px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-bold focus:border-zinc-900 focus:outline-none"
                />
                <input
                  id="newSizeQtyInput"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="Liczba sztuk"
                  class="sm:col-span-4 px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-bold focus:border-zinc-900 focus:outline-none"
                />
                <button
                  type="button"
                  onclick="addCustomAdminSize()"
                  class="sm:col-span-2 px-3 py-2 rounded-xl bg-[#0A0A0C] hover:bg-rose-600 text-white text-xs font-bold transition-colors"
                >
                  + Dodaj
                </button>
              </div>
              <div id="adminCustomSizesList" class="space-y-2 pt-1"></div>
            </div>

            <div class="flex items-center justify-end gap-2.5 pt-2">
              <button id="submitProductFormBtn" type="submit" class="px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold transition-colors">
                Zapisz towar w sklepie
              </button>
            </div>
          </form>

          <div class="pt-6 border-t border-zinc-200 space-y-3">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 class="text-sm font-extrabold uppercase tracking-wider text-zinc-700">Dodane towary</h3>
              <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  id="adminProductsSearchInput"
                  type="search"
                  placeholder="Szukaj po nazwie..."
                  oninput="handleAdminProductsSearch(this.value)"
                  class="px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-semibold focus:border-zinc-900 focus:outline-none sm:w-52"
                />
                <select
                  id="adminProductsCategoryFilter"
                  onchange="handleAdminProductsCategoryFilter(this.value)"
                  class="px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-bold text-zinc-800 focus:border-zinc-900 focus:outline-none cursor-pointer"
                ></select>
              </div>
            </div>
            <div id="adminProductsManageList" class="space-y-2"></div>
          </div>
        </div>

        <!-- ZAKŁADKA 2: Kategorie -->
        <div id="adminCategorySection" class="hidden space-y-5">
          <form onsubmit="handleAdminSaveCategory(event)" class="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-3">
            <div class="flex items-center justify-between gap-2">
              <div id="adminCategoryFormTitle" class="text-xs font-bold uppercase tracking-wider text-zinc-700">Nowa kategoria produktów</div>
              <button id="cancelEditCategoryBtn" type="button" onclick="cancelEditCategory()" class="hidden text-xs font-bold text-zinc-500 hover:text-zinc-900">
                Anuluj edycję
              </button>
            </div>
            <div class="flex gap-2">
              <input
                id="newCategoryNameInput"
                type="text"
                required
                placeholder="np. Akcesoria, Bluzy, New Balance"
                class="flex-1 px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm focus:border-zinc-900 focus:outline-none"
              />
              <button id="submitCategoryFormBtn" type="submit" class="px-5 py-2.5 rounded-xl bg-[#0A0A0C] hover:bg-rose-600 text-white text-xs font-bold transition-colors">
                + Zapisz kategorię
              </button>
            </div>
          </form>

          <div class="space-y-2">
            <div class="text-xs font-bold uppercase tracking-wider text-zinc-600">Kategorie sklepu</div>
            <div id="adminCategoriesList" class="space-y-2"></div>
          </div>
        </div>

        <!-- ZAKŁADKA 3: Szybkie rabaty -->
        <div id="adminPromoSection" class="hidden space-y-6">
          <form onsubmit="handleAdminSavePromoCode(event)" class="p-4 sm:p-5 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-4">
            <div class="flex items-center justify-between gap-2">
              <div id="adminPromoFormTitle" class="text-xs font-bold uppercase tracking-wider text-zinc-700">Nowy kod rabatowy / szybkie przecenianie</div>
              <button id="cancelEditPromoBtn" type="button" onclick="cancelEditPromo()" class="hidden text-xs font-bold text-zinc-500 hover:text-zinc-900">
                Anuluj edycję
              </button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label for="promoCodeField" class="block text-xs font-semibold text-zinc-600 mb-1">Kod rabatowy *</label>
                <input
                  id="promoCodeField"
                  type="text"
                  required
                  placeholder="np. DROP20"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-extrabold uppercase focus:border-zinc-900 focus:outline-none"
                />
              </div>

              <div>
                <label for="promoDiscountTypeField" class="block text-xs font-semibold text-zinc-600 mb-1">Rodzaj zniżki</label>
                <select
                  id="promoDiscountTypeField"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-bold focus:border-zinc-900 focus:outline-none"
                >
                  <option value="percent">Procentowa (%)</option>
                  <option value="amount">Kwotowa (zł na pozycję)</option>
                </select>
              </div>

              <div>
                <label for="promoDiscountValueField" class="block text-xs font-semibold text-zinc-600 mb-1">Wartość zniżki *</label>
                <input
                  id="promoDiscountValueField"
                  type="number"
                  min="1"
                  step="1"
                  required
                  placeholder="np. 20"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm font-bold focus:border-zinc-900 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label for="promoScopeTypeField" class="block text-xs font-semibold text-zinc-600 mb-1">Zakres działania kodu rabatowego *</label>
              <select
                id="promoScopeTypeField"
                onchange="renderPromoScopeInputs()"
                class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-bold focus:border-zinc-900 focus:outline-none"
              >
                <option value="single">Tylko jedna pozycja (jeden towar)</option>
                <option value="multiple">Kilka wybranych towarów</option>
                <option value="category">Konkretna kategoria</option>
              </select>
            </div>

            <div id="promoScopeSingleBox" class="space-y-1.5">
              <label for="promoSingleProductSelect" class="block text-xs font-semibold text-zinc-600">Wybierz towar</label>
              <select id="promoSingleProductSelect" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-bold focus:border-zinc-900 focus:outline-none"></select>
            </div>

            <div id="promoScopeMultipleBox" class="hidden space-y-1.5">
              <div class="text-xs font-semibold text-zinc-600">Zaznacz towary objęte kodem</div>
              <div id="promoMultipleProductsCheckboxes" class="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 rounded-xl bg-white border border-zinc-200"></div>
            </div>

            <div id="promoScopeCategoryBox" class="hidden space-y-1.5">
              <label for="promoCategorySelect" class="block text-xs font-semibold text-zinc-600">Wybierz kategorię</label>
              <select id="promoCategorySelect" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-bold focus:border-zinc-900 focus:outline-none"></select>
            </div>

            <div class="flex justify-end">
              <button id="submitPromoFormBtn" type="submit" class="px-5 py-2.5 rounded-xl bg-[#0A0A0C] hover:bg-rose-600 text-white text-xs font-bold transition-colors">
                Zapisz kod rabatowy
              </button>
            </div>
          </form>

          <div class="space-y-2">
            <div class="text-xs font-bold uppercase tracking-wider text-zinc-600">Aktywne kody rabatowe</div>
            <div id="adminPromoCodesList" class="space-y-2"></div>
          </div>
        </div>

        <!-- ZAKŁADKA 4: Przewoźnicy oraz próg darmowej dostawy -->
        <div id="adminCarrierSection" class="hidden space-y-6">
          <form onsubmit="handleAdminSaveFreeShippingThreshold(event)" class="p-4 sm:p-5 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-3">
            <div class="text-xs font-bold uppercase tracking-wider text-zinc-700">Próg darmowej dostawy w sklepie</div>
            <div class="flex flex-col sm:flex-row sm:items-end gap-3">
              <div class="flex-1">
                <label for="freeShippingThresholdInput" class="block text-xs font-semibold text-zinc-600 mb-1">
                  Darmowa dostawa od kwoty (zł) — wpisz 0, aby wyłączyć próg kwotowy
                </label>
                <input
                  id="freeShippingThresholdInput"
                  type="number"
                  min="0"
                  step="1"
                  required
                  value="600"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm font-bold focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <button type="submit" class="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors shrink-0">
                Zapisz próg dostawy
              </button>
            </div>
          </form>

          <form onsubmit="handleAdminSaveCarrier(event)" class="p-4 sm:p-5 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-4">
            <div class="flex items-center justify-between gap-2">
              <div id="adminCarrierFormTitle" class="text-xs font-bold uppercase tracking-wider text-zinc-700">Dodaj przewoźnika</div>
              <button id="cancelEditCarrierBtn" type="button" onclick="cancelEditCarrier()" class="hidden text-xs font-bold text-zinc-500 hover:text-zinc-900">
                Anuluj edycję
              </button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label for="carrierNameInput" class="block text-xs font-semibold text-zinc-600 mb-1">Nazwa przewoźnika *</label>
                <input
                  id="carrierNameInput"
                  type="text"
                  required
                  placeholder="np. InPost, DPD, DHL, Orlen"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-bold focus:border-zinc-900 focus:outline-none"
                />
              </div>

              <div>
                <label for="carrierLockerFeeInput" class="block text-xs font-semibold text-zinc-600 mb-1">Koszt punktu / paczkomatu (zł)</label>
                <input
                  id="carrierLockerFeeInput"
                  type="number"
                  min="0"
                  step="1"
                  value="14"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-bold focus:border-zinc-900 focus:outline-none"
                />
              </div>

              <div>
                <label for="carrierCourierFeeInput" class="block text-xs font-semibold text-zinc-600 mb-1">Koszt kuriera (zł)</label>
                <input
                  id="carrierCourierFeeInput"
                  type="number"
                  min="0"
                  step="1"
                  value="24"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-bold focus:border-zinc-900 focus:outline-none"
                />
              </div>
            </div>

            <div class="flex items-center gap-6 text-xs font-semibold text-zinc-700">
              <label class="inline-flex items-center gap-2 cursor-pointer">
                <input id="carrierSupportsLockerCheckbox" type="checkbox" checked class="rounded border-zinc-300" />
                <span>Obsługuje punkt odbioru / paczkomat</span>
              </label>
              <label class="inline-flex items-center gap-2 cursor-pointer">
                <input id="carrierSupportsCourierCheckbox" type="checkbox" checked class="rounded border-zinc-300" />
                <span>Obsługuje kuriera</span>
              </label>
            </div>

            <div class="flex justify-end">
              <button id="submitCarrierFormBtn" type="submit" class="px-5 py-2.5 rounded-xl bg-[#0A0A0C] hover:bg-rose-600 text-white text-xs font-bold transition-colors">
                Zapisz przewoźnika
              </button>
            </div>
          </form>

          <div class="space-y-2">
            <div class="text-xs font-bold uppercase tracking-wider text-zinc-600">Dodani przewoźnicy</div>
            <div id="adminCarriersList" class="space-y-2"></div>
          </div>
        </div>

        <!-- ZAKŁADKA 5: Banery -->
        <div id="adminBannerSection" class="hidden space-y-5">
          <form id="adminAddBannerForm" onsubmit="handleAdminSaveBanner(event)" class="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-3">
            <div class="flex items-center justify-between gap-2">
              <div id="adminBannerFormTitle" class="text-xs font-bold uppercase tracking-wider text-zinc-700">Nowy baner na górze strony</div>
              <button id="cancelEditBannerBtn" type="button" onclick="cancelEditBanner()" class="hidden text-xs font-bold text-zinc-500 hover:text-zinc-900">
                Anuluj edycję
              </button>
            </div>
            <div>
              <label for="adminBannerText" class="block text-xs font-semibold text-zinc-600 mb-1">Treść banera *</label>
              <input id="adminBannerText" type="text" required placeholder="np. Nowy drop — ograniczona pula" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm focus:border-zinc-900 focus:outline-none" />
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="adminBannerCode" class="block text-xs font-semibold text-zinc-600 mb-1">Opcjonalny kod / wyróżnik</label>
                <input id="adminBannerCode" type="text" placeholder="np. DROP26" class="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-semibold uppercase focus:border-zinc-900 focus:outline-none" />
              </div>
              <div>
                <label for="adminBannerTheme" class="block text-xs font-semibold text-zinc-600 mb-1">Styl banera</label>
                <select id="adminBannerTheme" class="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-bold focus:border-zinc-900 focus:outline-none">
                  <option value="dark">Ciemny (#0A0A0C)</option>
                  <option value="rose">Akcent różowy (Rose)</option>
                  <option value="emerald">Zielony (Emerald)</option>
                </select>
              </div>
            </div>
            <div class="flex justify-end pt-1">
              <button id="submitBannerFormBtn" type="submit" class="px-5 py-2.5 rounded-xl bg-[#0A0A0C] hover:bg-rose-600 text-white text-xs font-bold transition-colors">
                Zapisz baner
              </button>
            </div>
          </form>

          <div class="space-y-2">
            <div class="text-xs font-bold uppercase tracking-wider text-zinc-600">Aktywne i zapisane banery</div>
            <div id="adminBannersList" class="space-y-2"></div>
          </div>
        </div>

        <!-- ZAKŁADKA 6: Administratorzy -->
        <div id="adminAdminsSection" class="hidden space-y-4">
          <form onsubmit="handleAdminSaveEmail(event)" class="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-3">
            <div class="flex items-center justify-between gap-2">
              <div id="adminEmailFormTitle" class="text-xs font-bold uppercase tracking-wider text-zinc-700">Nadaj uprawnienia administratora (dodaj adres e-mail klienta)</div>
              <button id="cancelEditAdminEmailBtn" type="button" onclick="cancelEditAdminEmail()" class="hidden text-xs font-bold text-zinc-500 hover:text-zinc-900">
                Anuluj edycję
              </button>
            </div>
            <p class="text-[11px] text-zinc-500">
              Każde nowe konto po rejestracji jest domyślnie Klientem. Dodanie adresu e-mail tutaj zmienia rolę tego konta na Administratora.
            </p>
            <div class="flex gap-2">
              <input id="newAdminEmailInput" type="email" required placeholder="klient@domena.pl" class="flex-1 px-3.5 py-2 rounded-xl border border-zinc-200 bg-white text-sm focus:border-zinc-900 focus:outline-none" />
              <button id="submitAdminEmailBtn" type="submit" class="px-4 py-2 rounded-xl bg-[#0A0A0C] hover:bg-rose-600 text-white text-xs font-bold">
                Zapisz
              </button>
            </div>
          </form>
          <div id="adminEmailsList" class="space-y-2"></div>
        </div>
      </div>
    </section>

    <!-- EKRAN 5: Statusy zamówień klientów dla administratora -->
    <section id="clientOrdersStatusScreen" class="hidden max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div class="mb-6 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <span class="text-xs font-bold uppercase tracking-wider text-rose-600">#statusy-zamówień-klientów</span>
          <h1 class="text-2xl sm:text-4xl font-black tracking-tight text-[#0A0A0C]">Statusy zamówień klientów</h1>
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onclick="openAdminPanelScreen()"
            class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-100 border border-zinc-200 text-xs sm:text-sm font-bold text-zinc-800 transition-colors"
          >
            <span>#panel-administratora</span>
          </button>
          <button
            type="button"
            onclick="openAllCatalogScreen(event)"
            class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-100 border border-zinc-200 text-xs sm:text-sm font-bold text-zinc-800 transition-colors"
          >
            <span>&larr; Wróć do sklepu</span>
          </button>
        </div>
      </div>

      <div id="clientOrdersGuardNotice" class="hidden rounded-3xl bg-rose-50 border border-rose-200 p-6 sm:p-8 space-y-3">
        <div class="text-base font-extrabold text-rose-900">Dostęp tylko dla administratora</div>
        <p class="text-sm text-rose-800">Zaloguj się na zweryfikowane konto administratora, aby zarządzać statusami zamówień klientów.</p>
      </div>

      <div id="clientOrdersAuthorizedContent" class="hidden space-y-4"></div>
    </section>
  </main>

  <!-- Stopka -->
  <footer class="bg-[#0A0A0C] text-zinc-300 pt-12 pb-8 mt-auto">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
      <div class="flex items-center gap-2.5">
        <div class="w-8 h-8 rounded-xl bg-white text-[#0A0A0C] flex items-center justify-center">
          <svg class="w-4 h-4" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M4.5 19.5C4.5 18.2 5.4 17.2 6.7 17L10.8 16.4L15.4 11.2C16.1 10.4 17.3 10.3 18.1 11L19.4 12.1L17.9 13.8L19.2 14.9L20.7 13.2L22.1 14.4L20.8 15.9L22.1 17L23.4 15.5L26.8 17.6C27.5 18 27.9 18.8 27.9 19.6V21.5H4.5V19.5Z" fill="currentColor"/>
            <path d="M4.5 23.2H27.9" stroke="#E11D48" stroke-width="2.2" stroke-linecap="round"/>
          </svg>
        </div>
        <span class="font-black text-white text-sm tracking-tight">ANGEL KICKS</span>
      </div>

      <nav class="flex items-center gap-4 flex-wrap justify-center" aria-label="Dokumenty prawne">
        <a href="polityka-prywatnosci" onclick="navigateCleanPage('polityka-prywatnosci', event)" class="hover:text-white transition-colors">Polityka prywatności</a>
        <a href="regulamin" onclick="navigateCleanPage('regulamin', event)" class="hover:text-white transition-colors">Regulamin</a>
        <a href="rodo" onclick="navigateCleanPage('rodo', event)" class="hover:text-white transition-colors">RODO</a>
        <a href="polityka-zwrotow" onclick="navigateCleanPage('polityka-zwrotow', event)" class="hover:text-white transition-colors">Polityka zwrotów</a>
      </nav>

      <p>&copy; <span id="yearSpan">2026</span> Angel Kicks. Wszystkie prawa zastrzeżone.</p>
    </div>
  </footer>

  <!-- Baner plików cookies -->
  <div id="cookieBanner" class="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-md z-[68] hidden">
    <div class="bg-[#0A0A0C] text-white rounded-3xl border border-white/15 shadow-2xl p-5 space-y-3">
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-extrabold uppercase tracking-wider text-rose-400">Pliki cookies</span>
        <a href="polityka-prywatnosci" onclick="navigateCleanPage('polityka-prywatnosci', event)" class="text-[11px] text-zinc-300 underline hover:text-white">
          Polityka prywatności
        </a>
      </div>
      <p class="text-xs text-zinc-300 leading-relaxed">
        Używamy plików cookies oraz technologii przechowywania danych do prawidłowego działania sklepu, koszyka i synchronizacji z bazą danych Firebase.
      </p>
      <div class="flex items-center gap-2 pt-1">
        <button
          type="button"
          onclick="acceptCookiesConsent('all')"
          class="flex-1 py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors"
        >
          Akceptuję wszystkie
        </button>
        <button
          type="button"
          onclick="acceptCookiesConsent('essential')"
          class="flex-1 py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors"
        >
          Tylko niezbędne
        </button>
      </div>
    </div>
  </div>

  <!-- MODAL PROFILU / LOGOWANIA / REJESTRACJI / RESETU HASŁA -->
  <div id="authModalOverlay" class="fixed inset-0 z-[65] hidden items-center justify-center p-4">
    <div onclick="closeAuthModal()" class="fixed inset-0 bg-black/65"></div>
    <div class="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 sm:p-7 max-h-[92vh] overflow-y-auto">
      <div class="flex items-center justify-between mb-5">
        <div>
          <span class="text-xs font-bold uppercase tracking-wider text-rose-600">Konto Angel Kicks</span>
          <h2 id="authModalTitle" class="text-xl font-black text-zinc-900">Logowanie</h2>
        </div>
        <button type="button" onclick="closeAuthModal()" class="p-2 rounded-xl text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100" aria-label="Zamknij okno konta">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div id="authLoggedInView" class="hidden space-y-4">
        <div class="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-1">
          <div id="authUserName" class="font-extrabold text-base text-zinc-900">Użytkownik</div>
          <div id="authUserEmail" class="text-xs text-zinc-600">email@domena.pl</div>
          <div class="pt-1">
            <span id="authUserRoleBadge" class="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-zinc-200 text-zinc-700">Klient</span>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onclick="closeAuthModal(); openOrdersModal();"
            class="py-3 px-3 rounded-2xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-900 text-xs sm:text-sm font-bold transition-colors"
          >
            Statusy zamówień
          </button>
          <button
            type="button"
            onclick="toggleProfileSettingsPanel()"
            class="py-3 px-3 rounded-2xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-900 text-xs sm:text-sm font-bold transition-colors"
          >
            Ustawienia
          </button>
        </div>

        <form id="profileSettingsForm" onsubmit="handleSaveProfileName(event)" class="hidden p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-3">
          <label for="profileDisplayNameInput" class="block text-xs font-bold uppercase tracking-wider text-zinc-700">
            Zmień nazwę profilu
          </label>
          <input
            id="profileDisplayNameInput"
            type="text"
            required
            minlength="2"
            placeholder="Nowa nazwa profilu"
            class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm font-semibold focus:border-zinc-900 focus:outline-none"
          />
          <button
            type="submit"
            class="w-full py-2.5 rounded-xl bg-[#0A0A0C] hover:bg-rose-600 text-white text-xs font-bold transition-colors"
          >
            Zapisz nazwę
          </button>
        </form>

        <button
          id="openStoreMgmtFromAccountBtn"
          type="button"
          onclick="closeAuthModal(); openAdminPanelScreen();"
          class="hidden w-full py-3 rounded-2xl bg-[#0A0A0C] hover:bg-zinc-800 text-white text-sm font-bold transition-colors"
        >
          Panel zarządzania sklepem
        </button>

        <button
          id="openClientOrdersFromAccountBtn"
          type="button"
          onclick="closeAuthModal(); openClientOrdersStatusScreen();"
          class="hidden w-full py-3 rounded-2xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-900 text-sm font-bold transition-colors"
        >
          Statusy zamówień klientów
        </button>

        <button type="button" onclick="handleLogout()" class="w-full py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold transition-colors">
          Wyloguj się
        </button>
      </div>

      <div id="authFormsView" class="space-y-4">
        <div class="grid grid-cols-3 p-1 rounded-2xl bg-zinc-100 border border-zinc-200/80 text-xs font-bold gap-1">
          <button id="tabLoginBtn" type="button" onclick="switchAuthTab('login')" class="py-2 px-1.5 rounded-xl bg-white text-zinc-900 shadow-xs transition-all">
            Logowanie
          </button>
          <button id="tabRegisterBtn" type="button" onclick="switchAuthTab('register')" class="py-2 px-1.5 rounded-xl text-zinc-600 hover:text-zinc-900 transition-all">
            Zakładanie konta
          </button>
          <button id="tabResetBtn" type="button" onclick="switchAuthTab('reset')" class="py-2 px-1.5 rounded-xl text-zinc-600 hover:text-zinc-900 transition-all">
            Reset hasła
          </button>
        </div>

        <!-- Widok: Logowanie -->
        <form id="loginForm" onsubmit="handleEmailLogin(event)" class="space-y-3">
          <div>
            <label for="loginEmail" class="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1">E-mail</label>
            <input id="loginEmail" type="email" required placeholder="twoj@email.pl" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-zinc-900 focus:outline-none" />
          </div>
          <div>
            <label for="loginPassword" class="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1">Hasło</label>
            <input id="loginPassword" type="password" required minlength="6" placeholder="Minimum 6 znaków" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-zinc-900 focus:outline-none" />
          </div>
          <div class="flex items-center justify-between text-xs pt-0.5">
            <button type="button" onclick="switchAuthTab('reset')" class="font-bold text-rose-600 hover:underline">
              Nie pamiętasz hasła? Zresetuj hasło
            </button>
            <button type="button" onclick="switchAuthTab('register')" class="font-semibold text-zinc-600 hover:text-zinc-900">
              Załóż konto &rarr;
            </button>
          </div>
          <button type="submit" class="w-full py-3 rounded-2xl bg-[#0A0A0C] hover:bg-rose-600 text-white text-sm font-bold transition-colors">
            Zaloguj się
          </button>
        </form>

        <!-- Widok: Zakładanie konta -->
        <form id="registerForm" onsubmit="handleEmailRegister(event)" class="hidden space-y-3">
          <div>
            <label for="registerName" class="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1">Imię lub nazwa</label>
            <input id="registerName" type="text" required minlength="2" placeholder="Twoje imię" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-zinc-900 focus:outline-none" />
          </div>
          <div>
            <label for="registerEmail" class="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1">E-mail</label>
            <input id="registerEmail" type="email" required placeholder="twoj@email.pl" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-zinc-900 focus:outline-none" />
          </div>
          <div>
            <label for="registerPassword" class="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1">Hasło</label>
            <input id="registerPassword" type="password" required minlength="6" placeholder="Minimum 6 znaków" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-zinc-900 focus:outline-none" />
          </div>
          <p class="text-[11px] text-zinc-500">
            Nowe konto otrzymuje domyślnie rolę <strong>Klient</strong>. Uprawnienia administratora nadaje dodanie adresu e-mail przez administratora.
          </p>
          <button type="submit" class="w-full py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold transition-colors">
            Utwórz konto i wyślij link weryfikacyjny
          </button>
          <div class="text-center pt-0.5">
            <button type="button" onclick="switchAuthTab('login')" class="text-xs font-bold text-zinc-600 hover:text-zinc-900">
              &larr; Mam już konto — przejdź do logowania
            </button>
          </div>
        </form>

        <!-- Widok: Resetowanie hasła -->
        <form id="resetPasswordForm" onsubmit="handlePasswordResetRequest(event)" class="hidden space-y-3">
          <p class="text-xs text-zinc-600 leading-relaxed">
            Podaj adres e-mail powiązany z kontem w bazie. Wyślemy na niego link do zresetowania hasła.
          </p>
          <div>
            <label for="resetPasswordEmail" class="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1">Adres e-mail</label>
            <input id="resetPasswordEmail" type="email" required placeholder="twoj@email.pl" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-zinc-900 focus:outline-none" />
          </div>
          <button type="submit" class="w-full py-3 rounded-2xl bg-[#0A0A0C] hover:bg-rose-600 text-white text-sm font-bold transition-colors">
            Wyślij link resetujący hasło
          </button>
          <div class="text-center pt-0.5">
            <button type="button" onclick="switchAuthTab('login')" class="text-xs font-bold text-zinc-600 hover:text-zinc-900">
              &larr; Wróć do logowania
            </button>
          </div>
        </form>

        <div id="authNoticeBox" class="hidden text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl p-3 space-y-2">
          <p id="authNoticeText"></p>
          <button id="resendVerificationBtn" type="button" onclick="handleResendVerification()" class="hidden px-3 py-1.5 rounded-lg bg-emerald-900 text-white text-[11px] font-bold">
            Wyślij ponownie link weryfikacyjny
          </button>
        </div>

        <p id="authErrorText" class="hidden text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-2.5"></p>
      </div>
    </div>
  </div>

  <!-- Wysuwany Koszyk -->
  <div id="cartDrawerOverlay" class="fixed inset-0 z-50 hidden">
    <div id="cartBackdrop" onclick="closeCartDrawer()" class="drawer-backdrop fixed inset-0 bg-black/55 opacity-0 transition-opacity"></div>
    <aside id="cartPanel" class="drawer-panel fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col translate-x-full transition-transform z-10" aria-label="Koszyk zakupowy">
      <div class="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <h2 class="text-lg font-black text-zinc-900">Twój koszyk</h2>
          <span id="drawerItemCount" class="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700 text-xs font-bold">0 szt.</span>
        </div>
        <button type="button" onclick="closeCartDrawer()" class="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div class="px-5 py-3 bg-zinc-50 border-b border-zinc-200/80">
        <p id="freeShippingText" class="text-xs font-semibold text-zinc-700 mb-1.5">Darmowa dostawa od 600 zł.</p>
        <div class="w-full h-2 rounded-full bg-zinc-200 overflow-hidden">
          <div id="freeShippingBar" class="h-full bg-emerald-500 transition-all duration-300 rounded-full" style="width: 0%;"></div>
        </div>
      </div>

      <div id="cartItemsContainer" class="flex-1 overflow-y-auto p-5 space-y-4"></div>

      <div class="p-5 border-t border-zinc-200 bg-zinc-50/70 space-y-3">
        <div class="flex items-center justify-between text-base font-black text-zinc-900">
          <span>Wartość koszyka</span>
          <span id="cartSubtotalLabel">0 zł</span>
        </div>

        <button
          id="checkoutBtn"
          type="button"
          onclick="openCheckoutScreen()"
          disabled
          class="w-full py-3.5 rounded-2xl bg-[#0A0A0C] hover:bg-rose-600 disabled:bg-zinc-300 disabled:cursor-not-allowed text-white font-bold text-sm transition-colors"
        >
          Przejdź do zamówienia
        </button>
      </div>
    </aside>
  </div>

  <!-- Modal Statusy zamówień klienta -->
  <div id="ordersModalOverlay" class="fixed inset-0 z-[60] hidden items-center justify-center p-4">
    <div onclick="closeOrdersModal()" class="fixed inset-0 bg-black/65"></div>
    <div class="relative z-10 w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-6 sm:p-7 max-h-[88vh] flex flex-col">
      <div class="flex items-center justify-between pb-4 border-b border-zinc-200">
        <h2 class="text-xl font-black text-zinc-900">Statusy zamówień</h2>
        <button type="button" onclick="closeOrdersModal()" class="p-2 rounded-xl text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div id="ordersHistoryList" class="flex-1 overflow-y-auto py-4 space-y-3"></div>
    </div>
  </div>

  <!-- Toast -->
  <div id="toastBanner" class="fixed bottom-5 right-5 z-[70] pointer-events-none opacity-0 translate-y-3 transition-all duration-300">
    <div class="px-4 py-3 rounded-2xl bg-[#0A0A0C] text-white text-sm font-semibold shadow-xl border border-white/10 flex items-center gap-2.5">
      <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
      <span id="toastMessage">Gotowe</span>
    </div>
  </div>

  <script>
    const DEFAULT_FREE_SHIPPING_THRESHOLD = 600;
    const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
    const BANNER_THEMES = {
      dark: 'bg-[#0A0A0C] text-white',
      rose: 'bg-rose-600 text-white',
      emerald: 'bg-emerald-700 text-white'
    };
    const ORDER_STATUSES = ['Zamówiono', 'W przygotowaniu', 'Wysłane', 'Dostarczone', 'Anulowane'];

    window.FREE_SHIPPING_THRESHOLD = DEFAULT_FREE_SHIPPING_THRESHOLD;
    window.CATEGORIES = [];
    window.PRODUCTS = [];
    window.CARRIERS = [];
    window.PROMO_CODES = [];
    window.BANNERS = [];
    window.ADMIN_EMAILS = [];
    window.REGISTERED_EMAILS = [];
    window.PROFILE_NAMES = {};

    let adminUploadedImageDataUrl = '';
    let pendingUnverifiedCredentials = null;
    let draftAdminSizes = [];
    let editingProductId = null;
    let editingCategorySlug = null;
    let editingPromoCode = null;
    let editingCarrierId = null;
    let editingBannerId = null;
    let editingAdminEmail = null;

    window.state = {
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
      currentUser: null,
      adminTab: 'product'
    };
    const state = window.state;

    function getFreeShippingThreshold() {
      const val = Number(window.FREE_SHIPPING_THRESHOLD);
      if (Number.isNaN(val) || val < 0) return DEFAULT_FREE_SHIPPING_THRESHOLD;
      return Math.round(val);
    }

    function slugifyText(str) {
      return String(str || '')
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    }

    function normalizeEmail(email) {
      return String(email || '').trim().toLowerCase();
    }

    function formatPLN(amount) {
      return `${Math.max(0, Math.round(Number(amount || 0))).toLocaleString('pl-PL')} zł`;
    }

    function escapeXml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function navigateCleanPage(slug, event) {
      if (event) event.preventDefault();
      const cleanSlug = String(slug || '').replace(/^\/+|\/+$/g, '');
      window.location.href = cleanSlug ? `./${cleanSlug}` : './';
    }
    window.navigateCleanPage = navigateCleanPage;

    function initCookieBanner() {
      const banner = document.getElementById('cookieBanner');
      if (!banner) return;
      try {
        const consent = localStorage.getItem('angel_kicks_cookie_consent');
        if (!consent) {
          banner.classList.remove('hidden');
        }
      } catch (_) {
        banner.classList.remove('hidden');
      }
    }

    function acceptCookiesConsent(mode) {
      try {
        localStorage.setItem('angel_kicks_cookie_consent', mode || 'all');
      } catch (_) {}
      document.getElementById('cookieBanner')?.classList.add('hidden');
      showToast(mode === 'essential' ? 'Zapisano: tylko niezbędne cookies' : 'Zaakceptowano wszystkie cookies');
    }
    window.acceptCookiesConsent = acceptCookiesConsent;

    let toastTimeout = null;
    function showToast(msg) {
      const banner = document.getElementById('toastBanner');
      const textEl = document.getElementById('toastMessage');
      if (!banner || !textEl) return;
      textEl.textContent = msg;
      banner.classList.remove('opacity-0', 'translate-y-3');
      clearTimeout(toastTimeout);
      toastTimeout = setTimeout(() => banner.classList.add('opacity-0', 'translate-y-3'), 2600);
    }

    function getCategoryLabel(slug) {
      if (!slug || slug === 'all') return 'Wszystkie towary';
      const clean = slugifyText(slug) || String(slug);
      const found = window.CATEGORIES.find((c) => c.slug === clean || c.slug === slug);
      return found ? found.name : String(slug);
    }

    function renderTopBanners() {
      const container = document.getElementById('topBannersContainer');
      if (!container) return;
      const active = window.BANNERS.filter((b) => b.active !== false);
      container.innerHTML = active
        .map((b) => {
          const themeClass = BANNER_THEMES[b.theme] || BANNER_THEMES.dark;
          const badge = b.code ? `<span class="px-1.5 py-0.5 rounded bg-white/15 font-mono text-[11px] font-extrabold tracking-wider">${escapeXml(b.code)}</span>` : '';
          return `<div class="${themeClass} text-xs sm:text-sm py-2 px-4 text-center font-medium"><div class="max-w-7xl mx-auto flex items-center justify-center gap-2 flex-wrap"><span>${escapeXml(b.text)}</span>${badge}</div></div>`;
        })
        .join('');
    }

    function renderCategoriesUI() {
      const headerNav = document.getElementById('headerCategoriesNav');
      const pillsBar = document.getElementById('categoryPillsBar');
      const selectEl = document.getElementById('adminProdCategory');
      const adminCatFilterEl = document.getElementById('adminProductsCategoryFilter');

      if (headerNav) {
        headerNav.innerHTML = `
          <button type="button" onclick="openAllCatalogScreen(event)" class="px-3 py-2 rounded-xl hover:bg-zinc-100 transition-colors ${state.category === 'all' ? 'text-[#0A0A0C] bg-zinc-100' : ''}">Wszystko</button>
          ${window.CATEGORIES.map((c) => `<button type="button" onclick="selectCategory('${escapeXml(c.slug)}', true)" class="px-3 py-2 rounded-xl hover:bg-zinc-100 transition-colors ${state.category === c.slug ? 'text-[#0A0A0C] bg-zinc-100' : ''}">${escapeXml(c.name)}</button>`).join('')}
        `;
      }

      if (pillsBar) {
        pillsBar.innerHTML = `
          <button type="button" onclick="selectCategory('all', false)" class="px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${state.category === 'all' ? 'bg-[#0A0A0C] text-white' : 'bg-white text-zinc-700 border border-zinc-200 hover:border-zinc-400'}">Wszystko</button>
          ${window.CATEGORIES.map((c) => `<button type="button" onclick="selectCategory('${escapeXml(c.slug)}', false)" class="px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${state.category === c.slug ? 'bg-[#0A0A0C] text-white' : 'bg-white text-zinc-700 border border-zinc-200 hover:border-zinc-400'}">${escapeXml(c.name)}</button>`).join('')}
        `;
      }

      if (selectEl) {
        if (window.CATEGORIES.length === 0) {
          selectEl.innerHTML = `<option value="">Brak kategorii — utwórz w zakładce Kategorie</option>`;
        } else {
          const prev = selectEl.value;
          selectEl.innerHTML = window.CATEGORIES.map((c) => `<option value="${escapeXml(c.slug)}">${escapeXml(c.name)}</option>`).join('');
          selectEl.value = prev && window.CATEGORIES.some((c) => c.slug === prev) ? prev : window.CATEGORIES[0].slug;
        }
      }

      if (adminCatFilterEl) {
        const prev = state.adminProductCategory || 'all';
        adminCatFilterEl.innerHTML = `<option value="all">Wszystkie kategorie</option>${window.CATEGORIES.map((c) => `<option value="${escapeXml(c.slug)}">${escapeXml(c.name)}</option>`).join('')}`;
        state.adminProductCategory = prev === 'all' || window.CATEGORIES.some((c) => c.slug === prev) ? prev : 'all';
        adminCatFilterEl.value = state.adminProductCategory;
      }

      const heading = document.getElementById('catalogHeading');
      if (heading) {
        const base = getCategoryLabel(state.category);
        heading.textContent = state.wishlistOnly ? `${base} — Ulubione` : base;
      }

      renderAdminCategoriesList();
    }

    function renderAdminCategoriesList() {
      const listEl = document.getElementById('adminCategoriesList');
      if (!listEl) return;

      if (window.CATEGORIES.length === 0) {
        listEl.innerHTML = `<div class="p-4 rounded-xl border border-zinc-200 text-xs text-zinc-500 text-center">Nie dodano jeszcze żadnej kategorii.</div>`;
        return;
      }

      listEl.innerHTML = window.CATEGORIES.map(
        (c) => `
        <div class="p-3 rounded-xl border border-zinc-200 bg-white flex items-center justify-between gap-2 text-xs">
          <div class="min-w-0">
            <span class="font-bold text-zinc-900">${escapeXml(c.name)}</span>
            <span class="text-[11px] text-zinc-400 ml-2">(${escapeXml(c.slug)})</span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" onclick="startEditCategory('${escapeXml(c.slug)}')" class="px-2.5 py-1 rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50 font-bold">Edytuj</button>
            <button type="button" onclick="deleteCategoryBySlug('${escapeXml(c.slug)}')" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold">Usuń</button>
          </div>
        </div>
      `
      ).join('');
    }

    function startEditCategory(slug) {
      const cat = window.CATEGORIES.find((c) => c.slug === slug);
      if (!cat) return;
      editingCategorySlug = slug;
      document.getElementById('newCategoryNameInput').value = cat.name;
      document.getElementById('adminCategoryFormTitle').textContent = `Edytuj kategorię: ${cat.name}`;
      document.getElementById('submitCategoryFormBtn').textContent = 'Zapisz zmiany';
      document.getElementById('cancelEditCategoryBtn')?.classList.remove('hidden');
    }
    window.startEditCategory = startEditCategory;

    function cancelEditCategory() {
      editingCategorySlug = null;
      document.getElementById('newCategoryNameInput').value = '';
      document.getElementById('adminCategoryFormTitle').textContent = 'Nowa kategoria produktów';
      document.getElementById('submitCategoryFormBtn').textContent = '+ Zapisz kategorię';
      document.getElementById('cancelEditCategoryBtn')?.classList.add('hidden');
    }
    window.cancelEditCategory = cancelEditCategory;

    async function handleAdminSaveCategory(event) {
      event.preventDefault();
      const name = (document.getElementById('newCategoryNameInput')?.value || '').trim();
      const slug = slugifyText(name) || 'kategoria';
      if (!name) return;

      try {
        if (editingCategorySlug && editingCategorySlug !== slug) {
          await window.angelFirebaseStore.deleteCategory(editingCategorySlug);
        }
        await window.angelFirebaseStore.saveCategory({ id: slug, slug, name });
        cancelEditCategory();
        showToast('Zapisano kategorię w bazie');
      } catch (e) {
        console.error(e);
        showToast('Błąd zapisu kategorii');
      }
    }

    async function deleteCategoryBySlug(slug) {
      try {
        if (editingCategorySlug === slug) cancelEditCategory();
        await window.angelFirebaseStore.deleteCategory(slug);
        if (state.category === slug) state.category = 'all';
        showToast('Usunięto kategorię');
      } catch (e) {
        console.error(e);
        showToast('Błąd usuwania kategorii');
      }
    }
    window.deleteCategoryBySlug = deleteCategoryBySlug;

    function isCurrentUserAdmin() {
      if (!state.currentUser || !state.currentUser.emailVerified) return false;
      const email = normalizeEmail(state.currentUser.email);
      return Boolean(email) && window.ADMIN_EMAILS.includes(email);
    }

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
        if (guardMsg) guardMsg.textContent = 'Zaloguj się przez e-mail i hasło na zweryfikowane konto administratora.';
        return;
      }

      if (!isCurrentUserAdmin()) {
        guardNotice.classList.remove('hidden');
        authContent.classList.add('hidden');
        if (guardTitle) guardTitle.textContent = 'Konto klienta — brak uprawnień administratora';
        if (guardMsg) guardMsg.textContent = `Konto ${state.currentUser.email} ma rolę Klienta. Uprawnienia administratora nadaje dodanie adresu e-mail przez administratora.`;
        return;
      }

      guardNotice.classList.add('hidden');
      authContent.classList.remove('hidden');
      renderAllAdminLists();
      switchAdminTab(state.adminTab);
    }
    window.syncAdminPanelAccessUI = syncAdminPanelAccessUI;

    function openAdminPanelScreen() {
      state.activeProductId = null;
      try {
        history.replaceState(null, '', '#panel-administratora');
      } catch (_) {}
      setActiveScreen('admin');
      syncAdminPanelAccessUI();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.openAdminPanelScreen = openAdminPanelScreen;

    function switchAdminTab(tab) {
      state.adminTab = tab;
      document.getElementById('adminProductSection')?.classList.toggle('hidden', tab !== 'product');
      document.getElementById('adminCategorySection')?.classList.toggle('hidden', tab !== 'category');
      document.getElementById('adminPromoSection')?.classList.toggle('hidden', tab !== 'promo');
      document.getElementById('adminCarrierSection')?.classList.toggle('hidden', tab !== 'carrier');
      document.getElementById('adminBannerSection')?.classList.toggle('hidden', tab !== 'banner');
      document.getElementById('adminAdminsSection')?.classList.toggle('hidden', tab !== 'admins');

      const map = {
        product: 'adminTabProductBtn',
        category: 'adminTabCategoryBtn',
        promo: 'adminTabPromoBtn',
        carrier: 'adminTabCarrierBtn',
        banner: 'adminTabBannerBtn',
        admins: 'adminTabAdminsBtn'
      };
      Object.entries(map).forEach(([key, btnId]) => {
        const btn = document.getElementById(btnId);
        if (btn) {
          btn.className = key === tab ? 'py-2.5 px-2 rounded-xl bg-white text-zinc-900 shadow-xs transition-all' : 'py-2.5 px-2 rounded-xl text-zinc-600 hover:text-zinc-900 transition-all';
        }
      });
    }
    window.switchAdminTab = switchAdminTab;

    function renderAllAdminLists() {
      renderCategoriesUI();
      renderDraftAdminSizes();
      renderAdminProductsManageList();
      renderPromoScopeInputs();
      renderAdminPromoCodesList();
      renderFreeShippingThresholdInput();
      renderAdminCarriersList();
      renderAdminBannersList();
      renderAdminEmailsList();
    }
    window.renderAllAdminLists = renderAllAdminLists;

    function renderFreeShippingThresholdInput() {
      const inp = document.getElementById('freeShippingThresholdInput');
      if (inp && document.activeElement !== inp) {
        inp.value = String(getFreeShippingThreshold());
      }
    }

    async function handleAdminSaveFreeShippingThreshold(event) {
      event.preventDefault();
      const raw = Number(document.getElementById('freeShippingThresholdInput')?.value ?? DEFAULT_FREE_SHIPPING_THRESHOLD);
      const nextThreshold = Number.isNaN(raw) || raw < 0 ? 0 : Math.round(raw);
      try {
        window.FREE_SHIPPING_THRESHOLD = nextThreshold;
        await window.angelFirebaseStore.saveShippingConfig({ freeShippingThreshold: nextThreshold });
        renderCartUI();
        showToast(nextThreshold > 0 ? `Zapisano próg darmowej dostawy: ${formatPLN(nextThreshold)}` : 'Wyłączono próg darmowej dostawy');
      } catch (err) {
        console.error(err);
        showToast('Błąd zapisu progu dostawy');
      }
    }
    window.handleAdminSaveFreeShippingThreshold = handleAdminSaveFreeShippingThreshold;

    function setActiveScreen(screenName) {
      state.view = screenName;
      document.getElementById('catalogScreen')?.classList.toggle('hidden', screenName !== 'catalog');
      document.getElementById('productDetailScreen')?.classList.toggle('hidden', screenName !== 'detail');
      document.getElementById('checkoutScreen')?.classList.toggle('hidden', screenName !== 'checkout');
      document.getElementById('adminPanelScreen')?.classList.toggle('hidden', screenName !== 'admin');
      document.getElementById('clientOrdersStatusScreen')?.classList.toggle('hidden', screenName !== 'clientOrders');
    }
    window.setActiveScreen = setActiveScreen;

    function openAllCatalogScreen(event) {
      if (event) event.preventDefault();
      state.activeProductId = null;
      state.category = 'all';
      state.wishlistOnly = false;
      if (window.location.hash && !['#panel-administratora', '#statusy-zamówień-klientów', '#statusy-zamowien-klientow'].includes(decodeURIComponent(window.location.hash))) {
        try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (_) {}
      }
      setActiveScreen('catalog');
      renderAllStoreUI();
    }
    window.openAllCatalogScreen = openAllCatalogScreen;

    function openProductDetail(productId) {
      const prod = window.PRODUCTS.find((p) => p.id === productId);
      if (!prod) {
        showToast('Nie znaleziono produktu');
        return;
      }
      state.activeProductId = prod.id;
      const slug = slugifyText(prod.name) || prod.id;
      try {
        history.replaceState(null, '', `#${encodeURIComponent(slug)}`);
      } catch (_) {}
      setActiveScreen('detail');
      renderProductDetailScreen(prod.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.openProductDetail = openProductDetail;

    function selectDetailSize(productId, sizeLabel) {
      state.selectedSizes[productId] = sizeLabel;
      renderProductDetailScreen(productId);
    }
    window.selectDetailSize = selectDetailSize;

    function selectCardSize(productId, sizeLabel, event) {
      if (event) event.stopPropagation();
      state.selectedSizes[productId] = sizeLabel;
      if (state.view === 'detail' && state.activeProductId === productId) {
        renderProductDetailScreen(productId);
      } else {
        renderProductsGrid();
      }
    }
    window.selectCardSize = selectCardSize;

    function getProductStockForSize(product, sizeLabel) {
      if (!product || !Array.isArray(product.sizes)) return 0;
      const found = product.sizes.find((s) => s.label === sizeLabel);
      return found ? Math.max(0, Math.floor(Number(found.qty) || 0)) : 0;
    }

    function getProductTotalStock(product) {
      if (!product || !Array.isArray(product.sizes)) return 0;
      return product.sizes.reduce((sum, s) => sum + Math.max(0, Math.floor(Number(s.qty) || 0)), 0);
    }

    function computeProductPriceDetails(product) {
      const basePrice = Math.max(0, Math.round(Number(product.basePrice) || 0));
      const discountType = product.discountType || 'none';
      const rawDiscVal = Math.max(0, Number(product.discountValue) || 0);

      let finalPrice = basePrice;
      let hasDiscount = false;

      if (discountType === 'percent' && rawDiscVal > 0) {
        const pct = Math.min(100, rawDiscVal);
        finalPrice = Math.max(0, Math.round(basePrice * (1 - pct / 100)));
        hasDiscount = finalPrice < basePrice;
      } else if (discountType === 'amount' && rawDiscVal > 0) {
        finalPrice = Math.max(0, Math.round(basePrice - rawDiscVal));
        hasDiscount = finalPrice < basePrice;
      }

      const cutoff = Date.now() - THIRTY_DAYS_MS;
      const history = Array.isArray(product.priceHistory) ? product.priceHistory : [];
      const recentPrices = history
        .filter((h) => Number(h.recordedAt || 0) >= cutoff && typeof h.price === 'number' && !Number.isNaN(h.price))
        .map((h) => Math.max(0, Math.round(Number(h.price))));

      if (finalPrice > 0) recentPrices.push(finalPrice);
      const lowest30d = recentPrices.length > 0 ? Math.min(...recentPrices) : finalPrice;

      return { basePrice, finalPrice, hasDiscount, lowest30d };
    }

    function renderPriceBlock(product, variant = 'card') {
      const { basePrice, finalPrice, hasDiscount, lowest30d } = computeProductPriceDetails(product);
      const isDetail = variant === 'detail';
      const mainCls = isDetail ? 'text-2xl sm:text-3xl font-black' : 'text-lg font-black';
      const oldCls = isDetail ? 'text-base line-through text-zinc-400 font-semibold' : 'text-xs line-through text-zinc-400 font-semibold';

      return `
        <div class="space-y-1">
          <div class="flex items-baseline gap-2 flex-wrap">
            <span class="${mainCls} ${hasDiscount ? 'text-rose-600' : 'text-zinc-900'}">${formatPLN(finalPrice)}</span>
            ${hasDiscount ? `<span class="${oldCls}">${formatPLN(basePrice)}</span>` : ''}
          </div>
          <p class="text-[11px] text-zinc-500 font-medium">
            Najniższa cena z ostatnich 30 dni: <strong class="text-zinc-700">${formatPLN(lowest30d)}</strong>
          </p>
        </div>
      `;
    }

    function renderProductDetailScreen(productId) {
      const prod = window.PRODUCTS.find((p) => p.id === productId);
      const container = document.getElementById('productDetailContainer');
      const crumb = document.getElementById('detailBreadcrumbCategory');
      if (!prod || !container) return;

      if (crumb) crumb.textContent = getCategoryLabel(prod.category);

      const sizes = Array.isArray(prod.sizes) ? prod.sizes : [];
      if (!state.selectedSizes[prod.id] && sizes.length > 0) {
        state.selectedSizes[prod.id] = sizes[0].label;
      }
      const chosenSize = state.selectedSizes[prod.id] || sizes[0]?.label || '';
      const chosenStock = chosenSize ? getProductStockForSize(prod, chosenSize) : 0;
      const isWish = state.wishlist.includes(prod.id);

      const sizesHtml = sizes.length > 0
        ? `
          <div class="space-y-2">
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold uppercase tracking-wider text-zinc-700">Dostępne rozmiary</span>
              <span class="font-semibold text-zinc-500">Stan w rozmiarze ${escapeXml(chosenSize)}: <strong class="text-zinc-900">${chosenStock} szt.</strong></span>
            </div>
            <div class="flex flex-wrap gap-2">
              ${sizes.map((s) => {
                const st = Math.max(0, Math.floor(Number(s.qty) || 0));
                const active = s.label === chosenSize;
                return `
                  <button
                    type="button"
                    onclick="selectDetailSize('${escapeXml(prod.id)}', '${escapeXml(s.label)}')"
                    class="px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all flex items-center gap-1.5 ${
                      active ? 'bg-[#0A0A0C] text-white border-[#0A0A0C]' : 'bg-white text-zinc-800 border-zinc-200 hover:border-zinc-400'
                    }"
                  >
                    <span>${escapeXml(s.label)}</span>
                    <span class="${active ? 'text-zinc-300' : 'text-zinc-500'} font-semibold">(${st} szt.)</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        `
        : `<p class="text-xs text-zinc-500">Brak zdefiniowanych rozmiarów.</p>`;

      container.innerHTML = `
        <div class="lg:col-span-6 bg-zinc-100 aspect-square lg:aspect-auto flex items-center justify-center overflow-hidden">
          <img
            src="${escapeXml(prod.image)}"
            alt="${escapeXml(prod.name)}"
            onerror="handleImageFallback(this)"
            class="w-full h-full object-cover"
          />
        </div>
        <div class="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
          <div class="space-y-4">
            <div class="flex items-center justify-between gap-2">
              <span class="px-3 py-1 rounded-full bg-zinc-100 text-zinc-700 text-xs font-bold">${escapeXml(getCategoryLabel(prod.category))}</span>
              <button
                type="button"
                onclick="toggleWishlist('${escapeXml(prod.id)}', event); renderProductDetailScreen('${escapeXml(prod.id)}');"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 text-xs font-bold ${isWish ? 'text-rose-600 bg-rose-50 border-rose-200' : 'text-zinc-700 hover:bg-zinc-50'}"
              >
                <svg class="w-4 h-4" fill="${isWish ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                <span>${isWish ? 'W ulubionych' : 'Dodaj do ulubionych'}</span>
              </button>
            </div>

            <h1 class="text-2xl sm:text-3xl font-black text-zinc-900 leading-tight">${escapeXml(prod.name)}</h1>

            ${renderPriceBlock(prod, 'detail')}

            <p class="text-sm text-zinc-600 leading-relaxed whitespace-pre-line">${escapeXml(prod.description || 'Brak opisu produktu.')}</p>

            ${sizesHtml}
          </div>

          <div class="pt-4 border-t border-zinc-100 flex items-center gap-3">
            <button
              type="button"
              ${chosenStock > 0 ? `onclick="addToCart('${escapeXml(prod.id)}', '${escapeXml(chosenSize)}')"` : 'disabled'}
              class="flex-1 py-3.5 px-6 rounded-2xl bg-[#0A0A0C] hover:bg-rose-600 disabled:bg-zinc-300 disabled:cursor-not-allowed text-white text-sm font-extrabold transition-colors"
            >
              ${chosenStock > 0 ? `Dodaj do koszyka (${escapeXml(chosenSize)})` : 'Brak w wybranym rozmiarze'}
            </button>
          </div>
        </div>
      `;
    }

    function getFilteredProducts() {
      let list = [...window.PRODUCTS];
      if (state.category !== 'all') {
        list = list.filter((p) => slugifyText(p.category) === state.category || p.category === state.category);
      }
      if (state.wishlistOnly) {
        list = list.filter((p) => state.wishlist.includes(p.id));
      }
      if (state.inStockOnly) {
        list = list.filter((p) => getProductTotalStock(p) > 0);
      }
      if (state.discountedOnly) {
        list = list.filter((p) => computeProductPriceDetails(p).hasDiscount);
      }
      const q = (state.search || '').trim().toLowerCase();
      if (q) {
        list = list.filter((p) => (p.name || '').toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q));
      }
      if (state.sort === 'price-asc') {
        list.sort((a, b) => computeProductPriceDetails(a).finalPrice - computeProductPriceDetails(b).finalPrice);
      } else if (state.sort === 'price-desc') {
        list.sort((a, b) => computeProductPriceDetails(b).finalPrice - computeProductPriceDetails(a).finalPrice);
      } else {
        list.sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
      }
      return list;
    }

    function renderProductsGrid() {
      const grid = document.getElementById('productsGrid');
      const emptyState = document.getElementById('emptyState');
      const subheading = document.getElementById('catalogSubheading');
      if (!grid || !emptyState) return;

      const filtered = getFilteredProducts();
      if (subheading) {
        subheading.textContent = window.PRODUCTS.length === 0 ? 'Brak dodanych towarów w katalogu' : `Liczba produktów: ${filtered.length} z ${window.PRODUCTS.length}`;
      }

      if (filtered.length === 0) {
        grid.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
      }

      emptyState.classList.add('hidden');
      grid.innerHTML = filtered
        .map((p) => {
          const sizes = Array.isArray(p.sizes) ? p.sizes : [];
          if (!state.selectedSizes[p.id] && sizes.length > 0) {
            state.selectedSizes[p.id] = sizes[0].label;
          }
          const chosenSize = state.selectedSizes[p.id] || sizes[0]?.label || '';
          const chosenStock = chosenSize ? getProductStockForSize(p, chosenSize) : 0;
          const isWish = state.wishlist.includes(p.id);

          return `
            <article class="card-hover bg-white rounded-3xl border border-zinc-200/90 overflow-hidden flex flex-col justify-between">
              <div>
                <div onclick="openProductDetail('${escapeXml(p.id)}')" class="relative aspect-square bg-zinc-100 overflow-hidden cursor-pointer group">
                  <img
                    src="${escapeXml(p.image)}"
                    alt="${escapeXml(p.name)}"
                    onerror="handleImageFallback(this)"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <button
                    type="button"
                    onclick="toggleWishlist('${escapeXml(p.id)}', event)"
                    aria-label="Ulubione"
                    class="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 hover:bg-white border border-zinc-200 flex items-center justify-center shadow-xs ${isWish ? 'text-rose-600' : 'text-zinc-600 hover:text-rose-600'}"
                  >
                    <svg class="w-4 h-4" fill="${isWish ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                </div>

                <div class="p-4 sm:p-5 space-y-2.5">
                  <div class="text-[11px] font-bold uppercase tracking-wider text-zinc-400">${escapeXml(getCategoryLabel(p.category))}</div>
                  <h2 onclick="openProductDetail('${escapeXml(p.id)}')" class="font-extrabold text-base text-zinc-900 leading-snug cursor-pointer hover:text-rose-600 transition-colors line-clamp-2">
                    ${escapeXml(p.name)}
                  </h2>
                  ${renderPriceBlock(p, 'card')}

                  ${
                    sizes.length > 0
                      ? `
                      <div class="pt-1 flex items-center justify-between gap-2">
                        <select
                          aria-label="Wybierz rozmiar dla ${escapeXml(p.name)}"
                          onchange="selectCardSize('${escapeXml(p.id)}', this.value, event)"
                          class="px-2.5 py-1.5 rounded-xl border border-zinc-200 bg-zinc-50 text-xs font-bold text-zinc-800 focus:border-zinc-900 focus:outline-none"
                        >
                          ${sizes.map((s) => `<option value="${escapeXml(s.label)}" ${s.label === chosenSize ? 'selected' : ''}>${escapeXml(s.label)} (${Math.max(0, Math.floor(Number(s.qty) || 0))} szt.)</option>`).join('')}
                        </select>
                        <span class="text-[11px] font-semibold text-zinc-500">${chosenStock} szt.</span>
                      </div>
                    `
                      : `<p class="text-[11px] text-zinc-400">Brak rozmiarów</p>`
                  }
                </div>
              </div>

              <div class="px-4 sm:px-5 pb-4 sm:pb-5">
                <button
                  type="button"
                  ${chosenStock > 0 ? `onclick="addToCart('${escapeXml(p.id)}', '${escapeXml(chosenSize)}')"` : 'disabled'}
                  class="w-full py-2.5 px-4 rounded-xl bg-[#0A0A0C] hover:bg-rose-600 disabled:bg-zinc-200 disabled:text-zinc-400 disabled:cursor-not-allowed text-white text-xs font-extrabold transition-colors"
                >
                  ${chosenStock > 0 ? 'Dodaj do koszyka' : 'Brak w rozmiarze'}
                </button>
              </div>
            </article>
          `;
        })
        .join('');
    }

    function handleImageFallback(img) {
      if (!img || img.dataset.fallbackDone) return;
      img.dataset.fallbackDone = '1';
      img.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="#f4f4f5"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#71717a" font-family="Inter,sans-serif" font-size="16" font-weight="700">ANGEL KICKS</text></svg>');
    }
    window.handleImageFallback = handleImageFallback;

    function selectCategory(slug, goToCatalog = false) {
      state.category = slug || 'all';
      if (goToCatalog) {
        state.activeProductId = null;
        setActiveScreen('catalog');
      }
      renderCategoriesUI();
      renderProductsGrid();
    }
    window.selectCategory = selectCategory;

    function handleSearch(val) {
      state.search = val || '';
      document.getElementById('clearSearchBtn')?.classList.toggle('hidden', !state.search.trim());
      renderProductsGrid();
    }
    window.handleSearch = handleSearch;

    function clearSearch() {
      const inp = document.getElementById('searchInput');
      if (inp) inp.value = '';
      handleSearch('');
    }
    window.clearSearch = clearSearch;

    function toggleInStockOnly(checked) {
      state.inStockOnly = Boolean(checked);
      renderProductsGrid();
    }
    window.toggleInStockOnly = toggleInStockOnly;

    function toggleDiscountedOnly(checked) {
      state.discountedOnly = Boolean(checked);
      renderProductsGrid();
    }
    window.toggleDiscountedOnly = toggleDiscountedOnly;

    function handleSortChange(val) {
      state.sort = val || 'newest';
      renderProductsGrid();
    }
    window.handleSortChange = handleSortChange;

    function toggleWishlistOnly() {
      state.wishlistOnly = !state.wishlistOnly;
      updateWishlistBadge();
      renderCategoriesUI();
      renderProductsGrid();
    }
    window.toggleWishlistOnly = toggleWishlistOnly;

    function resetAllFilters(event) {
      if (event) event.preventDefault();
      state.category = 'all';
      state.sort = 'newest';
      state.search = '';
      state.wishlistOnly = false;
      state.inStockOnly = false;
      state.discountedOnly = false;
      const sInp = document.getElementById('searchInput');
      if (sInp) sInp.value = '';
      document.getElementById('clearSearchBtn')?.classList.add('hidden');
      const stSel = document.getElementById('sortSelect');
      if (stSel) stSel.value = 'newest';
      const inStock = document.getElementById('inStockOnlyCheckbox');
      if (inStock) inStock.checked = false;
      const disc = document.getElementById('discountedOnlyCheckbox');
      if (disc) disc.checked = false;
      updateWishlistBadge();
      renderCategoriesUI();
      renderProductsGrid();
    }
    window.resetAllFilters = resetAllFilters;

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
      updateWishlistBadge();
      renderProductsGrid();
      persistUserWorkspace();
    }
    window.toggleWishlist = toggleWishlist;

    function updateWishlistBadge() {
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

    function addToCart(productId, sizeLabel) {
      const prod = window.PRODUCTS.find((p) => p.id === productId);
      if (!prod) return;
      const size = sizeLabel || state.selectedSizes[productId] || prod.sizes?.[0]?.label || '';
      const maxStock = getProductStockForSize(prod, size);
      if (!size || maxStock <= 0) {
        showToast('Brak dostępnych sztuk w tym rozmiarze');
        return;
      }

      const existing = state.cart.find((item) => item.id === productId && item.size === size);
      const currentQty = existing ? existing.qty : 0;
      if (currentQty + 1 > maxStock) {
        showToast(`Maksymalnie ${maxStock} szt. w tym rozmiarze`);
        return;
      }

      const { finalPrice } = computeProductPriceDetails(prod);
      if (existing) {
        existing.qty += 1;
        existing.price = finalPrice;
      } else {
        state.cart.push({
          id: prod.id,
          name: prod.name,
          category: prod.category,
          price: finalPrice,
          size,
          qty: 1,
          image: prod.image
        });
      }

      renderCartUI();
      persistUserWorkspace();
      showToast(`Dodano do koszyka (${size})`);
    }
    window.addToCart = addToCart;

    function changeCartQty(idx, delta) {
      const item = state.cart[idx];
      if (!item) return;
      const prod = window.PRODUCTS.find((p) => p.id === item.id);
      const maxStock = prod ? getProductStockForSize(prod, item.size) : 99;
      const nextQty = item.qty + delta;
      if (nextQty <= 0) {
        state.cart.splice(idx, 1);
      } else if (nextQty <= maxStock) {
        item.qty = nextQty;
      } else {
        showToast(`Maksymalnie ${maxStock} szt.`);
        return;
      }
      renderCartUI();
      if (state.view === 'checkout') {
        renderCheckoutCartStep();
        renderPaymentOrderSummary();
      }
      persistUserWorkspace();
    }
    window.changeCartQty = changeCartQty;

    function removeCartItem(idx) {
      state.cart.splice(idx, 1);
      renderCartUI();
      if (state.view === 'checkout') {
        renderCheckoutCartStep();
        renderPaymentOrderSummary();
      }
      persistUserWorkspace();
    }
    window.removeCartItem = removeCartItem;

    function getCartSubtotal() {
      return state.cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 0), 0);
    }

    function doesItemMatchPromo(item, promo) {
      if (!promo) return false;
      const prod = window.PRODUCTS.find((p) => p.id === item.id);
      const itemCat = slugifyText(item.category || prod?.category || '');
      if (promo.scopeType === 'single' || promo.scopeType === 'multiple') {
        return Array.isArray(promo.productIds) && promo.productIds.includes(item.id);
      }
      if (promo.scopeType === 'category') {
        return Boolean(promo.categorySlug) && itemCat === slugifyText(promo.categorySlug);
      }
      return false;
    }

    function computePromoDiscount(subtotal) {
      if (!state.promoCode) return { discount: 0, message: '' };
      const promo = window.PROMO_CODES.find((p) => p.code === state.promoCode);
      if (!promo) return { discount: 0, message: '' };

      const matchingItems = state.cart.filter((item) => doesItemMatchPromo(item, promo));
      const matchingSubtotal = matchingItems.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 0), 0);
      const matchingQty = matchingItems.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);

      if (matchingSubtotal <= 0 || matchingQty <= 0) {
        return { discount: 0, message: `Kod ${promo.code} nie dotyczy żadnego produktu w koszyku.` };
      }

      let discount = 0;
      if (promo.discountType === 'percent') {
        const pct = Math.min(100, Math.max(0, Number(promo.value) || 0));
        discount = Math.round(matchingSubtotal * (pct / 100));
      } else {
        const perItem = Math.max(0, Number(promo.value) || 0);
        discount = Math.min(matchingSubtotal, perItem * matchingQty);
      }

      discount = Math.min(subtotal, Math.max(0, discount));
      return {
        discount,
        message: `Aktywny kod ${promo.code}: rabat −${formatPLN(discount)}`
      };
    }

    function getCurrentDeliveryFee(afterDiscountSubtotal) {
      if (afterDiscountSubtotal <= 0 || window.CARRIERS.length === 0) return 0;
      const threshold = getFreeShippingThreshold();
      if (threshold > 0 && afterDiscountSubtotal >= threshold) return 0;

      const carrierId = document.getElementById('carrierSelect')?.value || window.CARRIERS[0].id;
      const carrier = window.CARRIERS.find((c) => c.id === carrierId) || window.CARRIERS[0];
      const mode = document.getElementById('deliveryModeSelect')?.value || (carrier.supportsLocker ? 'locker' : 'courier');
      return mode === 'courier' ? Math.max(0, Number(carrier.courierFee) || 0) : Math.max(0, Number(carrier.lockerFee) || 0);
    }

    function renderCartUI() {
      const subtotal = getCartSubtotal();
      const totalQty = state.cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
      const threshold = getFreeShippingThreshold();

      const badge = document.getElementById('cartCountBadge');
      if (badge) badge.textContent = String(totalQty);
      const headerSub = document.getElementById('cartHeaderSubtotal');
      if (headerSub) headerSub.textContent = formatPLN(subtotal);
      const drawerCount = document.getElementById('drawerItemCount');
      if (drawerCount) drawerCount.textContent = `${totalQty} szt.`;
      const subLabel = document.getElementById('cartSubtotalLabel');
      if (subLabel) subLabel.textContent = formatPLN(subtotal);

      const freeText = document.getElementById('freeShippingText');
      const freeBar = document.getElementById('freeShippingBar');
      if (freeText) {
        if (threshold <= 0) {
          freeText.textContent = 'Darmowa dostawa dla każdego zamówienia.';
        } else if (subtotal >= threshold) {
          freeText.textContent = `Masz darmową dostawę (od ${formatPLN(threshold)})!`;
        } else {
          freeText.textContent = `Brakuje ${formatPLN(threshold - subtotal)} do darmowej dostawy (od ${formatPLN(threshold)}).`;
        }
      }
      if (freeBar) {
        const pct = threshold <= 0 ? 100 : Math.min(100, Math.round((subtotal / threshold) * 100));
        freeBar.style.width = `${pct}%`;
      }

      const checkoutBtn = document.getElementById('checkoutBtn');
      if (checkoutBtn) checkoutBtn.disabled = state.cart.length === 0;

      const itemsContainer = document.getElementById('cartItemsContainer');
      if (!itemsContainer) return;

      if (state.cart.length === 0) {
        itemsContainer.innerHTML = `<div class="py-12 text-center text-sm text-zinc-500">Twój koszyk jest pusty.</div>`;
        return;
      }

      itemsContainer.innerHTML = state.cart
        .map(
          (item, idx) => `
          <div class="flex gap-3 p-3.5 rounded-2xl border border-zinc-200/80 bg-white">
            <img src="${escapeXml(item.image)}" alt="${escapeXml(item.name)}" onerror="handleImageFallback(this)" class="w-16 h-16 rounded-xl object-cover bg-zinc-100 shrink-0" />
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between gap-2">
                <h3 class="text-xs sm:text-sm font-bold text-zinc-900 truncate">${escapeXml(item.name)}</h3>
                <button type="button" onclick="removeCartItem(${idx})" class="text-zinc-400 hover:text-rose-600 text-xs font-bold">Usuń</button>
              </div>
              <div class="text-[11px] text-zinc-500 mt-0.5">Rozmiar: <strong class="text-zinc-800">${escapeXml(item.size)}</strong></div>
              <div class="mt-2 flex items-center justify-between gap-2">
                <div class="inline-flex items-center rounded-xl border border-zinc-200 bg-zinc-50">
                  <button type="button" onclick="changeCartQty(${idx}, -1)" class="px-2.5 py-1 text-xs font-bold hover:text-rose-600">−</button>
                  <span class="px-2 text-xs font-extrabold">${item.qty}</span>
                  <button type="button" onclick="changeCartQty(${idx}, 1)" class="px-2.5 py-1 text-xs font-bold hover:text-rose-600">+</button>
                </div>
                <span class="text-xs sm:text-sm font-black text-zinc-900">${formatPLN((Number(item.price) || 0) * (Number(item.qty) || 0))}</span>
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
      renderCartUI();
      overlay.classList.remove('hidden');
      requestAnimationFrame(() => {
        backdrop.classList.remove('opacity-0');
        panel.classList.remove('translate-x-full');
      });
    }
    window.openCartDrawer = openCartDrawer;

    function closeCartDrawer() {
      const overlay = document.getElementById('cartDrawerOverlay');
      const backdrop = document.getElementById('cartBackdrop');
      const panel = document.getElementById('cartPanel');
      if (!overlay || !backdrop || !panel) return;
      backdrop.classList.add('opacity-0');
      panel.classList.add('translate-x-full');
      setTimeout(() => overlay.classList.add('hidden'), 300);
    }
    window.closeCartDrawer = closeCartDrawer;

    function openCheckoutScreen() {
      if (state.cart.length === 0) return;
      closeCartDrawer();
      state.checkoutStep = 'cart';
      document.getElementById('checkoutStepCartView')?.classList.remove('hidden');
      document.getElementById('checkoutStepPaymentView')?.classList.add('hidden');
      document.getElementById('checkoutOrderedView')?.classList.add('hidden');
      const ind = document.getElementById('checkoutStepIndicator');
      if (ind) ind.textContent = 'Krok 1: Koszyk i kod rabatowy';
      setActiveScreen('checkout');
      renderCheckoutCartStep();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.openCheckoutScreen = openCheckoutScreen;

    function renderCheckoutCartStep() {
      const itemsBox = document.getElementById('checkoutScreenCartItems');
      const summaryBox = document.getElementById('checkoutScreenSummaryBox');
      const promoRow = document.getElementById('checkoutScreenPromoRow');
      const promoText = document.getElementById('checkoutScreenPromoText');
      if (!itemsBox || !summaryBox) return;

      if (state.cart.length === 0) {
        itemsBox.innerHTML = `<div class="text-sm text-zinc-500 py-6">Koszyk jest pusty.</div>`;
      } else {
        itemsBox.innerHTML = state.cart
          .map(
            (item, idx) => `
          <div class="flex items-center justify-between gap-3 p-3 rounded-2xl border border-zinc-200 bg-zinc-50/70">
            <div class="flex items-center gap-3 min-w-0">
              <img src="${escapeXml(item.image)}" alt="${escapeXml(item.name)}" onerror="handleImageFallback(this)" class="w-14 h-14 rounded-xl object-cover bg-zinc-100 shrink-0" />
              <div class="min-w-0">
                <div class="text-sm font-bold text-zinc-900 truncate">${escapeXml(item.name)}</div>
                <div class="text-xs text-zinc-500">Rozmiar: <strong>${escapeXml(item.size)}</strong> &bull; Ilość: <strong>${item.qty}</strong></div>
              </div>
            </div>
            <div class="flex items-center gap-3 shrink-0">
              <span class="text-sm font-black text-zinc-900">${formatPLN((Number(item.price) || 0) * (Number(item.qty) || 0))}</span>
              <button type="button" onclick="removeCartItem(${idx})" class="text-xs font-bold text-rose-600 hover:underline">Usuń</button>
            </div>
          </div>
        `
          )
          .join('');
      }

      const subtotal = getCartSubtotal();
      const { discount, message } = computePromoDiscount(subtotal);
      if (promoRow && promoText) {
        if (state.promoCode) {
          promoRow.classList.remove('hidden');
          promoRow.classList.add('flex');
          promoText.textContent = message;
        } else {
          promoRow.classList.add('hidden');
          promoRow.classList.remove('flex');
        }
      }

      summaryBox.innerHTML = `
        <div class="flex justify-between text-zinc-600"><span>Suma produktów</span><span class="font-bold text-zinc-900">${formatPLN(subtotal)}</span></div>
        ${discount > 0 ? `<div class="flex justify-between text-emerald-700 font-bold"><span>Rabat (${escapeXml(state.promoCode)})</span><span>−${formatPLN(discount)}</span></div>` : ''}
        <div class="flex justify-between text-sm font-black text-zinc-900 pt-2 border-t border-zinc-200"><span>Razem za produkty</span><span>${formatPLN(Math.max(0, subtotal - discount))}</span></div>
      `;
    }

    function applyCheckoutScreenPromo() {
      const code = (document.getElementById('checkoutPromoInput')?.value || '').trim().toUpperCase();
      if (!code) return;
      const found = window.PROMO_CODES.find((p) => p.code === code);
      if (!found) {
        showToast('Nieprawidłowy kod rabatowy');
        return;
      }
      state.promoCode = found.code;
      renderCheckoutCartStep();
      persistUserWorkspace();
      showToast(`Zastosowano kod ${found.code}`);
    }
    window.applyCheckoutScreenPromo = applyCheckoutScreenPromo;

    function removePromoCode() {
      state.promoCode = null;
      const inp = document.getElementById('checkoutPromoInput');
      if (inp) inp.value = '';
      renderCheckoutCartStep();
      renderPaymentOrderSummary();
      persistUserWorkspace();
    }
    window.removePromoCode = removePromoCode;

    function goToPaymentStep() {
      if (state.cart.length === 0) return;
      state.checkoutStep = 'payment';
      document.getElementById('checkoutStepCartView')?.classList.add('hidden');
      document.getElementById('checkoutStepPaymentView')?.classList.remove('hidden');
      const ind = document.getElementById('checkoutStepIndicator');
      if (ind) ind.textContent = 'Krok 2: Dostawa i płatność kartą';
      populateCheckoutCarriers();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.goToPaymentStep = goToPaymentStep;

    function backToCheckoutCartStep() {
      state.checkoutStep = 'cart';
      document.getElementById('checkoutStepPaymentView')?.classList.add('hidden');
      document.getElementById('checkoutStepCartView')?.classList.remove('hidden');
      const ind = document.getElementById('checkoutStepIndicator');
      if (ind) ind.textContent = 'Krok 1: Koszyk i kod rabatowy';
      renderCheckoutCartStep();
    }
    window.backToCheckoutCartStep = backToCheckoutCartStep;

    function populateCheckoutCarriers() {
      const notice = document.getElementById('noCarriersNotice');
      const grid = document.getElementById('carrierControlsGrid');
      const carrierSel = document.getElementById('carrierSelect');
      const submitBtn = document.getElementById('submitOrderAndPayBtn');
      if (!carrierSel) return;

      if (window.CARRIERS.length === 0) {
        notice?.classList.remove('hidden');
        grid?.classList.add('hidden');
        document.getElementById('pickupPointBox')?.classList.add('hidden');
        document.getElementById('courierAddressBox')?.classList.add('hidden');
        if (submitBtn) submitBtn.disabled = true;
        renderPaymentOrderSummary();
        return;
      }

      notice?.classList.add('hidden');
      grid?.classList.remove('hidden');
      if (submitBtn) submitBtn.disabled = false;

      const prev = carrierSel.value;
      carrierSel.innerHTML = window.CARRIERS.map((c) => `<option value="${escapeXml(c.id)}">${escapeXml(c.name)}</option>`).join('');
      carrierSel.value = prev && window.CARRIERS.some((c) => c.id === prev) ? prev : window.CARRIERS[0].id;
      syncDeliveryModesForSelectedCarrier();
    }

    function syncDeliveryModesForSelectedCarrier() {
      const carrierId = document.getElementById('carrierSelect')?.value || window.CARRIERS[0]?.id;
      const carrier = window.CARRIERS.find((c) => c.id === carrierId) || window.CARRIERS[0];
      const modeSel = document.getElementById('deliveryModeSelect');
      if (!carrier || !modeSel) return;

      const modes = [];
      if (carrier.supportsLocker) modes.push({ value: 'locker', label: 'Punkt odbioru / Paczkomat' });
      if (carrier.supportsCourier) modes.push({ value: 'courier', label: 'Kurier' });

      const prevMode = modeSel.value;
      modeSel.innerHTML = modes.map((m) => `<option value="${m.value}">${m.label}</option>`).join('');
      modeSel.value = prevMode && modes.some((m) => m.value === prevMode) ? prevMode : (modes[0]?.value || 'locker');
      handleCarrierOrModeChange();
    }
    window.syncDeliveryModesForSelectedCarrier = syncDeliveryModesForSelectedCarrier;

    function handleCarrierOrModeChange() {
      if (window.CARRIERS.length === 0) {
        renderPaymentOrderSummary();
        return;
      }
      const carrierId = document.getElementById('carrierSelect')?.value || window.CARRIERS[0].id;
      const carrier = window.CARRIERS.find((c) => c.id === carrierId) || window.CARRIERS[0];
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
      renderPaymentOrderSummary();
    }
    window.handleCarrierOrModeChange = handleCarrierOrModeChange;

    function renderPaymentOrderSummary() {
      const box = document.getElementById('paymentOrderSummaryBox');
      if (!box) return;
      const subtotal = getCartSubtotal();
      const { discount } = computePromoDiscount(subtotal);
      const afterDiscount = Math.max(0, subtotal - discount);
      const shippingFee = getCurrentDeliveryFee(afterDiscount);
      const total = afterDiscount + shippingFee;
      const threshold = getFreeShippingThreshold();

      const carrier = window.CARRIERS.find((c) => c.id === (document.getElementById('carrierSelect')?.value || '')) || window.CARRIERS[0];
      const mode = document.getElementById('deliveryModeSelect')?.value || (carrier?.supportsLocker ? 'locker' : 'courier');
      const modeLabel = mode === 'courier' ? 'Kurier' : 'Punkt odbioru / Paczkomat';

      box.innerHTML = `
        <div class="font-bold text-zinc-900">Dostawa: ${escapeXml(carrier ? `${carrier.name} — ${modeLabel}` : 'Brak')}</div>
        <div class="flex justify-between text-zinc-600"><span>Produkty</span><span class="font-bold text-zinc-900">${formatPLN(subtotal)}</span></div>
        ${discount > 0 ? `<div class="flex justify-between text-emerald-700 font-bold"><span>Rabat</span><span>−${formatPLN(discount)}</span></div>` : ''}
        <div class="flex justify-between text-zinc-600"><span>Dostawa${threshold > 0 ? ` (gratis od ${formatPLN(threshold)})` : ''}</span><span class="font-bold text-zinc-900">${shippingFee === 0 ? 'GRATIS' : formatPLN(shippingFee)}</span></div>
        <div class="flex justify-between text-sm font-black text-zinc-900 pt-2 border-t border-zinc-200"><span>Do zapłaty</span><span>${formatPLN(total)}</span></div>
      `;
    }

    async function submitCardOrder(event) {
      event.preventDefault();
      if (state.cart.length === 0 || window.CARRIERS.length === 0) return;

      const carrier = window.CARRIERS.find((c) => c.id === (document.getElementById('carrierSelect')?.value || '')) || window.CARRIERS[0];
      const mode = document.getElementById('deliveryModeSelect')?.value || (carrier.supportsLocker ? 'locker' : 'courier');
      const modeLabel = mode === 'courier' ? 'Kurier' : 'Punkt odbioru / Paczkomat';
      const detail = mode === 'courier'
        ? (document.getElementById('courierAddressInput')?.value || '').trim()
        : (document.getElementById('pickupPointInput')?.value || '').trim();

      if (!detail) {
        showToast('Uzupełnij dane dostawy');
        return;
      }

      const subtotal = getCartSubtotal();
      const { discount } = computePromoDiscount(subtotal);
      const afterDiscount = Math.max(0, subtotal - discount);
      const shippingFee = getCurrentDeliveryFee(afterDiscount);
      const total = afterDiscount + shippingFee;
      const orderId = `#AK-${Math.floor(10000 + Math.random() * 90000)}`;

      const orderObj = {
        id: orderId,
        status: 'Zamówiono',
        date: new Date().toLocaleString('pl-PL'),
        updatedAt: Date.now(),
        customerName: state.currentUser ? (window.PROFILE_NAMES[normalizeEmail(state.currentUser.email)] || state.currentUser.displayName || state.currentUser.email) : 'Klient',
        customerEmail: state.currentUser?.email || '',
        delivery: `${carrier.name} — ${modeLabel} (${detail})`,
        items: state.cart.map((i) => ({ ...i })),
        totals: { subtotal, discount, shippingFee, total }
      };

      try {
        for (const item of state.cart) {
          const prod = window.PRODUCTS.find((p) => p.id === item.id);
          if (prod && Array.isArray(prod.sizes)) {
            const updatedSizes = prod.sizes.map((s) =>
              s.label === item.size ? { ...s, qty: Math.max(0, Math.floor(Number(s.qty) || 0) - item.qty) } : s
            );
            await window.angelFirebaseStore.saveProduct({ ...prod, sizes: updatedSizes });
          }
        }
        await window.angelFirebaseStore.saveOrder(orderObj);
      } catch (err) {
        console.error(err);
        showToast('Błąd zapisu zamówienia');
        return;
      }

      state.cart = [];
      state.promoCode = null;
      renderCartUI();
      persistUserWorkspace();

      state.checkoutStep = 'ordered';
      document.getElementById('confirmedOrderIdText').textContent = orderId;
      document.getElementById('checkoutStepCartView')?.classList.add('hidden');
      document.getElementById('checkoutStepPaymentView')?.classList.add('hidden');
      document.getElementById('checkoutOrderedView')?.classList.remove('hidden');
      const ind = document.getElementById('checkoutStepIndicator');
      if (ind) ind.textContent = 'Zamówiono';
      document.getElementById('paymentAndDeliveryForm')?.reset();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.submitCardOrder = submitCardOrder;

    function openOrdersModal() {
      const listEl = document.getElementById('ordersHistoryList');
      if (listEl) {
        if (state.orders.length === 0) {
          listEl.innerHTML = `<div class="py-10 text-center text-sm text-zinc-500">Brak zamówień.</div>`;
        } else {
          listEl.innerHTML = state.orders
            .map(
              (ord) => `
              <div class="p-4 rounded-2xl border border-zinc-200 bg-zinc-50/70 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-black text-sm text-zinc-900">${escapeXml(ord.id)}</span>
                  <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">${escapeXml(ord.status || 'Zamówiono')}</span>
                </div>
                <div class="text-xs text-zinc-500">${escapeXml(ord.date || '')}</div>
                <div class="text-xs text-zinc-700 font-medium">${escapeXml(ord.delivery || '')}</div>
                <div class="border-t border-zinc-200 pt-2 space-y-1">
                  ${(ord.items || []).map((it) => `<div class="flex justify-between text-xs text-zinc-800"><span>${escapeXml(it.name)} (${escapeXml(it.size)}) &times; ${it.qty}</span><span class="font-bold">${formatPLN((Number(it.price) || 0) * (Number(it.qty) || 0))}</span></div>`).join('')}
                </div>
                <div class="flex justify-between text-sm font-black text-zinc-900 pt-1 border-t border-zinc-200"><span>Razem</span><span>${formatPLN(ord.totals?.total || 0)}</span></div>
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
    window.openOrdersModal = openOrdersModal;

    function closeOrdersModal() {
      const overlay = document.getElementById('ordersModalOverlay');
      overlay?.classList.add('hidden');
      overlay?.classList.remove('flex');
    }
    window.closeOrdersModal = closeOrdersModal;

    function updateOrdersBadge() {
      const badge = document.getElementById('ordersCountBadge');
      if (!badge) return;
      badge.textContent = String(state.orders.length);
      badge.classList.toggle('hidden', state.orders.length === 0);
    }

    function openClientOrdersStatusScreen() {
      state.activeProductId = null;
      try {
        history.replaceState(null, '', '#statusy-zamówień-klientów');
      } catch (_) {}
      setActiveScreen('clientOrders');
      renderClientOrdersStatusScreen();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.openClientOrdersStatusScreen = openClientOrdersStatusScreen;

    function renderClientOrdersStatusScreen() {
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
                <div class="text-xs text-zinc-500">${escapeXml(ord.customerName || 'Klient')} ${ord.customerEmail ? `(${escapeXml(ord.customerEmail)})` : ''} &bull; ${escapeXml(ord.date || '')}</div>
                <div class="text-xs text-zinc-700 font-medium mt-0.5">${escapeXml(ord.delivery || '')}</div>
              </div>
              <div class="flex items-center gap-2">
                <label class="text-xs font-bold text-zinc-600">Status:</label>
                <select onchange="updateOrderStatusByAdmin('${escapeXml(ord.id)}', this.value)" class="px-3 py-2 rounded-xl border border-zinc-200 bg-zinc-50 text-xs font-extrabold text-zinc-900 focus:border-zinc-900 focus:outline-none">
                  ${ORDER_STATUSES.map((st) => `<option value="${escapeXml(st)}" ${ord.status === st ? 'selected' : ''}>${escapeXml(st)}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="space-y-1">
              ${(ord.items || []).map((it) => `<div class="flex justify-between text-xs text-zinc-800"><span>${escapeXml(it.name)} (${escapeXml(it.size)}) &times; ${it.qty}</span><span class="font-bold">${formatPLN((Number(it.price) || 0) * (Number(it.qty) || 0))}</span></div>`).join('')}
            </div>
            <div class="flex justify-between text-sm font-black text-zinc-900 pt-2 border-t border-zinc-100"><span>Wartość zamówienia</span><span>${formatPLN(ord.totals?.total || 0)}</span></div>
          </div>
        `
        )
        .join('');
    }

    async function updateOrderStatusByAdmin(orderId, status) {
      const ord = state.orders.find((o) => o.id === orderId);
      if (!ord) return;
      try {
        await window.angelFirebaseStore.saveOrder({ ...ord, status, updatedAt: Date.now() });
        showToast(`Status ${orderId}: ${status}`);
      } catch (err) {
        console.error(err);
        showToast('Błąd zmiany statusu zamówienia');
      }
    }
    window.updateOrderStatusByAdmin = updateOrderStatusByAdmin;

    function addCustomAdminSize() {
      const labelInp = document.getElementById('newSizeLabelInput');
      const qtyInp = document.getElementById('newSizeQtyInput');
      const label = (labelInp?.value || '').trim();
      const qty = Math.max(0, Math.floor(Number(qtyInp?.value ?? 0)));
      if (!label) return;
      const existing = draftAdminSizes.find((s) => s.label.toLowerCase() === label.toLowerCase());
      if (existing) existing.qty = qty;
      else draftAdminSizes.push({ label, qty });
      if (labelInp) labelInp.value = '';
      if (qtyInp) qtyInp.value = '';
      renderDraftAdminSizes();
    }
    window.addCustomAdminSize = addCustomAdminSize;

    function updateDraftAdminSizeQty(idx, val) {
      if (!draftAdminSizes[idx]) return;
      draftAdminSizes[idx].qty = Math.max(0, Math.floor(Number(val) || 0));
    }
    window.updateDraftAdminSizeQty = updateDraftAdminSizeQty;

    function removeDraftAdminSize(idx) {
      draftAdminSizes.splice(idx, 1);
      renderDraftAdminSizes();
    }
    window.removeDraftAdminSize = removeDraftAdminSize;

    function renderDraftAdminSizes() {
      const box = document.getElementById('adminCustomSizesList');
      if (!box) return;
      if (draftAdminSizes.length === 0) {
        box.innerHTML = `<div class="text-xs text-zinc-400">Brak dodanych rozmiarów.</div>`;
        return;
      }
      box.innerHTML = draftAdminSizes
        .map(
          (s, idx) => `
          <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-zinc-200 text-xs">
            <span class="font-extrabold text-zinc-900">${escapeXml(s.label)}</span>
            <div class="flex items-center gap-2">
              <input type="number" min="0" step="1" value="${s.qty}" onchange="updateDraftAdminSizeQty(${idx}, this.value)" class="w-20 px-2.5 py-1 rounded-lg border border-zinc-200 font-bold text-zinc-900" />
              <span class="text-zinc-500">szt.</span>
              <button type="button" onclick="removeDraftAdminSize(${idx})" class="text-rose-600 font-bold hover:underline">Usuń</button>
            </div>
          </div>
        `
        )
        .join('');
    }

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
        const urlInp = document.getElementById('adminProdImageUrl');
        if (urlInp) urlInp.value = '';
        setAdminImagePreview(adminUploadedImageDataUrl);
      } catch (err) {
        console.warn(err);
        showToast('Nie udało się odczytać zdjęcia');
      }
    }
    window.handleAdminImageFileChange = handleAdminImageFileChange;

    function handleAdminImageUrlChange(val) {
      const trimmed = (val || '').trim();
      if (trimmed) {
        adminUploadedImageDataUrl = '';
        const fInp = document.getElementById('adminProdImageFile');
        if (fInp) fInp.value = '';
        setAdminImagePreview(trimmed);
      } else {
        setAdminImagePreview('');
      }
    }
    window.handleAdminImageUrlChange = handleAdminImageUrlChange;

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
      const basePrice = Math.max(0, Number(document.getElementById('adminBasePrice')?.value || 0));
      const discountType = document.getElementById('adminDiscountType')?.value || 'none';
      const discountValue = Math.max(0, Number(document.getElementById('adminDiscountValue')?.value || 0));
      const { finalPrice, hasDiscount } = computeProductPriceDetails({ basePrice, discountType, discountValue });

      const summary = document.getElementById('adminPriceLiveSummary');
      if (!summary) return;
      summary.innerHTML = hasDiscount
        ? `<span class="text-rose-600 font-black">${formatPLN(finalPrice)}</span> <span class="line-through text-zinc-400">${formatPLN(basePrice)}</span>`
        : `<span class="text-zinc-900 font-black">${formatPLN(finalPrice)}</span>`;
    }
    window.updateAdminPricePreview = updateAdminPricePreview;

    function startEditProduct(productId) {
      const prod = window.PRODUCTS.find((p) => p.id === productId);
      if (!prod) return;
      editingProductId = productId;
      switchAdminTab('product');

      document.getElementById('adminProductFormTitle').textContent = `Edytuj towar: ${prod.name}`;
      document.getElementById('submitProductFormBtn').textContent = 'Zapisz zmiany towaru';
      document.getElementById('cancelEditProductBtn')?.classList.remove('hidden');

      document.getElementById('adminProdName').value = prod.name || '';
      document.getElementById('adminProdCategory').value = prod.category || '';
      document.getElementById('adminProdDesc').value = prod.description || '';
      document.getElementById('adminBasePrice').value = String(prod.basePrice || '');
      document.getElementById('adminDiscountType').value = prod.discountType || 'none';
      document.getElementById('adminDiscountValue').value = String(prod.discountValue || 0);

      adminUploadedImageDataUrl = '';
      document.getElementById('adminProdImageFile').value = '';
      const imgSrc = String(prod.image || '');
      document.getElementById('adminProdImageUrl').value = imgSrc.startsWith('data:') ? '' : imgSrc;
      setAdminImagePreview(imgSrc);
      if (imgSrc.startsWith('data:')) adminUploadedImageDataUrl = imgSrc;

      draftAdminSizes = (Array.isArray(prod.sizes) ? prod.sizes : []).map((s) => ({ label: s.label, qty: Math.max(0, Math.floor(Number(s.qty) || 0)) }));
      renderDraftAdminSizes();
      updateAdminPricePreview();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.startEditProduct = startEditProduct;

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
    window.cancelEditProduct = cancelEditProduct;

    async function handleAdminSaveProduct(event) {
      event.preventDefault();
      const name = (document.getElementById('adminProdName')?.value || '').trim();
      const category = slugifyText(document.getElementById('adminProdCategory')?.value || '') || '';
      const description = (document.getElementById('adminProdDesc')?.value || '').trim();
      const urlVal = (document.getElementById('adminProdImageUrl')?.value || '').trim();
      const imageSrc = adminUploadedImageDataUrl || urlVal;
      const basePrice = Math.max(1, Math.round(Number(document.getElementById('adminBasePrice')?.value || 0)));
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
        showToast('Dodaj zdjęcie towaru');
        return;
      }

      const sizes = draftAdminSizes.map((s) => ({ label: s.label, qty: Math.max(0, Math.floor(Number(s.qty) || 0)) }));
      const now = Date.now();
      const { finalPrice } = computeProductPriceDetails({ basePrice, discountType, discountValue });

      try {
        if (editingProductId) {
          const existing = window.PRODUCTS.find((p) => p.id === editingProductId);
          const history = Array.isArray(existing?.priceHistory) ? [...existing.priceHistory] : [];
          history.push({ price: finalPrice, recordedAt: now });
          await window.angelFirebaseStore.saveProduct({
            ...(existing || {}),
            id: editingProductId,
            name,
            category,
            description,
            image: imageSrc,
            basePrice,
            discountType,
            discountValue,
            priceHistory: history,
            sizes
          });
          cancelEditProduct();
          showToast('Zaktualizowano towar');
          return;
        }

        const id = `prod-${now}-${Math.floor(Math.random() * 1000)}`;
        await window.angelFirebaseStore.saveProduct({
          id,
          name,
          category,
          description,
          image: imageSrc,
          basePrice,
          discountType,
          discountValue,
          priceHistory: [{ price: finalPrice, recordedAt: now }],
          sizes,
          createdAt: now
        });
        cancelEditProduct();
        showToast('Zapisano towar w sklepie');
      } catch (err) {
        console.error(err);
        showToast('Błąd zapisu towaru');
      }
    }

    async function deleteProductById(productId) {
      try {
        if (editingProductId === productId) cancelEditProduct();
        await window.angelFirebaseStore.deleteProduct(productId);
        state.cart = state.cart.filter((i) => i.id !== productId);
        state.wishlist = state.wishlist.filter((id) => id !== productId);
        persistUserWorkspace();
        if (state.view === 'detail' && state.activeProductId === productId) {
          openAllCatalogScreen();
        }
        showToast('Usunięto towar');
      } catch (err) {
        console.error(err);
        showToast('Błąd usuwania towaru');
      }
    }
    window.deleteProductById = deleteProductById;

    function handleAdminProductsSearch(val) {
      state.adminProductSearch = val || '';
      renderAdminProductsManageList();
    }
    window.handleAdminProductsSearch = handleAdminProductsSearch;

    function handleAdminProductsCategoryFilter(cat) {
      state.adminProductCategory = cat || 'all';
      renderAdminProductsManageList();
    }
    window.handleAdminProductsCategoryFilter = handleAdminProductsCategoryFilter;

    function renderAdminProductsManageList() {
      const listEl = document.getElementById('adminProductsManageList');
      if (!listEl) return;

      let filtered = [...window.PRODUCTS];
      if (state.adminProductCategory && state.adminProductCategory !== 'all') {
        filtered = filtered.filter((p) => slugifyText(p.category) === state.adminProductCategory || p.category === state.adminProductCategory);
      }
      const q = (state.adminProductSearch || '').trim().toLowerCase();
      if (q) {
        filtered = filtered.filter((p) => (p.name || '').toLowerCase().includes(q));
      }

      if (filtered.length === 0) {
        listEl.innerHTML = `<div class="p-4 rounded-xl border border-zinc-200 text-xs text-zinc-500 text-center">Brak towarów spełniających kryteria.</div>`;
        return;
      }

      listEl.innerHTML = filtered
        .map((p) => {
          const { finalPrice } = computeProductPriceDetails(p);
          return `
            <div class="p-3 rounded-xl border border-zinc-200 bg-white flex items-center justify-between gap-3 text-xs">
              <div class="flex items-center gap-3 min-w-0">
                <img src="${escapeXml(p.image)}" alt="${escapeXml(p.name)}" onerror="handleImageFallback(this)" class="w-11 h-11 rounded-lg object-cover bg-zinc-100 shrink-0" />
                <div class="min-w-0">
                  <div class="font-bold text-zinc-900 truncate">${escapeXml(p.name)}</div>
                  <div class="text-[11px] text-zinc-500">${escapeXml(getCategoryLabel(p.category))} &bull; ${formatPLN(finalPrice)} &bull; ${getProductTotalStock(p)} szt.</div>
                </div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button type="button" onclick="startEditProduct('${escapeXml(p.id)}')" class="px-2.5 py-1 rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50 font-bold">Edytuj</button>
                <button type="button" onclick="deleteProductById('${escapeXml(p.id)}')" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold">Usuń</button>
              </div>
            </div>
          `;
        })
        .join('');
    }

    function renderPromoScopeInputs(selectedPromo = null) {
      const scopeType = document.getElementById('promoScopeTypeField')?.value || 'single';
      document.getElementById('promoScopeSingleBox')?.classList.toggle('hidden', scopeType !== 'single');
      document.getElementById('promoScopeMultipleBox')?.classList.toggle('hidden', scopeType !== 'multiple');
      document.getElementById('promoScopeCategoryBox')?.classList.toggle('hidden', scopeType !== 'category');

      const singleSel = document.getElementById('promoSingleProductSelect');
      if (singleSel) {
        singleSel.innerHTML = window.PRODUCTS.length === 0
          ? `<option value="">Brak towarów</option>`
          : window.PRODUCTS.map((p) => `<option value="${escapeXml(p.id)}">${escapeXml(p.name)}</option>`).join('');
        if (selectedPromo?.productIds?.[0]) singleSel.value = selectedPromo.productIds[0];
      }

      const multiBox = document.getElementById('promoMultipleProductsCheckboxes');
      if (multiBox) {
        const chosen = new Set(selectedPromo?.productIds || []);
        multiBox.innerHTML = window.PRODUCTS.length === 0
          ? `<div class="text-xs text-zinc-500 p-2">Brak towarów</div>`
          : window.PRODUCTS.map((p) => `
              <label class="flex items-center gap-2 text-xs font-semibold text-zinc-800 cursor-pointer p-1.5 rounded-lg hover:bg-zinc-50">
                <input type="checkbox" name="promoMultiProd" value="${escapeXml(p.id)}" ${chosen.has(p.id) ? 'checked' : ''} class="rounded border-zinc-300" />
                <span class="truncate">${escapeXml(p.name)}</span>
              </label>
            `).join('');
      }

      const catSel = document.getElementById('promoCategorySelect');
      if (catSel) {
        catSel.innerHTML = window.CATEGORIES.length === 0
          ? `<option value="">Brak kategorii</option>`
          : window.CATEGORIES.map((c) => `<option value="${escapeXml(c.slug)}">${escapeXml(c.name)}</option>`).join('');
        if (selectedPromo?.categorySlug) catSel.value = selectedPromo.categorySlug;
      }
    }
    window.renderPromoScopeInputs = renderPromoScopeInputs;

    function startEditPromo(code) {
      const pr = window.PROMO_CODES.find((p) => p.code === code);
      if (!pr) return;
      editingPromoCode = code;
      document.getElementById('promoCodeField').value = pr.code;
      document.getElementById('promoDiscountTypeField').value = pr.discountType || 'percent';
      document.getElementById('promoDiscountValueField').value = String(pr.value || 1);
      document.getElementById('promoScopeTypeField').value = pr.scopeType || 'single';
      renderPromoScopeInputs(pr);
      document.getElementById('adminPromoFormTitle').textContent = `Edytuj kod: ${pr.code}`;
      document.getElementById('submitPromoFormBtn').textContent = 'Zapisz zmiany';
      document.getElementById('cancelEditPromoBtn')?.classList.remove('hidden');
    }
    window.startEditPromo = startEditPromo;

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
    window.cancelEditPromo = cancelEditPromo;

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
        if (!chosen) { showToast('Wybierz towar'); return; }
        productIds = [chosen];
      } else if (scopeType === 'multiple') {
        productIds = Array.from(document.querySelectorAll('input[name="promoMultiProd"]:checked')).map((el) => el.value);
        if (productIds.length === 0) { showToast('Zaznacz przynajmniej jeden towar'); return; }
      } else if (scopeType === 'category') {
        categorySlug = document.getElementById('promoCategorySelect')?.value || '';
        if (!categorySlug) { showToast('Wybierz kategorię'); return; }
      }

      try {
        const prev = editingPromoCode;
        await window.angelFirebaseStore.savePromo({ code, discountType, value, scopeType, productIds, categorySlug }, prev);
        cancelEditPromo();
        showToast(`Zapisano kod ${code}`);
      } catch (err) {
        console.error(err);
        showToast('Błąd zapisu kodu rabatowego');
      }
    }

    async function deletePromoCodeByAdmin(code) {
      try {
        if (editingPromoCode === code) cancelEditPromo();
        await window.angelFirebaseStore.deletePromo(code);
        if (state.promoCode === code) state.promoCode = null;
        showToast('Usunięto kod rabatowy');
      } catch (err) {
        console.error(err);
      }
    }
    window.deletePromoCodeByAdmin = deletePromoCodeByAdmin;

    function describePromoScope(pr) {
      if (pr.scopeType === 'single') {
        const p = window.PRODUCTS.find((item) => item.id === pr.productIds?.[0]);
        return `1 towar: ${p ? p.name : pr.productIds?.[0] || ''}`;
      }
      if (pr.scopeType === 'multiple') {
        const names = (pr.productIds || []).map((id) => window.PRODUCTS.find((item) => item.id === id)?.name).filter(Boolean);
        return `Kilka towarów (${names.length}): ${names.join(', ')}`;
      }
      return `Kategoria: ${getCategoryLabel(pr.categorySlug)}`;
    }

    function renderAdminPromoCodesList() {
      const listEl = document.getElementById('adminPromoCodesList');
      if (!listEl) return;

      if (window.PROMO_CODES.length === 0) {
        listEl.innerHTML = `<div class="p-4 rounded-xl border border-zinc-200 text-xs text-zinc-500 text-center">Brak kodów rabatowych.</div>`;
        return;
      }

      listEl.innerHTML = window.PROMO_CODES.map((pr) => {
        const disc = pr.discountType === 'percent' ? `-${pr.value}%` : `-${formatPLN(pr.value)}/szt.`;
        return `
          <div class="p-3 rounded-xl border border-zinc-200 bg-white flex items-center justify-between gap-3 text-xs">
            <div class="min-w-0">
              <div class="font-black text-zinc-900">${escapeXml(pr.code)} <span class="text-rose-600">${escapeXml(disc)}</span></div>
              <div class="text-[11px] text-zinc-500 truncate">${escapeXml(describePromoScope(pr))}</div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" onclick="startEditPromo('${escapeXml(pr.code)}')" class="px-2.5 py-1 rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50 font-bold">Edytuj</button>
              <button type="button" onclick="deletePromoCodeByAdmin('${escapeXml(pr.code)}')" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold">Usuń</button>
            </div>
          </div>
        `;
      }).join('');
    }

    function startEditCarrier(id) {
      const c = window.CARRIERS.find((item) => item.id === id);
      if (!c) return;
      editingCarrierId = id;
      document.getElementById('carrierNameInput').value = c.name;
      document.getElementById('carrierLockerFeeInput').value = String(c.lockerFee ?? 14);
      document.getElementById('carrierCourierFeeInput').value = String(c.courierFee ?? 24);
      document.getElementById('carrierSupportsLockerCheckbox').checked = Boolean(c.supportsLocker);
      document.getElementById('carrierSupportsCourierCheckbox').checked = Boolean(c.supportsCourier);
      document.getElementById('adminCarrierFormTitle').textContent = `Edytuj przewoźnika: ${c.name}`;
      document.getElementById('submitCarrierFormBtn').textContent = 'Zapisz zmiany';
      document.getElementById('cancelEditCarrierBtn')?.classList.remove('hidden');
    }
    window.startEditCarrier = startEditCarrier;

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
    window.cancelEditCarrier = cancelEditCarrier;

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
        await window.angelFirebaseStore.saveCarrier({ id, name, lockerFee, courierFee, supportsLocker, supportsCourier });
        cancelEditCarrier();
        showToast('Zapisano przewoźnika');
      } catch (err) {
        console.error(err);
        showToast('Błąd zapisu przewoźnika');
      }
    }

    async function deleteCarrierById(id) {
      try {
        if (editingCarrierId === id) cancelEditCarrier();
        await window.angelFirebaseStore.deleteCarrier(id);
        showToast('Usunięto przewoźnika');
      } catch (err) {
        console.error(err);
      }
    }
    window.deleteCarrierById = deleteCarrierById;

    function renderAdminCarriersList() {
      const listEl = document.getElementById('adminCarriersList');
      if (!listEl) return;

      if (window.CARRIERS.length === 0) {
        listEl.innerHTML = `<div class="p-4 rounded-xl border border-zinc-200 text-xs text-zinc-500 text-center">Nie dodano jeszcze żadnego przewoźnika.</div>`;
        return;
      }

      listEl.innerHTML = window.CARRIERS.map((c) => {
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
              <button type="button" onclick="startEditCarrier('${escapeXml(c.id)}')" class="px-2.5 py-1 rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50 font-bold">Edytuj</button>
              <button type="button" onclick="deleteCarrierById('${escapeXml(c.id)}')" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold">Usuń</button>
            </div>
          </div>
        `;
      }).join('');
    }

    function startEditBanner(id) {
      const b = window.BANNERS.find((item) => item.id === id);
      if (!b) return;
      editingBannerId = id;
      document.getElementById('adminBannerText').value = b.text || '';
      document.getElementById('adminBannerCode').value = b.code || '';
      document.getElementById('adminBannerTheme').value = b.theme || 'dark';
      document.getElementById('adminBannerFormTitle').textContent = 'Edytuj baner';
      document.getElementById('submitBannerFormBtn').textContent = 'Zapisz zmiany';
      document.getElementById('cancelEditBannerBtn')?.classList.remove('hidden');
    }
    window.startEditBanner = startEditBanner;

    function cancelEditBanner() {
      editingBannerId = null;
      document.getElementById('adminAddBannerForm')?.reset();
      document.getElementById('adminBannerFormTitle').textContent = 'Nowy baner na górze strony';
      document.getElementById('submitBannerFormBtn').textContent = 'Zapisz baner';
      document.getElementById('cancelEditBannerBtn')?.classList.add('hidden');
    }
    window.cancelEditBanner = cancelEditBanner;

    async function handleAdminSaveBanner(event) {
      event.preventDefault();
      const text = (document.getElementById('adminBannerText')?.value || '').trim();
      const code = (document.getElementById('adminBannerCode')?.value || '').trim().toUpperCase();
      const theme = document.getElementById('adminBannerTheme')?.value || 'dark';
      if (!text) return;

      try {
        if (editingBannerId) {
          const existing = window.BANNERS.find((b) => b.id === editingBannerId);
          await window.angelFirebaseStore.saveBanner({ ...(existing || {}), id: editingBannerId, text, code, theme });
        } else {
          await window.angelFirebaseStore.saveBanner({ id: `banner-${Date.now()}`, text, code, theme, active: true });
        }
        cancelEditBanner();
        showToast('Zapisano baner');
      } catch (err) {
        console.error(err);
      }
    }

    async function toggleBannerActive(id) {
      const b = window.BANNERS.find((item) => item.id === id);
      if (!b) return;
      await window.angelFirebaseStore.saveBanner({ ...b, active: b.active === false ? true : false });
    }
    window.toggleBannerActive = toggleBannerActive;

    async function deleteBannerById(id) {
      if (editingBannerId === id) cancelEditBanner();
      await window.angelFirebaseStore.deleteBanner(id);
      showToast('Usunięto baner');
    }
    window.deleteBannerById = deleteBannerById;

    function renderAdminBannersList() {
      const listEl = document.getElementById('adminBannersList');
      if (!listEl) return;

      if (window.BANNERS.length === 0) {
        listEl.innerHTML = `<div class="p-4 rounded-xl border border-zinc-200 text-xs text-zinc-500 text-center">Brak dodanych banerów.</div>`;
        return;
      }

      listEl.innerHTML = window.BANNERS.map((b) => {
        const active = b.active !== false;
        return `
          <div class="p-3 rounded-xl border border-zinc-200 bg-white flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="text-xs font-bold text-zinc-900 truncate">${escapeXml(b.text)}</div>
              <div class="text-[11px] text-zinc-500 flex items-center gap-2 mt-0.5">
                <span>${active ? 'Widoczny' : 'Ukryty'}</span>
                ${b.code ? `<span>&bull; Kod: <strong>${escapeXml(b.code)}</strong></span>` : ''}
              </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" onclick="toggleBannerActive('${escapeXml(b.id)}')" class="px-2.5 py-1 rounded-lg border border-zinc-200 text-xs font-bold text-zinc-700 hover:bg-zinc-50">${active ? 'Ukryj' : 'Pokaż'}</button>
              <button type="button" onclick="startEditBanner('${escapeXml(b.id)}')" class="px-2.5 py-1 rounded-lg border border-zinc-200 text-xs font-bold text-zinc-700 hover:bg-zinc-50">Edytuj</button>
              <button type="button" onclick="deleteBannerById('${escapeXml(b.id)}')" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold">Usuń</button>
            </div>
          </div>
        `;
      }).join('');
    }

    function startEditAdminEmail(email) {
      editingAdminEmail = normalizeEmail(email);
      document.getElementById('newAdminEmailInput').value = editingAdminEmail;
      document.getElementById('adminEmailFormTitle').textContent = `Edytuj administratora: ${editingAdminEmail}`;
      document.getElementById('submitAdminEmailBtn').textContent = 'Zapisz zmiany';
      document.getElementById('cancelEditAdminEmailBtn')?.classList.remove('hidden');
    }
    window.startEditAdminEmail = startEditAdminEmail;

    function cancelEditAdminEmail() {
      editingAdminEmail = null;
      document.getElementById('newAdminEmailInput').value = '';
      document.getElementById('adminEmailFormTitle').textContent = 'Nadaj uprawnienia administratora (dodaj adres e-mail klienta)';
      document.getElementById('submitAdminEmailBtn').textContent = 'Zapisz';
      document.getElementById('cancelEditAdminEmailBtn')?.classList.add('hidden');
    }
    window.cancelEditAdminEmail = cancelEditAdminEmail;

    async function handleAdminSaveEmail(event) {
      event.preventDefault();
      if (!isCurrentUserAdmin()) {
        showToast('Brak uprawnień administratora');
        return;
      }
      const clean = normalizeEmail(document.getElementById('newAdminEmailInput')?.value || '');
      if (!clean || !clean.includes('@')) return;

      try {
        await window.angelFirebaseStore.saveAdminEmail(clean, editingAdminEmail);
        cancelEditAdminEmail();
        showToast(`Zapisano administratora: ${clean}`);
      } catch (err) {
        console.error(err);
        showToast('Błąd zapisu administratora');
      }
    }

    async function removeAdminEmail(email) {
      if (!isCurrentUserAdmin()) return;
      const clean = normalizeEmail(email);
      const current = normalizeEmail(state.currentUser?.email);
      if (clean === current) {
        showToast('Nie możesz odebrać uprawnień samemu sobie');
        return;
      }
      if (editingAdminEmail === clean) cancelEditAdminEmail();
      await window.angelFirebaseStore.deleteAdminEmail(clean);
      showToast(`Konto ${clean} ma teraz rolę Klient`);
    }
    window.removeAdminEmail = removeAdminEmail;

    function renderAdminEmailsList() {
      const listEl = document.getElementById('adminEmailsList');
      if (!listEl) return;
      const current = normalizeEmail(state.currentUser?.email);

      if (window.ADMIN_EMAILS.length === 0) {
        listEl.innerHTML = `<div class="p-4 rounded-xl border border-zinc-200 text-xs text-zinc-500 text-center">Brak wpisów w kolekcji administratorów.</div>`;
        return;
      }

      listEl.innerHTML = window.ADMIN_EMAILS.map(
        (email) => `
        <div class="p-3 rounded-xl border border-zinc-200 bg-white flex items-center justify-between gap-2 text-xs">
          <span class="font-bold text-zinc-900">${escapeXml(email)}</span>
          <div class="flex items-center gap-2">
            ${email === current ? '<span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">Ty</span>' : ''}
            <button type="button" onclick="startEditAdminEmail('${escapeXml(email)}')" class="px-2.5 py-1 rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50 font-bold">Edytuj</button>
            ${email === current ? '' : `<button type="button" onclick="removeAdminEmail('${escapeXml(email)}')" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold">Usuń</button>`}
          </div>
        </div>
      `
      ).join('');
    }

    function openAuthModal(tab = 'login') {
      clearAuthError();
      switchAuthTab(tab);
      renderAuthModalState();
      const overlay = document.getElementById('authModalOverlay');
      overlay?.classList.remove('hidden');
      overlay?.classList.add('flex');
    }
    window.openAuthModal = openAuthModal;

    function closeAuthModal() {
      const overlay = document.getElementById('authModalOverlay');
      overlay?.classList.add('hidden');
      overlay?.classList.remove('flex');
      clearAuthError();
    }
    window.closeAuthModal = closeAuthModal;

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
      const activeCls = 'py-2 px-1.5 rounded-xl bg-white text-zinc-900 shadow-xs transition-all';
      const inactiveCls = 'py-2 px-1.5 rounded-xl text-zinc-600 hover:text-zinc-900 transition-all';

      loginForm?.classList.toggle('hidden', mode !== 'login');
      registerForm?.classList.toggle('hidden', mode !== 'register');
      resetForm?.classList.toggle('hidden', mode !== 'reset');

      if (tabLogin) tabLogin.className = mode === 'login' ? activeCls : inactiveCls;
      if (tabRegister) tabRegister.className = mode === 'register' ? activeCls : inactiveCls;
      if (tabReset) tabReset.className = mode === 'reset' ? activeCls : inactiveCls;

      if (titleEl && !state.currentUser) {
        titleEl.textContent = mode === 'register' ? 'Zakładanie konta' : mode === 'reset' ? 'Resetowanie hasła' : 'Logowanie';
      }
    }
    window.switchAuthTab = switchAuthTab;

    function showAuthNotice(msg, allowResend = false) {
      const box = document.getElementById('authNoticeBox');
      const text = document.getElementById('authNoticeText');
      const resend = document.getElementById('resendVerificationBtn');
      if (!box || !text) return;
      text.textContent = msg;
      box.classList.remove('hidden');
      resend?.classList.toggle('hidden', !allowResend);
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
      if (el) { el.textContent = ''; el.classList.add('hidden'); }
      box?.classList.add('hidden');
    }

    function mapAuthError(err) {
      switch (err?.code) {
        case 'auth/email-already-in-use': return 'Ten adres e-mail jest już zarejestrowany.';
        case 'auth/invalid-email': return 'Nieprawidłowy adres e-mail.';
        case 'auth/weak-password': return 'Hasło musi mieć co najmniej 6 znaków.';
        case 'auth/invalid-credential':
        case 'auth/user-not-found':
        case 'auth/wrong-password': return 'Nieprawidłowy e-mail lub hasło.';
        case 'auth/too-many-requests': return 'Zbyt wiele prób. Spróbuj ponownie za chwilę.';
        default: return err?.message || 'Błąd uwierzytelniania.';
      }
    }

    function toggleProfileSettingsPanel() {
      document.getElementById('profileSettingsForm')?.classList.toggle('hidden');
    }
    window.toggleProfileSettingsPanel = toggleProfileSettingsPanel;

    async function handleSaveProfileName(event) {
      event.preventDefault();
      if (!state.currentUser) return;
      const newName = (document.getElementById('profileDisplayNameInput')?.value || '').trim();
      if (!newName) return;
      const key = normalizeEmail(state.currentUser.email);
      window.PROFILE_NAMES[key] = newName;
      await window.angelFirebaseStore.saveProfileNames(window.PROFILE_NAMES);
      try {
        await window.angelFirebaseAuth.updateUserDisplayName(newName);
      } catch (_) {}
      updateAuthUI();
      document.getElementById('profileSettingsForm')?.classList.add('hidden');
      showToast('Zapisano nazwę profilu');
    }
    window.handleSaveProfileName = handleSaveProfileName;

    async function handleEmailLogin(event) {
      event.preventDefault();
      clearAuthError();
      const email = (document.getElementById('loginEmail')?.value || '').trim();
      const password = document.getElementById('loginPassword')?.value || '';
      try {
        pendingUnverifiedCredentials = { email, password };
        const user = await window.angelFirebaseAuth.loginWithEmail(email, password);
        pendingUnverifiedCredentials = null;
        await window.handleAuthStateChange(user);
        showToast('Zalogowano');
        closeAuthModal();
      } catch (err) {
        if (err?.code === 'auth/email-not-verified') {
          showAuthNotice(`Adres ${email} nie został jeszcze zweryfikowany. Wysłaliśmy świeży link weryfikacyjny.`, true);
          return;
        }
        pendingUnverifiedCredentials = null;
        showAuthError(mapAuthError(err));
      }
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
      const known = new Set([
        ...(window.REGISTERED_EMAILS || []).map(normalizeEmail),
        ...(window.ADMIN_EMAILS || []).map(normalizeEmail),
        ...Object.keys(window.PROFILE_NAMES || {}).map(normalizeEmail)
      ].filter(Boolean));
      if (known.size > 0 && !known.has(email)) {
        showAuthError('Podany adres e-mail nie występuje w bazie kont.');
        return;
      }
      try {
        await window.angelFirebaseAuth.sendPasswordReset(email);
        const loginEmail = document.getElementById('loginEmail');
        if (loginEmail) loginEmail.value = email;
        if (inp) inp.value = '';
        showAuthNotice(`Wysłaliśmy link do zresetowania hasła na adres ${email}.`, false);
        showToast('Wysłano link resetujący hasło');
      } catch (err) {
        if (err?.code === 'auth/user-not-found') {
          showAuthError('Podany adres e-mail nie występuje w bazie kont.');
          return;
        }
        showAuthError(mapAuthError(err));
      }
    }
    window.handlePasswordResetRequest = handlePasswordResetRequest;

    async function handleResendVerification() {
      if (!pendingUnverifiedCredentials?.email || !pendingUnverifiedCredentials?.password) return;
      try {
        await window.angelFirebaseAuth.resendVerificationForCredentials(
          pendingUnverifiedCredentials.email,
          pendingUnverifiedCredentials.password
        );
        showToast('Wysłano ponownie link weryfikacyjny');
      } catch (err) {
        showAuthError(mapAuthError(err));
      }
    }
    window.handleResendVerification = handleResendVerification;

    async function handleEmailRegister(event) {
      event.preventDefault();
      clearAuthError();
      const name = (document.getElementById('registerName')?.value || '').trim();
      const email = normalizeEmail(document.getElementById('registerEmail')?.value || '');
      const password = document.getElementById('registerPassword')?.value || '';
      try {
        pendingUnverifiedCredentials = { email, password };
        if (email && !window.REGISTERED_EMAILS.includes(email)) {
          window.REGISTERED_EMAILS.push(email);
        }
        if (email && name) {
          window.PROFILE_NAMES[email] = name;
          await window.angelFirebaseStore.saveProfileNames(window.PROFILE_NAMES);
        }
        await window.angelFirebaseAuth.registerWithEmail(name, email, password);
        switchAuthTab('login');
        const loginEmail = document.getElementById('loginEmail');
        if (loginEmail) loginEmail.value = email;
        showAuthNotice(`Konto utworzone (rola: Klient). Wysłaliśmy link weryfikacyjny na ${email}.`, true);
      } catch (err) {
        showAuthError(mapAuthError(err));
      }
    }

    async function handleLogout() {
      clearAuthError();
      try {
        await window.angelFirebaseAuth.logoutUser();
        showToast('Wylogowano');
        closeAuthModal();
      } catch (err) {
        showAuthError(mapAuthError(err));
      }
    }

    function getUserDisplayName(user) {
      if (!user) return '';
      const key = normalizeEmail(user.email);
      return window.PROFILE_NAMES[key] || user.displayName || user.email || 'Użytkownik';
    }

    function updateAuthUI() {
      const labelEl = document.getElementById('authNavLabel');
      const dotEl = document.getElementById('authAvatarDot');
      if (labelEl && dotEl) {
        if (state.currentUser && state.currentUser.emailVerified) {
          labelEl.textContent = getUserDisplayName(state.currentUser);
          dotEl.className = isCurrentUserAdmin() ? 'w-2 h-2 rounded-full bg-rose-500' : 'w-2 h-2 rounded-full bg-emerald-500';
        } else {
          labelEl.textContent = 'Zaloguj';
          dotEl.className = 'w-2 h-2 rounded-full bg-zinc-300';
        }
      }
      renderAuthModalState();
      if (state.view === 'admin') syncAdminPanelAccessUI();
      if (state.view === 'clientOrders') renderClientOrdersStatusScreen();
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
        const displayName = getUserDisplayName(state.currentUser);
        titleEl.textContent = 'Profil';
        loggedInView.classList.remove('hidden');
        formsView.classList.add('hidden');
        document.getElementById('authUserName').textContent = displayName;
        document.getElementById('authUserEmail').textContent = state.currentUser.email || '';
        if (settingsNameInp) settingsNameInp.value = displayName;

        const admin = isCurrentUserAdmin();
        if (roleBadge) {
          roleBadge.textContent = admin ? 'Rola: Administrator' : 'Rola: Klient';
          roleBadge.className = admin ? 'inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-rose-100 text-rose-700' : 'inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-800';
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

    function persistUserWorkspace() {
      if (state.currentUser?.uid && window.angelFirebaseStore?.saveUserWorkspace) {
        window.angelFirebaseStore.saveUserWorkspace(state.currentUser.uid, {
          cart: state.cart,
          wishlist: state.wishlist,
          promoCode: state.promoCode
        }).catch((e) => console.warn(e));
      }
    }

    window.handleAuthStateChange = async function (user) {
      state.currentUser = user && user.emailVerified ? user : null;
      if (state.currentUser && window.angelFirebaseStore?.loadUserWorkspace) {
        try {
          const ws = await window.angelFirebaseStore.loadUserWorkspace(state.currentUser.uid);
          if (ws) {
            if (Array.isArray(ws.cart)) state.cart = ws.cart;
            if (Array.isArray(ws.wishlist)) state.wishlist = ws.wishlist;
            if (typeof ws.promoCode === 'string') state.promoCode = ws.promoCode;
          }
        } catch (_) {}
      }
      updateAuthUI();
      updateWishlistBadge();
      renderCartUI();
      renderProductsGrid();
    };

    function renderAllStoreUI() {
      renderTopBanners();
      renderCategoriesUI();
      renderProductsGrid();
      renderCartUI();
      updateWishlistBadge();
      updateOrdersBadge();
      updateAuthUI();
      if (state.view === 'detail' && state.activeProductId) {
        const exists = window.PRODUCTS.some((p) => p.id === state.activeProductId);
        if (exists) renderProductDetailScreen(state.activeProductId);
        else openAllCatalogScreen();
      }
      if (state.view === 'checkout' && state.checkoutStep === 'cart') {
        renderCheckoutCartStep();
      }
      if (state.view === 'checkout' && state.checkoutStep === 'payment') {
        populateCheckoutCarriers();
      }
      if (state.view === 'admin' && isCurrentUserAdmin()) {
        renderAllAdminLists();
      }
      if (state.view === 'clientOrders' && isCurrentUserAdmin()) {
        renderClientOrdersStatusScreen();
      }
    }

    window.onAngelCollectionsUpdated = function (snapshot = {}) {
      if (Array.isArray(snapshot.products)) {
        window.PRODUCTS = snapshot.products.map((p) => ({
          ...p,
          id: p.id || p._docId,
          category: slugifyText(p.category) || p.category || '',
          sizes: Array.isArray(p.sizes) ? p.sizes : [],
          priceHistory: Array.isArray(p.priceHistory) ? p.priceHistory : []
        }));
      }
      if (Array.isArray(snapshot.categories)) {
        const map = new Map();
        snapshot.categories.forEach((raw) => {
          const name = String(raw.name || raw.slug || raw.id || raw._docId || '').trim();
          const slug = slugifyText(raw.slug || raw.id || name || raw._docId);
          if (slug) map.set(slug, { id: slug, slug, name: name || slug });
        });
        window.CATEGORIES = Array.from(map.values());
      }
      if (Array.isArray(snapshot.promos)) {
        window.PROMO_CODES = snapshot.promos.map((pr) => ({ ...pr, code: String(pr.code || pr._docId || '').trim().toUpperCase() }));
      }
      if (Array.isArray(snapshot.carriers)) {
        window.CARRIERS = snapshot.carriers.map((c) => ({ ...c, id: c.id || c._docId }));
      }
      if (Array.isArray(snapshot.banners)) {
        window.BANNERS = snapshot.banners.map((b) => ({ ...b, id: b.id || b._docId }));
      }
      if (Array.isArray(snapshot.admins)) {
        window.ADMIN_EMAILS = snapshot.admins.map(normalizeEmail).filter(Boolean);
      }
      if (Array.isArray(snapshot.registeredEmails)) {
        window.REGISTERED_EMAILS = snapshot.registeredEmails.map(normalizeEmail).filter(Boolean);
      }
      if (typeof snapshot.freeShippingThreshold === 'number' && !Number.isNaN(snapshot.freeShippingThreshold)) {
        window.FREE_SHIPPING_THRESHOLD = Math.max(0, Math.round(snapshot.freeShippingThreshold));
      }
      if (Array.isArray(snapshot.orders)) {
        state.orders = snapshot.orders.sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0));
      }
      if (snapshot.profileNames && typeof snapshot.profileNames === 'object') {
        window.PROFILE_NAMES = snapshot.profileNames;
      }

      renderAllStoreUI();
      handleInitialHashRouting();
    };

    window.onAngelFirestoreError = function (colName, err) {
      showToast(`Błąd Firestore (${colName}): ${err?.message || err?.code || 'odczyt'}`);
    };

    function handleInitialHashRouting() {
      const rawHash = decodeURIComponent(window.location.hash || '').replace(/^#/, '').trim();
      if (!rawHash) return;

      if (rawHash === 'panel-administratora') {
        openAdminPanelScreen();
        return;
      }
      if (rawHash === 'statusy-zamówień-klientów' || rawHash === 'statusy-zamowien-klientow') {
        openClientOrdersStatusScreen();
        return;
      }
      const matched = window.PRODUCTS.find((p) => (slugifyText(p.name) || p.id) === rawHash || p.id === rawHash);
      if (matched) {
        openProductDetail(matched.id);
      }
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeCartDrawer();
        closeOrdersModal();
        closeAuthModal();
      }
    });

    window.addEventListener('hashchange', handleInitialHashRouting);

    document.getElementById('yearSpan').textContent = String(new Date().getFullYear());
    initCookieBanner();
    renderAllStoreUI();
    handleInitialHashRouting();
  </script>
  <script src="script.js"></script>
</body>
</html>
