// ---- Grab elements from the page ----
const screen = document.getElementById("screen");
const history = document.getElementById("history");
const keys = document.querySelector(".keys");

// ---- Calculator state ----
let currentValue = "0";   // what is shown on screen
let previousValue = null; // first number, saved when an operator is pressed
let operator = null;      // + - * / %
let justCalculated = false;

const symbols = { "+": "+", "-": "−", "*": "×", "/": "÷", "%": "%" };

function updateScreen() {
  screen.textContent = currentValue;
  if (operator !== null && previousValue !== null) {
    history.textContent = previousValue + " " + symbols[operator];
  } else {
    history.textContent = "";
  }
}

function inputNumber(num) {
  if (justCalculated) {
    currentValue = num;
    justCalculated = false;
  } else if (currentValue === "0") {
    currentValue = num;
  } else {
    currentValue += num;
  }
}

function inputDecimal() {
  if (justCalculated) {
    currentValue = "0.";
    justCalculated = false;
  } else if (!currentValue.includes(".")) {
    currentValue += ".";
  }
}

function calculate(a, b, op) {
  a = parseFloat(a);
  b = parseFloat(b);

  if (op === "+") {
    return a + b;
  } else if (op === "-") {
    return a - b;
  } else if (op === "*") {
    return a * b;
  } else if (op === "/") {
    if (b === 0) {
      return "Cannot divide by 0";
    }
    return a / b;
  } else if (op === "%") {
    return a % b;
  }
  return b;
}

function chooseOperator(nextOperator) {
  if (currentValue === "Cannot divide by 0") {
    return;
  }

  // If an operation is already waiting, finish it first (e.g. 2 + 3 + ...)
  if (operator !== null && !justCalculated) {
    const result = calculate(previousValue, currentValue, operator);
    if (typeof result === "string") {
      showError(result);
      return;
    }
    currentValue = String(roundResult(result));
  }

  previousValue = currentValue;
  operator = nextOperator;
  justCalculated = true; // next number typed starts fresh
}

function equals() {
  if (operator === null || previousValue === null) {
    return;
  }
  const result = calculate(previousValue, currentValue, operator);
  if (typeof result === "string") {
    showError(result);
    return;
  }
  history.textContent = previousValue + " " + symbols[operator] + " " + currentValue + " =";
  currentValue = String(roundResult(result));
  previousValue = null;
  operator = null;
  justCalculated = true;
  screen.textContent = currentValue;
}

// Avoids results like 0.1 + 0.2 = 0.30000000000000004
function roundResult(number) {
  return parseFloat(number.toFixed(10));
}

function showError(message) {
  currentValue = message;
  previousValue = null;
  operator = null;
  justCalculated = true;
  updateScreen();
}

function clearAll() {
  currentValue = "0";
  previousValue = null;
  operator = null;
  justCalculated = false;
}

function deleteLast() {
  if (justCalculated || currentValue === "Cannot divide by 0") {
    return;
  }
  currentValue = currentValue.length > 1 ? currentValue.slice(0, -1) : "0";
}

// ---- One click listener for every button ----
keys.addEventListener("click", function (event) {
  const button = event.target.closest("button");
  if (!button) return;

  // Reset after an error message
  if (currentValue === "Cannot divide by 0" && !button.dataset.action) {
    clearAll();
  }

  if (button.dataset.number !== undefined) {
    inputNumber(button.dataset.number);
  } else if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
  } else if (button.dataset.action === "decimal") {
    inputDecimal();
  } else if (button.dataset.action === "equals") {
    equals();
    return;
  } else if (button.dataset.action === "clear") {
    clearAll();
  } else if (button.dataset.action === "delete") {
    deleteLast();
  }
  updateScreen();
});

// ---- Keyboard support ----
document.addEventListener("keydown", function (event) {
  const key = event.key;
  if (key >= "0" && key <= "9") {
    document.querySelector('[data-number="' + key + '"]').click();
  } else if ("+-*/%".includes(key)) {
    document.querySelector('[data-operator="' + key + '"]').click();
  } else if (key === ".") {
    document.querySelector('[data-action="decimal"]').click();
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    document.querySelector('[data-action="equals"]').click();
  } else if (key === "Backspace") {
    document.querySelector('[data-action="delete"]').click();
  } else if (key === "Escape") {
    document.querySelector('[data-action="clear"]').click();
  }
});

updateScreen();