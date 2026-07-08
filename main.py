from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, account, transactions, ai_routes, admin

app = FastAPI(
    title="AI Banking Platform API",
    description="Modern AI-Enhanced Full Stack Banking Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(account.router)
app.include_router(transactions.router)
app.include_router(ai_routes.router)
app.include_router(admin.router)


@app.get("/")
def root():
    return {
        "message": "AI Banking Platform API is running",
        "docs": "/docs",
        "version": "1.0.0"
    }
