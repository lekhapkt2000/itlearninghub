import datetime as dt
import pandas as pd
from odoo_client import call, search_read

dem = lambda model, *domain: call(model, "search_count", domain=list(domain))
bang = lambda model, domain, cot: pd.DataFrame(search_read(model, list(domain), cot), columns=cot)
HD = lambda loai: (["move_type", "=", loai], ["state", "=", "posted"])
KHO = lambda loai: (["picking_type_code", "=", loai], ["state", "=", "done"])

# PART 1: Minimum quantities
SO_LUONG = [
    ("Categories", 20, "product.category"),
    ("Products", 500, "product.template"),
    ("Customers", 1000, "res.partner", ["customer_rank", ">", 0]),
    ("Vendors", 1000, "res.partner", ["supplier_rank", ">", 0]),
    ("Users", 5, "res.users", ["share", "=", False]),
    ("Warehouses", 3, "stock.warehouse"),
    ("Locations", 30, "stock.location", ["usage", "=", "internal"]),
    ("Opportunities", 100, "crm.lead", ["type", "=", "opportunity"]),
    ("Quotations", 100, "sale.order"),
    ("Sales orders", 50, "sale.order", ["state", "=", "sale"]),
    ("RFQ", 100, "purchase.order"),
    ("Purchase orders", 50, "purchase.order", ["state", "in", ["purchase", "done"]]),
    ("Deliveries", 50, "stock.picking", *KHO("outgoing")),
    ("Receipts", 50, "stock.picking", *KHO("incoming")),
    ("Invoices", 50, "account.move", *HD("out_invoice")),
    ("Vendor bills", 50, "account.move", *HD("in_invoice")),
    ("Credit note", 10, "account.move", *HD("out_refund")),
    ("Debit note", 10, "account.move", ["debit_origin_id", "!=", False], ["state", "=", "posted"]),
]
thieu = 0
for ten, can, model, *domain in SO_LUONG:
    n = dem(model, *domain)
    thieu += n < can
    print(f"{ten:16}{n:>7} / {can:<6}{'PASS' if n >= can else 'SHORT'}")

stage = bang("crm.lead", [["type", "=", "opportunity"]], ["stage_id"]).stage_id.astype(str).value_counts()
thieu += stage.empty or stage.min() < 10
print("Opportunities per stage, at least 10 in each:", stage.tolist())

# PART 2: Integrity rules. Each rule counts the documents that VIOLATE it, every line must be 0
nay = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
hang = bang("product.template", [["sale_ok", "=", True]], ["standard_price", "list_price"])
pol = bang("purchase.order.line", [["order_id.state", "in", ["purchase", "done"]]],
           ["product_qty", "qty_received", "qty_invoiced"])
so = {r["name"]: r["date_order"] for r in search_read("sale.order", [["state", "=", "sale"]], ["name", "date_order"])}
giao = search_read("stock.picking", KHO("outgoing"), ["origin", "date_done"])
bill = bang("account.move", HD("in_invoice"), ["partner_id", "ref"])
bill["ncc"] = bill.partner_id.str[0]
LUAT = {
    "T1 Negative stock": dem("stock.quant", ["quantity", "<", 0], ["location_id.usage", "=", "internal"]),
    "T2 Cost equal to or above price": int((hang.standard_price >= hang.list_price).sum()),
    "T3 Delivered before order confirmation": sum(r["origin"] in so and r["date_done"] < so[r["origin"]] for r in giao),
    "T4 Delivered, not invoiced": dem("sale.order", ["state", "=", "sale"], ["invoice_status", "=", "to invoice"]),
    "T5 Received more than ordered": int((pol.qty_received > pol.product_qty).sum()),
    "T6 Billed more than received": int((pol.qty_invoiced > pol.qty_received).sum()),
    "T7 Vendor bill number duplicate or missing": int((bill.duplicated(["ncc", "ref"]) | ~bill.ref.astype(bool)).sum()),
    "T8 Overdue stock transfers": dem("stock.picking", ["state", "in", ["confirmed", "assigned"]],
                                           ["scheduled_date", "<", nay]),
}
for ten, n in LUAT.items():
    print(f"{ten:42}{n:>6}  {'PASS' if n == 0 else 'VIOLATION'}")
print("RESULT:", "GATE PASSED" if not thieu and not any(LUAT.values()) else "GATE NOT PASSED")
