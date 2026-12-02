"""Idempotent setup: `cd /app/backend && python seed.py` — creates indexes, the admin account, and the default profile if missing."""

import asyncio

from lib.auth import ensure_admin
from lib.db import ensure_indexes
from lib.seed_data import seed_if_empty


async def main() -> None:
    await ensure_indexes()
    await ensure_admin()
    await seed_if_empty()
    print("seed done")


if __name__ == "__main__":
    asyncio.run(main())
