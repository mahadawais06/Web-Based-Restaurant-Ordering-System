// Arrays that store the items selected on this page
let entrees = [];
let beverages = [];
let desserts = [];

// Connect every menu item and its buttons to their event listeners
document.querySelectorAll('.menu-item').forEach(function(item) {
  item.addEventListener('click', handleItemClick);

  item.querySelector('.confirm-btn').addEventListener('click', confirmSelectedItem);
  item.querySelector('.remove-btn').addEventListener('click', removeSelectedItem);

  // Clicking inside the quantity box should not toggle the card
  item.querySelector('.qty-input').addEventListener('click', function(event) {
    event.stopPropagation();
  });
});

// handleItemClick toggles the selection state of a menu item
function handleItemClick(event) {
  const item = event.currentTarget;

  const name = item.dataset.name;
  const price = parseFloat(item.dataset.price);
  const category = item.dataset.category;

  console.log(`Clicked: ${name} | Price: ${price} | Category: ${category}`);

  const qtyInput = item.querySelector('.qty-input');
  const confirmBtn = item.querySelector('.confirm-btn');
  const removeBtn = item.querySelector('.remove-btn');

  // Clicking a selected card hides its controls, clicking an unselected card shows them
  if (item.classList.contains('selected')) {
    qtyInput.style.display = 'none';
    confirmBtn.style.display = 'none';
    removeBtn.style.display = 'none';
    item.classList.remove('selected');
  } else {
    if (qtyInput.value === '') {
      qtyInput.value = 1;
    }
    qtyInput.style.display = 'inline-block';
    confirmBtn.style.display = 'inline-block';
    removeBtn.style.display = 'inline-block';
    item.classList.add('selected');
    qtyInput.focus();
  }
}

// confirmSelectedItem does a quantity check and updates the selected item
function confirmSelectedItem(event) {
  event.stopPropagation();

  const item = event.target.closest('.menu-item');

  const name = item.dataset.name;
  const price = parseFloat(item.dataset.price);
  const category = item.dataset.category;

  const qtyInput = item.querySelector('.qty-input');
  const quantity = parseInt(qtyInput.value);

  // Validate quantity: stop if it is not a number or is less than 1
  if (isNaN(quantity) || quantity < 1) {
    console.log(`Invalid quantity for ${name}`);
    return;
  }

  const selectedItem = {
    name: name,
    price: price,
    quantity: quantity
  };

  updateSelectedArray(category, selectedItem);
  updateLiveOrder();

  console.log(`Confirmed: ${name} | ${category} | $${price} x ${quantity}`);
}

// updateSelectedArray add a new item or it will update an existing item's quantity
function updateSelectedArray(category, selectedItem) {

  if (category === "entree") {

    // Check whether this entrée is already in the entrees array
    const existingItem = entrees.find(function(item) {
      return item.name === selectedItem.name;
    });

    if (existingItem) {
      // If it already exists, update the quantity
      existingItem.quantity = selectedItem.quantity;
    } else {
      // If it does not exist yet, add it to the array
      entrees.push(selectedItem);
    }

  } else if (category === "beverage") {

    const existingItem = beverages.find(function(item) {
      return item.name === selectedItem.name;
    });

    if (existingItem) {
      existingItem.quantity = selectedItem.quantity;
    } else {
      beverages.push(selectedItem);
    }

  } else if (category === "dessert") {

    const existingItem = desserts.find(function(item) {
      return item.name === selectedItem.name;
    });

    if (existingItem) {
      existingItem.quantity = selectedItem.quantity;
    } else {
      desserts.push(selectedItem);
    }

  }
}

// updateLiveOrder refreshes the sidebar lists
function updateLiveOrder() {
  updateList("entree-list", entrees);
  updateList("beverage-list", beverages);
  updateList("dessert-list", desserts);
}

// updateList does the actual updating of a single sidebar list
function updateList(listId, items) {
  const list = document.getElementById(listId);
  list.innerHTML = "";

  items.forEach(function(item) {
    const li = document.createElement("li");
    li.textContent = `${item.name} x ${item.quantity}`;
    list.appendChild(li);
  });
}

// removeSelectedItem removes the selected item from the order and resets the input fields
function removeSelectedItem(event) {
  event.stopPropagation();

  const item = event.target.closest('.menu-item');

  const name = item.dataset.name;
  const category = item.dataset.category;

  removeFromSelectedArray(category, name);

  const qtyInput = item.querySelector('.qty-input');
  const confirmBtn = item.querySelector('.confirm-btn');
  const removeBtn = item.querySelector('.remove-btn');

  qtyInput.value = "";
  qtyInput.style.display = "none";
  confirmBtn.style.display = "none";
  removeBtn.style.display = "none";

  item.classList.remove("selected");

  updateLiveOrder();

  console.log(`Removed item: ${name}`);
}

// removeFromSelectedArray filters the items from the correct array
function removeFromSelectedArray(category, name) {

  if (category === "entree") {

    // Remove the item from the entrees array
    entrees = entrees.filter(function(item) {
      return item.name !== name;
    });

  } else if (category === "beverage") {

    beverages = beverages.filter(function(item) {
      return item.name !== name;
    });

  } else if (category === "dessert") {

    desserts = desserts.filter(function(item) {
      return item.name !== name;
    });

  }
}

// getTodayDateString returns the current date as a string in YYYY-MM-DD format
function getTodayDateString() {
  const today = new Date();
  return today.toISOString().split("T")[0];
}

// getSelectedAddOns returns an array of selected add-ons 
function getSelectedAddOns() {
  const addOnsList = document.querySelectorAll('input[name="addOns"]:checked');
  const addOns = [];

  addOnsList.forEach(function(item) {
    addOns.push({
      name: item.value,
      price: parseFloat(item.dataset.price),
      quantity: 1
    });
  });

  return addOns;
}

// buildOrderObject constructs the order object from the current selections
function buildOrderObject() {
  const selectedCity = document.querySelector('input[name="city"]:checked');
  const selectedDiningMethod = document.querySelector('input[name="diningMethod"]:checked');

  const diningMethod = selectedDiningMethod ? selectedDiningMethod.value : "pickup";

  const order = {
    customer: document.getElementById("customerName").value,
    phone: document.getElementById("phone").value,
    date: getTodayDateString(),
    city: selectedCity ? selectedCity.value : "New York",
    // delivery is true only when the dining method is delivery
    delivery: diningMethod === "delivery",
    diningMethod: diningMethod,
    tipPercent: parseFloat(document.getElementById("tipPercent").value),

    entrees: entrees,
    drinks: beverages,
    desserts: desserts,

    addOns: getSelectedAddOns()
  };

  return order;
}

// previewReceipt builds the order, gets the receipt string, and shows it on the page
function previewReceipt() {
  const order = buildOrderObject();

  const receipt = printReceipt(order, priceMap);

  document.getElementById("receiptOutput").textContent = receipt;
}

// Preview button: show the receipt on the page only (does not submit the form)
document.getElementById("previewBtn").addEventListener("click", previewReceipt);

// Submit: fill both hidden inputs with the newest order data before the form is sent
document.getElementById("order-form").addEventListener("submit", function () {
  const order = buildOrderObject();

  // Fill hidden inputs
  document.getElementById("orderJson").value = JSON.stringify(order);
  document.getElementById("taxRate").value = taxRates[order.city];
});