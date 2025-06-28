#!/usr/bin/env python3
# scraper/autodiler_requests.py

from __future__ import annotations

import argparse
import concurrent.futures as cf
import csv
import random
import re
import time
from pathlib import Path
from typing import Any, Dict, List
from utils.autodiler_utils import parseBrandId
import urllib.parse
import requests
from bs4 import BeautifulSoup

# ───────────────────────── configuration ──────────────────────────

BASE: str = "https://autodiler.me"
"""
SEARCH: str = (
    BASE
    + "/automobili/pretraga?pageNumber={page}"
    + "&formStyle=basic&brandsText=&citiesText=&sortBy=dateDesc"
)
"""
SEARCH: str = (
    BASE + "/automobili/pretraga"
)
HEADERS: dict[str, str] = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15"
    )
}


# ─────────────────────────── helpers ──────────────────────────────

def _clean_digits(text: str | None) -> int:
    """Strip non‑digits and return an int (0 if empty)."""
    digits = re.sub(r"[^\d]", "", text or "")
    return int(digits) if digits else 0


def _main_info(soup: BeautifulSoup) -> dict[str, str]:
    """Return key/value pairs from the *glavne informacije* block."""
    out: dict[str, str] = {}
    for div in soup.select("div.oglasi-glavne-informacije-item"):
        ps = div.find_all("p")
        if len(ps) >= 2:
            value = ps[0].get_text(strip=True)
            label = ps[1].get_text(strip=True).rstrip(":")
            out[label] = value
    return out


def _basic_info(soup: BeautifulSoup) -> dict[str, str]:
    """Return key/value pairs from the *osnovne informacije* list."""
    out: dict[str, str] = {}
    for li in soup.select("div.oglasi-osnovne-informacije li"):
        label_tag = li.select_one("p")
        value_tag = li.select_one("span")
        if label_tag and value_tag:
            label = label_tag.get_text(strip=True).rstrip(":")
            value = value_tag.get_text(strip=True)
            out[label] = value
    return out

def _is_from_year_2025(ad_date: str) -> bool:
    if isinstance(ad_date, str) and ad_date.count(".") == 2:
        parts = ad_date.strip().split(".")
        return len(parts) == 3 and parts[2] == "2025"
    return True

def _is_from_year_25(ad_date: str) -> bool:
    if isinstance(ad_date, str) and ad_date.count(".") == 2:
        parts = ad_date.strip().split(".")
        return len(parts) == 3 and parts[2] == "25"
    return True

# ─────────────────────── single‑listing scraper ───────────────────

def one_listing(url: str) -> dict[str, Any]:
    """Scrape a single advert page into a dictionary.

    Returns an **empty dict** on any failure so the caller can decide what to do.
    """
    try:
        r = requests.get(url, headers=HEADERS, timeout=60)
        r.raise_for_status()
        soup = BeautifulSoup(r.text, "lxml")

        # Check if the date is okay
        ad_date = soup.select_one("div.oglasi-datum p")
        ad_date = ad_date.get_text(strip=True) if ad_date else ""
        if not _is_from_year_2025(ad_date):
            return {}

        # 1) Brand / model from the headline
        brand: str = ""
        model: str = ""
        headline_tag = soup.select_one("h1.oglasi-headline-model")
        if headline_tag:
            parts = [p.strip() for p in headline_tag.get_text(strip=True).split(" - ")]
            if len(parts) >= 2:
                brand, model = parts[0], parts[1]

        # 2) Main + basic info sections
        info: dict[str, Any] = {}
        info.update(_main_info(soup))
        info.update(_basic_info(soup))

        # 3) Price
        price_tag = soup.select_one("div.cena p")
        info["price"] = _clean_digits(price_tag.get_text(strip=True) if price_tag else "")
        
        # 4) Hero image (first <img> inside .oglas-item-slika.detail)
        img_tag = soup.select_one("div.oglas-item-slika.detail img")
        info["image_url"] = (
            img_tag.get("src") if img_tag else ""
        ) or (img_tag.get("data-src") if img_tag else "") or ""

        # 5) Convenience extras for downstream code
        info["Marka"] = brand
        info["Model"] = model
        info["sifra_oglasa"] = url.rsplit("-", 1)[-1]
        info["url"] = url
        info["date"] = ad_date
        return info
    except Exception as e:  # noqa: BLE001
        print(f"❌ Error in one_listing {url}: {e!r}")
        return {}


# ─────────────────────── search-result parser ────────────────────

def page_urls(page: int, brand_name: str, brand_id: int) -> List[str]:
    """Return every advert URL from one search‑results page."""
    try:
        params = {
            "pageNumber": page,
            "formStyle": "basic",
            "brands": f'["{brand_id}"]',
            "brandsText": f'["{brand_name}"]',
            "country" : 1,
            "sortBy": "dateDesc",
        }

        query = urllib.parse.urlencode(params)
        full_url = f"{SEARCH}?{query}"
        # print(f"🌐 Fetching: {full_url}")
        r = requests.get(full_url, headers=HEADERS, timeout=300)
        r.raise_for_status()
        soup = BeautifulSoup(r.text, "lxml")
       
        first_ad = soup.select_one("div.oglasi-vreme")
        if first_ad and not _is_from_year_25(first_ad.get_text(strip=True)):
            return []
        
        links = {
            BASE + a["href"].split("?", 1)[0]
            for a in soup.select("a.oglasi-item-heading[href]")
        }
        return list(links)
    except Exception as e:  # noqa: BLE001
        print(f"❌ Error fetching page {page}: {e!r}")
        return []


# ───────────────────────── orchestrator ──────────────────────────

def scrape_autodiler(
    *,
    start_page: int = 1,
    max_pages: int | None = None,
    workers: int = 12,
    brand_name : str = "audi",
    brand_id : int = 16,
    out: str = "data/autodiler.csv",
    delay_range: tuple[float, float] = (2.0, 5.0),
) -> None:
    """High‑level controller that glues everything together."""
    urls: List[str] = []
    bad_urls: List[str] = []

    # 1) Discover URLs page‑by‑page -----------------------------------
    page = start_page
    while True:
        new_urls = page_urls(page, brand_name, brand_id)
        if not new_urls:
            print(f"🛑  No URLs on page {page}, stopping discovery.")
            break

        urls.extend(new_urls)
        print(f"📄  Page {page}: {len(new_urls)} listings (total {len(urls)})")

        page += 1
        if max_pages and page > start_page + max_pages - 1:
            break
        time.sleep(random.uniform(*delay_range))

    if not urls:
        print("⚠️  No URLs discovered; aborting scrape.")
        return

    # 2) Scrape each listing in parallel ------------------------------
    rows: List[Dict[str, Any]] = []
    with cf.ThreadPoolExecutor(max_workers=workers) as pool:
        futures = {pool.submit(one_listing, u): u for u in urls}
        for i, future in enumerate(cf.as_completed(futures), 1):
            url = futures[future]
            try:
                rec = future.result()
                if rec.get("Marka") and rec.get("Model"):
                    rows.append(rec)
                else:
                    bad_urls.append(url)
            except Exception as e:  # noqa: BLE001
                print(f"❌ Scrape error on {url}: {e!r}")
                bad_urls.append(url)

            if i % 100 == 0:
                print(f"⏩  {i}/{len(urls)} listings processed…")

    print(f"✅  Scraping finished: {len(rows)} successful, {len(bad_urls)} failed.")

    # 3) Decide header -------------------------------------------------
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    file_exists = Path(out).exists()

    if file_exists:
        with Path(out).open("r", newline="", encoding="utf-8") as fh:
            existing_header = next(csv.reader(fh))
        fieldnames = existing_header
    else:
        fieldnames = sorted({k for rec in rows for k in rec.keys()})

    # 4) Append rows ---------------------------------------------------
    mode = "a" if file_exists else "w"  # "a" implies creating if needed
    with Path(out).open(mode, newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=fieldnames, extrasaction="ignore")
        if not file_exists:
            writer.writeheader()
        writer.writerows(rows)
    print(f"💾  Added {len(rows)} rows → {out}")

    # 5) Write faulty URLs, if any ------------------------------------
    if bad_urls:
        bad_file = out.replace(".csv", "_bad.csv")
        with Path(bad_file).open("a", newline="", encoding="utf-8") as fh:
            writer = csv.writer(fh)
            if fh.tell() == 0:
                writer.writerow(["url"])
            writer.writerows([[u] for u in bad_urls])
        print(f"⚠️  Logged {len(bad_urls)} bad URLs → {bad_file}")


# ─────────────────────────── CLI entry point ─────────────────────

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Scrape autodiler.me classifieds to CSV and APPEND to existing file.")
    parser.add_argument("--start-page", type=int, default=1, help="First results page to scrape")
    parser.add_argument("--max-pages", type=int, help="Number of pages to scrape")
    parser.add_argument("--out", type=str, default="data/autodiler.csv", help="Output CSV path")
    parser.add_argument("--workers", type=int, default=12, help="Thread pool size")
    #parser.add_argument("--brand", type=str, default="audi", help="Brand name to scrape")
    args = parser.parse_args()

    brands_ids = parseBrandId()
    for brand, brand_id in brands_ids.items():
        out = f"data/autodiler_all.csv"
        print(f"🚗 Now scraping for {brand}...")
        scrape_autodiler(
            start_page=args.start_page,
            max_pages=args.max_pages,
            workers=args.workers,
            brand_name=brand,
            brand_id=brand_id,
            out=out,
        )

