from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import auth, properties, transactions, dashboard

Base.metadata.create_all(bind=engine)

app = FastAPI(title="STR Bookkeeper API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5930", "http://127.0.0.1:5930"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(properties.router)
app.include_router(transactions.router)
app.include_router(dashboard.router)


@app.get("/api/health")
def health():
    return {"status": "ok", "version": "1.0.0"}
