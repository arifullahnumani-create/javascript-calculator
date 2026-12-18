const display = document.getElementById("display");
const formula = document.getElementById("formula");

let expression = "";
let justCalculated = false;

function formatNumber(value) {
  if (!Number.isFinite(value)) return "Error";

  const rounded = Math.round((value + Number.EPSILON) * 1000000000000) / 1000000000000;
  const text = String(rounded);
  return text.length > 12 ? rounded.toPrecision(10) : text;
}

function updateDisplay(value) {
  display.textContent = value;
  formula.textContent = expression
    .replaceAll("*", "×")
    .replaceAll("/", "÷")
    .replaceAll("-", "−");
}

function inputNumber(number) {
  if (justCalculated) {
    expression = "";
    justCalculated = false;
  }

  if (display.textContent === "0" && number !== "0") {
    expression = expression === "" ? number : expression + number;
  } else if (display.textContent === "0" && number === "0" && expression === "") {
    expression = "0";
  } else {
    expression += number;
  }

  const currentNumber = expression.split(/[+\-*÷/]/).pop();
  updateDisplay(currentNumber || "0");
}

function inputDecimal() {
  if (justCalculated) {
    expression = "";
    justCalculated = false;
  }

  const currentNumber = expression.split(/[+\-*\/]/).pop();
  if (currentNumber.includes(".")) return;

  expression = expression === "" || /[+\-*\/]$/.test(expression)
    ? expression + "0."
    : expression + ".";
  updateDisplay(expression.split(/[+\-*\/]/).pop());
}

function inputOperation(operation) {
  justCalculated = false;

  if (expression === "" && operation === "-") {
    expression = "-";
    updateDisplay("-");
    return;
  }

  if (expression === "") return;

  if(/[\+\-*\/]$/.test(expression)) {
    if (operation === "-" && !expression.endsWith("-")) {
      expression += "-";
    } else {
      expression = expression.replace(/[\+\-*\/]+$/, "") + operation;
    }
  } else {
    expression += operation;
  }

  updateDisplay(expression === "-" ? "-" : "0");
}

function calculate() {
  if (expression === "" || /[\+\-*\/]$/.test(expression)) return;

  try {
    if (!/^[0-9+\-*/.()]+$/.test(expression)) return;
    const result = Function(`"use strict"; return (${expression})`)();
    const formatted = formatNumber(result);
    formula.textContent = expression
      .replaceAll("*", "×")
      .replaceAll("/", "÷")
      .replaceAll("-", "−") + " =";
    display.textContent = formatted;
    expression = formatted === "Error" ? "" : formatted;
    justCalculated = true;
  } catch {
    display.textContent = "Error";
    expression = "";
  }
}

function clearCalculator() {
  expression = "";
  justCalculated = false;
  updateDisplay("0");
}

document.querySelectorAll("[data-number]").forEach((button) => {
  button.addEventListener("click", () => inputNumber(button.dataset.number));
});

document.querySelectorAll("[data-operation]").forEach((button) => {
  button.addEventListener("click", () => inputOperation(button.dataset.operation));
});

document.getElementById("decimal").addEventListener("click", inputDecimal);
document.getElementById("equals").addEventListener("click", calculate);
document.getElementById("clear").addEventListener("click", clearCalculator);

document.addEventListener("keydown", (event) => {
  if (/^[0-9]$/.test(event.key)) {
    inputNumber(event.key);
  } else if (["+", "-", "*", "/"].includes(event.key)) {
    inputOperation(event.key);
  } else if (event.key === ".") {
    inputDecimal();
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    calculate();
  } else if (event.key === "Escape" || event.key === "Backspace") {
    if (event.key === "Escape") {
      clearCalculator();
    } else {
      expression = expression.slice(0, -1);
      updateDisplay(expression === "" ? "0" : expression.split(/[+\-*\/]/).pop());
    }
  }
});
