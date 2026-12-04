/* Sort It Out card deck (shared by Solo practice and Competition mode).
   Round 1 cards: which section? (o = Operating, i = Investing, f = Financing, n = Non-cash)
   Round 2 cards: indirect method, adjust net income how? (add / sub) */
window.SORT_CARDS = (function () {
  const R1 = [
    ["o1", "Collected cash from customers", "o", "Selling your product is day-to-day business."],
    ["o2", "Paid employee wages", "o", "Paying workers is part of running the business."],
    ["o3", "Paid suppliers for inventory", "o", "Buying what you sell is part of running the business."],
    ["o4", "Paid income taxes", "o", "Taxes are an operating cash outflow."],
    ["o5", "Paid interest on a bank loan", "o", "Trap! Interest paid is OPERATING under U.S. rules. Only repaying the loan principal is financing."],
    ["o6", "Received a cash dividend on stock the company owns in another company", "o", "Trap! Dividends RECEIVED are operating. Dividends PAID are financing."],
    ["o7", "Received interest on a note receivable", "o", "Interest received is operating."],
    ["o8", "Paid this month's rent on the store", "o", "Rent is an everyday cost of running the business."],
    ["o9", "Paid the electric bill", "o", "Utilities are an everyday cost of running the business."],
    ["o10", "Received cash in advance from a customer for next month's order", "o", "Cash from customers is operating, even when they pay early."],
    ["i1", "Bought new equipment for cash", "i", "Buying a long-term asset is investing."],
    ["i2", "Sold an old delivery truck for cash", "i", "Selling a long-term asset is investing."],
    ["i3", "Bought shares of another company's stock as an investment", "i", "Buying an investment is investing."],
    ["i4", "Loaned $10,000 to another company", "i", "Making a loan to someone else is investing."],
    ["i5", "Collected the principal on a loan made to another company", "i", "Collecting loan principal is investing. The interest on it would be operating."],
    ["i6", "Bought land to build a new warehouse", "i", "Land is a long-term asset, so buying it is investing."],
    ["i7", "Sold a stock investment for cash", "i", "Selling an investment is investing."],
    ["i8", "Bought a delivery van and paid cash", "i", "A van is a long-term asset, so buying it is investing."],
    ["f1", "Issued common stock for cash", "f", "Raising money from owners is financing."],
    ["f2", "Paid a cash dividend to stockholders", "f", "Paying the owners is financing."],
    ["f3", "Borrowed money from the bank on a note payable", "f", "Borrowing from lenders is financing."],
    ["f4", "Repaid the principal on a bank loan", "f", "Paying back lenders is financing."],
    ["f5", "Bought back its own stock (treasury stock)", "f", "Paying owners to buy back shares is financing."],
    ["f6", "Issued bonds for cash", "f", "Borrowing from lenders by selling bonds is financing."],
    ["f7", "Issued preferred stock for cash", "f", "Raising money from owners is financing, preferred or common."],
    ["f8", "Paid back the principal on bonds when they came due", "f", "Paying back lenders is financing."],
    ["n1", "Issued common stock in exchange for land", "n", "No cash changed hands. It goes in a separate schedule of non-cash activities."],
    ["n2", "Converted preferred stock into common stock", "n", "One kind of stock swapped for another, no cash."],
    ["n3", "Paid off bonds by issuing common stock", "n", "The debt was retired with stock, not cash."],
    ["n4", "Bought equipment by signing a long-term note, with no cash down", "n", "No cash moved. The note paid for the equipment."],
    ["n5", "Got a building through a finance lease", "n", "No cash changed hands when the lease started."]
  ].map(([id, t, a, why]) => ({ id, t, a, why, rd: 1 }));
  const R2 = [
    ["a1", "Depreciation expense", "add", "A non-cash expense: add it back."],
    ["a2", "Accounts Receivable increased", "sub", "Asset up: subtract. Sales you haven't collected yet."],
    ["a3", "Accounts Receivable decreased", "add", "Asset down: add. You collected old sales."],
    ["a4", "Inventory increased", "sub", "Asset up: subtract. Cash went into inventory still on the shelf."],
    ["a5", "Inventory decreased", "add", "Asset down: add. You sold inventory you'd already paid for."],
    ["a6", "Prepaid Expenses increased", "sub", "Asset up: subtract. You paid in advance."],
    ["a7", "Accounts Payable increased", "add", "Liability up: add. You haven't paid yet, so you kept the cash."],
    ["a8", "Accounts Payable decreased", "sub", "Liability down: subtract. You paid off old bills."],
    ["a9", "Wages Payable increased", "add", "Liability up: add. Wages owed but not paid yet."],
    ["a10", "Income Taxes Payable decreased", "sub", "Liability down: subtract. You paid off old taxes."],
    ["a11", "Gain on sale of equipment", "sub", "Take gains out: the cash from the sale belongs in investing."],
    ["a12", "Loss on sale of equipment", "add", "Add losses back: the loss didn't use any cash."],
    ["a13", "Prepaid Expenses decreased", "add", "Asset down: add. You used up something you paid for last year."],
    ["a14", "Wages Payable decreased", "sub", "Liability down: subtract. You paid wages you owed from last year."],
    ["a15", "Income Taxes Payable increased", "add", "Liability up: add. Taxes owed but not paid yet."],
    ["a16", "Unearned Revenue increased", "add", "Liability up: add. Customers paid you before you earned it."],
    ["a17", "Unearned Revenue decreased", "sub", "Liability down: subtract. You earned revenue from cash you got last year."],
    ["a18", "Amortization expense", "add", "Like depreciation: a non-cash expense, so add it back."]
  ].map(([id, t, a, why]) => ({ id, t, a, why, rd: 2 }));
  const NAMES = { o: "Operating", i: "Investing", f: "Financing", n: "Non-cash", add: "ADD", sub: "SUBTRACT" };
  const buttons = c => c.rd === 1
    ? `<div class="choice c4"><button class="b-o" data-a="o">Operating</button><button class="b-i" data-a="i">Investing</button><button class="b-f" data-a="f">Financing</button><button class="b-n" data-a="n">Non-cash<small>no cash changed hands</small></button></div>`
    : `<div class="choice c2"><button class="b-add" data-a="add">ADD</button><button class="b-sub" data-a="sub">SUBTRACT</button></div>`;
  const ask = c => c.rd === 1 ? "Which section?" : "Indirect method: adjust net income how?";
  return { R1, R2, ALL: [...R1, ...R2], NAMES, buttons, ask };
})();
