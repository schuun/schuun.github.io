const STORAGE_KEY = "schuun_cart_v2";

const services = [
  ["egg1", "COMBO TRỌN GÓI HOẶC LẺ", "Thợ săn trứng Gà Mờ bậc III II I", 29, "👑"],
  ["egg2", "COMBO TRỌN GÓI HOẶC LẺ", "Thợ săn trứng Triển Vọng bậc III II I", 29, "👑"],
  ["egg3", "COMBO TRỌN GÓI HOẶC LẺ", "Thợ săn trứng Chuyên Nghiệp IV III II I", 88, "👑"],
  ["egg4", "COMBO TRỌN GÓI HOẶC LẺ", "Thợ săn trứng Lành Nghề bậc IV III II I", 88, "👑"],
  ["egg5", "COMBO TRỌN GÓI HOẶC LẺ", "Thợ săn trứng Kỳ Cựu bậc V IV III II I", 139, "👑"],
  ["egg6", "COMBO TRỌN GÓI HOẶC LẺ", "Thợ săn trứng Bậc Thầy bậc V IV III II I", 159, "👑"],
  ["night1", "COMBO LẺ NGÀY", "10 Ác mộng", 38, "⭐"],
  ["night2", "COMBO LẺ NGÀY", "10 Hỗn Mang", 68, "⭐"],
  ["night3", "COMBO LẺ NGÀY", "20 Hỗn Mang (Best seller)", 119, "⭐"],
  ["night4", "COMBO LẺ NGÀY", "50 Hỗn Mang", 289, "⭐"],
  ["care", "COMBO CHĂM ẠC NGÀY", "Combo chăm acc ngày (Best seller) · Chạy full thanh năng động ngày; chăm gia viên và hoàn thành 3 nhiệm vụ event gia viên ngày; trộm trứng 6 game Hỗn Mang", 39, "⚡"],
  ["coin", "DỊCH VỤ KHÁC", "FAM xu trứng 1M xu", 19, "🪙"],
  ["maze", "DỊCH VỤ KHÁC", "Vượt mê cung thử thách (1 mê cung)", 8, "📍"],
  ["green", "DỊCH VỤ KHÁC", "NHIỆM VỤ xanh lá phụ (1 nhiệm vụ)", 8, "🍃"],
  ["level", "DỊCH VỤ KHÁC", "Cày cấp độ từ Lv.1 đến Lv.50", 99, "📈"],
  ["holo", "DỊCH VỤ KHÁC", "Đánh Holo 4 sao (1 trận)", 25, "⭐"]
];

const groups = {
  "COMBO TRỌN GÓI HOẶC LẺ": "👑",
  "COMBO LẺ NGÀY": "🎁",
  "COMBO CHĂM ẠC NGÀY": "⚡",
  "DỊCH VỤ KHÁC": "🌟"
};

const $ = id => document.getElementById(id);
const money = n => Number(n).toLocaleString("vi-VN") + "k";
const safe = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[char]));

let cart = loadCart();
let toastTimer;

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved.filter(item =>
      services.some(service => service[0] === item.id) &&
      Number.isInteger(item.qty) && item.qty > 0
    ) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Bỏ qua nếu trình duyệt chặn lưu trữ cục bộ
  }
}

function notify(message) {
  const el = $("toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2300);
}

function renderServices() {
  const container = $("serviceGroups");
  if (!container) return;

  container.innerHTML = Object.entries(groups).map(([group, icon]) => {
    const items = services.filter(service => service[1] === group);
    if (!items.length) return "";
    const wide = group.includes("CHĂM") || group === "DỊCH VỤ KHÁC" ? "wide" : "";
    return `<article class="service-card ${wide}">
      <div class="card-title">${icon}　${safe(group)}</div>
      ${items.map(service => `<div class="service-row">
        <span class="service-emoji">${service[4]}</span>
        <span class="service-name">${safe(service[2])}</span>
        <b class="price">${money(service[3])}</b>
        <button class="order" type="button" data-add="${service[0]}">+ Thêm đơn hàng</button>
      </div>`).join("")}
    </article>`;
  }).join("");

  container.querySelectorAll("[data-add]").forEach(button => {
    button.addEventListener("click", () => addToCart(button.dataset.add));
  });
}

function addToCart(id) {
  const existing = cart.find(item => item.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ id, qty: 1 });
  saveCart();
  renderCart();
  notify("Đã thêm dịch vụ vào đơn hàng");
}

function changeQuantity(id, amount) {
  const item = cart.find(entry => entry.id === id);
  if (!item) return;
  item.qty += amount;
  if (item.qty <= 0) cart = cart.filter(entry => entry.id !== id);
  saveCart();
  renderCart();
}

function removeItem(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  renderCart();
}

function getTotals() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => {
    const service = services.find(entry => entry[0] === item.id);
    return sum + (service ? service[3] * item.qty : 0);
  }, 0);
  return { count, total };
}

function renderCart() {
  const { count, total } = getTotals();
  $("cartCount").textContent = count;
  $("cartSummary").textContent = count ? `${count} dịch vụ đã chọn` : "Chưa có dịch vụ nào";
  $("cartTotal").textContent = (total * 1000).toLocaleString("vi-VN") + "đ";

  if (!cart.length) {
    $("cartItems").innerHTML = '<div class="empty">Bạn chưa thêm dịch vụ nào. Hãy chọn dịch vụ ở bảng giá nhé!</div>';
  } else {
    $("cartItems").innerHTML = cart.map(item => {
      const service = services.find(entry => entry[0] === item.id);
      if (!service) return "";
      return `<div class="cart-row">
        <div class="cart-service"><b>${safe(service[2])}</b><small>${money(service[3])} / 1 dịch vụ</small></div>
        <div class="quantity">
          <button type="button" data-minus="${item.id}" aria-label="Giảm số lượng">−</button>
          <strong>${item.qty}</strong>
          <button type="button" data-plus="${item.id}" aria-label="Tăng số lượng">+</button>
        </div>
        <strong class="line-total">${money(service[3] * item.qty)}</strong>
        <button class="remove" type="button" data-remove="${item.id}">Xóa</button>
      </div>`;
    }).join("");
  }

  document.querySelectorAll("[data-minus]").forEach(button =>
    button.addEventListener("click", () => changeQuantity(button.dataset.minus, -1)));
  document.querySelectorAll("[data-plus]").forEach(button =>
    button.addEventListener("click", () => changeQuantity(button.dataset.plus, 1)));
  document.querySelectorAll("[data-remove]").forEach(button =>
    button.addEventListener("click", () => removeItem(button.dataset.remove)));
  $("clearCart").disabled = cart.length === 0;
}

function buildOrderText() {
  const { total } = getTotals();
  const name = $("customerName").value.trim();
  const contact = $("customerContact").value.trim();
  const game = $("gameId").value.trim();
  const note = $("note").value.trim();
  const lines = cart.map(item => {
    const service = services.find(entry => entry[0] === item.id);
    return service ? `- ${service[2]} x${item.qty}: ${money(service[3] * item.qty)}` : "";
  }).filter(Boolean);

  return [
    "YÊU CẦU ĐẶT DỊCH VỤ SCHUUN",
    `Tên khách hàng: ${name}`,
    `Liên hệ: ${contact}`,
    `Tên nhân vật / ID game: ${game}`,
    "",
    "DỊCH VỤ ĐÃ CHỌN:",
    ...lines,
    "",
    `TỔNG CỘNG: ${(total * 1000).toLocaleString("vi-VN")}đ`,
    `Ghi chú: ${note || "Không có"}`
  ].join("\n");
}

$("clearCart").addEventListener("click", () => {
  cart = [];
  saveCart();
  renderCart();
  notify("Đã xóa toàn bộ đơn hàng");
});

$("orderForm").addEventListener("submit", event => {
  event.preventDefault();
  if (!cart.length) {
    notify("Bạn chưa thêm dịch vụ nào");
    document.getElementById("services").scrollIntoView({ behavior: "smooth" });
    return;
  }
  const content = buildOrderText();
  $("orderText").value = content;
  $("formMessage").textContent = "Đã tạo nội dung đơn hàng. Hãy sao chép và gửi cho shop qua Zalo hoặc kênh liên hệ bạn chọn. Đơn chưa được gửi tự động.";
  $("copyOrder").classList.add("ready");
  $("orderText").classList.add("visible");
  $("orderText").scrollIntoView({ behavior: "smooth", block: "center" });
});

$("copyOrder").addEventListener("click", async () => {
  const content = $("orderText").value;
  if (!content) {
    if (!cart.length) return notify("Bạn chưa thêm dịch vụ nào");
    $("orderText").value = buildOrderText();
  }
  try {
    await navigator.clipboard.writeText($("orderText").value);
    notify("Đã sao chép nội dung đơn hàng");
  } catch {
    try {
      $("orderText").select();
      document.execCommand("copy");
    } catch {
      // Bỏ qua nếu không hỗ trợ copy tự động
    }
    notify("Đã chọn nội dung đơn hàng, hãy nhấn Ctrl+C / giữ để sao chép");
  }
});

renderServices();
renderCart();
