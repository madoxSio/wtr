import { api, element, STATUS_LABELS, statusBadge, trackConnection } from "./common.js";

const PROGRESSION = ["preparing", "shipped", "delivered"];

const orderId = new URLSearchParams(location.search).get("id");
const message = document.getElementById("message");
const timeline = document.getElementById("timeline");
const log = document.getElementById("log");

function renderStatus(order) {
  document.getElementById("status").replaceChildren(statusBadge(order.status));

  const reached = order.status === "cancelled" ? 0 : PROGRESSION.indexOf(order.status);
  timeline.classList.toggle("cancelled", order.status === "cancelled");
  timeline.querySelectorAll("li").forEach((step, index) => {
    step.classList.toggle("done", index <= reached);
  });
}

function logEvent(type, order) {
  const time = new Date().toLocaleTimeString("fr-FR");
  log.prepend(element("li", { textContent: `${time}  ${type}  →  ${STATUS_LABELS[order.status]}` }));
}

function onOrderEvent(event) {
  const order = JSON.parse(event.data);
  renderStatus(order);
  logEvent(event.type, order);
}

async function init() {
  if (!orderId) throw new Error("Aucune commande indiquée (paramètre ?id= manquant)");

  const [order, products] = await Promise.all([api(`/orders/${orderId}`), api("/products")]);
  const product = products.find((item) => item.id === order.productId);

  document.title = `Commande #${order.id}`;
  document.getElementById("title").textContent = `Commande #${order.id}`;
  document.getElementById("product").textContent = product?.name ?? order.productId;
  document.getElementById("quantity").textContent = order.quantity;
  document.getElementById("created-at").textContent = new Date(order.createdAt).toLocaleString("fr-FR");
  renderStatus(order);

  const source = new EventSource(`/api/orders/${order.id}/stream`);
  trackConnection(source, document.getElementById("connection"));
  ["order.status", "order.cancelled"].forEach((type) => source.addEventListener(type, onOrderEvent));
}

init().catch((error) => {
  message.textContent = error.message;
});
