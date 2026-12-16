const STORAGE_KEYS = {
  HOTELS: "stayease_hotels_v1",
  BOOKINGS: "stayease_bookings_v1",
  USERS: "stayease_users_v1",
  SESSION: "stayease_session_v1"
};

const SEED_USERS = [
  { id: 1, fullName: "Trishul Admin", email: "admin@stayease.com", phone: "+91 98450 11223", address: "MG Road Executive Wing, Bengaluru", role: "ADMIN", enabled: true },
  { id: 2, fullName: "Aarav Sharma", email: "customer@stayease.com", phone: "+91 98765 43210", address: "Indiranagar 100ft Road, Bengaluru", role: "CUSTOMER", enabled: true },
  { id: 3, fullName: "Ananya Rao", email: "ananya@stayease.com", phone: "+91 98112 33445", address: "Bandra West, Mumbai", role: "CUSTOMER", enabled: true }
];

const tomorrow = new Date(Date.now() + 86400000);
const plus3 = new Date(Date.now() + 3 * 86400000);
const toIso = (d) => d.toISOString().split("T")[0];

const state = {
  view: "home",
  selectedHotelId: null,
  adminTab: "overview",
  search: {
    keyword: "",
    city: "",
    minStars: "",
    maxPrice: "",
    facility: "",
    checkIn: toIso(tomorrow),
    checkOut: toIso(plus3),
    guests: 2,
    numRooms: 1
  },
  hotels: [],
  bookings: [],
  users: [],
  currentUser: null
};

function esc(val) {
  return String(val ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function fmtInr(num) {
  return Number(num || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

function showToast(msg, type = "success") {
  const area = document.getElementById("toastArea");
  area.innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show shadow-sm border-0 rounded-3" role="alert">
      <i class="bi bi-${type === "success" ? "check-circle-fill" : "exclamation-triangle-fill"} me-2"></i>
      ${esc(msg)}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>`;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function saveState() {
  localStorage.setItem(STORAGE_KEYS.HOTELS, JSON.stringify(state.hotels));
  localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(state.bookings));
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(state.users));
  if (state.currentUser) {
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(state.currentUser));
  } else {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  }
}

async function initApp() {
  try {
    const savedUsers = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || "null");
    state.users = Array.isArray(savedUsers) && savedUsers.length ? savedUsers : SEED_USERS;

    const savedSession = JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION) || "null");
    state.currentUser = savedSession || state.users[1];

    const savedHotels = JSON.parse(localStorage.getItem(STORAGE_KEYS.HOTELS) || "null");
    if (Array.isArray(savedHotels) && savedHotels.length) {
      state.hotels = savedHotels;
    } else {
      const res = await fetch("/api/hotels");
      const data = await res.json();
      state.hotels = data.hotels || [];
    }

    const savedBookings = JSON.parse(localStorage.getItem(STORAGE_KEYS.BOOKINGS) || "null");
    if (Array.isArray(savedBookings)) {
      state.bookings = savedBookings;
    } else {
      const d1 = new Date(Date.now() + 8 * 86400000);
      const d2 = new Date(Date.now() + 11 * 86400000);
      state.bookings = [
        {
          id: 9001,
          bookingCode: "SE-2026-841021",
          userId: 2,
          hotelId: 2,
          hotelName: "StayEase Azure Sands Resort",
          city: "Goa",
          roomId: 202,
          roomType: "Oceanfront Horizon Suite",
          roomNumber: "301",
          customerName: "Aarav Sharma",
          customerEmail: "customer@stayease.com",
          customerPhone: "+91 98765 43210",
          checkInDate: toIso(d1),
          checkOutDate: toIso(d2),
          numNights: 3,
          numGuests: 2,
          numRooms: 1,
          pricePerNight: 12400,
          taxAmount: 4464,
          totalPrice: 41664,
          status: "CONFIRMED",
          paymentMethod: "SIMULATED_CARD",
          paymentStatus: "PAID",
          transactionId: "SIM-841021"
        }
      ];
    }
    saveState();
  } catch (err) {
    console.error("Failed to initialize StayEase", err);
  }
  renderNav();
  renderView();
}

function getAvailableUnits(room, checkIn, checkOut) {
  if (!room.available) return 0;
  if (!checkIn || !checkOut || checkOut <= checkIn) return room.totalUnits;
  const booked = state.bookings
    .filter((b) => Number(b.roomId) === Number(room.id) && b.status !== "CANCELLED")
    .filter((b) => b.checkInDate < checkOut && b.checkOutDate > checkIn)
    .reduce((sum, b) => sum + Number(b.numRooms || 1), 0);
  return Math.max(0, Number(room.totalUnits) - booked);
}

function hotelMinPrice(hotel) {
  const prices = (hotel.rooms || []).map((r) => Number(r.pricePerNight));
  return prices.length ? Math.min(...prices) : 0;
}

function navigateTo(view, param = null) {
  state.view = view;
  if (view === "hotelDetail" && param) state.selectedHotelId = Number(param);
  if (view === "admin" && param) state.adminTab = param;
  renderNav();
  renderView();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function filterCityAndGo(city) {
  state.search.city = city;
  state.search.keyword = "";
  navigateTo("hotels");
}

function renderNav() {
  document.querySelectorAll("[data-nav]").forEach((el) => {
    const key = el.getAttribute("data-nav");
    el.classList.toggle("active", key === state.view || (key === "hotels" && state.view === "hotelDetail"));
  });

  const adminNav = document.getElementById("navAdminItem");
  const authArea = document.getElementById("navAuthArea");
  if (state.currentUser && state.currentUser.role === "ADMIN") {
    adminNav.classList.remove("d-none");
  } else {
    adminNav.classList.add("d-none");
  }

  if (!state.currentUser) {
    authArea.innerHTML = `
      <button class="btn btn-outline-gold btn-sm px-3 py-2" onclick="openAuthModal('login')">Sign In</button>
      <button class="btn btn-gold btn-sm px-3 py-2" onclick="openAuthModal('register')">Register</button>`;
  } else {
    authArea.innerHTML = `
      <div class="dropdown">
        <button class="btn btn-outline-light btn-sm dropdown-toggle rounded-pill px-3 py-2 d-flex align-items-center gap-2" data-bs-toggle="dropdown">
          <i class="bi bi-person-circle text-warning"></i>
          <span class="small fw-semibold">${esc(state.currentUser.fullName)}</span>
        </button>
        <ul class="dropdown-menu dropdown-menu-end shadow border-0 rounded-3 mt-2">
          ${state.currentUser.role === "ADMIN" ? `<li><a class="dropdown-item fw-semibold text-primary" href="#admin" onclick="navigateTo('admin'); return false;"><i class="bi bi-speedometer2 me-2"></i>Admin Dashboard</a></li>` : ""}
          <li><a class="dropdown-item" href="#dashboard" onclick="navigateTo('dashboard'); return false;"><i class="bi bi-calendar2-check me-2"></i>My Bookings</a></li>
          <li><hr class="dropdown-divider"></li>
          <li><button class="dropdown-item text-danger" onclick="logoutUser()"><i class="bi bi-box-arrow-right me-2"></i>Sign Out</button></li>
        </ul>
      </div>`;
  }
}

function renderView() {
  const root = document.getElementById("appRoot");
  if (state.view === "home") root.innerHTML = renderHome();
  else if (state.view === "hotels") root.innerHTML = renderHotelsList();
  else if (state.view === "hotelDetail") root.innerHTML = renderHotelDetail();
  else if (state.view === "rooms") root.innerHTML = renderRoomsList();
  else if (state.view === "dashboard") root.innerHTML = renderCustomerDashboard();
  else if (state.view === "admin") root.innerHTML = renderAdminDashboard();
  else if (state.view === "about") root.innerHTML = renderAbout();
  else if (state.view === "contact") root.innerHTML = renderContact();
}

function renderHome() {
  const featured = state.hotels.filter((h) => h.featured).slice(0, 4);
  const cities = [...new Set(state.hotels.map((h) => h.city))];
  const allReviews = state.hotels.flatMap((h) => (h.reviews || []).map((r) => ({ ...r, hotelName: h.name, city: h.city }))).slice(0, 3);

  return `
  <section class="se-hero" style="background-image: url('/images/hero-hotel.jpg');">
    <div class="se-hero-overlay"></div>
    <div class="container position-relative py-5">
      <div class="row">
        <div class="col-lg-8 text-white se-animate-in">
          <span class="se-pill-gold mb-3"><i class="bi bi-stars"></i> Best Rate Guarantee · Instant Confirmation</span>
          <h1 class="display-4 fw-bold lh-sm mb-3">Discover Timeless Luxury &amp; Effortless Stays Across India</h1>
          <p class="lead text-white-50 mb-4" style="max-width:620px;">
            Explore handpicked palace havelis, beachfront villas, and modern urban sanctuaries with live room availability and zero hidden fees.
          </p>
        </div>
      </div>

      <div class="se-search-glass p-3 p-md-4 mt-2 se-animate-in">
        <form onsubmit="handleHeroSearch(event)" class="row g-3 align-items-end">
          <div class="col-md-6 col-lg-3">
            <label class="form-label small fw-bold text-uppercase text-muted">Destination / Hotel</label>
            <input type="text" id="heroKeyword" list="cityDatalist" class="form-control bg-light" placeholder="Goa, Jaipur, Mumbai..." value="${esc(state.search.keyword)}">
            <datalist id="cityDatalist">${cities.map((c) => `<option value="${esc(c)}">`).join("")}</datalist>
          </div>
          <div class="col-6 col-md-3 col-lg-2">
            <label class="form-label small fw-bold text-uppercase text-muted">Check-in</label>
            <input type="date" id="heroCheckIn" class="form-control bg-light" value="${esc(state.search.checkIn)}" required>
          </div>
          <div class="col-6 col-md-3 col-lg-2">
            <label class="form-label small fw-bold text-uppercase text-muted">Check-out</label>
            <input type="date" id="heroCheckOut" class="form-control bg-light" value="${esc(state.search.checkOut)}" required>
          </div>
          <div class="col-6 col-md-4 col-lg-1">
            <label class="form-label small fw-bold text-uppercase text-muted">Guests</label>
            <select id="heroGuests" class="form-select bg-light">
              ${[1, 2, 3, 4].map((g) => `<option value="${g}" ${state.search.guests === g ? "selected" : ""}>${g}</option>`).join("")}
            </select>
          </div>
          <div class="col-6 col-md-4 col-lg-1">
            <label class="form-label small fw-bold text-uppercase text-muted">Rooms</label>
            <select id="heroRooms" class="form-select bg-light">
              ${[1, 2, 3].map((r) => `<option value="${r}" ${state.search.numRooms === r ? "selected" : ""}>${r}</option>`).join("")}
            </select>
          </div>
          <div class="col-12 col-md-4 col-lg-3">
            <button type="submit" class="btn btn-gold w-100 py-2 fs-6"><i class="bi bi-search me-2"></i>Search Hotels</button>
          </div>
        </form>
      </div>
    </div>
  </section>

  <section class="container py-5 mt-2">
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4">
      <div>
        <span class="se-pill-gold mb-2"><i class="bi bi-award"></i> Signature Collection</span>
        <h2 class="fw-bold mb-1">Featured Luxury Hotels</h2>
        <p class="text-muted mb-0">Top-rated StayEase properties curated for unforgettable stays</p>
      </div>
      <button class="btn btn-navy btn-sm px-4 py-2 mt-3 mt-md-0" onclick="navigateTo('hotels')">View All Hotels <i class="bi bi-arrow-right ms-1"></i></button>
    </div>
    <div class="row g-4">
      ${featured.map((h) => `
        <div class="col-md-6 col-lg-3">
          <div class="se-card h-100 d-flex flex-column">
            <div class="se-card-img-wrap">
              <img src="${esc(h.imageUrl)}" alt="${esc(h.name)}">
              <span class="position-absolute top-0 start-0 m-3 badge rounded-pill text-bg-dark bg-opacity-75 px-3 py-2">
                <i class="bi bi-star-fill text-warning me-1"></i>${h.starRating}-Star
              </span>
            </div>
            <div class="p-4 d-flex flex-column flex-grow-1">
              <div class="small fw-semibold text-warning mb-1"><i class="bi bi-geo-alt-fill me-1"></i>${esc(h.city)}</div>
              <h5 class="font-display fw-bold mb-2">${esc(h.name)}</h5>
              <p class="small text-muted mb-3">${esc(h.description.slice(0, 92))}...</p>
              <div class="d-flex flex-wrap gap-1 mb-3">
                ${(h.facilities || []).slice(0, 3).map((f) => `<span class="se-facility-chip">${esc(f)}</span>`).join("")}
              </div>
              <div class="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                <div><span class="small text-muted d-block">From</span><span class="fw-bold fs-5">₹${fmtInr(hotelMinPrice(h))}</span><span class="small text-muted">/night</span></div>
                <button class="btn btn-navy btn-sm px-3 py-2" onclick="navigateTo('hotelDetail', ${h.id})">View Details</button>
              </div>
            </div>
          </div>
        </div>`).join("")}
    </div>
  </section>

  <section class="bg-white py-5 border-top border-bottom">
    <div class="container">
      <div class="text-center mb-4">
        <span class="se-pill-gold mb-2"><i class="bi bi-compass"></i> Explore India</span>
        <h2 class="fw-bold">Popular Destinations</h2>
      </div>
      <div class="row g-4">
        ${[
          ["Goa", "/images/hotel-goa.jpg", "Coastal Paradise", "Beachfront Resorts & Pool Villas"],
          ["Jaipur", "/images/hotel-jaipur.jpg", "Royal Heritage", "Sandstone Havelis & Courtyards"],
          ["Mumbai", "/images/hotel-mumbai.jpg", "Harbour Skyline", "Marine Drive Seafront Towers"],
          ["Bengaluru", "/images/hotel-bengaluru.jpg", "Garden City", "Botanical Luxury & Suites"]
        ].map(([city, img, tag, sub]) => `
          <div class="col-sm-6 col-lg-3">
            <a href="#hotels" onclick="filterCityAndGo('${city}'); return false;" class="se-destination-card shadow-sm">
              <img src="${img}" alt="${city}">
              <div class="se-destination-overlay">
                <span class="small text-warning fw-bold text-uppercase">${tag}</span>
                <h4 class="font-display fw-bold mb-0">${city}</h4>
                <span class="small text-white-50">${sub}</span>
              </div>
            </a>
          </div>`).join("")}
      </div>
    </div>
  </section>

  <section class="container py-5">
    <div class="text-center mb-4">
      <span class="se-pill-gold mb-2"><i class="bi bi-chat-quote"></i> Verified Guests</span>
      <h2 class="fw-bold">What Our Guests Say</h2>
    </div>
    <div class="row g-4">
      ${allReviews.map((rev) => `
        <div class="col-md-4">
          <div class="se-card p-4 h-100">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <div class="text-warning small">${'<i class="bi bi-star-fill"></i>'.repeat(rev.rating)}</div>
              <span class="small text-muted">${esc(rev.city)}</span>
            </div>
            <h6 class="fw-bold mb-2">${esc(rev.title)}</h6>
            <p class="small text-muted mb-3">${esc(rev.comment)}</p>
            <div class="mt-auto pt-2 border-top small"><strong>${esc(rev.author)}</strong> · <span class="text-muted">${esc(rev.hotelName)}</span></div>
          </div>
        </div>`).join("")}
    </div>
  </section>`;
}

function handleHeroSearch(e) {
  e.preventDefault();
  state.search.keyword = document.getElementById("heroKeyword").value.trim();
  state.search.city = "";
  state.search.checkIn = document.getElementById("heroCheckIn").value;
  state.search.checkOut = document.getElementById("heroCheckOut").value;
  state.search.guests = Number(document.getElementById("heroGuests").value);
  state.search.numRooms = Number(document.getElementById("heroRooms").value);
  navigateTo("hotels");
}

function renderHotelsList() {
  const cities = [...new Set(state.hotels.map((h) => h.city))];
  const filtered = state.hotels.filter((h) => {
    const kw = state.search.keyword.toLowerCase();
    if (kw && !`${h.name} ${h.city} ${h.address}`.toLowerCase().includes(kw)) return false;
    if (state.search.city && h.city.toLowerCase() !== state.search.city.toLowerCase()) return false;
    if (state.search.minStars && h.starRating < Number(state.search.minStars)) return false;
    if (state.search.maxPrice && hotelMinPrice(h) > Number(state.search.maxPrice)) return false;
    if (state.search.facility && !(h.facilities || []).some((f) => f.toLowerCase().includes(state.search.facility.toLowerCase()))) return false;
    return true;
  });

  return `
  <section class="text-white py-4" style="background:linear-gradient(120deg,#0B1F3A,#14325B);">
    <div class="container py-2">
      <span class="se-pill-gold mb-2">Hotel Directory</span>
      <h1 class="fw-bold mb-1">Explore Our Hotels &amp; Resorts</h1>
      <p class="text-white-50 mb-0 small">Filter by city, star rating, nightly budget, and signature facilities</p>
    </div>
  </section>
  <main class="container py-4">
    <div class="row g-4">
      <aside class="col-lg-3">
        <div class="se-card p-4">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="font-display fw-bold mb-0">Filter Stays</h5>
            <button class="btn btn-link btn-sm p-0" onclick="resetSearch()">Reset</button>
          </div>
          <div class="d-flex flex-column gap-3">
            <div><label class="form-label small fw-semibold">Keyword</label>
              <input class="form-control form-control-sm" value="${esc(state.search.keyword)}" onchange="state.search.keyword=this.value; renderView();">
            </div>
            <div><label class="form-label small fw-semibold">City</label>
              <select class="form-select form-select-sm" onchange="state.search.city=this.value; renderView();">
                <option value="">All Cities</option>
                ${cities.map((c) => `<option value="${esc(c)}" ${state.search.city === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
              </select>
            </div>
            <div><label class="form-label small fw-semibold">Minimum Stars</label>
              <select class="form-select form-select-sm" onchange="state.search.minStars=this.value; renderView();">
                <option value="">Any</option>
                <option value="5" ${state.search.minStars === "5" ? "selected" : ""}>5-Star Luxury</option>
                <option value="4" ${state.search.minStars === "4" ? "selected" : ""}>4-Star &amp; Above</option>
              </select>
            </div>
            <div><label class="form-label small fw-semibold">Max Starting Price (₹)</label>
              <input type="number" step="500" class="form-control form-control-sm" value="${esc(state.search.maxPrice)}" placeholder="e.g. 10000" onchange="state.search.maxPrice=this.value; renderView();">
            </div>
            <div><label class="form-label small fw-semibold">Facility</label>
              <select class="form-select form-select-sm" onchange="state.search.facility=this.value; renderView();">
                <option value="">Any Facility</option>
                ${["Pool", "Sea View", "Spa", "Free Wi-Fi", "Breakfast"].map((f) => `<option value="${f}" ${state.search.facility === f ? "selected" : ""}>${f}</option>`).join("")}
              </select>
            </div>
          </div>
        </div>
      </aside>
      <div class="col-lg-9 d-flex flex-column gap-4">
        <p class="small text-muted mb-0">Showing <strong>${filtered.length}</strong> properties for <strong>${esc(state.search.checkIn)}</strong> to <strong>${esc(state.search.checkOut)}</strong></p>
        ${filtered.length === 0 ? `<div class="se-card p-5 text-center"><h4>No matching hotels</h4><button class="btn btn-navy mt-3" onclick="resetSearch()">Show All Hotels</button></div>` : filtered.map((h) => `
          <div class="se-card">
            <div class="row g-0">
              <div class="col-md-4"><img src="${esc(h.imageUrl)}" alt="${esc(h.name)}" class="w-100 h-100 object-fit-cover" style="min-height:220px;"></div>
              <div class="col-md-8 p-4 d-flex flex-column">
                <div class="d-flex justify-content-between align-items-start">
                  <div>
                    <span class="small fw-bold text-warning"><i class="bi bi-geo-alt-fill me-1"></i>${esc(h.city)}</span>
                    <h4 class="font-display fw-bold mb-1">${esc(h.name)}</h4>
                    <p class="small text-muted mb-2">${esc(h.address)}</p>
                  </div>
                  <span class="badge text-bg-dark px-3 py-2 rounded-pill"><i class="bi bi-star-fill text-warning me-1"></i>${h.starRating}-Star</span>
                </div>
                <p class="small text-secondary mb-3">${esc(h.description)}</p>
                <div class="d-flex flex-wrap gap-1 mb-3">${(h.facilities || []).slice(0, 5).map((f) => `<span class="se-facility-chip">${esc(f)}</span>`).join("")}</div>
                <div class="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                  <div><span class="small text-muted d-block">Starting from</span><span class="fs-4 fw-bold">₹${fmtInr(hotelMinPrice(h))}</span> <span class="small text-muted">/night</span></div>
                  <button class="btn btn-gold px-4 py-2" onclick="navigateTo('hotelDetail', ${h.id})">View Details &amp; Rooms <i class="bi bi-arrow-right ms-1"></i></button>
                </div>
              </div>
            </div>
          </div>`).join("")}
      </div>
    </div>
  </main>`;
}

function resetSearch() {
  state.search.keyword = "";
  state.search.city = "";
  state.search.minStars = "";
  state.search.maxPrice = "";
  state.search.facility = "";
  renderView();
}

function renderHotelDetail() {
  const hotel = state.hotels.find((h) => Number(h.id) === Number(state.selectedHotelId)) || state.hotels[0];
  if (!hotel) return "";
  return `
  <main class="container py-4">
    <button class="btn btn-outline-secondary btn-sm mb-3" onclick="navigateTo('hotels')"><i class="bi bi-arrow-left me-1"></i>Back to Hotels</button>
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4">
      <div>
        <span class="se-pill-gold mb-2"><i class="bi bi-star-fill"></i> ${hotel.starRating}-Star Luxury</span>
        <h1 class="fw-bold mb-1">${esc(hotel.name)}</h1>
        <p class="text-muted mb-0"><i class="bi bi-geo-alt-fill text-warning me-1"></i>${esc(hotel.address)}</p>
      </div>
      <div class="text-md-end"><span class="small text-muted d-block">Starting from</span><span class="fs-2 fw-bold">₹${fmtInr(hotelMinPrice(hotel))}</span> <span class="small text-muted">/night</span></div>
    </div>
    <div class="row g-3 mb-4">
      <div class="col-lg-8"><img id="detailMainImg" src="${esc(hotel.imageUrl)}" class="w-100 rounded-4 object-fit-cover shadow-sm" style="height:400px;"></div>
      <div class="col-lg-4 d-flex flex-column gap-3">
        ${(hotel.gallery || []).slice(1, 3).map((g) => `<img src="${esc(g)}" onclick="document.getElementById('detailMainImg').src='${esc(g)}'" class="w-100 rounded-4 object-fit-cover shadow-sm" style="height:192px;cursor:pointer;">`).join("")}
      </div>
    </div>
    <div class="se-card p-4 mb-4">
      <h4 class="font-display fw-bold mb-2">About This Property</h4>
      <p class="text-secondary mb-3">${esc(hotel.description)}</p>
      <div class="d-flex flex-wrap gap-2">${(hotel.facilities || []).map((f) => `<span class="se-facility-chip py-2 px-3"><i class="bi bi-check2-circle text-warning"></i>${esc(f)}</span>`).join("")}</div>
    </div>
    <h2 class="fw-bold mb-3">Available Rooms (${esc(state.search.checkIn)} to ${esc(state.search.checkOut)})</h2>
    <div class="d-flex flex-column gap-4 mb-5">
      ${(hotel.rooms || []).map((r) => {
        const avail = getAvailableUnits(r, state.search.checkIn, state.search.checkOut);
        return `
        <div class="se-card p-4">
          <div class="row g-4 align-items-center">
            <div class="col-md-4"><img src="${esc(r.imageUrl)}" class="w-100 rounded-3 object-fit-cover" style="height:200px;"></div>
            <div class="col-md-5">
              <div class="d-flex gap-2 mb-2">
                <span class="badge text-bg-secondary">Room #${esc(r.roomNumber)}</span>
                <span class="badge rounded-pill ${avail > 0 ? "text-bg-success" : "text-bg-danger"}">${avail > 0 ? `${avail} unit(s) available` : "Sold Out / Maintenance"}</span>
              </div>
              <h4 class="font-display fw-bold mb-2">${esc(r.roomType)}</h4>
              <p class="small text-muted mb-2">${esc(r.description)}</p>
              <div class="d-flex gap-3 small mb-2">
                <span><i class="bi bi-people text-warning me-1"></i>Max ${r.maxGuests} Guests</span>
                <span><i class="bi bi-arrows-fullscreen text-warning me-1"></i>${r.sizeSqFt} sq ft</span>
                <span><i class="bi bi-moon-stars text-warning me-1"></i>${esc(r.bedType)}</span>
              </div>
            </div>
            <div class="col-md-3 text-md-end">
              <span class="small text-muted d-block">Nightly Rate</span>
              <div class="fs-3 fw-bold mb-3">₹${fmtInr(r.pricePerNight)}</div>
              ${avail > 0 ? `<button class="btn btn-gold w-100 py-2" onclick="openBookingModal(${hotel.id}, ${r.id})">Book Now <i class="bi bi-arrow-right ms-1"></i></button>` : `<button class="btn btn-secondary w-100 py-2" disabled>Unavailable</button>`}
            </div>
          </div>
        </div>`;
      }).join("")}
    </div>
  </main>`;
}

function renderRoomsList() {
  const allRooms = state.hotels.flatMap((h) => (h.rooms || []).map((r) => ({ ...r, hotelName: h.name, city: h.city, hotelId: h.id })));
  return `
  <section class="text-white py-4" style="background:linear-gradient(120deg,#0B1F3A,#14325B);">
    <div class="container py-2"><span class="se-pill-gold mb-2">Suites &amp; Villas</span><h1 class="fw-bold mb-1">All Rooms &amp; Signatures</h1></div>
  </section>
  <main class="container py-4">
    <div class="row g-4">
      ${allRooms.map((r) => {
        const avail = getAvailableUnits(r, state.search.checkIn, state.search.checkOut);
        return `
        <div class="col-md-6 col-lg-4">
          <div class="se-card h-100 d-flex flex-column">
            <div class="se-card-img-wrap">
              <img src="${esc(r.imageUrl)}" alt="${esc(r.roomType)}">
              <span class="position-absolute top-0 start-0 m-3 badge rounded-pill text-bg-dark bg-opacity-75">${esc(r.city)}</span>
              <span class="position-absolute top-0 end-0 m-3 badge rounded-pill ${avail > 0 ? "text-bg-success" : "text-bg-danger"}">${avail > 0 ? `${avail} left` : "Unavailable"}</span>
            </div>
            <div class="p-4 d-flex flex-column flex-grow-1">
              <span class="small fw-semibold text-warning">${esc(r.hotelName)}</span>
              <h5 class="font-display fw-bold mt-1 mb-2">${esc(r.roomType)}</h5>
              <p class="small text-muted mb-3">${esc(r.description)}</p>
              <div class="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                <div><span class="fs-5 fw-bold">₹${fmtInr(r.pricePerNight)}</span> <span class="small text-muted">/night</span></div>
                ${avail > 0 ? `<button class="btn btn-navy btn-sm px-3 py-2" onclick="openBookingModal(${r.hotelId}, ${r.id})">Book Now</button>` : `<button class="btn btn-secondary btn-sm" disabled>Sold Out</button>`}
              </div>
            </div>
          </div>
        </div>`;
      }).join("")}
    </div>
  </main>`;
}

function openBookingModal(hotelId, roomId) {
  if (!state.currentUser) {
    showToast("Please sign in first to book a room.", "warning");
    openAuthModal("login");
    return;
  }
  const hotel = state.hotels.find((h) => Number(h.id) === Number(hotelId));
  const room = hotel.rooms.find((r) => Number(r.id) === Number(roomId));
  const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById("bookingModal"));

  const renderForm = () => {
    const checkIn = state.search.checkIn;
    const checkOut = state.search.checkOut;
    const nights = Math.max(1, Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000));
    const avail = getAvailableUnits(room, checkIn, checkOut);
    const numRooms = Math.min(state.search.numRooms, Math.max(1, avail));
    const subtotal = room.pricePerNight * nights * numRooms;
    const tax = Math.round(subtotal * 0.12);
    const total = subtotal + tax;

    document.getElementById("bookingModalTitle").textContent = `${hotel.name} — ${room.roomType}`;
    document.getElementById("bookingModalBody").innerHTML = `
      <form id="modalBookingForm" class="row g-3">
        <div class="col-12">
          <div class="alert ${avail > 0 ? "alert-success" : "alert-danger"} small border-0 mb-0">
            <i class="bi bi-${avail > 0 ? "check-circle" : "x-circle"} me-1"></i>
            ${avail > 0 ? `${avail} unit(s) available for ${checkIn} → ${checkOut}` : "Sold out for selected dates — choose other dates."}
          </div>
        </div>
        <div class="col-md-6"><label class="form-label small fw-semibold">Check-in</label><input type="date" id="bkIn" class="form-control" value="${esc(checkIn)}" required></div>
        <div class="col-md-6"><label class="form-label small fw-semibold">Check-out</label><input type="date" id="bkOut" class="form-control" value="${esc(checkOut)}" required></div>
        <div class="col-md-6"><label class="form-label small fw-semibold">Guests (max ${room.maxGuests * numRooms})</label><input type="number" id="bkGuests" class="form-control" min="1" max="${room.maxGuests * 3}" value="${Math.min(state.search.guests, room.maxGuests * numRooms)}"></div>
        <div class="col-md-6"><label class="form-label small fw-semibold">Rooms</label><input type="number" id="bkRooms" class="form-control" min="1" max="${Math.max(1, avail)}" value="${numRooms}"></div>
        <div class="col-md-6"><label class="form-label small fw-semibold">Guest Full Name</label><input type="text" id="bkName" class="form-control" value="${esc(state.currentUser.fullName)}" required></div>
        <div class="col-md-6"><label class="form-label small fw-semibold">Guest Email</label><input type="email" id="bkEmail" class="form-control" value="${esc(state.currentUser.email)}" required></div>
        <div class="col-md-6"><label class="form-label small fw-semibold">Phone</label><input type="text" id="bkPhone" class="form-control" value="${esc(state.currentUser.phone)}" required></div>
        <div class="col-md-6"><label class="form-label small fw-semibold">Simulated Payment Method</label>
          <select id="bkMethod" class="form-select">
            <option value="SIMULATED_CARD">Simulated Credit / Debit Card (Instant Paid)</option>
            <option value="SIMULATED_UPI">Simulated UPI (Instant Paid)</option>
            <option value="CASH_ON_ARRIVAL">Cash on Arrival (Pay at Hotel)</option>
          </select>
        </div>
        <div class="col-12">
          <div class="rounded-3 bg-light p-3 small">
            <div class="d-flex justify-content-between"><span>₹${fmtInr(room.pricePerNight)} × ${nights} night(s) × ${numRooms} room(s)</span><strong>₹${fmtInr(subtotal)}</strong></div>
            <div class="d-flex justify-content-between"><span>Taxes &amp; GST (12%)</span><strong>₹${fmtInr(tax)}</strong></div>
            <hr class="my-2">
            <div class="d-flex justify-content-between fs-5"><strong>Total Payable</strong><strong class="text-primary">₹${fmtInr(total)}</strong></div>
          </div>
        </div>
        <div class="col-12"><button type="submit" class="btn btn-gold w-100 py-2.5 fw-bold" ${avail < 1 ? "disabled" : ""}>Confirm Booking &amp; Complete Payment</button></div>
      </form>`;

    ["bkIn", "bkOut", "bkRooms"].forEach((id) => {
      document.getElementById(id).addEventListener("change", () => {
        state.search.checkIn = document.getElementById("bkIn").value;
        state.search.checkOut = document.getElementById("bkOut").value;
        state.search.numRooms = Number(document.getElementById("bkRooms").value || 1);
        renderForm();
      });
    });

    document.getElementById("modalBookingForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = {
        roomId: room.id,
        customerName: document.getElementById("bkName").value,
        customerEmail: document.getElementById("bkEmail").value,
        customerPhone: document.getElementById("bkPhone").value,
        checkInDate: document.getElementById("bkIn").value,
        checkOutDate: document.getElementById("bkOut").value,
        numGuests: Number(document.getElementById("bkGuests").value),
        numRooms: Number(document.getElementById("bkRooms").value),
        paymentMethod: document.getElementById("bkMethod").value
      };
      const curAvail = getAvailableUnits(room, payload.checkInDate, payload.checkOutDate);
      if (payload.numRooms > curAvail) {
        showToast("Selected dates are already booked! Double-booking prevented.", "danger");
        return;
      }
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Unable to confirm booking.", "danger");
        return;
      }
      const booking = { ...data.booking, userId: state.currentUser.id };
      state.bookings.unshift(booking);
      saveState();

      document.getElementById("bookingModalBody").innerHTML = `
        <div class="text-center p-3">
          <div class="d-inline-flex align-items-center justify-content-center rounded-circle bg-success bg-opacity-10 text-success mb-3" style="width:68px;height:68px;font-size:2rem;"><i class="bi bi-check-circle-fill"></i></div>
          <span class="se-pill-gold d-inline-block mb-2">Reservation Confirmed</span>
          <h3 class="font-display fw-bold">Booking ID: <span class="font-monospace text-primary">${esc(booking.bookingCode)}</span></h3>
          <p class="small text-muted">${esc(booking.hotelName)} (${esc(booking.city)}) · ${esc(booking.roomType)}</p>
          <div class="rounded-3 bg-light p-3 text-start small my-3">
            <div><strong>Dates:</strong> ${esc(booking.checkInDate)} → ${esc(booking.checkOutDate)} (${booking.numNights} nights)</div>
            <div><strong>Payment:</strong> ${esc(booking.paymentMethod)} — <strong>${esc(booking.paymentStatus)}</strong> (${esc(booking.transactionId)})</div>
            <div><strong>Total Amount:</strong> ₹${fmtInr(booking.totalPrice)}</div>
          </div>
          <button class="btn btn-navy px-4" data-bs-dismiss="modal" onclick="navigateTo('dashboard')">View in My Bookings</button>
        </div>`;
      renderView();
    });
  };
  renderForm();
  modal.show();
}

function renderCustomerDashboard() {
  if (!state.currentUser) {
    return `<div class="container py-5 text-center"><div class="se-card p-5"><h3>Sign in to view your bookings</h3><button class="btn btn-gold mt-3" onclick="openAuthModal('login')">Sign In</button></div></div>`;
  }
  const mine = state.bookings.filter((b) => Number(b.userId) === Number(state.currentUser.id) || b.customerEmail === state.currentUser.email);
  const upcoming = mine.filter((b) => b.status !== "CANCELLED");
  const totalSpent = upcoming.reduce((s, b) => s + Number(b.totalPrice || 0), 0);

  return `
  <section class="text-white py-4" style="background:linear-gradient(120deg,#0B1F3A,#14325B);">
    <div class="container py-2 d-flex justify-content-between align-items-center">
      <div><span class="se-pill-gold mb-2">Guest Portal</span><h1 class="fw-bold mb-1">Welcome back, ${esc(state.currentUser.fullName)}</h1><p class="small text-white-50 mb-0">${esc(state.currentUser.email)} · ${esc(state.currentUser.phone)}</p></div>
      <button class="btn btn-gold btn-sm px-3 py-2" onclick="navigateTo('hotels')"><i class="bi bi-plus-circle me-1"></i>New Booking</button>
    </div>
  </section>
  <main class="container py-4">
    <div class="row g-3 mb-4">
      <div class="col-md-4"><div class="se-stat-card"><span class="small text-muted d-block">Total Bookings</span><span class="fs-3 fw-bold">${mine.length}</span></div></div>
      <div class="col-md-4"><div class="se-stat-card"><span class="small text-muted d-block">Active Stays</span><span class="fs-3 fw-bold text-success">${upcoming.length}</span></div></div>
      <div class="col-md-4"><div class="se-stat-card"><span class="small text-muted d-block">Total Active Spend</span><span class="fs-3 fw-bold text-primary">₹${fmtInr(totalSpent)}</span></div></div>
    </div>
    <h3 class="font-display fw-bold mb-3">Your Reservations</h3>
    ${mine.length === 0 ? `<div class="se-card p-5 text-center"><p class="text-muted">No bookings yet.</p><button class="btn btn-gold" onclick="navigateTo('hotels')">Explore Hotels</button></div>` : `
      <div class="row g-4">
        ${mine.map((b) => `
          <div class="col-lg-6">
            <div class="se-card p-4">
              <div class="d-flex justify-content-between align-items-start mb-2">
                <div><span class="font-monospace small fw-bold text-warning">${esc(b.bookingCode)}</span><h5 class="font-display fw-bold mb-0">${esc(b.hotelName)}</h5><span class="small text-muted">${esc(b.roomType)} · ${esc(b.city)}</span></div>
                <span class="badge rounded-pill ${b.status === "CANCELLED" ? "text-bg-danger" : "text-bg-success"}">${esc(b.status)}</span>
              </div>
              <div class="rounded-3 bg-light p-3 small my-2 d-flex justify-content-between">
                <span><strong>${esc(b.checkInDate)}</strong> → <strong>${esc(b.checkOutDate)}</strong> (${b.numNights} nights)</span>
                <span><strong>₹${fmtInr(b.totalPrice)}</strong> (${esc(b.paymentStatus)})</span>
              </div>
              ${b.status !== "CANCELLED" ? `<button class="btn btn-outline-danger btn-sm mt-2" onclick="cancelBookingById(${b.id})">Cancel Reservation</button>` : ""}
            </div>
          </div>`).join("")}
      </div>`}
  </main>`;
}

function cancelBookingById(id) {
  state.bookings = state.bookings.map((b) => Number(b.id) === Number(id) ? { ...b, status: "CANCELLED", paymentStatus: b.paymentStatus === "PAID" ? "REFUNDED" : b.paymentStatus } : b);
  saveState();
  showToast("Reservation cancelled and room availability restored.");
  renderView();
}

function renderAdminDashboard() {
  if (!state.currentUser || state.currentUser.role !== "ADMIN") {
    return `<div class="container py-5 text-center"><div class="se-card p-5"><h4>Administrator Access Required</h4><button class="btn btn-navy mt-3" onclick="openAuthModal('login')">Sign In as Admin</button></div></div>`;
  }
  const totalRooms = state.hotels.reduce((s, h) => s + (h.rooms || []).length, 0);
  const availRooms = state.hotels.reduce((s, h) => s + (h.rooms || []).filter((r) => r.available).length, 0);
  const paidRev = state.bookings.filter((b) => b.paymentStatus === "PAID").reduce((s, b) => s + Number(b.totalPrice || 0), 0);

  return `
  <section class="text-white py-4" style="background:linear-gradient(120deg,#0B1F3A,#14325B);">
    <div class="container py-2"><span class="se-pill-gold mb-2">Administrator Console</span><h1 class="fw-bold mb-1">StayEase Operations &amp; Revenue</h1></div>
  </section>
  <main class="container py-4">
    <div class="row g-3 mb-4">
      <div class="col-6 col-lg-2"><div class="se-stat-card text-center"><div class="fs-3 fw-bold">${state.users.filter((u) => u.role === "CUSTOMER").length}</div><div class="small text-muted">Customers</div></div></div>
      <div class="col-6 col-lg-2"><div class="se-stat-card text-center"><div class="fs-3 fw-bold">${state.hotels.length}</div><div class="small text-muted">Hotels</div></div></div>
      <div class="col-6 col-lg-2"><div class="se-stat-card text-center"><div class="fs-3 fw-bold">${totalRooms}</div><div class="small text-muted">Rooms</div></div></div>
      <div class="col-6 col-lg-2"><div class="se-stat-card text-center"><div class="fs-3 fw-bold text-success">${availRooms}</div><div class="small text-muted">Available</div></div></div>
      <div class="col-6 col-lg-2"><div class="se-stat-card text-center"><div class="fs-3 fw-bold">${state.bookings.length}</div><div class="small text-muted">Bookings</div></div></div>
      <div class="col-6 col-lg-2"><div class="se-stat-card text-center"><div class="fs-5 fw-bold text-primary">₹${fmtInr(paidRev)}</div><div class="small text-muted">Paid Revenue</div></div></div>
    </div>
    <ul class="nav nav-pills gap-2 mb-4">
      ${[["overview", "Overview"], ["hotels", "Manage Hotels"], ["rooms", "Manage Rooms"], ["bookings", "All Bookings"]].map(([t, label]) => `
        <li class="nav-item"><button class="nav-link ${state.adminTab === t ? "active bg-dark" : "bg-white border text-dark"}" onclick="state.adminTab='${t}'; renderView();">${label}</button></li>`).join("")}
    </ul>
    ${state.adminTab === "overview" ? `
      <div class="se-card p-4"><h4 class="font-display fw-bold mb-3">Revenue &amp; Booking Snapshot</h4><p class="small text-muted">Collected Paid Revenue: <strong>₹${fmtInr(paidRev)}</strong> across ${state.bookings.length} reservations.</p></div>` : ""}
    ${state.adminTab === "hotels" ? `
      <div class="se-card p-4">
        <h5 class="font-display fw-bold mb-3">Registered Hotels</h5>
        <table class="table small align-middle mb-0">
          <thead><tr><th>Hotel</th><th>City</th><th>Stars</th><th>Rooms</th></tr></thead>
          <tbody>${state.hotels.map((h) => `<tr><td><strong>${esc(h.name)}</strong></td><td>${esc(h.city)}</td><td>${h.starRating}★</td><td>${(h.rooms || []).length}</td></tr>`).join("")}</tbody>
        </table>
      </div>` : ""}
    ${state.adminTab === "rooms" ? `
      <div class="se-card p-4">
        <h5 class="font-display fw-bold mb-3">Room Availability &amp; Pricing</h5>
        <table class="table small align-middle mb-0">
          <thead><tr><th>Hotel</th><th>Room</th><th>Price/Night</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>${state.hotels.flatMap((h) => (h.rooms || []).map((r) => `
            <tr>
              <td>${esc(h.name)}</td>
              <td>${esc(r.roomType)} (#${esc(r.roomNumber)})</td>
              <td>₹${fmtInr(r.pricePerNight)}</td>
              <td><span class="badge ${r.available ? "text-bg-success" : "text-bg-secondary"}">${r.available ? "Available" : "Maintenance"}</span></td>
              <td><button class="btn btn-outline-dark btn-sm" onclick="toggleAdminRoom(${h.id}, ${r.id})">${r.available ? "Disable" : "Enable"}</button></td>
            </tr>`)).join("")}</tbody>
        </table>
      </div>` : ""}
    ${state.adminTab === "bookings" ? `
      <div class="se-card p-4">
        <h5 class="font-display fw-bold mb-3">All Reservations</h5>
        <table class="table small align-middle mb-0">
          <thead><tr><th>Code</th><th>Guest</th><th>Hotel</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>${state.bookings.map((b) => `
            <tr>
              <td class="font-monospace fw-bold">${esc(b.bookingCode)}</td>
              <td>${esc(b.customerName)}</td>
              <td>${esc(b.hotelName)}</td>
              <td>₹${fmtInr(b.totalPrice)}</td>
              <td><span class="badge ${b.status === "CANCELLED" ? "text-bg-danger" : "text-bg-success"}">${esc(b.status)}</span></td>
              <td>${b.status !== "CANCELLED" ? `<button class="btn btn-outline-danger btn-sm" onclick="cancelBookingById(${b.id})">Cancel</button>` : "-"}</td>
            </tr>`).join("")}</tbody>
        </table>
      </div>` : ""}
  </main>`;
}

function toggleAdminRoom(hotelId, roomId) {
  state.hotels = state.hotels.map((h) => Number(h.id) === Number(hotelId) ? {
    ...h,
    rooms: h.rooms.map((r) => Number(r.id) === Number(roomId) ? { ...r, available: !r.available } : r)
  } : h);
  saveState();
  showToast("Room availability updated.");
  renderView();
}

function renderAbout() {
  return `<main class="container py-5"><div class="se-card p-5"><h1>About StayEase</h1><p class="text-muted">StayEase is a full-stack Hotel Room Booking System built for both Java 17 Spring Boot + MySQL and Vercel cloud preview.</p><button class="btn btn-gold" onclick="navigateTo('hotels')">Explore Hotels</button></div></main>`;
}

function renderContact() {
  return `<main class="container py-5"><div class="se-card p-5"><h1>Contact Concierge</h1><p class="text-muted">Email: concierge@stayease.com · Phone: +91 80 4567 8900</p><button class="btn btn-navy" onclick="showToast('Inquiry received by StayEase concierge!')">Send Ping</button></div></main>`;
}

function openAuthModal(mode) {
  const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById("authModal"));
  document.getElementById("authModalTitle").textContent = mode === "register" ? "Register Customer Account" : "Sign In to StayEase";
  document.getElementById("authModalBody").innerHTML = mode === "register" ? `
    <form onsubmit="registerDemoUser(event)" class="d-flex flex-column gap-3">
      <input type="text" id="regName" class="form-control" placeholder="Full Name" required>
      <input type="email" id="regEmail" class="form-control" placeholder="Email Address" required>
      <input type="text" id="regPhone" class="form-control" placeholder="Phone Number" required>
      <button type="submit" class="btn btn-gold w-100 py-2">Create Account</button>
    </form>` : `
    <div class="d-grid gap-2">
      <button class="btn btn-outline-secondary py-2" onclick="loginAs('customer@stayease.com')"><i class="bi bi-person me-2"></i>Sign in as Demo Customer (Aarav Sharma)</button>
      <button class="btn btn-outline-primary py-2" onclick="loginAs('admin@stayease.com')"><i class="bi bi-shield-lock me-2"></i>Sign in as Demo Admin (Trishul Admin)</button>
    </div>`;
  modal.show();
}

function loginAs(email) {
  const user = state.users.find((u) => u.email === email);
  if (user) {
    state.currentUser = user;
    saveState();
    bootstrap.Modal.getOrCreateInstance(document.getElementById("authModal")).hide();
    renderNav();
    renderView();
    showToast(`Signed in as ${user.fullName} (${user.role})`);
  }
}

function registerDemoUser(e) {
  e.preventDefault();
  const user = {
    id: Date.now(),
    fullName: document.getElementById("regName").value.trim(),
    email: document.getElementById("regEmail").value.trim().toLowerCase(),
    phone: document.getElementById("regPhone").value.trim(),
    role: "CUSTOMER",
    enabled: true
  };
  state.users.push(user);
  state.currentUser = user;
  saveState();
  bootstrap.Modal.getOrCreateInstance(document.getElementById("authModal")).hide();
  renderNav();
  renderView();
  showToast(`Welcome to StayEase, ${user.fullName}!`);
}

function logoutUser() {
  state.currentUser = null;
  saveState();
  renderNav();
  navigateTo("home");
  showToast("Signed out of StayEase.", "info");
}

document.addEventListener("DOMContentLoaded", initApp);
