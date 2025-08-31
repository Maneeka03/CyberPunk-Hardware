from fastapi import FastAPI, Request, Depends, HTTPException, status
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer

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
import asyncio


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
    

class Room1_timer(BaseModel):
    Appliance_name: str
    duration: int  # in seconds

async def auto_off_task(appliance: str, duration: int):
    # Wait for duration asynchronously (non-blocking)
    await asyncio.sleep(duration)
    # Turn OFF appliance
    Room1_Appliance_writing(appliance, 0)
    print(f"{appliance} automatically turned OFF after {duration} seconds")

@app.post("/Room1_apptimer")
async def Room1_apptimer(data: Room1_timer, request: Request, token: str = Depends(oauth2_scheme)):
    if token != os.getenv("Room1_apptoogle_Token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Turn ON immediately
    ret = Room1_Appliance_writing(data.Appliance_name, 1)
    print(f"{data.Appliance_name} turned ON for {data.duration} seconds")

    # Schedule the auto OFF without blocking
    asyncio.create_task(auto_off_task(data.Appliance_name, data.duration))

    return {
        "message": f"{data.Appliance_name} will stay ON for {data.duration} seconds",
        "status": ret
    }
    
class timer(BaseModel):
    Appliance_name: str
    duration: int  # in seconds

async def auto_off_task(appliance: str, duration: int):
    await asyncio.sleep(duration)
    Appliance_writing(appliance, 0)
    print(f"{appliance} automatically turned OFF after {duration} seconds")

@app.post("/apptimer")
async def apptimer(data: timer, request: Request, token: str = Depends(oauth2_scheme)):
    if token != os.getenv("apptoogle_Token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Turn ON immediately
    ret = Appliance_writing(data.Appliance_name, 1)
    print(f"{data.Appliance_name} turned ON for {data.duration} seconds")

    # Schedule auto-off
    asyncio.create_task(auto_off_task(data.Appliance_name, data.duration))

    return {
        "message": f"{data.Appliance_name} will stay ON for {data.duration} seconds",
        "status": ret
    }