


from datetime import datetime, timezone
import os

import psutil
import psycopg
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
app = FastAPI(
    title="Cloud Monitoring Dashboard API",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://monitor_user:monitor_pass_123@localhost:5432/monitoring_db"
)


def get_db_connection():
    return psycopg.connect(DATABASE_URL)


@app.on_event("startup")
def create_metrics_table():
    with get_db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                CREATE TABLE IF NOT EXISTS system_metrics (
                    id SERIAL PRIMARY KEY,
                    recorded_at TIMESTAMPTZ NOT NULL,
                    cpu_usage FLOAT NOT NULL,
                    memory_usage FLOAT NOT NULL,
                    disk_usage FLOAT NOT NULL
                )
            """)


@app.get("/")
def home():
    return {
        "message": "Cloud Monitoring Dashboard API is running",
        "status": "success"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.get("/metrics")
def get_metrics():
    cpu = psutil.cpu_percent(interval=0.5)
    memory = psutil.virtual_memory()

    disk_path = (
        os.environ.get("SystemDrive", "C:") + "\\"
        if os.name == "nt"
        else "/"
    )

    disk = psutil.disk_usage(disk_path)
    timestamp = datetime.now(timezone.utc)

    with get_db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO system_metrics
                (recorded_at, cpu_usage, memory_usage, disk_usage)
                VALUES (%s, %s, %s, %s)
                """,
                (timestamp, cpu, memory.percent, disk.percent)
            )

    return {
        "timestamp": timestamp.isoformat(),
        "cpu": {"usage_percent": cpu},
        "memory": {
            "total_gb": round(memory.total / (1024 ** 3), 2),
            "used_gb": round(memory.used / (1024 ** 3), 2),
            "usage_percent": memory.percent
        },
        "disk": {
            "total_gb": round(disk.total / (1024 ** 3), 2),
            "used_gb": round(disk.used / (1024 ** 3), 2),
            "usage_percent": disk.percent
        }
    }
@app.get("/metrics/history")
def get_metrics_history(limit: int = 30):

    limit = max(1, min(limit, 100))

    with get_db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT recorded_at, cpu_usage, memory_usage, disk_usage
                FROM (
                    SELECT recorded_at, cpu_usage, memory_usage, disk_usage
                    FROM system_metrics
                    ORDER BY recorded_at DESC
                    LIMIT %s
                ) AS recent_metrics
                ORDER BY recorded_at ASC
                """,
                (limit,)
            )

            rows = cur.fetchall()

    return [
        {
            "timestamp": row[0].isoformat(),
            "cpu": row[1],
            "memory": row[2],
            "disk": row[3]
        }
        for row in rows
    ]