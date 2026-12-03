"""Search Indonesian health facilities using Photon and OpenStreetMap."""
import json
from urllib.parse import urlencode
from urllib.request import Request, urlopen

from flask import current_app
from itsdangerous import URLSafeSerializer
from sqlalchemy import select
from sqlalchemy.dialects.mysql import insert as mysql_insert
from sqlalchemy.dialects.sqlite import insert as sqlite_insert

from app.extensions import db
from app.models import HealthFacility


def signer():
    return URLSafeSerializer(current_app.secret_key, salt="service-facility-choice-v1")


def lookup(query):
    kinds = {"hospital": "HOSPITAL", "clinic": "CLINIC", "dentist": "DENTAL_CLINIC", "doctors": "CLINIC"}
    params = {"q": query, "limit": 8, "bbox": "94,-12,142,7",
              "osm_tag": ["amenity:" + kind for kind in kinds]}
    url = "https://photon.komoot.io/api/?" + urlencode(params, doseq=True)
    with urlopen(Request(url, headers={"User-Agent": "SehatWarga/1.0"}), timeout=5) as response:
        features = json.load(response)["features"]
    rows = []
    codes = []
    for feature in features:
        place = feature["properties"]
        kind = kinds.get(place.get("osm_value"))
        if not kind or place.get("countrycode", "").upper() != "ID" or not place.get("name"):
            continue
        city = place.get("city") or place.get("county") or place.get("state") or ""
        address = ", ".join(dict.fromkeys(place[k] for k in ("street", "district", "city", "state") if place.get(k)))
        lng, lat = feature["geometry"]["coordinates"]
        facility = dict(facility_code=f"OSM-{place['osm_type']}-{place['osm_id']}", name=place["name"][:150],
                        address=address, city=city[:100], facility_type=kind, latitude=lat, longitude=lng)
        codes.append(facility["facility_code"])
        rows.append(dict(value="osm:" + signer().dumps(facility), label=facility["name"] + " — " + (address or city)))
    known = {f.facility_code: f for f in db.session.scalars(
        select(HealthFacility).where(HealthFacility.facility_code.in_(codes))
    )} if codes else {}
    results = []
    for code, row in zip(codes, rows):
        existing = known.get(code)
        if existing:
            if not existing.is_active:
                continue
            row["value"] = str(existing.id)
        results.append(row)
    return results


def resolve_choice(facility):
    # Concurrent bookings of the same place must share its ID and clinic calendar.
    if db.session.get_bind().dialect.name == "sqlite":
        statement = sqlite_insert(HealthFacility).values(**facility).on_conflict_do_nothing(index_elements=["facility_code"])
    else:
        statement = mysql_insert(HealthFacility).values(**facility).on_duplicate_key_update(facility_code=HealthFacility.facility_code)
    db.session.execute(statement)
    row = db.session.scalar(select(HealthFacility).filter_by(facility_code=facility["facility_code"]))
    if not row.is_active:
        raise ValueError("Fasilitas ini sedang nonaktif.")
    return row.id
