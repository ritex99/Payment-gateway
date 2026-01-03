/* =====================================================
   GLOBAL STATE
===================================================== */
let selectedMethod = "NETBANKING";
let selectedBank = null;
let txId = null;

/* =====================================================
   DOM HELPERS
===================================================== */
function qs(id) {
  return document.getElementById(id);
}

/* =====================================================
   INPUT HELPERS
===================================================== */
function getAmount() {
  const el = qs("amount");
  if (!el) return null;
  const v = Number(el.value);
  return Number.isFinite(v) && v > 0 ? Math.floor(v) : null;
}

function getPhone() {
  const codeEl = qs("countryCode");
  const phoneEl = qs("phone");
  if (!codeEl || !phoneEl) return null;

  const code = codeEl.value || "+91";
  const raw = phoneEl.value.replace(/\D/g, "");
  return raw.length >= 6 ? code + raw : null;
}

/* =====================================================
   SCREEN NAVIGATION
===================================================== */
function goTo(screenNo) {
  document.querySelectorAll(".screen").forEach(s => {
    s.classList.remove("active");
  });
  const el = qs("screen-" + screenNo);
  if (el) el.classList.add("active");
}

function goBackToAmount() {
  goTo(1);
}

/* =====================================================
   STEP 1: PROCEED TO PAY (FIXED & GUARANTEED)
===================================================== */
function proceedToMethods() {
  const amount = getAmount();
  const phone = getPhone();
  const err = qs("screen1Error");

  // reset error
  err.innerText = "";
  err.style.display = "none";

  if (!amount) {
    err.innerText = "Please enter a valid amount";
    err.style.display = "block";
    return;
  }

  if (!phone) {
    err.innerText = "Please enter a valid mobile number";
    err.style.display = "block";
    return;
  }

  // persist globally
  document.body.dataset.amount = amount;
  document.body.dataset.phone = phone;

  // update UI
  const amtDisplay = qs("bottomAmountDisplay");
  if (amtDisplay) amtDisplay.innerText = amount;

  const bankAmt = qs("bankAmountDisplay");
  if (bankAmt) bankAmt.innerText = amount;

  // move to payment methods
  goTo(2);
}

/* =====================================================
   METHOD SELECTION
===================================================== */
function selectMethod(method) {
  selectedMethod = method;

  document.querySelectorAll(".method-card").forEach(card => {
    card.classList.toggle("active", card.dataset.method === method);
  });
}

/* =====================================================
   CREATE TRANSACTION (BACKEND)
===================================================== */
async function createTransaction(detail = "") {
  const amount = Number(document.body.dataset.amount);
  const phone = document.body.dataset.phone;

  if (!amount || !phone) return null;

  const res = await fetch("/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: amount,
      method: selectedMethod,
      detail: detail,
      phone: phone
    })
  });

  if (!res.ok) return null;

  const data = await res.json();
  txId = data.txId;
  return txId;
}

/* =====================================================
   PAY NOW HANDLER
===================================================== */
async function startPayment() {

  // safety check
  if (!document.body.dataset.amount || !document.body.dataset.phone) {
    goTo(1);
    return;
  }

  // CARD FLOW
  if (selectedMethod === "CARD") {
    const id = await createTransaction();
    if (id) {
      window.location.href =
        `card.html?txId=${encodeURIComponent(id)}&amount=${document.body.dataset.amount}`;
    }
    return;
  }

  // UPI FLOW
  if (selectedMethod === "UPI") {
    const id = await createTransaction();
    if (id) {
      window.location.href =
        `upi.html?txId=${encodeURIComponent(id)}&amount=${document.body.dataset.amount}`;
    }
    return;
  }

  // NETBANKING FLOW
  if (selectedMethod === "NETBANKING") {
    const id = await createTransaction();
    if (id) {
      goTo(3); // bank selection screen
    }
    return;
  }

  // WALLET / EMI / PAYLATER (INSTANT)
  const id = await createTransaction();
  if (id) {
    processInstantPayment();
  }
}

/* =====================================================
   BANK SELECTION
===================================================== */
function chooseBank(el, bank) {
  selectedBank = bank;
  document.querySelectorAll(".bank").forEach(b => b.classList.remove("selected"));
  el.classList.add("selected");
}

async function goToBank() {
  if (!selectedBank) {
    alert("Please select a bank");
    return;
  }

  const id = await createTransaction(selectedBank);
  if (id) {
    window.location.href =
      `bank.html?txId=${encodeURIComponent(id)}&bank=${encodeURIComponent(selectedBank)}`;
  }
}

/* =====================================================
   INSTANT PAYMENT PROCESS
===================================================== */
async function processInstantPayment() {
  if (!txId) return;

  try {
    const res = await fetch(`/api/process/${encodeURIComponent(txId)}`, {
      method: "POST"
    });

    const data = await res.json();
    window.location.href =
      data.status === "SUCCESS" ? "success.html" : "failure.html";

  } catch (e) {
    window.location.href = "failure.html";
  }
}

/* =====================================================
   INITIALISE EVENT BINDINGS (CRITICAL)
===================================================== */
document.addEventListener("DOMContentLoaded", () => {

  // Proceed button (THIS FIXES YOUR ISSUE)
  const proceedBtn = qs("proceedBtn");
  if (proceedBtn) {
    proceedBtn.addEventListener("click", proceedToMethods);
  }

  // Back button
  const backBtn = qs("backBtn");
  if (backBtn) {
    backBtn.addEventListener("click", goBackToAmount);
  }

  // Method cards
  document.querySelectorAll(".method-card").forEach(card => {
    if (!card.dataset.method) return;
    card.addEventListener("click", () =>
      selectMethod(card.dataset.method)
    );
  });

  // Pay Now button
  const payBtn = qs("payNowBtn");
  if (payBtn) {
    payBtn.addEventListener("click", startPayment);
  }
});
