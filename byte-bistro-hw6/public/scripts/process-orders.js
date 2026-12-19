/*
  Name: Mahad Awais
  Date: 10/25/2026
  Class: CS 290 – Web Development
  WebSite URL for HW2 to compare prices : https://web.engr.oregonstate.edu/~awaism/cs290/hw2/
*/

const deliveryFee = 5.00;

// Zinger pizza menu that matched menu.html
// Keep the required DUMMY items and their exact prices for Gradescope. 

const priceMap = {
  "Margherita Pizza": 11.99,
  "Chicken Alfredo Pasta": 12.99,
  "Chicken Parm Pizza": 14.99,
  "Garlic Knots": 5.99,
  "Jarritos": 3.99,
  "Lemonsoda": 2.99,
  "Water": 1.00,
  "Tiramisu": 7.99,
  "Cannoli": 4.99,
  "Gelato": 4.99,
  "Extra Cheese": 1.50,
  "Chili Flakes": 1.00,
  "DUMMY_ENTREE1": 10.00,
  "DUMMY_ENTREE2": 12.00,
  "DUMMY_DRINK": 2.00,
  "DUMMY_DESSERT": 4.00,
  "DUMMY_ADDON1": 1.00,
  "DUMMY_ADDON2": 2.00
};

// Tax rated for the cities I chose and two dummy cities
const taxRates = {
  "New York": 0.08,
  "Phoenix": 0.05,
  "Seattle": 0.10,
  DUMMYCITY1: 0.05,
  DUMMYCITY2: 0.00
};

// Searched all the orders and returns the one with the matching name; return undefined if no match is found
function findOrderByCustomer(orders, name) {
  return orders.find(function(order) {
    return order.customer === name;
  });
}

// Calculate total cost of everything; prints invalid if item not found in prices
function calculateSubtotal(order, prices) {
  let subtotal = 0;

  // Entrees loop
  if (Array.isArray(order.entrees)) {
    order.entrees.forEach(function(item) {
      if (prices[item.name] === undefined) {
        console.log(`Invalid entree: ${item.name}`);
      } else {
        subtotal += prices[item.name] * item.quantity;
      }
    });
  }

  // Drinks loop
  if (Array.isArray(order.drinks)) {
    order.drinks.forEach(function(item) {
      if (prices[item.name] === undefined) {
        console.log(`Invalid drink: ${item.name}`);
      } else {
        subtotal += prices[item.name] * item.quantity;
      }
    });
  }

  // Desserts loop
  if (Array.isArray(order.desserts)) {
    order.desserts.forEach(function(item) {
      if (prices[item.name] === undefined) {
        console.log(`Invalid dessert: ${item.name}`);
      } else {
        subtotal += prices[item.name] * item.quantity;
      }
    });
  }

  // Add-ons loop
  if (Array.isArray(order.addOns)) {
    order.addOns.forEach(function(item) {
      if (prices[item.name] === undefined) {
        console.log(`Invalid add-on: ${item.name}`);
      } else {
        subtotal += prices[item.name] * item.quantity;
      }
    });
  }

  return subtotal;
}

// Returns the total tip
function calculateTip(subtotal, percent) {
  let tip = subtotal * (percent / 100);
  return tip;
}



// Activity 8: begin the receipt. HW 3: finish it after calculateTax is implemented.
// Prints the recipt containing all information
function printReceipt(order, prices, rates = taxRates) {
  const subtotal = calculateSubtotal(order, prices);
  const tip = calculateTip(subtotal, order.tipPercent);
  const tax = calculateTax(subtotal, order.city, rates);
  const deliveryCost = (subtotal > 0 && order.delivery) ? deliveryFee : 0;
  const total = subtotal + tip + tax + deliveryCost;

  let receipt = "";

  receipt += "ZINGER PIZZA RECEIPT - " + order.customer + "\n";
  receipt += "Date: " + order.date + "\n";
  receipt += "City: " + order.city + "\n";
  receipt += "----------------------------------------\n";

  // Skip items that are not in prices
  if (Array.isArray(order.entrees)) {
    order.entrees.forEach(function(item) {
      if (prices[item.name] !== undefined) {
        const cost = prices[item.name] * item.quantity;
        receipt += "Entree: " + item.name + " x" + item.quantity + " - $" + cost.toFixed(2) + "\n";
      }
    });
  }

  if (Array.isArray(order.drinks)) {
    order.drinks.forEach(function(item) {
      if (prices[item.name] !== undefined) {
        const cost = prices[item.name] * item.quantity;
        receipt += "Drink: " + item.name + " x" + item.quantity + " - $" + cost.toFixed(2) + "\n";
      }
    });
  }

  if (Array.isArray(order.desserts)) {
    order.desserts.forEach(function(item) {
      if (prices[item.name] !== undefined) {
        const cost = prices[item.name] * item.quantity;
        receipt += "Dessert: " + item.name + " x" + item.quantity + " - $" + cost.toFixed(2) + "\n";
      }
    });
  }

  // addOns are now objects with name, price, and quantity
  if (Array.isArray(order.addOns)) {
    order.addOns.forEach(function(item) {
      if (prices[item.name] !== undefined) {
        const cost = prices[item.name] * item.quantity;
        receipt += "Add-on: " + item.name + " x" + item.quantity + " - $" + cost.toFixed(2) + "\n";
      }
    });
  }

  receipt += "----------------------------------------\n";
  receipt += "SUBTOTAL: $" + subtotal.toFixed(2) + "\n";
  receipt += "TAX: $" + tax.toFixed(2) + "\n";
  receipt += "TIP: $" + tip.toFixed(2) + "\n";
  // Only show delivery cost if it's greater than 0
  if (deliveryCost > 0) {
    receipt += "DELIVERY: $" + deliveryCost.toFixed(2) + "\n";
  }
  receipt += "TOTAL: $" + total.toFixed(2) + "\n";

  console.log(receipt);
  return receipt;
}


// Makes sure the order contains customer, date, and at least one menu item
function validateOrder(order) {
  // Invalid if missing any of that information
  if (!order.customer || !order.date) {
    return false;
  }
  // Count all items in the order
  let itemCount = 0;
  if (Array.isArray(order.entrees)) {
    itemCount += order.entrees.length;
  }
  if (Array.isArray(order.drinks)) {
    itemCount += order.drinks.length;
  }
  if (Array.isArray(order.desserts)) {
    itemCount += order.desserts.length;
  }
  // Only valid if it above 0 or else there are no items
  return itemCount > 0;
}

// Adds a new order to the list if it's valid
function addOrder(orders, newOrder) {
  if (validateOrder(newOrder)) {
    orders.push(newOrder);
  }
}


// --- HW 3 ONLY ---
// Returns the tax amount based on the subtotal and city
function calculateTax(subtotal, city, rates) {
  // If the city is not found in rates, use 0 as the tax rate
  let taxRate = rates[city] || 0;
  // Tax is based on the subtotal only
  return subtotal * taxRate;
}

// Calculates the total for an order
function calculateTotal(order, prices, rates) {
  // Get the subtotal
  const subtotal = calculateSubtotal(order, prices);
  // Get the tip
  const tip = calculateTip(subtotal, order.tipPercent);
  const tax = calculateTax(subtotal, order.city, rates);
  // Get the delivery cost
  const deliveryCost = (subtotal > 0 && order.delivery) ? deliveryFee : 0;
  // Total is the sum of all four amounts
  return subtotal + tip + tax + deliveryCost;
}


// --- TESTING SECTION (Call Your Functions Below) ---
// Keep testing code commented out before submitting to Gradescope.

/*
const orders = require('./orders.js');
// Find a customer's order and print it
const order = findOrderByCustomer(orders, "Willy");
// HW 3: Uncomment the next line after implementing calculateTax.
// if (order) printReceipt(order, priceMap, taxRates);

// Add a new order
const newOrder = {
  customer: "Test Customer",
  date: "2025-04-23",
  city: "Corvallis",
  delivery: true,
  tipPercent: 12,
  entrees: [{ name: "Byte Burger", quantity: 1 }],
  drinks: [{ name: "Coffee", quantity: 1 }],
  desserts: [{ name: "Byte Brownie", quantity: 1 }],
  addOns: ["extra cheese"]
};
addOrder(orders, newOrder);

// Invalid order (should fail validation)
const badOrder = {
  customer: "Bad Customer",
  date: "2025-04-24",
  city: "Corvallis",
  delivery: false,
  tipPercent: 15,
  entrees: [],
  drinks: [],
  desserts: [],
  addOns: []
};
addOrder(orders, badOrder);

// HW 3: Uncomment after completing the receipt and tax functions.
// orders.forEach(function(order) {
//   printReceipt(order, priceMap, taxRates);
// });
*/