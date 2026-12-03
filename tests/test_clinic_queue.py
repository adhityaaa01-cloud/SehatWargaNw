import unittest
from datetime import date, time, timedelta

from scripts.preview import preview_app
from app.extensions import db
from app.models import ClinicSession, HealthFacility, Participant
from app.services.service_request_service import create_service_request, transition_service_request_status


class ClinicQueueTests(unittest.TestCase):
    def setUp(self):
        app = preview_app()
        ctx = app.app_context()
        ctx.push()
        self.addCleanup(ctx.pop)
        self.person = db.session.scalar(db.select(Participant).filter_by(membership_status="ACTIVE"))
        self.facility = db.session.scalar(db.select(HealthFacility).filter_by(facility_code="DEMO-POLI"))
        self.day = date.today() + timedelta(days=7-date.today().weekday())
        self.slots = db.session.scalars(db.select(ClinicSession).filter_by(
            facility_id=self.facility.id, weekday=0).order_by(ClinicSession.opens)).all()

    def book(self, slot, day=None, facility=None):
        return create_service_request(self.person, facility or self.facility.id, "SPECIALIST",
                                      day or self.day, "", "SELF", clinic_session_id=slot)

    def test_numbering_reschedule_and_cancel(self):
        morning, evening = self.slots
        first = self.book(morning.id)
        second = self.book(morning.id)
        night = self.book(evening.id)
        self.assertEqual([r.queue_ticket.number for r in (first, second, night)], [1, 2, 1])
        transition_service_request_status(second, "CANCELLED", self.person.user_id, "Batal")
        self.assertEqual(self.book(morning.id).queue_ticket.number, 3)
        transition_service_request_status(first, "VERIFIED", self.person.user_id, "Verifikasi")
        with self.assertRaises(ValueError):
            transition_service_request_status(first, "SCHEDULED", self.person.user_id, "", self.day, time(14))
        transition_service_request_status(first, "SCHEDULED", self.person.user_id, "", self.day, time(18))
        self.assertEqual((first.queue_ticket.session_id, first.queue_ticket.number), (evening.id, 2))
        self.assertEqual(self.book(morning.id, self.day + timedelta(days=7)).queue_ticket.number, 1)

    def test_facility_scope_and_closed_days(self):
        small = HealthFacility(name="Klinik tanpa sesi", facility_code="TEST-NO-SESSION", facility_type="CLINIC")
        db.session.add(small)
        db.session.commit()
        self.assertIsNone(self.book(None, facility=small.id).queue_ticket)
        with self.assertRaises(ValueError):
            self.book(self.slots[0].id, facility=small.id)
        with self.assertRaises(ValueError):
            self.book(None)
        with self.assertRaises(ValueError):
            self.book(self.slots[0].id, self.day + timedelta(days=5))
