"""Hersey Final Exam Review: one page of example test problems per chapter.
Every page has the same shape: 4 multiple choice + 3 work problems (about 15 minutes).
Keys are computed here so the arithmetic is checked, not typed."""

def m(n):
    """money: 12,345 or (12,345) for negatives"""
    s = f"{abs(round(n)):,}"
    return f"({s})" if n < 0 else s

def d(n):
    return "$" + m(n)

CH = []

# ---------------- Chapter 1 ----------------
begA, begL = 80_000, 30_000
endA, endL = begA + 25_000, begL - 5_000
begE, endE = begA - begL, endA - endL
div1 = 6_000
ni1 = endE - begE + div1
rev, rent, wages, util, divs, begRE = 18_000, 4_000, 6_500, 900, 2_000, 12_000
NI = rev - rent - wages - util
endRE = begRE + NI - divs
cash, ar, equip, ap = 9_000, 3_500, 20_000, 2_400
TA = cash + ar + equip
CS = TA - ap - endRE
CH.append(dict(
    num="1", title="Accounting in Action",
    mc=[
        ("Which principle says assets are recorded at their original purchase price?",
         ["Cost principle", "Going concern", "Monetary unit", "Full disclosure"], 0),
        ("The owner's personal car is not on the company's books. This follows the:",
         ["Monetary unit assumption", "Business entity assumption", "Time period assumption", "Cost principle"], 1),
        ("Paying an account payable with cash:",
         ["Increases assets, increases liabilities", "Decreases assets, decreases equity",
          "Decreases assets, decreases liabilities", "Has no effect on the equation"], 2),
        ("Ending retained earnings is reported on the statement of retained earnings and the:",
         ["Income statement", "Balance sheet", "Statement of cash flows", "Trial balance"], 1),
    ],
    probs=[
        dict(t="Accounting equation",
             p=f"At the start of the year a company had assets of {d(begA)} and liabilities of {d(begL)}. "
               f"During the year assets increased {d(25_000)} and liabilities decreased {d(5_000)}. "
               f"The company issued no stock and paid {d(div1)} of dividends.",
             parts=[("blanks", [("Ending equity", d(endE)), ("Net income for the year", d(ni1))])]),
        dict(t="Transaction effects",
             p="Show the effect of each transaction on the equation. Use + or − and the amount, or write \"no effect.\"",
             parts=[("grid", ["Transaction", "Assets", "Liabilities", "Equity"], [
                 ["a. Issued common stock for $20,000 cash", ("+20,000"), ("no effect"), ("+20,000")],
                 ["b. Bought $1,500 of supplies on account", ("+1,500"), ("+1,500"), ("no effect")],
                 ["c. Performed services for $4,000 cash", ("+4,000"), ("no effect"), ("+4,000")],
                 ["d. Paid $700 on accounts payable", ("−700"), ("−700"), ("no effect")],
                 ["e. Paid a $1,000 dividend", ("−1,000"), ("no effect"), ("−1,000")],
             ], [0.46, 0.18, 0.18, 0.18])]),
        dict(t="Financial statement amounts",
             p=f"Service revenue {d(rev)}; rent expense {d(rent)}; wages expense {d(wages)}; utilities expense {d(util)}; "
               f"dividends {d(divs)}; beginning retained earnings {d(begRE)}; cash {d(cash)}; accounts receivable {d(ar)}; "
               f"equipment {d(equip)}; accounts payable {d(ap)}.",
             parts=[("blanks", [("Net income", d(NI)), ("Ending retained earnings", d(endRE)),
                                ("Total assets", d(TA)), ("Common stock", d(CS))])]),
    ]))

# ---------------- Chapter 2 ----------------
arB, arS, arC = 4_200, 9_500, 7_800
arE = arB + arS - arC
apB, apP, apE = 3_100, 5_400, 2_700
apPay = apB + apP - apE
tb_dr = dict(Cash=8_400, AR=3_100, Supplies=900, Equipment=15_000, Dividends=1_000, Wages=3_500, Rent=1_200)
tb_cr_known = dict(AP=2_600, Unearned=1_200, CS=12_000, Revenue=9_800)
TD = sum(tb_dr.values())
RE2 = TD - sum(tb_cr_known.values())
CH.append(dict(
    num="2", title="The Recording Process",
    mc=[
        ("Unearned Service Revenue has a normal balance that is a:",
         ["Debit, because it is an asset", "Credit, because it is a liability", "Debit, because it is an expense", "Credit, because it is revenue"], 1),
        ("A debit to Accounts Receivable:",
         ["Increases it", "Decreases it", "Increases revenue", "Has no effect on assets"], 0),
        ("A trial balance will still balance even though:",
         ["A $500 debit was posted as $50", "A debit was posted as a credit",
          "An entire transaction was never recorded", "A credit was posted twice"], 2),
        ("Transactions are first recorded in the:",
         ["Ledger", "Trial balance", "Journal", "Balance sheet"], 2),
    ],
    probs=[
        dict(t="Journal entries",
             p="Record each transaction.",
             parts=[("je", [
                 ("a. Received $3,000 cash from a customer for services to be performed next month.",
                  [("Cash", "3,000", ""), ("Unearned Service Revenue", "", "3,000")]),
                 ("b. Bought $12,000 of equipment, paying $2,000 cash and signing a note for the rest.",
                  [("Equipment", "12,000", ""), ("Cash", "", "2,000"), ("Notes Payable", "", "10,000")]),
                 ("c. Paid $1,800 for a 12-month insurance policy.",
                  [("Prepaid Insurance", "1,800", ""), ("Cash", "", "1,800")]),
             ])]),
        dict(t="T-account roll-forwards",
             p=f"Accounts Receivable: beginning {d(arB)}, services on account {d(arS)}, collections {d(arC)}. "
               f"Accounts Payable: beginning {d(apB)}, purchases on account {d(apP)}, ending {d(apE)}.",
             parts=[("blanks", [("Ending Accounts Receivable", d(arE)), ("Payments on account", d(apPay))])]),
        dict(t="Trial balance",
             p="Cash 8,400; Accounts Receivable 3,100; Supplies 900; Equipment 15,000; Accounts Payable 2,600; "
               "Unearned Revenue 1,200; Common Stock 12,000; Retained Earnings ?; Dividends 1,000; "
               "Service Revenue 9,800; Wages Expense 3,500; Rent Expense 1,200. All accounts have normal balances.",
             parts=[("blanks", [("Total debits", d(TD)), ("Retained Earnings balance", d(RE2))])]),
    ]))

# ---------------- Chapter 3 ----------------
supB, supP, supC = 600, 1_400, 450
supUsed = supB + supP - supC
ins = 2_400 * 3 // 12
cost, salv, life, miles, y1mi = 50_000, 5_000, 5, 120_000, 30_000
sl = (cost - salv) / life
uop = (cost - salv) / miles * y1mi
ddb1 = cost * 2 / life
ddb2 = (cost - ddb1) * 2 / life
rev3, exp3, div3, begRE3 = 42_000, 18_000 + 6_000 + 3_000, 5_000, 20_000
ni3 = rev3 - exp3
endRE3 = begRE3 + ni3 - div3
CH.append(dict(
    num="3", title="Adjusting and Closing",
    mc=[
        ("The adjusting entry when unearned revenue has been earned is:",
         ["Dr Cash, Cr Revenue", "Dr Unearned Revenue, Cr Revenue", "Dr Revenue, Cr Unearned Revenue", "Dr Accounts Receivable, Cr Revenue"], 1),
        ("Which account is NOT closed at year end?",
         ["Depreciation Expense", "Dividends", "Accumulated Depreciation", "Service Revenue"], 2),
        ("If a company forgets to record accrued wages, then:",
         ["Expenses are overstated", "Net income is overstated", "Liabilities are overstated", "Assets are understated"], 1),
        ("Book value of equipment equals:",
         ["Cost − Salvage value", "Cost − Accumulated depreciation", "Market value", "Cost − Depreciation expense"], 1),
    ],
    probs=[
        dict(t="Adjusting entries (Dec 31)",
             p=f"a. Supplies had a {d(supB)} beginning balance, {d(supP)} were bought, and {d(supC)} are on hand. "
               f"b. A {d(2_400)}, 12-month insurance policy was bought on October 1 and debited to Prepaid Insurance.",
             parts=[("je", [
                 ("a.", [("Supplies Expense", m(supUsed), ""), ("Supplies", "", m(supUsed))]),
                 ("b.", [("Insurance Expense", m(ins), ""), ("Prepaid Insurance", "", m(ins))]),
             ])]),
        dict(t="Depreciation",
             p=f"A delivery truck cost {d(cost)}, has a salvage value of {d(salv)}, a {life}-year life and an "
               f"expected {miles:,} miles. It is driven {y1mi:,} miles in Year 1.",
             parts=[("blanks", [("Year 1, straight-line", d(sl)), ("Year 1, units of production", d(uop)),
                                ("Year 1, double-declining", d(ddb1)), ("Year 2, double-declining", d(ddb2))])]),
        dict(t="Closing",
             p=f"Service revenue {d(rev3)}; wages expense {d(18_000)}; rent expense {d(6_000)}; depreciation expense "
               f"{d(3_000)}; dividends {d(div3)}; beginning retained earnings {d(begRE3)}.",
             parts=[("blanks", [("Net income", d(ni3)), ("Ending retained earnings", d(endRE3))]),
                    ("je", [("Close dividends:", [("Retained Earnings", m(div3), ""), ("Dividends", "", m(div3))])])]),
    ]))

# ---------------- Chapter 4 ----------------
buy, ret = 6_000, 0
owed = buy - ret
disc = owed * 2 // 100
sales, sret, sdisc, cogs, opex = 90_000, 3_000, 1_000, 51_600, 21_000
ns = sales - sret - sdisc
gp = ns - cogs
gpr = gp / ns
oi = gp - opex
assert abs(gpr - 0.40) < 1e-9
sale, scost = 4_000, 2_400
sd = sale * 1 // 100
CH.append(dict(
    num="4", title="Accounting for Retailers",
    mc=[
        ("Goods are shipped FOB destination. The freight is paid by the:",
         ["Buyer", "Seller", "Trucking company", "Buyer and seller equally"], 1),
        ("Sales Returns and Allowances is a(n):",
         ["Expense account", "Liability account", "Contra revenue account", "Asset account"], 2),
        ("Gross profit equals:",
         ["Net sales − Cost of goods sold", "Net sales − Operating expenses", "Sales − Net income", "Cost of goods sold − Expenses"], 0),
        ("Terms of 2/10, n/30 mean:",
         ["2% off if paid within 30 days", "Pay within 2 days or owe 10% more",
          "2% off if paid within 10 days, full amount due in 30", "10% off if paid within 2 days"], 2),
    ],
    probs=[
        dict(t="Buyer's entries",
             p=f"May 3: bought {d(buy)} of merchandise on account, terms 2/10, n/30. "
               f"May 12: paid the full amount owed.",
             parts=[("je", [
                 ("May 3", [("Inventory", m(buy), ""), ("Accounts Payable", "", m(buy))]),
                 ("May 12", [("Accounts Payable", m(owed), ""), ("Inventory", "", m(disc)), ("Cash", "", m(owed - disc))]),
             ])]),
        dict(t="Multiple-step income statement",
             p=f"Sales {d(sales)}; sales returns and allowances {d(sret)}; sales discounts {d(sdisc)}; "
               f"cost of goods sold {d(cogs)}; operating expenses {d(opex)}.",
             parts=[("blanks", [("Net sales", d(ns)), ("Gross profit", d(gp)),
                                ("Gross profit rate", f"{gpr:.0%}"), ("Income from operations", d(oi))])]),
        dict(t="Seller's entries",
             p=f"Sold merchandise for {d(sale)} on account, terms 1/10, n/30. The goods cost {d(scost)}. "
               f"The customer paid within the discount period.",
             parts=[("je", [
                 ("Sale", [("Accounts Receivable", m(sale), ""), ("Sales Revenue", "", m(sale)),
                           ("Cost of Goods Sold", m(scost), ""), ("Inventory", "", m(scost))]),
                 ("Collection", [("Cash", m(sale - sd), ""), ("Sales Discounts", m(sd), ""), ("Accounts Receivable", "", m(sale))]),
             ])]),
    ]))

# ---------------- Chapter 5 ----------------
layers = [(100, 10), (200, 12), (100, 15)]
units = sum(u for u, _ in layers)
cga = sum(u * c for u, c in layers)
sold = 260
endU = units - sold
def take(ls, n):
    tot = 0
    for u, c in ls:
        k = min(u, n); tot += k * c; n -= k
        if n == 0: break
    return tot
fifo_end = take(list(reversed(layers)), endU)
lifo_end = take(layers, endU)
wac = cga / units
wa_end = endU * wac
fifo_cogs, lifo_cogs, wa_cogs = cga - fifo_end, cga - lifo_end, cga - wa_end
price = 25
salesR = sold * price
CH.append(dict(
    num="5", title="Inventories",
    mc=[
        ("When costs are rising, which method gives the highest ending inventory?",
         ["LIFO", "FIFO", "Weighted average", "They are all the same"], 1),
        ("Weighted-average cost per unit equals:",
         ["Cost of goods available ÷ Units available", "Cost of goods sold ÷ Units sold",
          "Ending inventory ÷ Units on hand", "Total purchases ÷ Units purchased"], 0),
        ("If ending inventory is overstated, then:",
         ["COGS is overstated", "Net income is understated", "COGS is understated", "Net income is not affected"], 2),
        ("Goods bought FOB shipping point that are in transit on Dec 31 belong in the:",
         ["Seller's inventory", "Buyer's inventory", "Trucking company's inventory", "Neither company's inventory"], 1),
    ],
    probs=[
        dict(t="Goods available",
             p="Beginning inventory 100 units at $10; March purchase 200 units at $12; August purchase 100 units at $15. "
               f"During the year {sold} units were sold for ${price} each.",
             parts=[("blanks", [("Cost of goods available for sale", d(cga)), ("Units in ending inventory", f"{endU}"),
                                ("Weighted-average cost per unit", f"${wac:,.2f}")])]),
        dict(t="Cost the inventory",
             p="Use the data above.",
             parts=[("grid", ["Method", "Ending inventory", "Cost of goods sold"], [
                 ["FIFO", d(fifo_end), d(fifo_cogs)],
                 ["LIFO", d(lifo_end), d(lifo_cogs)],
                 ["Weighted average", d(wa_end), d(wa_cogs)],
             ], [0.34, 0.33, 0.33])]),
        dict(t="Gross profit",
             p="Use your answers above.",
             parts=[("blanks", [("Sales revenue", d(salesR)), ("Gross profit, FIFO", d(salesR - fifo_cogs)),
                                ("Gross profit, LIFO", d(salesR - lifo_cogs)), ("Method with higher taxes", "FIFO")])]),
    ]))

# ---------------- Chapter 6 ----------------
bank, book, dit, oc, sc, nsf, err, note = 8_450, 7_980, 1_200, 1_650, 30, 250, 270, 570
adjBank = bank + dit - oc
adjBook = book + note - sc - nsf - err
assert adjBank == adjBook == 8_000
CH.append(dict(
    num="6", title="Cash and Internal Control",
    mc=[
        ("The employee who handles cash should not also record cash. This control is:",
         ["Physical controls", "Segregation of duties", "Human resource controls", "Documentation procedures"], 1),
        ("On a bank reconciliation, an outstanding check is:",
         ["Added to the bank balance", "Subtracted from the bank balance", "Added to the book balance", "Subtracted from the book balance"], 1),
        ("A customer's NSF check returned by the bank is:",
         ["Added to the bank balance", "Subtracted from the bank balance", "Added to the book balance", "Subtracted from the book balance"], 3),
        ("Which reconciling item needs a journal entry?",
         ["Deposit in transit", "Outstanding check", "Bank service charge", "Bank error"], 2),
    ],
    probs=[
        dict(t="Bank reconciliation (June 30)",
             p=f"Bank statement balance {d(bank)}; Cash account balance {d(book)}; deposit in transit {d(dit)}; "
               f"outstanding checks {d(oc)}; bank service charge {d(sc)}; customer's NSF check {d(nsf)}; "
               f"note collected by the bank {d(note)}; check #210 to pay a supplier was written for $410 but recorded as $140.",
             parts=[("grid", ["Bank side", "Amount", "Book side", "Amount"], [
                 ["Balance per bank", m(bank), "Balance per books", m(book)],
                 ["Add: deposit in transit", m(dit), "Add: note collected", m(note)],
                 ["Less: outstanding checks", m(-oc), "Less: service charge", m(-sc)],
                 ["", "", "Less: NSF check", m(-nsf)],
                 ["", "", "Less: error, check #210", m(-err)],
                 ["Adjusted bank balance", m(adjBank), "Adjusted book balance", m(adjBook)],
             ], [0.30, 0.18, 0.34, 0.18], "rec")]),
        dict(t="Book-side entries",
             p="Record the entries for the note collected and the NSF check.",
             parts=[("je", [
                 ("Note", [("Cash", m(note), ""), ("Notes Receivable", "", m(note))]),
                 ("NSF", [("Accounts Receivable", m(nsf), ""), ("Cash", "", m(nsf))]),
             ])]),
        dict(t="Name the control",
             p="Word bank: Physical controls, Independent internal verification, Human resource controls, Documentation procedures.",
             parts=[("blanks", [("a. Checks are kept in a locked safe.", "Physical controls"),
                                ("b. A manager recounts each cashier's drawer at the end of a shift.", "Independent internal verification"),
                                ("c. Employees who handle cash must take a vacation each year.", "Human resource controls")], 1)]),
    ]))

# ---------------- Chapter 7 ----------------
AR7, allowCr, pct = 80_000, 600, 0.04
req = AR7 * pct
adj7 = req - allowCr
nrv = AR7 - req
face, rate = 12_000, 0.06
int90 = face * rate * 90 / 360
acc60 = face * rate * 60 / 360
CH.append(dict(
    num="7", title="Receivables",
    mc=[
        ("Allowance for Doubtful Accounts is a(n):",
         ["Expense", "Liability", "Contra asset", "Revenue"], 2),
        ("Under the allowance method, writing off a specific account:",
         ["Lowers net realizable value", "Has no effect on net realizable value", "Increases bad debts expense", "Lowers net income"], 1),
        ("Under the percentage-of-receivables method, the adjustment brings:",
         ["Bad Debts Expense to a percent of sales", "the Allowance to the required ending balance",
          "Accounts Receivable to zero", "the Allowance to zero"], 1),
        ("A 60-day note is dated March 10. Its maturity date is:",
         ["May 8", "May 9", "May 10", "May 11"], 1),
    ],
    probs=[
        dict(t="Bad debts (percentage of receivables)",
             p=f"Accounts Receivable is {d(AR7)} and the Allowance has a {d(allowCr)} credit balance before adjusting. "
               f"The company estimates {pct:.0%} of receivables will not be collected.",
             parts=[("blanks", [("Bad debts expense to record", d(adj7)), ("Net realizable value", d(nrv))]),
                    ("je", [("Adjust:", [("Bad Debts Expense", m(adj7), ""), ("Allowance for Doubtful Accounts", "", m(adj7))])])]),
        dict(t="Write-off and recovery",
             p="Wrote off Lee's $900 account as uncollectible. Two months later Lee paid the $900 in full.",
             parts=[("je", [
                 ("Write-off", [("Allowance for Doubtful Accounts", "900", ""), ("Accounts Receivable", "", "900")]),
                 ("Recovery", [("Accounts Receivable", "900", ""), ("Allowance for Doubtful Accounts", "", "900"),
                               ("Cash", "900", ""), ("Accounts Receivable", "", "900")]),
             ])]),
        dict(t="Notes receivable",
             p=f"On November 1 a company accepts a {d(face)}, {rate:.0%}, 90-day note from a customer. Use a 360-day year.",
             parts=[("blanks", [("Maturity date", "January 30"), ("Interest at maturity", d(int90)),
                                ("Maturity value", d(face + int90)), ("Accrued interest at Dec 31", d(acc60))])]),
    ]))

# ---------------- Chapter 9 ----------------
np9, r9 = 40_000, 0.09
acc9 = np9 * r9 * 4 / 12
tot9 = np9 * r9 * 6 / 12
units9, pctw, cpu, repairs = 1_500, 0.04, 60, 1_400
wexp = units9 * pctw * cpu
wliab = wexp - repairs
CH.append(dict(
    num="9", title="Current Liabilities",
    mc=[
        ("Warranty expense is recorded:",
         ["When the customer files a claim", "In the year the product is sold", "When the warranty expires", "Only if repairs are made"], 1),
        ("Interest on a note equals:",
         ["Face × Rate", "Face × Rate × Time", "Face ÷ Rate × Time", "Rate × Time"], 1),
        ("At year end, accrued interest on a note payable is recorded as:",
         ["Dr Interest Expense, Cr Interest Payable", "Dr Interest Payable, Cr Cash",
          "Dr Notes Payable, Cr Interest Expense", "Dr Interest Expense, Cr Notes Payable"], 0),
        ("Warranty Liability is reported as a(n):",
         ["Expense", "Contra asset", "Liability", "Revenue"], 2),
    ],
    probs=[
        dict(t="Note payable",
             p=f"On September 1 a company borrows {d(np9)} by signing a {r9:.0%}, 6-month note. Its year ends December 31.",
             parts=[("blanks", [("Accrued interest at Dec 31", d(acc9)), ("Total cash paid at maturity", d(np9 + tot9))]),
                    ("je", [("Dec 31", [("Interest Expense", m(acc9), ""), ("Interest Payable", "", m(acc9))])])]),
        dict(t="Warranty liability",
             p=f"In 2026 a company sold {units9:,} units with a 1-year warranty. It expects {pctw:.0%} to need repair at an average "
               f"cost of ${cpu} each. Repairs made in 2026 used {d(repairs)} of repair parts.",
             parts=[("blanks", [("2026 warranty expense", d(wexp)), ("Warranty liability at Dec 31", d(wliab))]),
                    ("je", [("Estimate", [("Warranty Expense", m(wexp), ""), ("Warranty Liability", "", m(wexp))])])]),
        dict(t="Interest drills",
             p="Find the interest. Use a 360-day year for days.",
             parts=[("blanks", [("a. $8,000 × 5% for 3 months", d(8_000 * .05 * 3 / 12)),
                                ("b. $15,000 × 8% for 120 days", d(15_000 * .08 * 120 / 360)),
                                ("c. $25,000 × 6% for 1 year", d(25_000 * .06))], 1)]),
    ]))

# ---------------- Chapter 10 ----------------
bf, br = 500_000, 0.06
semi = bf * br / 2
pv1, pva = 0.61391, 7.72173
pf, prate = 100_000, 0.08
pvP = round(pf * pv1)
pvI = round(pf * prate / 2 * pva)
price10 = pvP + pvI
CH.append(dict(
    num="10", title="Long-Term Liabilities",
    mc=[
        ("A bond's contract rate is 8% and the market rate is 10%. The bond sells at:",
         ["Face value", "A premium", "A discount", "Its maturity value"], 2),
        ("A $100,000 bond issued at 102 brings in cash of:",
         ["$98,000", "$100,000", "$102,000", "$100,200"], 2),
        ("The cash interest paid on a bond each period is based on the:",
         ["Market rate × Face value", "Contract rate × Face value", "Market rate × Issue price", "Contract rate × Issue price"], 1),
        ("A bond's market price is the present value of its:",
         ["Principal only", "Interest payments only", "Principal and interest payments", "Face value at the contract rate"], 2),
    ],
    probs=[
        dict(t="Bonds issued at face",
             p=f"On January 1 a company issues {d(bf)} of {br:.0%}, 10-year bonds at face. Interest is paid semiannually.",
             parts=[("je", [
                 ("Jan 1", [("Cash", m(bf), ""), ("Bonds Payable", "", m(bf))]),
                 ("Jul 1", [("Interest Expense", m(semi), ""), ("Cash", "", m(semi))]),
             ])]),
        dict(t="Discount and premium",
             p=f"Instead, the same {d(bf)} of bonds are issued at 97.",
             parts=[("blanks", [("Cash received at 97", d(bf * .97)), ("Cash received if issued at 104", d(bf * 1.04))]),
                    ("je", [("Issue at 97", [("Cash", m(bf * .97), ""), ("Discount on Bonds Payable", m(bf * .03), ""),
                                             ("Bonds Payable", "", m(bf))])])]),
        dict(t="Price the bond",
             p=f"{d(pf)} of {prate:.0%}, 5-year bonds pay interest semiannually. The market rate is 10%. "
               f"From your PV tables (10 periods, 5%): PV of $1 = {pv1}; PV of an annuity of $1 = {pva}.",
             parts=[("blanks", [("PV of the principal", d(pvP)), ("PV of the interest payments", d(pvI)),
                                ("Issue price", d(price10)), ("Premium or discount?", "Discount")])]),
    ]))

# ---------------- Chapter 11 ----------------
ni11, pdiv, sh11, mp, dps, se11, pref = 240_000, 40_000, 50_000, 48, 1.20, 1_100_000, 200_000
eps = (ni11 - pdiv) / sh11
pe = mp / eps
dy = dps / mp
bvps = (se11 - pref) / sh11
csp, pic, re11, csh = 50_000, 450_000, 300_000, 50_000
CH.append(dict(
    num="11", title="Corporations: Issuing Stock",
    mc=[
        ("When common stock is issued above par, the amount over par is credited to:",
         ["Retained Earnings", "Common Stock", "Paid-in Capital in Excess of Par", "Gain on Issuance of Stock"], 2),
        ("Which is a right of common stockholders?",
         ["A guaranteed dividend", "The right to vote", "First claim on assets", "Repayment of their investment"], 1),
        ("A major advantage of a corporation is:",
         ["Limited liability for owners", "No income taxes", "Easy to form with no rules", "Owners manage it directly"], 0),
        ("Dividend yield equals:",
         ["Net income ÷ Shares", "Market price ÷ EPS", "Dividends per share ÷ Market price per share", "Dividends ÷ Net income"], 2),
    ],
    probs=[
        dict(t="Issuing stock",
             p="Record each transaction.",
             parts=[("je", [
                 ("a. Issued 5,000 shares of $1 par common stock for $12 per share.",
                  [("Cash", "60,000", ""), ("Common Stock", "", "5,000"), ("Paid-in Capital in Excess of Par", "", "55,000")]),
                 ("b. Issued 2,000 shares of $1 par common stock for land worth $30,000.",
                  [("Land", "30,000", ""), ("Common Stock", "", "2,000"), ("Paid-in Capital in Excess of Par", "", "28,000")]),
             ])]),
        dict(t="Ratios",
             p=f"Net income {d(ni11)}; preferred dividends {d(pdiv)}; {sh11:,} common shares outstanding; market price ${mp} per share; "
               f"dividends of ${dps:.2f} per common share; total stockholders' equity {d(se11)}, of which {d(pref)} is preferred.",
             parts=[("blanks", [("Earnings per share", f"${eps:.2f}"), ("P/E ratio", f"{pe:g} times"),
                                ("Dividend yield", f"{dy:.1%}"), ("Book value per share", f"${bvps:.2f}")])]),
        dict(t="Stockholders' equity",
             p=f"Common stock, $1 par, {csh:,} shares issued {d(csp)}; paid-in capital in excess of par {d(pic)}; "
               f"retained earnings {d(re11)}.",
             parts=[("blanks", [("Total paid-in capital", d(csp + pic)), ("Total stockholders' equity", d(csp + pic + re11)),
                                ("Average issue price per share", f"${(csp + pic) / csh:.2f}")])]),
    ]))

# ---------------- Chapter 12 ----------------
ni12, dep12, arI, invD, apI = 48_000, 7_000, 4_000, 2_500, 1_500
eqB, landS, stk, dv = 30_000, 12_000, 20_000, 9_000
begC = 15_000
cfo = ni12 + dep12 - arI + invD + apI
cfi = -eqB + landS
cff = stk - dv
net = cfo + cfi + cff
endC = begC + net
assert (cfo, cfi, cff, net, endC) == (55_000, -18_000, 11_000, 48_000, 63_000)
CH.append(dict(
    num="12", title="Statement of Cash Flows",
    mc=[
        ("Buying equipment for cash is a(n):",
         ["Operating activity", "Investing activity", "Financing activity", "Noncash activity"], 1),
        ("Paying dividends to stockholders is a(n):",
         ["Operating activity", "Investing activity", "Financing activity", "Not on the statement"], 2),
        ("Under the indirect method, an increase in accounts receivable is:",
         ["Added to net income", "Subtracted from net income", "Reported in investing", "Ignored"], 1),
        ("Depreciation is added back to net income because it:",
         ["Is a noncash expense", "Is a source of cash", "Is an investing activity", "Increases assets"], 0),
    ],
    probs=[
        dict(t="Classify",
             p="Write O (operating), I (investing) or F (financing).",
             parts=[("blanks", [("a. Issued common stock for cash", "F"), ("b. Sold land for cash", "I"),
                                ("c. Paid interest on a note", "O"), ("d. Repaid a bank loan's principal", "F"),
                                ("e. Collected cash from customers", "O"), ("f. Bought a building", "I")], 3, True)]),
        dict(t="Prepare the statement of cash flows (indirect method)",
             p=f"Net income {d(ni12)}; depreciation expense {d(dep12)}; accounts receivable increased {d(arI)}; "
               f"inventory decreased {d(invD)}; accounts payable increased {d(apI)}; bought equipment for {d(eqB)} cash; "
               f"sold land at its book value for {d(landS)} cash; issued common stock for {d(stk)} cash; "
               f"paid {d(dv)} of dividends; beginning cash {d(begC)}. Show subtractions in parentheses.",
             parts=[("stmt", [
                 ("h", "Operating activities"),
                 ("item", "Net income", m(ni12)),
                 ("item", "Depreciation expense", m(dep12)),
                 ("item", "Increase in accounts receivable", m(-arI)),
                 ("item", "Decrease in inventory", m(invD)),
                 ("item", "Increase in accounts payable", m(apI)),
                 ("tot", "Net cash provided by operating activities", m(cfo)),
                 ("h", "Investing activities"),
                 ("item", "Purchase of equipment", m(-eqB)),
                 ("item", "Sale of land", m(landS)),
                 ("tot", "Net cash used by investing activities", m(cfi)),
                 ("h", "Financing activities"),
                 ("item", "Issuance of common stock", m(stk)),
                 ("item", "Payment of dividends", m(-dv)),
                 ("tot", "Net cash provided by financing activities", m(cff)),
                 ("tot", "Net increase in cash", m(net)),
                 ("tot", "Cash, beginning of year", m(begC)),
                 ("tot", "Cash, end of year", d(endC)),
             ])]),
    ]))

# sanity values printed for review
if __name__ == "__main__":
    print("ch1", endE, ni1, NI, endRE, TA, CS)
    print("ch2", arE, apPay, TD, RE2)
    print("ch3", supUsed, ins, sl, uop, ddb1, ddb2, ni3, endRE3)
    print("ch4", owed, disc, ns, gp, gpr, oi, sd)
    print("ch5", cga, endU, wac, fifo_end, fifo_cogs, lifo_end, lifo_cogs, wa_end, wa_cogs, salesR)
    print("ch6", adjBank, adjBook)
    print("ch7", req, adj7, nrv, int90, acc60)
    print("ch9", acc9, tot9, wexp, wliab)
    print("ch10", semi, pvP, pvI, price10)
    print("ch11", eps, pe, dy, bvps)
    print("ch12", cfo, cfi, cff, net, endC)

# spread correct answers evenly over A-D (swap the right option into a target slot);
# keep questions whose options read in order (dates, dollar amounts) as written
_KEEP = {("7", 3), ("10", 1)}
_targets = "ADCB" "BCAD" "DABC" "CDBA" "ACDB" "BDAC" "CABD" "DBCA" "ABDC" "CDAB" "BACD"
_k = 0
for _ch in CH:
    _new = []
    for _i, (_q, _o, _a) in enumerate(_ch["mc"]):
        _t = "ABCD".index(_targets[_k]); _k += 1
        if (_ch["num"], _i) not in _KEEP and _t != _a:
            _o = list(_o); _o[_t], _o[_a] = _o[_a], _o[_t]; _a = _t
        _new.append((_q, _o, _a))
    _ch["mc"] = _new

# hints, one per problem (shown on the iPad check page)
HINTS = {
 "1": ["Equity = Assets − Liabilities. With no stock issued, the change in equity = Net income − Dividends.",
       "Every transaction keeps Assets = Liabilities + Equity. Revenue raises equity; dividends lower it. Buying on account adds an asset and a liability.",
       "Net income = Revenue − Expenses. Ending RE = Beginning RE + Net income − Dividends. Common stock is what's left: Assets − Liabilities − RE."],
 "2": ["Ask what was received and what was given. Cash received before the work is done is a liability (unearned).",
       "Ending = Beginning + Increases − Decreases. For Accounts Payable, solve for the payments.",
       "Add every debit-balance account (assets, dividends, expenses). Credits must equal that total, so Retained Earnings is the missing piece."],
 "3": ["Supplies used = Beginning + Bought − On hand. Insurance from Oct 1 to Dec 31 is 3 of the 12 months.",
       "Straight-line = (Cost − Salvage) ÷ Life. Units of production = (Cost − Salvage) ÷ Total miles × Miles driven. Double-declining rate = 2 ÷ Life, times book value (no salvage in the math).",
       "Net income = Revenue − all expenses (dividends are not an expense). Ending RE = Beginning + Net income − Dividends."],
 "4": ["Paid May 12, inside the 10 days, so take 2% off. The discount reduces Inventory.",
       "Net sales = Sales − Returns and allowances − Discounts. Gross profit rate = Gross profit ÷ Net sales.",
       "A sale has two entries: the selling price side and the cost side. Paid within 10 days means a 1% discount."],
 "5": ["Goods available = beginning inventory + every purchase (units × cost). Ending units = units available − units sold. Average cost = cost of goods available ÷ units available.",
       "FIFO: ending inventory is the newest costs. LIFO: ending inventory is the oldest costs. Cost of goods sold = Goods available − Ending inventory.",
       "Gross profit = Sales − Cost of goods sold. The method with the higher gross profit pays more tax."],
 "6": ["Bank side: things the bank doesn't know about yet (deposits in transit, outstanding checks). Book side: things you learn from the bank statement, plus your own errors.",
       "Only book-side items get entries. A note collected adds cash. An NSF check means the customer owes you again.",
       "Physical = locks and safes. Independent verification = someone else checks the work. Human resource = hiring, bonding, vacations."],
 "7": ["Required allowance = A/R × %. The expense is whatever it takes to move the Allowance from its current balance to the required balance. NRV = A/R − required allowance.",
       "Write-off: debit the Allowance, credit A/R. Recovery: first put the receivable back, then record the cash.",
       "Interest = Face × Rate × Days ÷ 360. Count days: 29 left in November, 31 in December, then January."],
 "9": ["September 1 to December 31 is 4 months. At maturity you pay the face value plus 6 months of interest.",
       "Expense = Units sold × % that need repair × Cost per repair. Liability left = Expense − Repairs already made.",
       "Face × Rate × Time. Time is months ÷ 12 or days ÷ 360."],
 "10": ["At face, cash equals face value. Semiannual interest = Face × Rate ÷ 2.",
        "A price is a percent of face: 97 means 97%. The amount below face is the discount.",
        "Semiannual for 5 years = 10 periods at 5%. Principal × PV of $1. Each interest payment (Face × 8% ÷ 2) × PV of an annuity. Add them."],
 "11": ["Common Stock gets par × shares. Everything above par goes to Paid-in Capital in Excess of Par. For land, use what the land is worth.",
        "EPS = (Net income − Preferred dividends) ÷ Shares. P/E = Price ÷ EPS. Dividend yield = Dividends per share ÷ Price. Book value per share = (Total SE − Preferred) ÷ Shares.",
        "Total paid-in capital = Common stock + Paid-in capital in excess of par. Add retained earnings for total stockholders' equity."],
 "12": ["Operating = day-to-day income items. Investing = buying or selling long-term assets. Financing = owners and lenders.",
        "Start with net income and add back depreciation. A current asset that went up is subtracted; a current liability that went up is added. Then investing, financing, and beginning cash."],
}
for _ch in CH:
    for _p, _h in zip(_ch["probs"], HINTS[_ch["num"]]):
        _p["h"] = _h
