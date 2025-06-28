import re
import numpy as np
import pandas as pd

COLUMNS_RS = [
    "Atestiran", "Boja", "Boja enterijera", "Broj oglasa", "Broj rata",
    "Broj sedišta", "Broj vrata", "Broj šasije", "Domet sa punom baterijom (km)",
    "Emisiona klasa motora", "Fiksna cena", "Godište", "Gorivo",
    "Gotovinska uplata", "Kapacitet baterije", "Karoserija", "Kilometraža",
    "Klima", "Kredit", "Kubikaža", "Lizing", "Marka", "Materijal enterijera",
    "Menjač", "Model", "Način prodaje", "Oštećenje", "Plivajući zamajac",
    "Pogon", "Poreklo vozila", "Registrovan do", "Snaga motora", "Stanje",
    "Strana volana", "U ponudi od", "Učešće (depozit)", "Visina rate",
    "Vlasništvo", "Zamena", "Zemlja uvoza", "image_url", "price", "url"
]


COLUMN_MAP = {
    "Broj oglasa": "listing_id",
    "sifra_oglasa": "listing_id",
    "Boja" : "color", 
    "Boja spoljašnosti" : "color",
    "Broj sedišta" : "number_of_seats",
    "Broj sjedišta" : "number_of_seats",
    "Broj vrata": "number_of_doors",
    "Emisiona klasa motora" : "emission_class",
    "Emisioni standard" : "emission_class",
    "Godište" : "year",
    "Gorivo" : "fuel_type",
    "Karoserija" : "body_type",
    "Kilometraža" : "mileage",
    "Klima" : "ac",
    "Kubikaža" : "engine_size",
    "Marka" : "brand",
    "brand" : "brand",
    "Menjač" : "transmission",
    "Mjenjač" : "transmission",
    "Model" : "model",
    "model" : "model",
    "Pogon" : "drive_type",
    "Snaga motora" : "raw_power",
    "Kilovata" : "power_kw",
    "Konjska snaga" : "power_hp",
    "Stanje" : "condition",
    "price" : "price",
    "url" : "listing_url",
    "image_url" : "image_url"
}

def clean_mileage(value: str) -> int:
    if not isinstance(value, str):
        return None
    digits = re.sub(r"[^\d]", "", value)
    return int(digits) if digits else None

def clean_seats(value: str) -> int:
    if not isinstance(value, str):
        return None
    match = re.search(r"\d+", value)
    return int(match.group()) if match else None

def clean_doors(value: str) -> int:
    if not isinstance(value, str):
        return None
    nums = re.findall(r"\d+", value)
    return max(map(int, nums)) if nums else None

def clean_fuel(value: str) -> str:
    if not isinstance(value, str):
        return "other"
    value = value.lower()

    if "hibrid" in value:
        return "hybrid"
    if "elektr" in value:
        return "electric"
    if "dizel" in value:
        return "diesel"
    if "benzin" in value:
        return "petrol"
    return "other"

def clean_bodytype(value: str) -> str:
    if not isinstance(value, str):
        return "other"
    value = value.lower()
    if "minivan" in value:
        return "MiniVan"
    if "džip" in value or "suv" in value:
        return "Džip/SUV"
    if "kabriolet" in value:
        return "Kabriolet"
    return value

def clean_ac(value: str) -> str:
    if not isinstance(value, str):
        return "unknown"
    value = value.lower()
    if "automatska" in value:
        return "automatic"
    if "manuelna" in value:
        return "manual"
    if "nema" in value:
        return "no_ac"
    return "unknown"

def clean_engine_size(text: str) -> int | None:
    """
    Convert various engine-size formats to cubic centimetres (cc).
      • '2191cm3'      -> 2191
      • '2 191 cm3'    -> 2191
      • '2.2 l' or '2.2L' -> 2200
    Returns None if it can’t find a number.
    """
    if not isinstance(text, str):
        return None

    txt = text.lower().replace(" ", "")

    # Case 1: already in cubic centimetres (ends with 'cm3' or 'cc')
    if "cm3" in txt or "cc" in txt:
        digits = re.sub(r"[^\d]", "", txt)
        return int(digits) if digits else None

    # Case 2: given in litres (ends with 'l')
    m = re.match(r"(\d+(?:[\.,]\d+)?)l", txt)   # e.g. '2.2l' or '3,0l'
    if m:
        litres = float(m.group(1).replace(",", "."))
        return int(round(litres * 1000))        # 2.2 L -> 2200 cc

    # Fallback: first digit sequence
    digits = re.sub(r"[^\d]", "", txt)
    return int(digits) if digits else None

def to_text(value) -> str:
    """
    Converts any value (number, None, etc.) to a string.
    Useful for normalizing mixed columns before encoding or cleaning.
    """
    if value is None:
        return ""
    return str(value).strip()

def clean_transimission(value: str) -> str:
    if not isinstance(value, str):
        return "unknown"
    value = value.lower()
    if "manuel" in value:
        return "manual"
    return "automatic"

def clean_drive_type(value: str) -> str:
    if not isinstance(value, str):
        return "unknown"
    value = value.lower()

    if "zadnji" in value:
        return "RWD"
    if "prednji" in value:
        return "FWD"
    if "4x4" in value:
        return "AWD"
    return "unknown"

def normalize_number(text: str | float | int | None) -> float | None:
    """Remove everything except digits and dot/comma, then return float/int."""
    if text is None or (isinstance(text, float) and np.isnan(text)):
        return None
    digits = re.sub(r"[^\d.]", "", str(text).replace(",", "."))
    return float(digits) if digits else None

def fill_and_clean_power(row: pd.Series) -> pd.Series:
    kw_val  = normalize_number(row.get("power_kw"))
    hp_val  = normalize_number(row.get("power_hp"))
    raw     = row.get("raw_power")

    # If one or both are still missing, try to parse from raw_power
    if (kw_val is None or hp_val is None) and isinstance(raw, str):
        m = re.match(r"\s*(\d+)[/|\\](\d+)", raw.replace(" ", ""))
        if m:
            kw_val = kw_val or float(m.group(1))
            hp_val = hp_val or float(m.group(2))

    return pd.Series([kw_val, hp_val])

def clean_condition(value: str) -> str:
    if not isinstance(value, str):
        return "unknown"
    value = value.lower()
    if "polovno" in value:
        return "used"
    return "new"


