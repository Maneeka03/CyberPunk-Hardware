import Connect_Firebase 
from functools import lru_cache
import datetime

Weather_Today = {}
Weather_Week = {}
average = 0
mintime  = 0
maxtime  = 0
todaydate = None


@lru_cache
def weather_Daily():
    appliance_ref = Connect_Firebase.db.collection('weather_Daily')
    global average
    # Retrieve all documents in the 'appliance' collection
    total = 0
    try:
        docs = appliance_ref.stream()
        for doc in docs:
            Weather_Today[doc.id] = doc.to_dict()
            total += Weather_Today[doc.id]['Temperature']
            average = round(total/len(Weather_Today),2)
        if Weather_Today['Hour00']['Time'].day != datetime.datetime.now().day:
            import wheather_report

        return Weather_Today
    except Exception as e:
        return f"An error occurred: {e}"


@lru_cache
def weather_Weekly():
    appliance_ref = Connect_Firebase.db.collection('weather_weekly')
    try:
        docs = appliance_ref.stream()
        for doc in docs:
            Weather_Week[doc.id] = doc.to_dict()
        return Weather_Week
    except Exception as e:
        return f"An error occurred: {e}"


def getaverage_weather_Temperature():
    return average


if __name__ == "__main__":
    weather_Daily()