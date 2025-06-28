# scraper/clean.py
import pandas as pd

from utils.preprocessing import COLUMN_MAP
from utils.preprocessing import clean_mileage, clean_doors, clean_seats, clean_engine_size, fill_and_clean_power
from utils.preprocessing import clean_fuel, clean_bodytype, clean_ac, clean_transimission, clean_drive_type, clean_condition
from utils.preprocessing import to_text

df_polovni = pd.read_csv("data/polovni.csv")

df   = pd.read_csv("data/polovni.csv")
cols = df.columns                              # all column labels

# ────────────────────── build masks on the *original* data ─────────────────────
first_col  = df.iloc[:, 0]
mask_first = (
    first_col.notna()
    & first_col.astype(str).str.strip().ne("")
    & ~first_col.astype(str).str.contains(r"\d")
)
df.loc[mask_first, cols]     = df.loc[mask_first, cols].shift(1, axis=1)   # rule 1


col5       = df.iloc[:, 4]                     # 5-th column (index 4)
mask_seat  = (
    col5.notna()
    & col5.astype(str).str.lower().str.contains("sedišta")   # “sediste” anywhere
)
df.loc[mask_seat,  cols[4:]] = df.loc[mask_seat,  cols[4:]].shift(1, axis=1) # rule 3
# ───────────────────────── apply the three shift rules ─────────────────────────

col9       = df.iloc[:, 8]                     # 9-th column (index 8)
mask_euro  = (
    col9.notna()
    & col9.astype(str).str.strip().str.lower().str.startswith("euro")
)
df.loc[mask_euro,  cols[8:]] = df.loc[mask_euro,  cols[8:]].shift(1, axis=1) # rule 2


# ──────────────────────────────── reporting ───────────────────────────────────
print(f"Total rows:              {len(df)}")
print(f"Rows shifted (rule 1):   {mask_first.sum()}")
print(f"Rows shifted (rule 2):   {mask_euro.sum()}")
print(f"Rows shifted (rule 3):   {mask_seat.sum()}")
print(f"Rows untouched:          {len(df) - (mask_first|mask_euro|mask_seat).sum()}")

df.to_csv("data/cleaned_polovni.csv", index=False)
exit
df_autodiler = pd.read_csv("data/polovni.csv")

df_polovni["source"] = "rs"
df_autodiler["source"] = "me"

df_polovni = df_polovni.rename(columns=COLUMN_MAP).filter(items=COLUMN_MAP.values(), axis = 1)
df_autodiler = df_autodiler.rename(columns=COLUMN_MAP).filter(items=COLUMN_MAP.values(), axis = 1)

df = pd.concat([df_polovni, df_autodiler], ignore_index=True)

df["brand"] = df["brand"].apply(to_text)
df["model"] = df["model"].apply(to_text)

# cleaning of numerical fiedls

df["mileage"] = df["mileage"].apply(clean_mileage)
df["number_of_seats"] = df["number_of_seats"].apply(clean_seats)
df["number_of_doors"] = df["number_of_doors"].apply(clean_doors)
df["engine_size"] = df["engine_size"].apply(clean_engine_size)
df["power_kw", "power_hp"] = df.apply(fill_and_clean_power, axis=1)

# cleaning categories

df["fuel_type"] = df["fuel_type"].apply(clean_fuel)
df["body_type"] = df["body_type"].apply(clean_bodytype)
df["ac"] = df["ac"].apply(clean_ac)
df["transimission"] = df["transimission"].apply(clean_transimission)
df["drive_type"] = df["drive_type"].apply(clean_drive_type)
df["condition"] = df["condition"].apply(clean_condition)







df.to_csv("data/cleaned_data.csv", index=False)