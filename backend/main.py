from fastapi import FastAPI
from pydantic import BaseModel
from sqlalchemy import Column, Integer, String, Float, create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATABASE_URL = "sqlite:///./users.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Database model
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    age = Column(Integer)
    sex = Column(String)
    height_cm = Column(Float)
    weight_kg = Column(Float)
    bmi = Column(Float)
    diet_type = Column(String)   
    goal = Column(String)        

Base.metadata.create_all(bind=engine)

# Pydantic model for request
class UserCreate(BaseModel):
    name: str
    age: int
    sex: str
    height_cm: float
    weight_kg: float
    diet_type: str  # e.g., "vegetarian", "keto", "balanced"
    goal: str       # e.g., "lose_weight", "maintain", "gain_weight"

def get_meal_plan(diet_type: str, goal: str):
    plans = {
        "Vegetarian": {
            "lose_weight": "Breakfast: Oatmeal with berries\nLunch: Quinoa salad\nDinner: Stir-fried veggies with tofu",
            "maintain": "Breakfast: Greek yogurt with nuts\nLunch: Veggie wrap\nDinner: Lentil soup",
            "gain_weight": "Breakfast: Peanut butter smoothie\nLunch: Rice and beans\nDinner: Pasta with cheese sauce",
        },
        "Keto": {
            "lose_weight": "Breakfast: Eggs and avocado\nLunch: Grilled chicken salad\nDinner: Salmon with asparagus",
            "maintain": "Breakfast: Bacon and eggs\nLunch: Zucchini noodles\nDinner: Beef stir-fry",
            "gain_weight": "Breakfast: Keto pancakes\nLunch: Cheese and nuts\nDinner: Creamy chicken casserole",
        },
        "Balanced": {
            "lose_weight": "Breakfast: Fruit smoothie\nLunch: Chicken salad\nDinner: Grilled fish with veggies",
            "maintain": "Breakfast: Whole grain toast\nLunch: Turkey sandwich\nDinner: Stir-fried tofu",
            "gain_weight": "Breakfast: Eggs and toast\nLunch: Pasta salad\nDinner: Beef stew",
        },
    }
    return plans.get(diet_type, {}).get(goal, "Sorry, no meal plan available for your preferences.")

@app.post("/submit")
def create_user(user: UserCreate):
    bmi = user.weight_kg / ((user.height_cm / 100) ** 2)

    db = SessionLocal()
    db_user = User(
        name=user.name,
        age=user.age,
        sex=user.sex,
        height_cm=user.height_cm,
        weight_kg=user.weight_kg,
        bmi=bmi,
        diet_type=user.diet_type, 
        goal=user.goal,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    db.close()

    meal_plan = get_meal_plan(user.diet_type, user.goal)

    return {
        "message": f"Hello {user.name}, your BMI is {bmi:.2f}. Here is a suggested meal plan:\n{meal_plan}"
    }
