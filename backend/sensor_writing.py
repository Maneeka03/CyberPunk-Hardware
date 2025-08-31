import firebase_admin
from firebase_admin import credentials
from firebase_admin import db
import datetime
import random
import dotenv
import Connect_Firebase

dotenv.load_dotenv()

# Reference to your Firebase Realtime Database
sensor_ref = db.reference('sensor_readings')

# Fetch all existing keys to determine the next key index
existing_keys = sensor_ref.get()
if existing_keys:
    existing_numbers = [int(key.replace('reading', '')) for key in existing_keys.keys()]
    next_index = max(existing_numbers) + 1
else:
    next_index = 1

# Store the data with custom keys
for _ in range(5): 
    sensor_data = {
        'temperature': random.randint(2800, 3200) / 100,
        'humidity': random.randint(2000, 4200) / 100,
        'air_quality': random.randint(2800, 3200) / 100,
        'timestamp': datetime.datetime.now().isoformat()
    }
    try:
        key = f'reading{next_index:03}'
        sensor_ref.child(key).set(sensor_data)
        print(f"Sensor data successfully written to {key}!")
        next_index += 1  
    except Exception as e:
        print(f"An error occurred while writing {key}: {e}")
