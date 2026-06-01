const categories = [
  { id: "all", label: "Alle" },
  { id: "produce", label: "Frugt og grønt" },
  { id: "bakery", label: "Brød" },
  { id: "dairy", label: "Mejeri" },
  { id: "meat", label: "Kød og fisk" },
  { id: "pantry", label: "Kolonial" },
  { id: "frozen", label: "Frost" },
  { id: "home", label: "Husholdning" },
];

const stores = {
  rema: {
    name: "REMA 1000 Hillerød",
    hint: "God til hverdag og hurtig tur",
    order: ["produce", "bakery", "dairy", "meat", "frozen", "pantry", "home"],
  },
  netto: {
    name: "Netto Hillerød",
    hint: "Kort og discount-venlig rute",
    order: ["produce", "bakery", "dairy", "pantry", "frozen", "meat", "home"],
  },
  foetex: {
    name: "føtex Hillerød",
    hint: "Større udvalg og nem weekendhandel",
    order: ["produce", "bakery", "meat", "dairy", "pantry", "frozen", "home"],
  },
  lidl: {
    name: "Lidl Hillerød",
    hint: "Basisvarer, grønt og spotvarer",
    order: ["produce", "bakery", "dairy", "meat", "pantry", "frozen", "home"],
  },
  meny: {
    name: "MENY Hillerød",
    hint: "Godt til specialvarer og delikatesse",
    order: ["produce", "bakery", "meat", "dairy", "pantry", "frozen", "home"],
  },
  superbrugsen: {
    name: "SuperBrugsen Hillerød",
    hint: "Bred hverdagskurv med lokale favoritter",
    order: ["produce", "bakery", "dairy", "meat", "pantry", "frozen", "home"],
  },
};

const items = [
  ["bananer", "Bananer", "produce"],
  ["aebler", "Æbler", "produce"],
  ["gulerodder", "Gulerødder", "produce"],
  ["kartofler", "Kartofler", "produce"],
  ["tomater", "Tomater", "produce"],
  ["agurk", "Agurk", "produce"],
  ["salat", "Salat", "produce"],
  ["loeg", "Løg", "produce"],
  ["rugbroed", "Rugbrød", "bakery"],
  ["franskbroed", "Franskbrød", "bakery"],
  ["boller", "Boller", "bakery"],
  ["knækbroed", "Knækbrød", "bakery"],
  ["maelk", "Mælk", "dairy"],
  ["yoghurt", "Yoghurt", "dairy"],
  ["smor", "Smør", "dairy"],
  ["ost", "Ost", "dairy"],
  ["aeg", "Æg", "dairy"],
  ["kylling", "Kylling", "meat"],
  ["hakket-okse", "Hakket oksekød", "meat"],
  ["laks", "Laks", "meat"],
  ["paalaeg", "Pålæg", "meat"],
  ["ris", "Ris", "pantry"],
  ["pasta", "Pasta", "pantry"],
  ["havregryn", "Havregryn", "pantry"],
  ["kaffe", "Kaffe", "pantry"],
  ["mel", "Mel", "pantry"],
  ["olie", "Olie", "pantry"],
  ["tacos", "Tacos", "pantry"],
  ["frosne-groentsager", "Frosne grøntsager", "frozen"],
  ["pizza", "Pizza", "frozen"],
  ["is", "Is", "frozen"],
  ["toiletpapir", "Toiletpapir", "home"],
  ["opvaskemiddel", "Opvaskemiddel", "home"],
  ["vaskemiddel", "Vaskemiddel", "home"],
].map(([id, name, category]) => ({ id, name, category }));

const state = loadState();
let activeCategory = "all";

const itemById = new Map(items.map((item) => [item.id, item]));
const categoryById = new Map(categories.map((category) => [category.id, category]));

const storeSelect = document.querySelector("#storeSelect");
const searchInput = document.querySelector("#searchInput");
const categoryTabs = document.querySelector("#categoryTabs");
const itemGrid = document.querySelector("#itemGrid");
const shoppingList = document.querySelector("#shoppingList");
const itemCount = document.querySelector("#itemCount");
const storeHint = document.querySelector("#storeHint");
const customForm = document.querySelector("#customForm");
const customItem = document.querySelector("#customItem");
const customCategory = document.querySelector("#customCategory");

storeSelect.value = state.store;

categories
  .filter((category) => category.id !== "all")
  .forEach((category) => {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.label;
    customCategory.append(option);
  });

function loadState() {
  const fallback = { store: "rema", selected: {} };
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem("shopping-app-hilleroed") || "{}") };
  } catch {
    return fallback;
  }
}

function saveState() {
  localStorage.setItem("shopping-app-hilleroed", JSON.stringify(state));
}

function selectedEntries() {
  return Object.entries(state.selected)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => ({ item: itemById.get(id) || state.custom?.[id], qty }))
    .filter((entry) => entry.item);
}

function renderTabs() {
  categoryTabs.innerHTML = "";
  categories.forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `tab${activeCategory === category.id ? " active" : ""}`;
    button.textContent = category.label;
    button.addEventListener("click", () => {
      activeCategory = category.id;
      render();
    });
    categoryTabs.append(button);
  });
}

function renderItems() {
  const query = searchInput.value.trim().toLowerCase();
  const allItems = [...items, ...Object.values(state.custom || {})];
  const visible = allItems.filter((item) => {
    const categoryMatch = activeCategory === "all" || item.category === activeCategory;
    const queryMatch = !query || item.name.toLowerCase().includes(query);
    return categoryMatch && queryMatch;
  });

  itemGrid.innerHTML = "";
  if (!visible.length) {
    const empty = document.createElement("p");
    empty.className = "empty-note";
    empty.textContent = "Ingen varer matcher søgningen.";
    itemGrid.append(empty);
    return;
  }

  visible.forEach((item) => {
    const template = document.querySelector("#itemTemplate").content.cloneNode(true);
    const card = template.querySelector(".item-card");
    const main = template.querySelector(".item-main");
    const value = template.querySelector(".qty-value");
    const minus = template.querySelector(".qty-minus");
    const plus = template.querySelector(".qty-plus");
    const qty = state.selected[item.id] || 0;

    card.classList.toggle("selected", qty > 0);
    main.innerHTML = `${item.name}<small>${categoryById.get(item.category)?.label || "Andet"}</small>`;
    value.textContent = qty;
    main.addEventListener("click", () => setQty(item.id, qty > 0 ? 0 : 1));
    minus.addEventListener("click", () => setQty(item.id, Math.max(0, qty - 1)));
    plus.addEventListener("click", () => setQty(item.id, qty + 1));
    itemGrid.append(template);
  });
}

function renderList() {
  const store = stores[state.store] || stores.rema;
  const entries = selectedEntries();
  const total = entries.reduce((sum, entry) => sum + entry.qty, 0);
  itemCount.textContent = `${total} ${total === 1 ? "vare" : "varer"}`;
  storeHint.textContent = `${store.name} · ${store.hint}`;

  if (!entries.length) {
    shoppingList.className = "shopping-list empty";
    shoppingList.innerHTML = "<p>Vælg varer fra listen, eller tilføj dine egne.</p>";
    return;
  }

  shoppingList.className = "shopping-list";
  shoppingList.innerHTML = "";
  store.order.forEach((categoryId) => {
    const group = entries.filter(({ item }) => item.category === categoryId);
    if (!group.length) return;

    const title = document.createElement("h3");
    title.textContent = categoryById.get(categoryId)?.label || "Andet";
    shoppingList.append(title);

    const list = document.createElement("ul");
    group
      .sort((a, b) => a.item.name.localeCompare(b.item.name, "da"))
      .forEach(({ item, qty }) => {
        const row = document.createElement("li");
        row.innerHTML = `<span>${item.name}${qty > 1 ? ` x ${qty}` : ""}</span>`;
        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "Fjern";
        remove.addEventListener("click", () => setQty(item.id, 0));
        row.append(remove);
        list.append(row);
      });
    shoppingList.append(list);
  });
}

function setQty(id, qty) {
  state.selected[id] = qty;
  if (qty === 0) delete state.selected[id];
  saveState();
  render();
}

function render() {
  renderTabs();
  renderItems();
  renderList();
}

function listAsText() {
  const store = stores[state.store] || stores.rema;
  const lines = [`Indkøbsseddel - ${store.name}`];
  store.order.forEach((categoryId) => {
    const group = selectedEntries()
      .filter(({ item }) => item.category === categoryId)
      .sort((a, b) => a.item.name.localeCompare(b.item.name, "da"));
    if (!group.length) return;
    lines.push("", categoryById.get(categoryId).label);
    group.forEach(({ item, qty }) => lines.push(`- ${item.name}${qty > 1 ? ` x ${qty}` : ""}`));
  });
  return lines.join("\n");
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.append(toast);
  setTimeout(() => toast.remove(), 2200);
}

storeSelect.addEventListener("change", () => {
  state.store = storeSelect.value;
  saveState();
  renderList();
});

searchInput.addEventListener("input", renderItems);

customForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = customItem.value.trim();
  if (!name) return;
  const id = `custom-${name.toLowerCase().replaceAll(" ", "-")}-${Date.now()}`;
  state.custom = state.custom || {};
  state.custom[id] = { id, name, category: customCategory.value };
  state.selected[id] = 1;
  customItem.value = "";
  saveState();
  render();
});

document.querySelector("#copyButton").addEventListener("click", async () => {
  if (!selectedEntries().length) return showToast("Listen er tom");
  try {
    await navigator.clipboard.writeText(listAsText());
    showToast("Indkøbssedlen er kopieret");
  } catch {
    showToast("Clipboard er blokeret her. Brug print eller markér teksten.");
  }
});

document.querySelector("#printButton").addEventListener("click", () => window.print());

document.querySelector("#clearButton").addEventListener("click", () => {
  state.selected = {};
  saveState();
  render();
});

render();
