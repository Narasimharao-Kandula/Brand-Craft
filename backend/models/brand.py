from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func
from database import Base

class BrandGeneration(Base):
    __tablename__ = "brand_generations"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    tool_type = Column(String)
    input_data = Column(Text)
    output_data = Column(Text)
    ai_provider = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
