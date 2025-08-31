import requests
import Connect_Firebase
from datetime import datetime
import dotenv
dotenv.load_dotenv()
import os

# Replace with your actual API key
api_key = os.getenv("WEATHER_API_KEY")
base_url = 'http://api.weatherapi.com/v1/'
print("called")
def get_hourly_forecast(city_name):
    complete_url = f"{base_url}forecast.json?key={api_key}&q={city_name}&hourly=1"
    response = requests.get(complete_url)
    data = response.json()
    
    if 'forecast' in data and 'forecastday' in data['forecast']:
        hourly_data = data['forecast']['forecastday'][0]['hour']
        hourly_forecast = [
            {
                'Time': hour['time'],
                'Temperature': hour['temp_c'],
                'Condition': hour['condition']['text'],
                'Humidity': hour['humidity'],
                'Wind': hour['wind_kph']
            }
            for hour in hourly_data
        ]
        return hourly_forecast
    else:
        return {'Error': data.get('error', 'Data not available')}

def get_daily_forecast(city_name):
    
    complete_url = f"{base_url}forecast.json?key={api_key}&q={city_name}&days=3"
    response = requests.get(complete_url)
    data = response.json()
    
    if 'forecast' in data and 'forecastday' in data['forecast']:
        daily_data = data['forecast']['forecastday']
        daily_forecast = [
            {
                'Date': day['date'],
                'Temperature Max': day['day']['maxtemp_c'],
                'Temperature Min': day['day']['mintemp_c'],
                'Condition': day['day']['condition']['text'],
                'Humidity': day['day']['avghumidity'],
                'Wind': day['day']['maxwind_kph']
            }
            for day in daily_data
        ]
        return daily_forecast
    else:
        return {'Error': data.get('error', 'Data not available')}

# Example usage
city_name = 'Ahmedabad'

hourly_forecast = get_hourly_forecast(city_name)
week_forecast = get_daily_forecast(city_name)

collection_ref = Connect_Firebase.db.collection('weather_Daily')

for hour in hourly_forecast:
    
    date_string = hour['Time']
    date_timestamp = datetime.strptime(date_string, '%Y-%m-%d %H:%M')
    hour['Time'] = date_timestamp



for i, weather in enumerate(hourly_forecast):
    doc_ref = collection_ref.document(f'Hour{i:02d}')
    try:
        doc_ref.set(weather)
        print(f"Document 'Hour{i}' successfully written!")
    except Exception as e:
        print(f"An error occurred while writing document 'Hour{i}': {e}")


for hour in week_forecast:
    
    date_string = hour['Date']
    date_timestamp = datetime.strptime(date_string, '%Y-%m-%d')
    hour['Date'] = date_timestamp


collection_ref = Connect_Firebase.db.collection('weather_weekly')


for i, daily_weather in enumerate(week_forecast):
    doc_ref = collection_ref.document(f'day{i+1:02d}')  # Create a document with a unique ID like 'day01', 'day02', etc.
    try:
        doc_ref.set(daily_weather)
        print(f"Document 'day{i+1:02d}' successfully written!")
    except Exception as e:
        print(f"An error occurred while writing document 'day{i+1:02d}': {e}")
