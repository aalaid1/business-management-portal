"use strict";
const get = id => document.getElementById(id);

function add(parent, tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}

const initial = {
  items: [["Desk lamp", 12, 3200], ["Oak tray", 3, 1850], ["Wall clock", 8, 2400]],
  clients: [["Willow Studio", "Wholesale"]]
};
const key = document.title + ":1";
let data = initial;
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved && Object.keys(initial).every(k => Array.isArray(saved[k]))) data = saved;
} catch {
  get("status").textContent = "Local data unavailable. Using sample records.";
}

function save() {
  render();
  try {
    localStorage.setItem(key, JSON.stringify(data));
    get("status").textContent = "Saved on this device.";
  } catch {
    get("status").textContent = "Storage unavailable. Changes last for this session.";
  }
}

function removeButton(parent, list, index) {
  const button = add(parent, "button", "Remove");
  button.type = "button";
  button.onclick = () => {
    list.splice(index, 1);
    save();
  };
}

const dollars = cents => (cents / 100).toLocaleString("en-US", {style:"currency", currency:"USD"});

function render() {
  const metrics = get("metrics");
  metrics.replaceChildren();
  const value = data.items.reduce((sum, [, units, price]) => sum + units * price, 0);
  for (const [label, amount] of [
    ["Retail value", dollars(value)],
    ["Low stock · ≤ 5", data.items.filter(row => row[1] <= 5).length],
    ["Customers", data.clients.length]
  ]) {
    const card = add(metrics, "article", "");
    add(card, "small", label);
    add(card, "strong", amount);
  }
  for (const [id, rows] of Object.entries(data)) {
    const target = get(id);
    target.replaceChildren();
    if (!rows.length) add(target, "p", "No records yet.");
    rows.forEach(([name, amount, price], index) => {
      const card = add(target, "article", "");
      add(card, "b", name);
      add(card, "p", id === "items" ? amount + " units × " + dollars(price) : amount);
      removeButton(card, rows, index);
    });
  }
}

function bind(form, rows, read) {
  get(form).onsubmit = event => {
    event.preventDefault();
    const row = read(Object.fromEntries(new FormData(event.target)));
    if (!row[0]) {
      get("status").textContent = "Enter a name.";
      return;
    }
    const index = rows.findIndex(old => old[0].toLowerCase() === row[0].toLowerCase());
    rows[index < 0 ? rows.length : index] = row;
    event.target.reset();
    save();
  };
}

bind("stock", data.items, f => [f.item.trim(), Number(f.units), Math.round(f.price * 100)]);
bind("client", data.clients, f => [f.company.trim(), f.kind]);
render();
