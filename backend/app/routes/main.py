from flask import Blueprint, render_template, jsonify, request, abort, make_response
from sqlalchemy import select
from app.extensions import db
from app.models.health_facility import HealthFacility

main_bp = Blueprint("main", __name__)


@main_bp.route("/")
def index():
    return render_template("public/home.html")


@main_bp.route("/health")
def health():
    return jsonify({
        "status": "ok",
        "application": "SehatWarga"
    }), 200


@main_bp.post("/citizen/services/location")
def service_location():
    def point(lat_key, lng_key):
        lat = request.form.get(lat_key, type=float)
        lng = request.form.get(lng_key, type=float)
        if lat is None or lng is None or not (-90 <= lat <= 90 and -180 <= lng <= 180):
            abort(400)
        return lat, lng

    lat, lng = point("lat", "lng")
    name = request.form.get("name", "").strip()[:200]
    if not name:
        abort(400)
    facility = dict(name=name, lat=lat, lng=lng, address=request.form.get("address", "")[:500],
                    phone=request.form.get("phone", "")[:80], city=request.form.get("city", "")[:100],
                    type_label=request.form.get("type_label", "")[:150])
    origin = None
    if "origin_lat" in request.form or "origin_lng" in request.form:
        latitude, longitude = point("origin_lat", "origin_lng")
        origin = dict(latitude=latitude, longitude=longitude)

    booking_id = None
    if "lamongan" in " ".join((name, facility["address"], facility["city"])).casefold():
        aliases = {
            "rsud dr soegiri": "LMG-SOEGIRI", "lamongan muhammadiyah hospital": "LMG-MUHAMMADIYAH",
            "nashrul ummah islamic hospital": "LMG-NASHRUL", "citra medika hospital": "LMG-CITRA",
            "rs permata hati": "LMG-PERMATA",
        }
        code = aliases.get(" ".join(name.casefold().replace(".", " ").split()))
        criterion = HealthFacility.facility_code == code if code else HealthFacility.name == name
        booking_id = db.session.scalar(select(HealthFacility.id).where(
            HealthFacility.is_active.is_(True), HealthFacility.city == "Lamongan", criterion).limit(1))
    response = make_response(render_template("citizen/services/location.html", facility=facility,
                                             origin=origin, booking_id=booking_id))
    response.cache_control.no_store = True
    return response
