from datetime import date, datetime, time, timedelta
import unittest

from tests import create_test_app
from app.extensions import db
from app.models import Contribution, HealthFacility, Participant, Payment, ServiceRequest, User
from app.services.notification_service import inbox


class NotificationTests(unittest.TestCase):
    def setUp(self):
        self.app = create_test_app()
        self.app.config["WTF_CSRF_ENABLED"] = False
        self.context = self.app.test_request_context()
        self.context.push()
        self.addCleanup(self.context.pop)
        self.admin, self.owner, self.other = [
            User(name=name, email=name+"@example.test", password_hash="unused", role=role)
            for name, role in (("admin", "admin"), ("owner", "citizen"), ("other", "citizen"))]
        self.person = Participant(user=self.owner, participant_number="p", full_name="Warga",
                                  birth_date=date(2000, 1, 1), gender="MALE", service_class="CLASS_1")
        self.facility = HealthFacility(name="Klinik", facility_code="f", facility_type="CLINIC")
        db.session.add_all([self.admin, self.person, self.other, self.facility])
        db.session.commit()

    def client_for(self, user):
        client = self.app.test_client()
        with client.session_transaction() as session:
            session["_user_id"] = str(user.id)
            session["_fresh"] = True
        return client

    def test_popup_preference_for_each_role(self):
        admin, owner = (self.client_for(user) for user in (self.admin, self.owner))
        self.context.pop()
        try:
            for client, audience in ((owner, "citizen"), (admin, "admin")):
                admin.post("/notifications/announce", data=dict(
                    title="Pesan baru", body="Isi", audience=audience, category="Umum", priority="Standar"))
                endpoint = "/notifications/count?popup=1"
                self.assertEqual(len(client.get(endpoint).json["notifications"]), 1)
                client.post("/notifications/popup", data={"enabled": "0"})
                self.assertEqual(client.get(endpoint).json, {
                    "unread": 1, "popup_enabled": False, "notifications": []})
                self.assertIn("Aktifkan pop-up", client.get("/notifications").text)
                client.post("/notifications/popup", data={"enabled": "1"})
                self.assertEqual(len(client.get(endpoint).json["notifications"]), 1)
        finally:
            self.context.push()

    def test_booking_boundaries_and_rescheduling(self):
        req = ServiceRequest(request_number="r", participant=self.person, health_facility=self.facility,
                             service_type="GENERAL", status="SCHEDULED", scheduled_date=date(2030, 1, 10),
                             scheduled_time=time(10), updated_at=datetime(2030, 1, 1))
        db.session.add(req)
        db.session.commit()
        visit = datetime(2030, 1, 10, 3)
        for n, hours in enumerate((72, 24, 8, 1)):
            due = visit - timedelta(hours=hours)
            self.assertEqual(len(inbox(self.owner, due-timedelta(seconds=1))), n)
            self.assertEqual(len(inbox(self.owner, due)), n+1)
            self.assertEqual(inbox(self.other, due), [])
        req.scheduled_date += timedelta(days=10)
        db.session.commit()
        self.assertEqual(inbox(self.owner, visit), [])
        req.status = "COMPLETED"
        db.session.commit()
        self.assertEqual(inbox(self.owner, visit+timedelta(days=9)), [])

    def test_payment_reminders_and_review(self):
        bill = Contribution(participant=self.person, billing_period=date(2030, 1, 1), due_date=date(2030, 1, 10),
                            amount=1000, created_at=datetime(2030, 1, 1))
        db.session.add(bill)
        db.session.commit()
        for day, count in ((6, 0), (7, 1), (9, 2), (11, 3), (15, 3)):
            self.assertEqual(len(inbox(self.owner, datetime(2030, 1, day, 2))), count)
        bill.status = "PAID"
        pay = Payment(contribution=bill, amount=1000, payment_number="p1", payment_method="SIMULATION_CASH", status="SUCCESS")
        db.session.add(pay)
        db.session.commit()
        self.assertEqual([x.category for x in inbox(self.owner)], ["Pembayaran"])
        self.assertEqual(inbox(self.admin)[0].payment_id, pay.id)
        self.assertEqual(self.client_for(self.admin).post(f"/notifications/review/{pay.id}").status_code, 302)
        self.assertFalse(inbox(self.admin))
        self.assertEqual(pay.status, "SUCCESS")

    def test_targeting_read_state_and_promotion(self):
        # Each HTTP request needs its own Flask context for Flask-Login.
        owner_id, other_id = self.owner.id, self.other.id
        clients = [self.client_for(u) for u in (self.admin, self.owner, self.other)]
        self.context.pop()
        try:
            admin, owner, other = clients
            data = dict(title="Pesan", body="Pesan pribadi", audience="individual", email="owner@example.test",
                        priority="Standar", category="Promo", user_id=str(owner_id))
            self.assertEqual(other.post("/notifications/announce", data=data).status_code, 403)
            owner.post("/notifications/promo", data={"enabled": "on"})
            for wrong in ({"user_id": ""}, {"user_id": str(other_id)}, {"audience": "citizen"}):
                admin.post("/notifications/announce", data={**data, **wrong})
            self.assertEqual(owner.get("/notifications/count").json["unread"], 0)
            admin.post("/notifications/announce", data=data)
            self.assertEqual(other.get("/notifications/count").json["unread"], 0)
            self.assertEqual(owner.get("/notifications/count").json["unread"], 1)
            self.assertEqual(other.post("/notifications/read/message-1").status_code, 404)
            owner.post("/notifications/read/message-1")
            self.assertEqual(owner.get("/notifications/count").json["unread"], 0)
            owner.post("/notifications/promo")
            self.assertNotIn("Pesan pribadi", owner.get("/notifications").text)
            self.app.config["WTF_CSRF_ENABLED"] = True
            self.assertEqual(admin.post("/notifications/announce", data=data).status_code, 400)
        finally:
            self.context.push()

    def test_admin_sets_and_changes_confirmed_visit_time(self):
        req = ServiceRequest(request_number="schedule-test", participant=self.person,
                             health_facility=self.facility, service_type="GENERAL", status="VERIFIED")
        db.session.add(req)
        db.session.commit()
        client = self.client_for(self.admin)
        visit_date = date.today() + timedelta(days=10)
        url = f"/admin/services/{req.id}/schedule"
        for clock in ("09:30", "15:15"):
            response = client.post(url, data={"scheduled_date": visit_date.isoformat(), "scheduled_time": clock})
            self.assertEqual(response.status_code, 302)
            self.assertEqual(req.status, "SCHEDULED")
            self.assertEqual(req.scheduled_time, time.fromisoformat(clock))
            self.assertEqual(req.scheduled_date, visit_date)
        self.assertEqual(len(req.histories), 2)
