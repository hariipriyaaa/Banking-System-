from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql://postgres:password@localhost:5432/banking_db"
    SECRET_KEY: str = "changethissecretkey123"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    CHROMA_PERSIST_DIR: str = "./chroma_data"

    class Config:
        env_file = ".env"

settings = Settings()
