import paho.mqtt.client as mqtt
import time

MQTT_BROKER = "b7950f1262bf4a50b69178af55377bd3.s1.eu.hivemq.cloud"
MQTT_PORT = 8883  # For secure TLS (HiveMQ Cloud default)
MQTT_USERNAME = "esp8266"
MQTT_PASSWORD = "Homelink01"
MQTT_TOPIC = "home/relay1"

# The callback for when the client receives a CONNACK response from the server.
def on_connect(client, userdata, flags, rc):
    """
    Connects to the MQTT broker and subscribes to the topic.
    """
    if rc == 0:
        print("✅ Connected to MQTT Broker!")
        client.subscribe(MQTT_TOPIC)
        print(f"✅ Subscribed to topic: {MQTT_TOPIC}")
    else:
        print(f"❌ Failed to connect, return code {rc}")

# The callback for when a PUBLISH message is received from the server.
def on_message(client, userdata, msg):
    """
    Receives and prints a message from the subscribed topic.
    """
    payload = msg.payload.decode()
    print(f"➡️ Received new message on topic '{msg.topic}': '{payload}'")

def subscribe_to_mqtt():
    """
    Initializes the MQTT client and starts the subscription loop.
    """
    client = mqtt.Client()
    client.tls_set()  # Enable TLS
    client.username_pw_set(MQTT_USERNAME, MQTT_PASSWORD)

    client.on_connect = on_connect
    client.on_message = on_message

    try:
        client.connect(MQTT_BROKER, MQTT_PORT)
        # Loop forever, processing network traffic, dispatching callbacks, and
        # handling reconnecting.
        client.loop_forever()
    except Exception as e:
        print(f"❌ An error occurred: {e}")

if __name__ == "__main__":
    subscribe_to_mqtt()