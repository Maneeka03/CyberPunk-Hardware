import paho.mqtt.client as mqtt

MQTT_BROKER = "b7950f1262bf4a50b69178af55377bd3.s1.eu.hivemq.cloud"
MQTT_PORT = 8883  # For secure TLS (HiveMQ Cloud default)
MQTT_USERNAME = "esp8266"
MQTT_PASSWORD = "Homelink01"
MQTT_TOPIC = "home/relay1"  

def publish_to_mqtt(topic: str, message: str):
    client = mqtt.Client()
    client.tls_set()  # Enable TLS
    client.username_pw_set(MQTT_USERNAME, MQTT_PASSWORD)

    try:
        client.connect(MQTT_BROKER, MQTT_PORT)
        client.publish(topic, message)
        client.disconnect()
        print(f"✅ Published '{message}' to topic '{topic}'")
    except Exception as e:
        print(f"❌ Failed to publish: {e}")

# Test publishing ON and OFF
publish_to_mqtt(MQTT_TOPIC, "OFF")
# publish_to_mqtt(MQTT_TOPIC, "ON")
