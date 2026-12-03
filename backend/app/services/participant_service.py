import re
import secrets
import string
from datetime import datetime, timezone
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from app.extensions import db
from app.models.user import User
from app.models.participant import Participant, SimulationIdentity


def generate_participant_number(year: int = None) -> str:
    """
    Generate a cryptographically secure, unique participant number for SehatWarga.
    Format: SW-YYYY-XXXXXXXX
    Example: SW-2026-A8K4M2Q7
    """
    if year is None:
        year = datetime.now(timezone.utc).year

    charset = string.ascii_uppercase + string.digits

    max_attempts = 100
    for _ in range(max_attempts):
        random_suffix = "".join(secrets.choice(charset) for _ in range(8))
        candidate = f"SW-{year}-{random_suffix}"

        # Check for collision in database
        existing = db.session.execute(
            select(Participant.id).filter_by(participant_number=candidate)
        ).scalar_one_or_none()

        if not existing:
            return candidate

    raise RuntimeError("Gagal menghasilkan nomor peserta unik setelah beberapa kali percobaan.")


def register_citizen(
    name: str,
    email: str,
    password: str,
    birth_date,
    gender: str,
    service_class: str,
    *, nik=None, birthplace=None, domicile=None,
) -> tuple[User, Participant]:
    """
    Atomically creates a citizen User and associated Participant record.
    If any step fails, the entire transaction is rolled back.
    """
    if gender not in {"MALE", "FEMALE"}:
        raise ValueError("Jenis kelamin tidak valid.")
    if service_class not in {"CLASS_1", "CLASS_2", "CLASS_3"}:
        raise ValueError("Kelas layanan tidak valid.")
    cleaned_name = name.strip()
    cleaned_email = email.strip().lower()

    if any(value is not None for value in (nik, birthplace, domicile)):
        if not re.fullmatch(r"000000[0-9]{10}", nik or ""):
            raise ValueError("NIK simulasi harus 16 digit dan diawali 000000.")
        if nik[6:12] != birth_date.strftime("%d%m%y"):
            raise ValueError("Enam digit setelah awalan NIK simulasi harus sesuai dengan tanggal lahir (DDMMYY).")
        if not all(value and 1 <= len(value.strip()) <= 100 for value in (birthplace, domicile)):
            raise ValueError("Tempat lahir dan kota domisili wajib diisi, maksimal 100 karakter.")
        if db.session.scalar(select(SimulationIdentity.participant_id).filter_by(nik=nik)) is not None:
            raise ValueError("NIK simulasi sudah digunakan. Pilih empat digit urutan lain.")

    # Double check unique email
    existing_user = db.session.execute(
        select(User.id).filter_by(email=cleaned_email)
    ).scalar_one_or_none()
    if existing_user:
        raise ValueError("Email sudah terdaftar.")

    # Generate participant number
    participant_num = generate_participant_number()

    try:
        # Create User
        user = User(
            name=cleaned_name,
            email=cleaned_email,
            role="citizen",
            is_active=True,
        )
        user.set_password(password)
        db.session.add(user)
        db.session.flush()  # Populates user.id

        # Create Participant
        participant = Participant(
            user_id=user.id,
            participant_number=participant_num,
            full_name=user.name,
            birth_date=birth_date,
            gender=gender,
            membership_status="ACTIVE",
            service_class=service_class,
            registered_at=datetime.now(timezone.utc),
        )
        if nik is not None:
            participant.simulation_identity = SimulationIdentity(nik=nik, birthplace=birthplace.strip(), domicile=domicile.strip())
        db.session.add(participant)
        db.session.commit()

        return user, participant
    except IntegrityError:
        db.session.rollback()
        if nik and db.session.scalar(select(SimulationIdentity.participant_id).filter_by(nik=nik)) is not None:
            raise ValueError("NIK simulasi sudah digunakan. Pilih empat digit urutan lain.") from None
        raise
    except Exception:
        db.session.rollback()
        raise
