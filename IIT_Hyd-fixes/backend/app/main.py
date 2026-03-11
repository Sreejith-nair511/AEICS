from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import borrowers, underwriting, stress_testing, portfolio, cam

app = FastAPI(
    title="Aegis Credit Intelligence API",
    description="Production-grade institutional credit decisioning engine",
    version="2.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(borrowers.router, prefix="/api/borrowers", tags=["borrowers"])
app.include_router(underwriting.router, prefix="/api/underwriting", tags=["underwriting"])
app.include_router(stress_testing.router, prefix="/api/stress-testing", tags=["stress-testing"])
app.include_router(portfolio.router, prefix="/api/portfolio", tags=["portfolio"])
app.include_router(cam.router, prefix="/api/cam", tags=["cam"])

@app.get("/")
def root():
    return {
        "service": "Aegis Credit Intelligence API",
        "version": "2.1.0",
        "status": "operational"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}
