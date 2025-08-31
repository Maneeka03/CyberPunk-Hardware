from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import threading
import paho.mqtt.client as mqtt

# MQTT Configuration
MQTT_BROKER = "b7950f1262bf4a50b69178af55377bd3.s1.eu.hivemq.cloud"
MQTT_PORT = 8883
MQTT_USERNAME = "esp8266"
MQTT_PASSWORD = "Homelink01"
MQTT_TOPIC = "home/relay1"

# FastAPI app
app = FastAPI(title="Smart Home Relay API")

# Global variable to store current relay state
current_relay_state = "UNKNOWN"

# Pydantic model for POST request
class RelayState(BaseModel):
    state: int  # 0 = OFF, 1 = ON

# Create a **global MQTT client** for both subscribing and publishing
mqtt_client = mqtt.Client()
mqtt_client.tls_set()
mqtt_client.username_pw_set(MQTT_USERNAME, MQTT_PASSWORD)

# MQTT callbacks
def on_connect(client, userdata, flags, rc):
    if rc == 0:
        print("✅ Connected to MQTT Broker!")
        client.subscribe(MQTT_TOPIC)
    else:
        print(f"❌ Failed to connect, rc={rc}")

def on_message(client, userdata, msg):
    global current_relay_state
    current_relay_state = msg.payload.decode()
    print(f"➡️ Received message: {current_relay_state}")

mqtt_client.on_connect = on_connect
mqtt_client.on_message = on_message

# Background thread to run MQTT loop
def mqtt_loop():
    try:
        mqtt_client.connect(MQTT_BROKER, MQTT_PORT)
        mqtt_client.loop_forever()
    except Exception as e:
        print(f"❌ MQTT connection error: {e}")

threading.Thread(target=mqtt_loop, daemon=True).start()

# ---------- FastAPI Endpoints ----------

# GET: Current relay state
@app.get("/relay")
def get_relay_state():
    return {"relay_state": current_relay_state}

# POST: Toggle relay
@app.post("/AppToggle")
def toggle_relay(relay: RelayState):
    if relay.state not in [0, 1]:
        raise HTTPException(status_code=400, detail="State must be 0 or 1")

    message = "ON" if relay.state == 1 else "OFF"

    try:
        # Use the global MQTT client for publishing
        mqtt_client.publish(MQTT_TOPIC, message, retain=False)
        return {"message": f"Relay turned {message}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to publish: {e}")
