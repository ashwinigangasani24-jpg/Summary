from pathlib import Path

from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.config import get_settings

settings = get_settings()

if settings.database_url.startswith("sqlite"):
    db_path = settings.database_url.replace("sqlite:///", "")
    Path(db_path).parent.mkdir(parents=True, exist_ok=True)

connect_args = (
    {"check_same_thread": False} if settings.database_url.startswith("sqlite") else {}
)

engine = create_engine(settings.database_url, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def _migrate_sqlite():
    """Add new columns to existing SQLite DB without Alembic."""
    insp = inspect(engine)
    if not insp.has_table("summaries"):
        return
    cols = {c["name"] for c in insp.get_columns("summaries")}
    with engine.begin() as conn:
        if "user_id" not in cols:
            conn.execute(text("ALTER TABLE summaries ADD COLUMN user_id INTEGER"))
        if "is_starred" not in cols:
            conn.execute(
                text("ALTER TABLE summaries ADD COLUMN is_starred BOOLEAN DEFAULT 0")
            )


def init_db():
    from app.models.summary import Summary  # noqa: F401
    from app.models.user import User  # noqa: F401

    Base.metadata.create_all(bind=engine)
    _migrate_sqlite()
