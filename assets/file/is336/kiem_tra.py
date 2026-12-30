import datetime as dt
import pandas as pd
from odoo_client import call, search_read

dem = lambda model, *domain: call(model, "search_count", domain=list(domain))
bang = lambda model, domain, cot: pd.DataFrame(search_read(model, list(domain), cot), columns=cot)
HD = lambda loai: (["move_type", "=", loai], ["state", "=", "posted"])
KHO = lambda loai: (["picking_type_code", "=", loai], ["state", "=", "done"])

# PHẦN 1: Đủ số lượng tối thiểu
SO_LUONG = [
    ("Nhóm sản phẩm", 20, "product.category"),
    ("Sản phẩm", 500, "product.template"),
    ("Khách hàng", 1000, "res.partner", ["customer_rank", ">", 0]),
    ("Nhà cung cấp", 1000, "res.partner", ["supplier_rank", ">", 0]),
    ("Người dùng", 5, "res.users", ["share", "=", False]),
    ("Kho", 3, "stock.warehouse"),
    ("Vị trí kho", 30, "stock.location", ["usage", "=", "internal"]),
    ("Cơ hội", 100, "crm.lead", ["type", "=", "opportunity"]),
    ("Báo giá", 100, "sale.order"),
    ("Đơn bán", 50, "sale.order", ["state", "=", "sale"]),
    ("RFQ", 100, "purchase.order"),
    ("Đơn mua", 50, "purchase.order", ["state", "in", ["purchase", "done"]]),
    ("Phiếu giao", 50, "stock.picking", *KHO("outgoing")),
    ("Phiếu nhập", 50, "stock.picking", *KHO("incoming")),
    ("Hóa đơn bán", 50, "account.move", *HD("out_invoice")),
    ("Hóa đơn mua", 50, "account.move", *HD("in_invoice")),
    ("Credit note", 10, "account.move", *HD("out_refund")),
    ("Debit note", 10, "account.move", ["debit_origin_id", "!=", False], ["state", "=", "posted"]),
]
thieu = 0
for ten, can, model, *domain in SO_LUONG:
    n = dem(model, *domain)
    thieu += n < can
    print(f"{ten:16}{n:>7} / {can:<6}{'ĐẠT' if n >= can else 'THIẾU'}")

stage = bang("crm.lead", [["type", "=", "opportunity"]], ["stage_id"]).stage_id.astype(str).value_counts()
thieu += stage.empty or stage.min() < 10
print("Cơ hội theo stage, mỗi stage tối thiểu 10:", stage.tolist())

# PHẦN 2: Luật toàn vẹn. Mỗi luật đếm số chứng từ VI PHẠM, mọi dòng phải bằng 0
nay = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
hang = bang("product.template", [["sale_ok", "=", True]], ["standard_price", "list_price"])
pol = bang("purchase.order.line", [["order_id.state", "in", ["purchase", "done"]]],
           ["product_qty", "qty_received", "qty_invoiced"])
so = {r["name"]: r["date_order"] for r in search_read("sale.order", [["state", "=", "sale"]], ["name", "date_order"])}
giao = search_read("stock.picking", KHO("outgoing"), ["origin", "date_done"])
bill = bang("account.move", HD("in_invoice"), ["partner_id", "ref"])
bill["ncc"] = bill.partner_id.str[0]
LUAT = {
    "T1 Tồn kho âm": dem("stock.quant", ["quantity", "<", 0], ["location_id.usage", "=", "internal"]),
    "T2 Giá vốn từ bằng tới cao hơn giá bán": int((hang.standard_price >= hang.list_price).sum()),
    "T3 Giao trước khi xác nhận đơn": sum(r["origin"] in so and r["date_done"] < so[r["origin"]] for r in giao),
    "T4 Đã giao, chưa xuất hóa đơn": dem("sale.order", ["state", "=", "sale"], ["invoice_status", "=", "to invoice"]),
    "T5 Nhận nhiều hơn đặt": int((pol.qty_received > pol.product_qty).sum()),
    "T6 Hóa đơn mua vượt số đã nhận": int((pol.qty_invoiced > pol.qty_received).sum()),
    "T7 Hóa đơn mua trùng số hoặc thiếu số": int((bill.duplicated(["ncc", "ref"]) | ~bill.ref.astype(bool)).sum()),
    "T8 Phiếu kho quá hạn chưa xử lý": dem("stock.picking", ["state", "in", ["confirmed", "assigned"]],
                                           ["scheduled_date", "<", nay]),
}
for ten, n in LUAT.items():
    print(f"{ten:42}{n:>6}  {'ĐẠT' if n == 0 else 'VI PHẠM'}")
print("KẾT LUẬN:", "QUA CỔNG" if not thieu and not any(LUAT.values()) else "CHƯA QUA CỔNG")
