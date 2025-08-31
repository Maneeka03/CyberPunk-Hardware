from fastapi import FastAPI, Request, Depends, HTTPException, status
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
import threading
import time
import paho.mqtt.client as mqtt

from Room1_Appliance import room1_Appliance_Reading,Room1_Appliance_writing
from Appliance import Appliance_Reading,Appliance_writing
from Sensor_Data import fetch_latest_data,get_all_data,get_temperature_stats
from Wheather_Data_Retrive import weather_Daily,weather_Weekly,getaverage_weather_Temperature
from UserCheck import check,New_User,forgotPassword,changePassword
from Mail_Sending import GenerateMail,verifyOTP
from PassGenerator import Token_check,New_Token
import dotenv
dotenv.load_dotenv()
import os
import datetime


# Create an instance of FastAPI
app = FastAPI()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MQTT Config
MQTT_BROKER = "b7950f1262bf4a50b69178af55377bd3.s1.eu.hivemq.cloud"
MQTT_PORT = 8883
MQTT_USERNAME = "esp8266"
MQTT_PASSWORD = "Homelink01"

# Topics for each appliance
MQTT_TOPICS = {
    "light": "home/room1/Light",
    "fan": "home/room1/Fan",
    "window": "home/room1/Window",
    "door": "home/room1/Door"
}

# Shared state
current_state = {
    "light": "UNKNOWN",
    "fan": "UNKNOWN",
    "window": "UNKNOWN",
    "door": "UNKNOWN"
}

# Add hall topics
MQTT_hall_TOPICS = {
    "light": "home/hall/Light",
    "fan": "home/hall/Fan",
    "window": "home/hall/Window",
    "door": "home/hall/Door"
}

# Shared state for hall
current_hall_state = {
    "light": "UNKNOWN",
    "fan": "UNKNOWN",
    "window": "UNKNOWN",
    "door": "UNKNOWN"
}

# MQTT Callbacks
def on_connect(client, userdata, flags, rc):
    print("🔌 Connected with result code", rc)
    
    # Subscribe to room topics
    for topic in MQTT_TOPICS.values():
        client.subscribe(topic)
    
    # Subscribe to hall topics
    for topic in MQTT_hall_TOPICS.values():
        client.subscribe(topic)

def on_message(client, userdata, msg):
    print(f"🔉 Message received: Topic={msg.topic}, Payload={msg.payload}")
    state = msg.payload.decode().strip().upper()

    for device, topic in MQTT_TOPICS.items():
        if msg.topic == topic:
            current_state[device] = state
            print(f"📥 Room - {device}: {state}")
            return

    for device, topic in MQTT_hall_TOPICS.items():
        if msg.topic == topic:
            current_hall_state[device] = state
            print(f"📥 Hall - {device}: {state}")
            return



def publish_to_mqtt(device: str, state: str, location: str = "room"):
    if location == "room":
        topic = MQTT_TOPICS.get(device.lower())
    elif location == "hall":
        topic = MQTT_hall_TOPICS.get(device.lower())
    
    if topic is None:
        raise ValueError("Invalid device name")
    
    client = mqtt.Client(client_id="FastAPI-MQTT", clean_session=True)
    client.tls_set()
    client.username_pw_set(MQTT_USERNAME, MQTT_PASSWORD)

    def on_publish(client, userdata, mid):
        print(f"🚀 Published to {topic}: {state}")

    client.on_publish = on_publish
    client.connect(MQTT_BROKER, MQTT_PORT)
    client.loop_start()
    client.publish(topic, state, qos=1, retain=True)
    time.sleep(1)
    client.loop_stop()
    client.disconnect()

# MQTT thread function
def mqtt_thread():
    client = mqtt.Client()
    client.tls_set()
    client.username_pw_set(MQTT_USERNAME, MQTT_PASSWORD)
    client.on_connect = on_connect
    client.on_message = on_message
    client.connect(MQTT_BROKER, MQTT_PORT)
    client.loop_forever()

@app.on_event("startup")
def start_mqtt():
    thread = threading.Thread(target=mqtt_thread)
    thread.daemon = True
    thread.start()

# Request schema
class StateUpdate(BaseModel):
    device: str
    state: str

# Publish function
def publish_to_mqtt(device: str, state: str, location: str = "room"):
    if location == "room":
        topic = MQTT_TOPICS.get(device.lower())
    elif location == "hall":
        topic = MQTT_hall_TOPICS.get(device.lower())
    
    if topic is None:
        raise ValueError("Invalid device name")
    
    client = mqtt.Client(client_id="FastAPI-MQTT", clean_session=True)
    client.tls_set()
    client.username_pw_set(MQTT_USERNAME, MQTT_PASSWORD)

    def on_publish(client, userdata, mid):
        print(f"🚀 Published to {topic}: {state}")

    client.on_publish = on_publish
    client.connect(MQTT_BROKER, MQTT_PORT)
    client.loop_start()
    client.publish(topic, state, qos=1, retain=True)
    time.sleep(1)
    client.loop_stop()
    client.disconnect()


# POST route to update any device state
@app.post("/update")
def update_state(data: StateUpdate):
    device = data.device.lower()
    state = data.state.upper()

    if device not in MQTT_TOPICS:
        return {"error": "Invalid device. Must be one of: light, fan, window, door."}

    current_state[device] = state
    publish_to_mqtt(device, state)
    return {"message": f"✅ {device.capitalize()} updated to '{state}' and published to MQTT"}

# GET route to fetch current state of all devices
@app.get("/state")
def get_state():
    return {"current_state": current_state}

@app.post("/update_hall")
def update_hall_state(data: StateUpdate):
    device = data.device.lower()
    state = data.state.upper()

    if device not in MQTT_hall_TOPICS:
        return {"error": "Invalid device. Must be one of: light, fan, window, door."}

    # Only allow ON/OFF states
    if state not in ["ON", "OFF"]:
        return {"error": "Invalid state. Must be either 'ON' or 'OFF'."}

    current_hall_state[device] = state
    publish_to_mqtt(device, state, location="hall")
    return {"message": f"✅ {device.capitalize()} updated to '{state}' and published to MQTT (Hall)"}

@app.get("/state_hall")
def get_hall_state():
    return {"current_hall_state": current_hall_state}

@app.get("/cameranotification")
def read_root():
    return {"notification": "true"}


@app.get("/Applicances_data")
def Applicances_data(token: str = Depends(oauth2_scheme)):
    if token != os.getenv("Applicances_data_Token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    else:
        return Appliance_Reading()

@app.get("/Room1_Applicances_data")
def Room1_Applicances_data(token: str = Depends(oauth2_scheme)):
    
    if token != os.getenv("Room1_Applicances_data_Token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    else:
        return room1_Appliance_Reading()


@app.get("/tempAverage")
def tempAverage(token: str = Depends(oauth2_scheme)):
    if token != os.getenv("tempAverage_Token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    else:
        return get_temperature_stats()


class toogle(BaseModel):
    Appliance_name: str
    state: int

@app.post("/apptoogle")
def apptoogle(toogle: toogle, request: Request,token: str = Depends(oauth2_scheme)):
    if token != os.getenv("apptoogle_Token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    else:
        print((toogle.Appliance_name,toogle.state))
        ret = Appliance_writing(toogle.Appliance_name,toogle.state)
        print(ret)
        return ret
    
class Room1_toogle(BaseModel):
    Appliance_name: str
    state: int

@app.post("/Room1_apptoogle")
def Room1_apptoogle(Room1_toogle: Room1_toogle, request: Request,token: str = Depends(oauth2_scheme)):
    if token != os.getenv("Room1_apptoogle_Token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    else:
        print((Room1_toogle.Appliance_name,Room1_toogle.state))
        ret = Room1_Appliance_writing(Room1_toogle.Appliance_name,Room1_toogle.state)
        print(ret)
        return ret


@app.get("/wheather_daily")
def wheather_daily(token: str = Depends(oauth2_scheme)):
    if token != os.getenv("wheather_daily_Token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    else:
        return weather_Daily()


@app.get("/wheather_weekly")
def wheather_weekly(token: str = Depends(oauth2_scheme)):
    if token != os.getenv("wheather_weekly_Token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    else:
        return weather_Weekly()


@app.get("/Average_Temp_Day")
def Average_Temp_Day(token: str = Depends(oauth2_scheme)):
    if token != os.getenv("Average_Temp_Day_Token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    else:
        return getaverage_weather_Temperature()


@app.get("/all_sensor_report")
def sensor_report(token: str = Depends(oauth2_scheme)):
    if token != os.getenv("sensor_report_Token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    else:
        return get_all_data()


@app.get("/fetch_sensor_data")
def sensor_data(token: str = Depends(oauth2_scheme)):
    if token != os.getenv("sensor_data_Token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    else:
        return fetch_latest_data()


class login_cred(BaseModel):
    userID: str
    Password: str

@app.post("/login")
def login(login_cred: login_cred, request: Request,token: str = Depends(oauth2_scheme)):
    if token != os.getenv("login_Token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    else:
        print((login_cred.userID,login_cred.Password))
        ret = check(login_cred.userID,login_cred.Password)
        print(ret)
        return ret
    
class Register_User(BaseModel):
    Username: str
    userID: str
    Password: str
    Email: str
    Contact:str

@app.post("/singup")
def singup(Register_User: Register_User, request: Request,token: str = Depends(oauth2_scheme)):
    if token != os.getenv("singup_Token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    else:
        Date_Created = datetime.datetime.now().date()
        LastLoggedIN = datetime.datetime.now().date()
        print(Register_User.Username,Register_User.userID,Register_User.Password,Register_User.Email,Register_User.Contact,Date_Created,LastLoggedIN)
        ret = New_User(Register_User.Username,Register_User.userID,Register_User.Password,Register_User.Email,Register_User.Contact,Date_Created,LastLoggedIN)
        print(ret)
        return ret
    
    
class genOTP(BaseModel):
    Email: str

@app.post("/generateOTP")
def generateOTP(genOTP: genOTP, request: Request,token: str = Depends(oauth2_scheme)):
    if token != os.getenv("generateOTP_Token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    else:
        print(genOTP.Email)
        ret = GenerateMail(genOTP.Email)
        print(ret)
        return ret
    
    
class verOTP(BaseModel):
    verOTP: str

@app.post("/OTPverify")
def OTPverify(verOTP: verOTP, request: Request,token: str = Depends(oauth2_scheme)):
    if token != os.getenv("verifyOTP_Token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    else:
        print(verOTP.verOTP)
        ret = verifyOTP(verOTP.verOTP)
        print(ret)
        return ret
    
    
class Tokenclass(BaseModel):
    UserID: str

@app.post("/generateToken")
def generateToken(Tokenclass: Tokenclass, request: Request,token: str = Depends(oauth2_scheme)):
    if token != os.getenv("generateToken_Token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    else:
        print(Tokenclass.UserID)
        ret = New_Token(Tokenclass.UserID)
        print(ret)
        return ret


class Tokencheck(BaseModel):
    Token: str

@app.post("/checkToken")
def checkToken(Tokencheck: Tokencheck, request: Request,token: str = Depends(oauth2_scheme)):
    if token != os.getenv("verifyToken_Token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    else:
        print(Tokencheck.Token)
        ret = Token_check(Tokencheck.Token)
        print(ret)
        return ret
    
class genOTP(BaseModel):
    Email: str

@app.post("/forgotPasswordMail")
def forgotPasswordMail(genOTP: genOTP, request: Request,token: str = Depends(oauth2_scheme)):
    if token != os.getenv("forgotpassword_Token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    else:
        print(genOTP.Email)
        ret = forgotPassword(genOTP.Email)
        print(ret)
        return ret
    
class new_pass(BaseModel):
    Email: str
    Password: str

@app.post("/PasswordChange")
def PasswordChange(new_pass: new_pass, request: Request,token: str = Depends(oauth2_scheme)):
    if token != os.getenv("changedpassword_Token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    else:
        print((new_pass.Email,new_pass.Password))
        ret = changePassword(new_pass.Email,new_pass.Password)
        return ret
    