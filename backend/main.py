from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Query, WebSocket, WebSocketDisconnect
from ApplianceConsumption.avg_day_month_year import (
    get_daily_avg_consumption,
    get_monthly_avg_consumption,
    get_yearly_avg_consumption,
    get_daily_consumption_for_month,
    get_last_month_house_consumption,
    get_previous_year_monthly_totals,
    get_previous_month_room_appliance_consumption,
    get_previous_year_room_appliance_consumption
)
from fastapi.middleware.cors import CORSMiddleware
from ContinuousLearning.trainer import PowerConsumptionTrainer
from firebaseConfig.firebase_handler import listen_to_firestore, stop_listener, firestore_listeners
from dateutil.relativedelta import relativedelta
from datetime import datetime, timedelta
from typing import List, Union, Dict
from pydantic import BaseModel
import pandas as pd
import numpy as np
import tempfile
import json
import os
from ContinuousLearning.predictor import PowerConsumptionPredictor


predictor = PowerConsumptionPredictor()


app = FastAPI(title="Appliance Consumption API")
active_connections = {}

# Allow all origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "Welcome to Appliance Consumption API 🚀"}


@app.get("/average-daily-consumption")
def average_daily_consumption():
    result = get_daily_avg_consumption()
    return {"average_daily_consumption": result}


@app.get("/monthly-average-consumption")
def monthly_average_consumption():
    result = get_monthly_avg_consumption()
    return {"monthly_average_consumption": result}


@app.get("/yearly-average-consumption")
def yearly_average_consumption():
    result = get_yearly_avg_consumption()
    return {"yearly_average_consumption": result}

@app.get("/last-month-total-consumption-by-day")
def last_month_consumption():
    return get_last_month_house_consumption()

@app.get("/previous-year-total-consumption-by-month")
def previous_year_consumption():
    return get_previous_year_monthly_totals()








trainer = PowerConsumptionTrainer(
    data_path="./filtered_solar_power_usage.csv",
    save_dir="./saved_models"
)

# @app.post("/train-model")
# def train_model():
#     if trainer.get_status() == "running":
#         return {"status": "already running"}
#     trainer.train_async()
#     return {"status": "started"}

# @app.get("/train-status")
# def train_status():
#     return {"status": trainer.get_status()}
@app.post("/train-model")
def train_model():
    if trainer.get_status() == "running":
        return {"status": "already running"}
    
    # Run training synchronously (blocking)
    trainer._train_model()
    
    return {
        "status": trainer.get_status(),
        "message": "Training completed" if trainer.get_status() == "completed" else "Training failed"
    }



@app.get("/daily-consumption")
def daily_consumption(rooms: Union[List[str], str] = Query(..., description="List of rooms or single room")):
    # Convert single string to list
    if isinstance(rooms, str):
        rooms = [rooms]

    now = datetime.now()
    prev_month = now - relativedelta(months=1)

    result = {}
    for room in rooms:
        current_month_data = get_daily_consumption_for_month(room, now.year, now.month)
        previous_month_data = get_daily_consumption_for_month(room, prev_month.year, prev_month.month)
        result[room] = {
            "current_month": now.strftime("%B %Y"),
            "current_month_daily_consumption": current_month_data,
            "previous_month": prev_month.strftime("%B %Y"),
            "previous_month_daily_consumption": previous_month_data
        }

    return result






@app.websocket("/ws/{room_name}")
async def websocket_endpoint(websocket: WebSocket, room_name: str):
    await websocket.accept()

    if room_name not in active_connections:
        active_connections[room_name] = []
    active_connections[room_name].append(websocket)

    async def send_update(data: dict):
        """Callback function to send Firestore data to all clients in this room"""
        message = json.dumps(data)
        stale_conns = []
        for conn in active_connections.get(room_name, []):
            try:
                await conn.send_text(message)
            except Exception:
                # If a connection is broken, mark it for removal
                stale_conns.append(conn)

        # Clean up disconnected clients
        for conn in stale_conns:
            active_connections[room_name].remove(conn)

    # Start Firestore listener only once per room
    if room_name not in firestore_listeners:
        await listen_to_firestore(room_name, send_update)

    try:
        while True:
            await websocket.receive_text()  # keep connection alive
    except WebSocketDisconnect:
        # Remove this websocket
        if websocket in active_connections[room_name]:
            active_connections[room_name].remove(websocket)

        # If no active clients remain, stop Firestore listener
        if not active_connections[room_name]:
            stop_listener(room_name)
            del active_connections[room_name]
            print(f"Stopped listener for {room_name}")




@app.get("/consumption-by-room-monthly")
def previous_month_appliances_consumption():
    return get_previous_month_room_appliance_consumption()



@app.get("/consumption-by-room-yearly")
def previous_year_appliances_consumption():
    return get_previous_year_room_appliance_consumption()






@app.get("/predict")
async def get_predictions():
    if not predictor:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    result = predictor.predict_current_month()
    
    if result['status'] == 'success':
        return result
    else:
        raise HTTPException(status_code=500, detail=result['message'])




# predictor = PowerConsumptionPredictor()

# class PredictionRequest(BaseModel):
#     data: List[Dict]  # list of dicts, each dict has feature:value pairs

# @app.post("/predict")
# async def predict_power(request: PredictionRequest):
#     try:
#         df_new = pd.DataFrame(request.data)

#         # Check for missing features
#         missing = [f for f in predictor.features if f not in df_new.columns]
#         if missing:
#             return {"status": "error", "message": f"Missing features: {missing}"}

#         predictions = predictor.predict(df_new)
#         return {"status": "success", "predictions": predictions}

#     except Exception as e:
#         return {"status": "error", "message": str(e)}

# @app.post("/upload-csv/")
# async def upload_csv(
#     file: UploadFile = File(...), 
#     firebase_key: str = Form(...)
# ):
#     try:
#         result = upload_csv_to_firebase(file.file, firebase_key)
#         return result
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=str(e))
    
# @app.post("/upload-filtered-csv/")
# async def upload_filtered_csv(file: UploadFile = File(...)):
#     # Save uploaded file temporarily
#     with tempfile.NamedTemporaryFile(delete=False, suffix=".csv") as tmp:
#         tmp.write(file.file.read())
#         tmp_path = tmp.name

#     # Filter CSV
#     save_path = f"filtered_{file.filename}"  # Save filtered CSV with this name
#     filtered_df = filter_last_12_months(tmp_path, save_path=save_path)

#     # Optional: Delete temp uploaded file
#     os.remove(tmp_path)

#     return {"rows_filtered": len(filtered_df), "saved_file": save_path}