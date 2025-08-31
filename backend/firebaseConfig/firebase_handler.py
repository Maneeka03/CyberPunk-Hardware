# firebase_handler.py
import os
import json
import asyncio
import firebase_admin
from firebase_admin import credentials, firestore
import dotenv
dotenv.load_dotenv()


# Load Firebase Service Account from environment variable
SERVICE_ACCOUNT_INFO = json.loads(os.getenv("GDrive_SERVICE_ACCOUNT_INFO"))

# Initialize Firebase app only once
if not firebase_admin._apps:
    cred = credentials.Certificate(SERVICE_ACCOUNT_INFO)
    firebase_admin.initialize_app(cred)

db = firestore.client()

# Dictionary to store active Firestore listeners per room
firestore_listeners = {}


async def listen_to_firestore(room_name: str, callback):
    loop = asyncio.get_running_loop()
    readings_ref = db.collection("logs").document(room_name).collection("readings")

    def on_snapshot(col_snapshot, changes, read_time):
        for change in changes:
            if change.type.name == "ADDED":
                doc = change.document.to_dict()
                # Forward data to WebSocket clients via callback
                asyncio.run_coroutine_threadsafe(callback(doc), loop)

    # Register listener
    listener = readings_ref.on_snapshot(on_snapshot)
    firestore_listeners[room_name] = listener


def stop_listener(room_name: str):
    """Stop Firestore listener for a room"""
    if room_name in firestore_listeners:
        firestore_listeners[room_name].unsubscribe()
        del firestore_listeners[room_name]
