export const STATUS_LABELS = {
  preparing: "En préparation",
  shipped: "Expédiée",
  delivered: "Livrée",
  cancelled: "Annulée",
};

export async function api(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error ?? `HTTP ${response.status}`);
  return body;
}

export function element(tag, props = {}, children = []) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

export function statusBadge(status) {
  return element("span", { className: `badge ${status}`, textContent: STATUS_LABELS[status] });
}

export function trackConnection(source, indicator) {
  source.addEventListener("open", () => {
    indicator.className = "connection open";
    indicator.textContent = "Connecté en direct";
  });
  source.addEventListener("error", () => {
    indicator.className = "connection error";
    indicator.textContent = "Connexion perdue, reconnexion…";
  });
}
