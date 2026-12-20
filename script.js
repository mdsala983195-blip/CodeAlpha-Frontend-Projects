const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const buttons = document.querySelectorAll(".btn");

let currentExpression = "";

function formatForDisplay(expr) {
  return expr
    .replace(/\*/g, "×")
    .replace(/\//g, "÷")
    .replace(/-/g, "−");
}

function safeEvaluate(expr) {
  if (!expr) return "0";

  let cleaned = expr.replace(/[+\-*/%]+$/, "");
  if (!cleaned) return "0";

  cleaned = cleaned.replace(/(\d+(\.\d+)?)%/g, "($1/100)");

  if (!/^[0-9+\-*/().\s]+$/.test(cleaned)) {
    return "Error";
  }

  try {
    const value = Function(`"use strict"; return (${cleaned})`)();
    if (!Number.isFinite(value)) return "Cannot divide by 0";
    return String(Math.round((value + Number.EPSILON) * 1e10) / 1e10);
  } catch {
    return "Error";
  }
}

function updateDisplay() {
  expressionEl.textContent = currentExpression ? formatForDisplay(currentExpression) : "0";
  const preview = safeEvaluate(currentExpression);
  resultEl.textContent = preview === "Error" ? "..." : preview;
}

function appendValue(value) {
  const operators = ["+", "-", "*", "/", "%"];
  const lastChar = currentExpression.slice(-1);

  if (!currentExpression && ["*", "/", "%"].includes(value)) return;

  if (operators.includes(value) && operators.includes(lastChar)) {
    currentExpression = currentExpression.slice(0, -1) + value;
    updateDisplay();
    return;
  }

  if (value === ".") {
    const segments = currentExpression.split(/[+\-*/%]/);
    if (segments[segments.length - 1].includes(".")) return;
    if (!segments[segments.length - 1]) currentExpression += "0";
  }

  currentExpression += value;
  updateDisplay();
}

function handleClear() {
  currentExpression = "";
  updateDisplay();
}

function handleDelete() {
  currentExpression = currentExpression.slice(0, -1);
  updateDisplay();
}

function handleEquals() {
  const finalResult = safeEvaluate(currentExpression);
  if (finalResult === "Error" || finalResult === "Cannot divide by 0") {
    resultEl.textContent = finalResult;
    return;
  }
  expressionEl.textContent = formatForDisplay(currentExpression) + " =";
  resultEl.textContent = finalResult;
  currentExpression = finalResult;
}

buttons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const { action, value } = btn.dataset;
    if (action === "clear") handleClear();
    else if (action === "delete") handleDelete();
    else if (action === "equals") handleEquals();
    else if (value) appendValue(value);
  });
});

document.addEventListener("keydown", (e) => {
  if ((e.key >= "0" && e.key <= "9") || ["+", "-", "*", "/", "%", "."].includes(e.key)) {
    appendValue(e.key);
  } else if (e.key === "Enter" || e.key === "=") {
    e.preventDefault();
    handleEquals();
  } else if (e.key === "Backspace") {
    handleDelete();
  } else if (e.key === "Escape") {
    handleClear();
  }
});
