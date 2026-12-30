"""A minimal library for calling Odoo through the JSON-2 API."""
import os
import requests

URL = os.environ["ODOO_URL"].rstrip("/")     # for example http://localhost:8069
DB = os.environ.get("ODOO_DB")               # needed when the server has several DBs
KEY = os.environ["ODOO_API_KEY"]             # never write the key in code

_s = requests.Session()
_s.headers.update({"Authorization": f"bearer {KEY}",
                   "Content-Type": "application/json; charset=utf-8"})
if DB:
    _s.headers["X-Odoo-Database"] = DB


class OdooError(RuntimeError):
    pass


def call(model, method, **kwargs):
    """Calls model.method with named parameters, raises OdooError on failure."""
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
    """Creates missing records, compared by the field khoa. Rerunning creates no duplicates."""
    gia_tri = [v[khoa] for v in vals_list]
    co = {r[khoa]: r["id"] for r in search_read(model, [[khoa, "in", gia_tri]], [khoa])}
    moi = list({v[khoa]: v for v in vals_list if v[khoa] not in co}.values())
    for i in range(0, len(moi), size):
        lo = moi[i:i + size]
        co.update(zip([v[khoa] for v in lo], call(model, "create", vals_list=lo)))
    return co                                # {key value: id}
