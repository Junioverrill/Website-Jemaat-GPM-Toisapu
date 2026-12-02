"""Criterion: Admin Data Jemaat shows counts only, no personal data (sektor-data API + /api/members 404)."""

import httpx
import pytest

ADMIN_EMAIL = "admin@gpmtoisapu.org"
ADMIN_PASSWORD = "Toisapu2026!"


@pytest.fixture
def admin_client(client: httpx.Client):
    r = client.post("/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, r.text
    yield client


def test_members_endpoint_removed(client: httpx.Client):
    r = client.get("/members")
    assert r.status_code == 404, r.text


def test_sektor_data_get_requires_admin(client: httpx.Client):
    r = client.get("/sektor-data")
    assert r.status_code in (401, 403), r.text


def test_sektor_data_save_and_stats_reflect(admin_client: httpx.Client):
    # fetch current data to restore afterwards
    before = admin_client.get("/sektor-data")
    assert before.status_code == 200, before.text
    original = before.json()

    payload = {"items": [
        {**{k: v for k, v in row.items() if k != "diperbarui"}} for row in original
    ]}
    # bump "Damai" sektor with a known delta we can verify in /stats
    for it in payload["items"]:
        if it["sektor"] == "Damai":
            it["laki"] += 3
            it["perempuan"] += 2

    r = admin_client.put("/sektor-data", json=payload)
    assert r.status_code == 200, r.text
    rows = r.json()
    damai = next(row for row in rows if row["sektor"] == "Damai")
    assert damai["laki"] == next(it for it in payload["items"] if it["sektor"] == "Damai")["laki"]

    stats = admin_client.get("/stats")
    assert stats.status_code == 200
    sektor_stat = next(s for s in stats.json()["sektor"] if s["sektor"] == "Damai")
    assert sektor_stat["jiwa"] == damai["laki"] + damai["perempuan"]

    # restore original values
    restore_payload = {"items": [{k: v for k, v in row.items() if k != "diperbarui"} for row in original]}
    r2 = admin_client.put("/sektor-data", json=restore_payload)
    assert r2.status_code == 200, r2.text


def test_sektor_data_baptis_exceeding_jiwa_rejected(admin_client: httpx.Client):
    before = admin_client.get("/sektor-data")
    original = before.json()
    payload = {"items": [{k: v for k, v in row.items() if k != "diperbarui"} for row in original]}
    target = next(it for it in payload["items"] if it["sektor"] == "Getsemani")
    target["laki"] = 1
    target["perempuan"] = 0
    target["baptis"] = 50  # way more than jiwa=1
    r = admin_client.put("/sektor-data", json=payload)
    assert r.status_code == 400, r.text
    assert "baptis" in r.json()["detail"].lower() or "jiwa" in r.json()["detail"].lower()
