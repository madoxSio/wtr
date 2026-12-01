import { api, element, statusBadge, trackConnection } from "./common.js";

const users = new Map();
const products = new Map();
const orders = new Map();

const productsBody = document.getElementById("products");
const ordersBody = document.getElementById("orders");
const message = document.getElementById("message");
const form = document.getElementById("order-form");

function renderProducts() {
  productsBody.replaceChildren(
    ...[...products.values()].map((product) =>
      element("tr", {}, [
        element("td", { textContent: product.id }),
        element("td", { textContent: product.name }),
        element("td", { textContent: product.stock }),
      ]),
    ),
  );
}

function actionButton(label, order, status, className = "secondary") {
  return element("button", {
    className,
    textContent: label,
    onclick: () => updateStatus(order.id, status),
  });
}

function orderActions(order) {
  if (order.status === "preparing") {
    return [actionButton("Expédier", order, "shipped"), actionButton("Annuler", order, "cancelled", "danger")];
  }
  if (order.status === "shipped") return [actionButton("Livrer", order, "delivered")];
  return [];
}

function renderOrders() {
  const sorted = [...orders.values()].sort((a, b) => b.id - a.id);
  ordersBody.replaceChildren(
    ...sorted.map((order) =>
      element("tr", {}, [
        element("td", { textContent: order.id }),
        element("td", { textContent: users.get(order.userId)?.name ?? order.userId }),
        element("td", { textContent: products.get(order.productId)?.name ?? order.productId }),
        element("td", { textContent: order.quantity }),
        element("td", {}, [statusBadge(order.status)]),
        element("td", {}, [
          element("div", { className: "actions" }, [
            ...orderActions(order),
            element("a", { href: `/track.html?id=${order.id}`, target: "_blank", textContent: "Suivre" }),
          ]),
        ]),
      ]),
    ),
  );
}

function fillSelect(id, items) {
  document
    .getElementById(id)
    .replaceChildren(...items.map((item) => element("option", { value: item.id, textContent: item.name })));
}

async function updateStatus(id, status) {
  message.textContent = "";
  try {
    await api(`/orders/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
  } catch (error) {
    message.textContent = error.message;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "";
  const data = new FormData(form);
  try {
    await api("/orders", {
      method: "POST",
      body: JSON.stringify({
        userId: Number(data.get("userId")),
        productId: Number(data.get("productId")),
        quantity: Number(data.get("quantity")),
      }),
    });
  } catch (error) {
    message.textContent = error.message;
  }
});

function onOrder(event) {
  const order = JSON.parse(event.data);
  orders.set(order.id, order);
  renderOrders();
}

function onStock(event) {
  const product = JSON.parse(event.data);
  products.set(product.id, product);
  renderProducts();
}

async function init() {
  const [userList, productList, orderList] = await Promise.all([api("/users"), api("/products"), api("/orders")]);
  userList.forEach((user) => users.set(user.id, user));
  productList.forEach((product) => products.set(product.id, product));
  orderList.forEach((order) => orders.set(order.id, order));

  fillSelect("users", userList);
  fillSelect("product-select", productList);
  renderProducts();
  renderOrders();

  const source = new EventSource("/api/stream");
  trackConnection(source, document.getElementById("connection"));
  ["order.created", "order.status", "order.cancelled"].forEach((type) => source.addEventListener(type, onOrder));
  source.addEventListener("stock.updated", onStock);
}

init().catch((error) => {
  message.textContent = error.message;
});
