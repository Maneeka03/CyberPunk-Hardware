from collections import OrderedDict
from firebase_admin import db
import datetime
import re

# Reference to your Firebase Realtime Database
keys_ordered = OrderedDict()
data = {}
last_key = None

def extract_reading_number(key):
    """Extract the numerical part of the reading key for sorting."""
    match = re.search(r'\d+', key)
    return int(match.group()) if match else 0

def format_data():
    """Fetch and format sensor data from Firebase, and track the last key."""
    global data, last_key
    ref = db.reference('sensor_read')
    data = ref.get()

    if data:
        for key, value in data.items():
            try:
                # Parse the time string into a datetime object (without microseconds)
                value['time'] = datetime.datetime.strptime(value['time'], "%H:%M:%S")
            except ValueError:
                # Handle case where time includes microseconds
                value['time'] = datetime.datetime.strptime(value['time'], "%H:%M:%S.%f")
    else:
        pass

def get_temperature_stats():
    """Calculate temperature statistics including average, min, and max time."""
    if not data:
        return None
    
    # Extract timestamps and temperatures
    timestamps = [entry['time'] for entry in data.values()]
    temperatures = [entry['temperature'] for entry in data.values()]
    
    if not timestamps or not temperatures:
        return None

    # Find minimum and maximum times
    min_time = min(timestamps)
    max_time = max(timestamps)

    # Calculate average temperature
    temp_avg = round(sum(temperatures) / len(temperatures), 2)
    
    # Format times as HH:MM
    min_time_str = f"{min_time.hour}:{min_time.minute:02}"
    max_time_str = f"{max_time.hour}:{max_time.minute:02}"
    
    return [temp_avg, min_time_str, max_time_str]

def get_all_data():
    """Return all formatted data and update the keys_ordered, sorted by reading number."""
    global keys_ordered, last_key, data
    format_data()

    # Sort the data by the numeric part of the reading key
    sorted_data = sorted(data.items(), key=lambda x: extract_reading_number(x[0]))

    # Store sorted data in an OrderedDict
    keys_ordered = OrderedDict(sorted_data)

    # Keep track of the latest key
    last_key = max(keys_ordered.keys(), default=None)
    
    return keys_ordered

def fetch_latest_data():
    """Fetch the latest data and return new values if any, sorted by reading number."""
    global keys_ordered, last_key
    format_data()

    # Find new keys (data entries) since the last fetch
    new_keys = set(data.keys()) - set(keys_ordered.keys())

    new_data = OrderedDict()
    if new_keys:
        # Sort the new keys based on the numeric part of the reading key
        sorted_new_keys = sorted(new_keys, key=extract_reading_number)

        for key in sorted_new_keys:
            new_data[key] = data[key]
            keys_ordered[key] = data[key]
        
        # Update the last key to the most recent one
        last_key = max(keys_ordered.keys(), default=None)
        return new_data
    else:
        return None

if __name__ == "__main__":
    # Test the functionality with a manual call to format_data
    all_data = get_all_data()
    print(all_data)
