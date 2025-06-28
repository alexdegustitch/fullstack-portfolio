#!/usr/bin/env python3
# scraper/polovni_requests.py

import re
import csv
import time
import random
import requests
import argparse
import concurrent.futures as cf
from pathlib import Path
from os.path import exists
from bs4 import BeautifulSoup
from utils.preprocessing import COLUMNS_RS as COLUMNS  # canonical header

BASE   = "https://www.polovniautomobili.com"
SEARCH = (
    BASE +
    "/auto-oglasi/pretraga?page={page}"
    "&sort=renewDate_desc&city_distance=0&showOldNew=all&with_images=1"
)

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15"
    )
}


# ──────────────────────────── helpers ─────────────────────────────────────────

def _clean_digits(text: str) -> int:
    """Return just the numeric part of a price string (e.g. '12 300 €' → 12300)."""
    digits = re.sub(r"[^\d]", "", text or "")
    return int(digits) if digits else 0


def _pairwise_info(soup: BeautifulSoup) -> dict:
    """Extract label/value pairs from the spec table."""
    pairs = {}
    for row in soup.select("div.infoBox div.divider"):
        cells = row.select("div.uk-width-1-2")
        if len(cells) >= 2:
            label = cells[0].get_text(strip=True).rstrip(":")
            value = cells[1].get_text(strip=True)
            pairs[label] = value
    return pairs


def one_listing(url: str) -> dict:
    """Fetch a single ad page and return a dict of attributes."""
    try:
        r = requests.get(url, headers=HEADERS, timeout=10)
        r.raise_for_status()
        soup = BeautifulSoup(r.text, "lxml")

        info = _pairwise_info(soup)

        price_tag = soup.select_one("span.priceClassified")
        info["price"] = _clean_digits(price_tag.get_text(strip=True)) if price_tag else 0

        img = soup.select_one("img.js_counter")
        if img:
            info["image_url"] = img.get("src") or img.get("data-src") or ""
        else:
            info["image_url"] = ""

        info["url"] = url
        return info

    except Exception as e:
        print(f"❌ Error in one_listing {url}: {e!r}")
        return {}


def page_urls(page: int) -> list[str]:
    """Return all listing URLs from a search‐results page."""
    try:
        r = requests.get(SEARCH.format(page=page), headers=HEADERS, timeout=15)
        r.raise_for_status()
        soup = BeautifulSoup(r.text, "lxml")

        links = set()
        for article in soup.select("article"):
            link_tag = article.select_one("div.textContent a")
            if not link_tag:
                continue

            href = link_tag["href"].split("?", 1)[0]          
            if re.match(r"^/auto-oglasi/\d+/", href): 
                links.add(BASE + href)

        return list(links)

    except Exception as e:
        print(f"❌ Error fetching page {page}: {e!r}")
        return []


def _flush(batch: list[dict], out_file: str, header_written: bool) -> bool:
    """Write a batch to CSV using the canonical `COLUMNS` order."""
    if not batch:
        return header_written

    with open(out_file, "a", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(
            fh,
            fieldnames=COLUMNS,
            extrasaction="ignore",   
            restval=""              
        )
        if not header_written:
            writer.writeheader()
            header_written = True
        writer.writerows(batch)

    batch.clear()
    return header_written


# ─────────────────────────── main scraper ─────────────────────────────────────

def scrape_polovni(
    start_page: int = 1,
    max_pages: int | None = None,
    workers: int = 12,
    out: str = "data/polovni.csv",
    delay_range=(1, 2)
):
    scraped: list[dict] = []
    bad_urls: list[str]  = []
    urls: list[str]      = []

    # 1. Discover URLs
    try:
        page = start_page
        while True:
            new_urls = page_urls(page)
            if not new_urls:
                print(f"🛑 No URLs on page {page}, stopping.")
                break

            urls.extend(new_urls)
            print(f"📄 Page {page}: {len(new_urls)} listings (total {len(urls)})")

            page += 1
            if max_pages and page > start_page + max_pages - 1:
                break
            time.sleep(random.uniform(*delay_range))

    except Exception as e:
        print(f"❌ Error during URL discovery: {e!r}")
        print(f"   → Proceeding with {len(urls)} discovered URLs.")

    if not urls:
        print("⚠️ No URLs found; exiting.")
        return

    # 2. Prepare output CSV
    header_written = exists(out)
    Path(out).parent.mkdir(parents=True, exist_ok=True)

    # 3. Scrape in parallel and flush every 100 records
    count = 0
    with cf.ThreadPoolExecutor(max_workers=workers) as pool:
        futures = {pool.submit(one_listing, u): u for u in urls}

        for future in cf.as_completed(futures):
            count += 1
            url = futures[future]

            try:
                rec = future.result()
                if rec.get("Marka") and rec.get("Model"):
                    scraped.append(rec)
                else:
                    bad_urls.append(url)
            except Exception as e:
                print(f"❌ Scrape error on {url}: {e!r}")
                bad_urls.append(url)

            if count % 100 == 0:
                print(f"💾 Flushing {len(scraped)} listings after {count} fetched")
                header_written = _flush(scraped, out, header_written)

    # 4. Final flush
    header_written = _flush(scraped, out, header_written)

    # 5. Write any bad URLs
    if bad_urls:
        bad_file = out.replace(".csv", "_bad.csv")
        print(f"💾 Writing {len(bad_urls)} bad URLs to {bad_file}")
        Path(bad_file).parent.mkdir(parents=True, exist_ok=True)
        with open(bad_file, "w", newline="", encoding="utf-8") as fh:
            writer = csv.writer(fh)
            writer.writerow(["url"])
            writer.writerows([[u] for u in bad_urls])

    print(f"✅ Scraping complete: {count} listings processed")
    if bad_urls:
        print(f"⚠️ Skipped {len(bad_urls)} bad listings (listed in {bad_file})")


# ────────────────────────── CLI entry point ───────────────────────────────────

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--start-page", type=int, default=1, help="First search-results page")
    parser.add_argument("--max-pages",  type=int, help="How many pages to process")
    parser.add_argument("--out",        type=str, default="data/polovni.csv", help="Output CSV path")
    args = parser.parse_args()

    scrape_polovni(
        start_page=args.start_page,
        max_pages=args.max_pages,
        out=args.out
    )
