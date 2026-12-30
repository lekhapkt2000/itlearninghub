"""Thư viện tối thiểu gọi Odoo qua JSON-2 API."""
import os
import requests

URL = os.environ["ODOO_URL"].rstrip("/")     # ví dụ http://localhost:8069
DB = os.environ.get("ODOO_DB")               # cần khi server có nhiều DB
KEY = os.environ["ODOO_API_KEY"]             # không bao giờ ghi key vào code

_s = requests.Session()
_s.headers.update({"Authorization": f"bearer {KEY}",
                   "Content-Type": "application/json; charset=utf-8"})
if DB:
    _s.headers["X-Odoo-Database"] = DB


class OdooError(RuntimeError):
    pass


def call(model, method, **kwargs):
    """Gọi model.method với tham số theo tên, lỗi thì ném OdooError."""
    r = _s.post(f"{URL}/json/2/{model}/{method}", json=kwargs, timeout=120)
    if r.status_code != 200:
        try:
            e = r.json()
            msg = f"{e.get('name')}: {e.get('message')}"
        except ValueError:
            msg = r.text[:500]
        raise OdooError(f"{model}.{method} -> HTTP {r.status_code} {msg}")
    return r.json()


def search_read(model, domain=None, fields=None, limit=None, order=None):
    args = {"domain": domain or [], "fields": fields or []}
    if limit:
        args["limit"] = limit
    if order:
        args["order"] = order
    return call(model, "search_read", **args)


def tim_hoac_tao(model, khoa, vals_list, size=100):
    """Tạo bản ghi chưa có, so theo trường khoa. Chạy lại không sinh bản ghi trùng."""
    gia_tri = [v[khoa] for v in vals_list]
    co = {r[khoa]: r["id"] for r in search_read(model, [[khoa, "in", gia_tri]], [khoa])}
    moi = list({v[khoa]: v for v in vals_list if v[khoa] not in co}.values())
    for i in range(0, len(moi), size):
        lo = moi[i:i + size]
        co.update(zip([v[khoa] for v in lo], call(model, "create", vals_list=lo)))
    return co                                # {giá trị khóa: id}
