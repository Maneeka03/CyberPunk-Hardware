import requests
import mysql.connector
import os
import dotenv
from Connect_MySQL import db,cursor

dotenv.load_dotenv()

# Weather API key
api_key = os.getenv("WEATHER_API_KEY")
base_url = 'http://api.weatherapi.com/v1/'


# Single function to fetch and insert weather data
def fetch_and_insert_weather(city_name):
    complete_url = f"{base_url}forecast.json?key={api_key}&q={city_name}&days=3"
    response = requests.get(complete_url)
    data = response.json()
    
    if 'forecast' in data and 'forecastday' in data['forecast']:
        query = """
        INSERT INTO weatherinfo (Region, Weather_Date, Temperature_Min, Temperature_Max, Humidity, Wind, Weather_Condition)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
        """

        for day in data['forecast']['forecastday']:
            values = (
                city_name,  # Assuming city name as Region
                day['date'],
                day['day']['mintemp_c'],
                day['day']['maxtemp_c'],
                day['day']['avghumidity'],
                day['day']['maxwind_kph'],
                day['day']['condition']['text']
            )
            cursor.execute(query, values)

        db.commit()
        print(f"Weather data for {city_name} inserted successfully.")
    else:
        print("No data available or API error.")

# Example usage
city_name = input("Enter the city: ")
fetch_and_insert_weather(city_name)

# Close DB connection
cursor.close()
db.close()
