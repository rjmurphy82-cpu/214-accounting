/* Sort It Out Solo practice: build the investing and financing sections.
   Generated and checked by a script: every balance sheet balances and every cash total ties out. */
window.SOLO_STATEMENTS = [
 {
  "id": "prairie",
  "name": "Prairie Bike Works",
  "style": "given",
  "num": 1,
  "bsA": [
   [
    "Cash",
    31000,
    24000
   ],
   [
    "Accounts receivable",
    33000,
    28000
   ],
   [
    "Inventory",
    47000,
    50000
   ],
   [
    "Prepaid expenses",
    4000,
    3000
   ],
   [
    "Long-term investments",
    32000,
    20000
   ],
   [
    "Equipment",
    152000,
    130000
   ],
   [
    "Accumulated depreciation",
    -44000,
    -42000
   ]
  ],
  "taA": [
   255000,
   213000
  ],
  "bsL": [
   [
    "Accounts payable",
    24000,
    22000
   ],
   [
    "Salaries payable",
    4000,
    5000
   ],
   [
    "Notes payable (long-term)",
    40000,
    50000
   ],
   [
    "Common stock",
    105000,
    80000
   ],
   [
    "Retained earnings",
    82000,
    56000
   ]
  ],
  "taL": [
   255000,
   213000
  ],
  "is": [
   [
    "Sales revenue",
    380000
   ],
   [
    "Cost of goods sold",
    228000
   ],
   [
    "Gross profit",
    152000
   ],
   [
    "Operating expenses",
    83000
   ],
   [
    "Depreciation expense",
    12000
   ],
   [
    "Loss on sale of equipment",
    2000
   ],
   [
    "Income before income taxes",
    55000
   ],
   [
    "Income tax expense",
    15000
   ],
   [
    "Net income",
    40000
   ]
  ],
  "info": [
   "Equipment that cost $18,000, with accumulated depreciation of $10,000, was sold for $6,000 cash.",
   "New equipment was purchased for $40,000 cash.",
   "Long-term investments were purchased for $12,000 cash.",
   "A $10,000 note payable was paid off in cash.",
   "Common stock was issued for $25,000 cash.",
   "Cash dividends of $14,000 were declared and paid."
  ],
  "op": 52000,
  "inv": [
   {
    "label": "Sale of equipment",
    "amt": 6000,
    "why": "Cash received from the sale: $6,000. Use the cash, not the loss (the loss is fixed in the operating section)."
   },
   {
    "label": "Purchase of equipment",
    "amt": -40000,
    "why": "Cash paid for new equipment."
   },
   {
    "label": "Purchase of long-term investments",
    "amt": -12000,
    "why": "Cash paid for investments."
   }
  ],
  "fin": [
   {
    "label": "Repayment of notes payable",
    "amt": -10000,
    "why": "Cash paid to the lender (principal)."
   },
   {
    "label": "Issuance of common stock",
    "amt": 25000,
    "why": "Cash received from owners."
   },
   {
    "label": "Payment of cash dividends",
    "amt": -14000,
    "why": "Cash paid to stockholders."
   }
  ],
  "non": [],
  "tinv": -46000,
  "tfin": 1000,
  "net": 7000,
  "cash25": 24000,
  "cash26": 31000,
  "opWork": "$40,000 net income + $12,000 depreciation + $2,000 loss \u00b1 changes in current assets and liabilities"
 },
 {
  "id": "riverbend",
  "name": "Riverbend Bakery",
  "style": "given",
  "num": 2,
  "bsA": [
   [
    "Cash",
    24500,
    18000
   ],
   [
    "Accounts receivable",
    14000,
    12000
   ],
   [
    "Inventory",
    8000,
    9000
   ],
   [
    "Prepaid expenses",
    2500,
    2000
   ],
   [
    "Land",
    65000,
    40000
   ],
   [
    "Equipment",
    103000,
    85000
   ],
   [
    "Accumulated depreciation",
    -32000,
    -30000
   ]
  ],
  "taA": [
   185000,
   136000
  ],
  "bsL": [
   [
    "Accounts payable",
    8500,
    10000
   ],
   [
    "Wages payable",
    4000,
    3000
   ],
   [
    "Income taxes payable",
    2500,
    2000
   ],
   [
    "Notes payable (long-term)",
    35000,
    20000
   ],
   [
    "Common stock",
    70000,
    60000
   ],
   [
    "Retained earnings",
    65000,
    41000
   ]
  ],
  "taL": [
   185000,
   136000
  ],
  "is": [
   [
    "Sales revenue",
    290000
   ],
   [
    "Cost of goods sold",
    174000
   ],
   [
    "Gross profit",
    116000
   ],
   [
    "Operating expenses",
    62000
   ],
   [
    "Depreciation expense",
    11000
   ],
   [
    "Income from operations",
    43000
   ],
   [
    "Gain on sale of equipment",
    2000
   ],
   [
    "Income before income taxes",
    45000
   ],
   [
    "Income tax expense",
    9000
   ],
   [
    "Net income",
    36000
   ]
  ],
  "info": [
   "Equipment that cost $12,000, with accumulated depreciation of $9,000, was sold for $5,000 cash.",
   "New equipment was purchased for $30,000 cash.",
   "Land was purchased for $25,000 cash.",
   "$15,000 was borrowed on a long-term note payable.",
   "Common stock was issued for $10,000 cash.",
   "Cash dividends of $12,000 were declared and paid."
  ],
  "op": 43500,
  "inv": [
   {
    "label": "Sale of equipment",
    "amt": 5000,
    "why": "Cash received from the sale: $5,000. Use the cash, not the gain (the gain is fixed in the operating section)."
   },
   {
    "label": "Purchase of equipment",
    "amt": -30000,
    "why": "Cash paid for new equipment."
   },
   {
    "label": "Purchase of land",
    "amt": -25000,
    "why": "Cash paid for land."
   }
  ],
  "fin": [
   {
    "label": "Issuance of notes payable",
    "amt": 15000,
    "why": "Cash borrowed from the lender."
   },
   {
    "label": "Issuance of common stock",
    "amt": 10000,
    "why": "Cash received from owners."
   },
   {
    "label": "Payment of cash dividends",
    "amt": -12000,
    "why": "Cash paid to stockholders."
   }
  ],
  "non": [],
  "tinv": -50000,
  "tfin": 13000,
  "net": 6500,
  "cash25": 18000,
  "cash26": 24500,
  "opWork": "$36,000 net income + $11,000 depreciation \u2212 $2,000 gain \u00b1 changes in current assets and liabilities"
 },
 {
  "id": "summit",
  "name": "Summit Sports Shop",
  "style": "given",
  "num": 3,
  "bsA": [
   [
    "Cash",
    85000,
    40000
   ],
   [
    "Accounts receivable",
    21000,
    25000
   ],
   [
    "Inventory",
    68000,
    60000
   ],
   [
    "Prepaid expenses",
    2000,
    3000
   ],
   [
    "Long-term investments",
    20000,
    30000
   ],
   [
    "Equipment",
    160000,
    150000
   ],
   [
    "Accumulated depreciation",
    -58000,
    -55000
   ]
  ],
  "taA": [
   298000,
   253000
  ],
  "bsL": [
   [
    "Accounts payable",
    34000,
    28000
   ],
   [
    "Salaries payable",
    3000,
    4000
   ],
   [
    "Income taxes payable",
    4000,
    3000
   ],
   [
    "Notes payable (long-term)",
    40000,
    60000
   ],
   [
    "Common stock",
    130000,
    100000
   ],
   [
    "Retained earnings",
    87000,
    58000
   ]
  ],
  "taL": [
   298000,
   253000
  ],
  "is": [
   [
    "Sales revenue",
    450000
   ],
   [
    "Cost of goods sold",
    270000
   ],
   [
    "Gross profit",
    180000
   ],
   [
    "Operating expenses",
    98000
   ],
   [
    "Depreciation expense",
    18000
   ],
   [
    "Loss on sale of equipment",
    3000
   ],
   [
    "Income before income taxes",
    61000
   ],
   [
    "Income tax expense",
    16000
   ],
   [
    "Net income",
    45000
   ]
  ],
  "info": [
   "Long-term investments that cost $10,000 were sold for $10,000 cash.",
   "Equipment that cost $25,000, with accumulated depreciation of $15,000, was sold for $7,000 cash.",
   "New equipment was purchased for $35,000 cash.",
   "A $20,000 note payable was paid off in cash.",
   "Common stock was issued for $30,000 cash.",
   "Cash dividends of $16,000 were declared and paid."
  ],
  "op": 69000,
  "inv": [
   {
    "label": "Sale of long-term investments",
    "amt": 10000,
    "why": "Cash received from selling the investments."
   },
   {
    "label": "Sale of equipment",
    "amt": 7000,
    "why": "Cash received from the sale: $7,000. Use the cash, not the loss (the loss is fixed in the operating section)."
   },
   {
    "label": "Purchase of equipment",
    "amt": -35000,
    "why": "Cash paid for new equipment."
   }
  ],
  "fin": [
   {
    "label": "Repayment of notes payable",
    "amt": -20000,
    "why": "Cash paid to the lender (principal)."
   },
   {
    "label": "Issuance of common stock",
    "amt": 30000,
    "why": "Cash received from owners."
   },
   {
    "label": "Payment of cash dividends",
    "amt": -16000,
    "why": "Cash paid to stockholders."
   }
  ],
  "non": [],
  "tinv": -18000,
  "tfin": -6000,
  "net": 45000,
  "cash25": 40000,
  "cash26": 85000,
  "opWork": "$45,000 net income + $18,000 depreciation + $3,000 loss \u00b1 changes in current assets and liabilities"
 },
 {
  "id": "harbor",
  "name": "Harbor Light Candle Co.",
  "style": "figure",
  "num": 4,
  "bsA": [
   [
    "Cash",
    42500,
    30000
   ],
   [
    "Accounts receivable",
    25000,
    22000
   ],
   [
    "Inventory",
    30000,
    35000
   ],
   [
    "Prepaid expenses",
    5000,
    4000
   ],
   [
    "Land",
    70000,
    50000
   ],
   [
    "Equipment",
    132000,
    120000
   ],
   [
    "Accumulated depreciation",
    -44000,
    -40000
   ]
  ],
  "taA": [
   260500,
   221000
  ],
  "bsL": [
   [
    "Accounts payable",
    16000,
    18000
   ],
   [
    "Wages payable",
    4500,
    3000
   ],
   [
    "Unearned revenue",
    7000,
    5000
   ],
   [
    "Notes payable (long-term)",
    50000,
    45000
   ],
   [
    "Common stock",
    85000,
    75000
   ],
   [
    "Retained earnings",
    98000,
    75000
   ]
  ],
  "taL": [
   260500,
   221000
  ],
  "is": [
   [
    "Sales revenue",
    330000
   ],
   [
    "Cost of goods sold",
    198000
   ],
   [
    "Gross profit",
    132000
   ],
   [
    "Operating expenses",
    77000
   ],
   [
    "Depreciation expense",
    14000
   ],
   [
    "Income from operations",
    41000
   ],
   [
    "Gain on sale of equipment",
    3000
   ],
   [
    "Income before income taxes",
    44000
   ],
   [
    "Income tax expense",
    10000
   ],
   [
    "Net income",
    34000
   ]
  ],
  "info": [
   "Equipment that cost $16,000, with accumulated depreciation of $10,000, was sold for $9,000 cash.",
   "Additional equipment was purchased for cash.",
   "Land was acquired by issuing a $20,000 long-term note payable. No cash changed hands.",
   "Some notes payable were paid off in cash. No new notes were issued in cash.",
   "Common stock was issued for cash.",
   "Cash dividends were declared and paid."
  ],
  "op": 47500,
  "inv": [
   {
    "label": "Sale of equipment",
    "amt": 9000,
    "why": "Cash received from the sale: $9,000. Use the cash, not the gain (the gain is fixed in the operating section)."
   },
   {
    "label": "Purchase of equipment",
    "amt": -28000,
    "why": "Equipment: beginning $120,000 \u2212 cost of equipment sold $16,000 + purchases = ending $132,000. So purchases = $28,000, paid in cash."
   }
  ],
  "fin": [
   {
    "label": "Repayment of notes payable",
    "amt": -15000,
    "why": "Notes payable: beginning $45,000 + new non-cash note $20,000 \u2212 repaid = ending $50,000. So $15,000 was repaid in cash."
   },
   {
    "label": "Issuance of common stock",
    "amt": 10000,
    "why": "Common stock went from $75,000 to $85,000, so $10,000 was issued for cash."
   },
   {
    "label": "Payment of cash dividends",
    "amt": -11000,
    "why": "Retained earnings: beginning $75,000 + net income $34,000 \u2212 dividends = ending $98,000. So dividends = $11,000."
   }
  ],
  "non": [
   {
    "label": "Purchase of land by issuing a note payable",
    "amt": 20000,
    "why": "No cash changed hands, so it goes below the statement as a non-cash activity."
   }
  ],
  "tinv": -19000,
  "tfin": -16000,
  "net": 12500,
  "cash25": 30000,
  "cash26": 42500,
  "opWork": "$34,000 net income + $14,000 depreciation \u2212 $3,000 gain \u00b1 changes in current assets and liabilities"
 },
 {
  "id": "cedar",
  "name": "Cedar Ridge Outfitters",
  "style": "figure",
  "num": 5,
  "bsA": [
   [
    "Cash",
    96000,
    52000
   ],
   [
    "Accounts receivable",
    24000,
    30000
   ],
   [
    "Inventory",
    52000,
    48000
   ],
   [
    "Prepaid expenses",
    3000,
    5000
   ],
   [
    "Long-term investments",
    35000,
    20000
   ],
   [
    "Equipment",
    205000,
    160000
   ],
   [
    "Accumulated depreciation",
    -65000,
    -60000
   ]
  ],
  "taA": [
   350000,
   255000
  ],
  "bsL": [
   [
    "Accounts payable",
    29000,
    26000
   ],
   [
    "Salaries payable",
    4000,
    5000
   ],
   [
    "Income taxes payable",
    5000,
    4000
   ],
   [
    "Notes payable (long-term)",
    50000,
    30000
   ],
   [
    "Common stock",
    130000,
    90000
   ],
   [
    "Retained earnings",
    132000,
    100000
   ]
  ],
  "taL": [
   350000,
   255000
  ],
  "is": [
   [
    "Sales revenue",
    480000
   ],
   [
    "Cost of goods sold",
    288000
   ],
   [
    "Gross profit",
    192000
   ],
   [
    "Operating expenses",
    105000
   ],
   [
    "Depreciation expense",
    17000
   ],
   [
    "Loss on sale of equipment",
    3000
   ],
   [
    "Income before income taxes",
    67000
   ],
   [
    "Income tax expense",
    17000
   ],
   [
    "Net income",
    50000
   ]
  ],
  "info": [
   "Equipment that cost $20,000, with accumulated depreciation of $12,000, was sold for $5,000 cash.",
   "Additional equipment was purchased for cash.",
   "Additional long-term investments were purchased for cash. None were sold.",
   "Equipment worth $25,000 was acquired by issuing common stock. No cash changed hands.",
   "Additional money was borrowed on long-term notes. No notes were repaid.",
   "Common stock was also issued for cash.",
   "Cash dividends were declared and paid."
  ],
  "op": 77000,
  "inv": [
   {
    "label": "Sale of equipment",
    "amt": 5000,
    "why": "Cash received from the sale: $5,000. Use the cash, not the loss (the loss is fixed in the operating section)."
   },
   {
    "label": "Purchase of equipment",
    "amt": -40000,
    "why": "Equipment: beginning $160,000 \u2212 cost of equipment sold $20,000 + equipment from stock $25,000 + purchases = ending $205,000. So purchases = $40,000, paid in cash."
   },
   {
    "label": "Purchase of long-term investments",
    "amt": -15000,
    "why": "Long-term investments went from $20,000 to $35,000, and none were sold, so $15,000 was purchased."
   }
  ],
  "fin": [
   {
    "label": "Issuance of notes payable",
    "amt": 20000,
    "why": "Notes payable went from $30,000 to $50,000 and none were repaid, so $20,000 was borrowed."
   },
   {
    "label": "Issuance of common stock",
    "amt": 15000,
    "why": "Common stock went from $90,000 to $130,000. $25,000 of that was the non-cash stock for equipment, so $15,000 was issued for cash."
   },
   {
    "label": "Payment of cash dividends",
    "amt": -18000,
    "why": "Retained earnings: beginning $100,000 + net income $50,000 \u2212 dividends = ending $132,000. So dividends = $18,000."
   }
  ],
  "non": [
   {
    "label": "Purchase of equipment by issuing common stock",
    "amt": 25000,
    "why": "No cash changed hands, so it goes below the statement as a non-cash activity."
   }
  ],
  "tinv": -50000,
  "tfin": 17000,
  "net": 44000,
  "cash25": 52000,
  "cash26": 96000,
  "opWork": "$50,000 net income + $17,000 depreciation + $3,000 loss \u00b1 changes in current assets and liabilities"
 },
 {
  "id": "bluefern",
  "name": "Blue Fern Pet Supply",
  "style": "figure",
  "num": 6,
  "bsA": [
   [
    "Cash",
    68000,
    60000
   ],
   [
    "Accounts receivable",
    22000,
    18000
   ],
   [
    "Inventory",
    48000,
    42000
   ],
   [
    "Prepaid expenses",
    4000,
    3000
   ],
   [
    "Land",
    40000,
    70000
   ],
   [
    "Equipment",
    132000,
    110000
   ],
   [
    "Accumulated depreciation",
    -58000,
    -45000
   ]
  ],
  "taA": [
   256000,
   258000
  ],
  "bsL": [
   [
    "Accounts payable",
    17000,
    20000
   ],
   [
    "Wages payable",
    3000,
    2000
   ],
   [
    "Unearned revenue",
    3000,
    4000
   ],
   [
    "Notes payable (long-term)",
    30000,
    55000
   ],
   [
    "Common stock",
    85000,
    80000
   ],
   [
    "Retained earnings",
    118000,
    97000
   ]
  ],
  "taL": [
   256000,
   258000
  ],
  "is": [
   [
    "Sales revenue",
    300000
   ],
   [
    "Cost of goods sold",
    180000
   ],
   [
    "Gross profit",
    120000
   ],
   [
    "Operating expenses",
    76000
   ],
   [
    "Depreciation expense",
    13000
   ],
   [
    "Income from operations",
    31000
   ],
   [
    "Gain on sale of land",
    8000
   ],
   [
    "Income before income taxes",
    39000
   ],
   [
    "Income tax expense",
    9000
   ],
   [
    "Net income",
    30000
   ]
  ],
  "info": [
   "Land that cost $30,000 was sold for $38,000 cash.",
   "Additional equipment was purchased for cash.",
   "Some notes payable were paid off in cash. No new notes were issued in cash.",
   "Common stock was issued for cash.",
   "Cash dividends were declared and paid."
  ],
  "op": 21000,
  "inv": [
   {
    "label": "Sale of land",
    "amt": 38000,
    "why": "Cash received: $38,000. The $8,000 gain was taken out of the operating section."
   },
   {
    "label": "Purchase of equipment",
    "amt": -22000,
    "why": "Equipment: beginning $110,000 + purchases = ending $132,000. So purchases = $22,000, paid in cash."
   }
  ],
  "fin": [
   {
    "label": "Repayment of notes payable",
    "amt": -25000,
    "why": "Notes payable: beginning $55,000 \u2212 repaid = ending $30,000. So $25,000 was repaid in cash."
   },
   {
    "label": "Issuance of common stock",
    "amt": 5000,
    "why": "Common stock went from $80,000 to $85,000, so $5,000 was issued for cash."
   },
   {
    "label": "Payment of cash dividends",
    "amt": -9000,
    "why": "Retained earnings: beginning $97,000 + net income $30,000 \u2212 dividends = ending $118,000. So dividends = $9,000."
   }
  ],
  "non": [],
  "tinv": 16000,
  "tfin": -29000,
  "net": 8000,
  "cash25": 60000,
  "cash26": 68000,
  "opWork": "$30,000 net income + $13,000 depreciation \u2212 $8,000 gain \u00b1 changes in current assets and liabilities"
 }
];
