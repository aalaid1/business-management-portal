"use strict";
const get = id => document.getElementById(id);

function add(parent, tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}

function download(name, text) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], {type:"application/json"}));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function valid(value) {
  if (!value || Object.keys(value).some(k => !Object.hasOwn(initial,k))) return false;
  const label = s => typeof s === "string" && s.trim() && s.length <= 80;
  const number = (n,min,max) => Number.isInteger(n) && n >= min && n <= max;
  const rows = (list,width,check) => Array.isArray(list) && list.length <= 2000 &&
    list.every(row => Array.isArray(row) && row.length === width && check(row));
  return rows(value.items,3, ([name,n,price]) => label(name) && number(n,0,99999) && number(price,1,999900)) &&
    rows(value.clients,2, ([name,kind]) => label(name) && ["Wholesale","Retail"].includes(kind));
}

get("backup").onclick = () => download("backup.json", JSON.stringify(data));
get("restore").onchange = async event => {
  try {
    const file = event.target.files[0];
    if (!file || file.size > 1000000) throw Error();
    const next = JSON.parse(await file.text());
    if (!valid(next)) throw Error();
    if (confirm("Replace local records with this backup?")) {
      for (const key of Object.keys(initial)) data[key].splice(0,data[key].length,...next[key]);
      save();
    }
  } catch {
    get("status").textContent = "Invalid backup. Choose a matching JSON file under 1 MB.";
  }
  event.target.value = "";
};

const initial = {
  items: [["Desk lamp", 12, 3200], ["Oak tray", 3, 1850], ["Wall clock", 8, 2400]],
  clients: [["Willow Studio", "Wholesale"]]
};
const key = document.title + ":1";
let data = initial;
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (valid(saved)) data = saved;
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
  const label = parent.textContent;
  const button = add(parent, "button", "Remove");
  button.setAttribute("aria-label", "Remove " + label);
  button.type = "button";
  button.onclick = () => {
    list.splice(index, 1);
    save();
  };
}

const dollars = cents => (cents / 100).toLocaleString("en-US", {style:"currency", currency:"USD"});

get("search").oninput = get("level").onchange = render;

function render() {
  const search = get("search").value.trim().toLowerCase();
  const table = get("chart");
  table.replaceChildren();
  const headings = table.insertRow();
  for (const name of ["Item","Units","Value","Share"]) add(headings,"th",name);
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
      if (!name.toLowerCase().includes(search)) return;
      if (id === "items") {
        if (get("level").selectedIndex && amount > 5) return;
        const row = table.insertRow();
        for (const field of [name, amount, dollars(price*amount)]) add(row,"td",field);
        const bar = add(add(row,"td",""),"progress","");
        bar.max = value || 1;
        bar.value = price*amount;
        bar.setAttribute("aria-label", name + " share of total valuation");
      }
      const card = add(target, "article", "");
      add(card, "b", name);
      add(card, "p", id === "items" ? amount + " units × " + dollars(price) : amount);
      removeButton(card, rows, index);
    });
    if (!target.childElementCount) add(target,'p','No matching records.');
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
    if (index < 0 && rows.length >= 2000) {
      get("status").textContent = "Remove a record first. Each list supports 2,000 entries.";
      return;
    }
    rows[index < 0 ? rows.length : index] = row;
    event.target.reset();
    save();
  };
}

bind("stock", data.items, f => [f.item.trim(), Number(f.units), Math.round(f.price * 100)]);
bind("client", data.clients, f => [f.company.trim(), f.kind]);
render();
