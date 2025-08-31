import paho.mqtt.client as mqtt

MQTT_BROKER = "b7950f1262bf4a50b69178af55377bd3.s1.eu.hivemq.cloud"
MQTT_PORT = 8883
MQTT_USERNAME = "esp8266"  # Replace with your actual username
MQTT_PASSWORD = "Homelink01"  # Replace with your actual password

def on_connect(client, userdata, flags, rc):
    if rc == 0:
        print("✅ Connected to HiveMQ successfully!")
        client.disconnect()
    else:
        print(f"❌ Failed to connect. RC={rc}")

client = mqtt.Client()
client.username_pw_set(MQTT_USERNAME, MQTT_PASSWORD)
client.tls_set()  # Enable TLS
client.on_connect = on_connect

client.connect(MQTT_BROKER, MQTT_PORT, 60)
client.loop_forever()
