import os
import base64
import joblib
import io
from firebase_admin import credentials, initialize_app, db

# ------------------ Firebase Setup ------------------
cred = credentials.Certificate("firebase_service_account.json")
initialize_app(cred, {
    "databaseURL": "https://<YOUR_PROJECT_ID>.firebaseio.com/"
})

# ------------------ Helper Functions ------------------
def encode_file_as_base64(file_path):
    with open(file_path, "rb") as f:
        encoded = base64.b64encode(f.read()).decode("utf-8")
    return encoded

def decode_base64_to_file(encoded_str, output_path):
    binary = base64.b64decode(encoded_str.encode("utf-8"))
    with open(output_path, "wb") as f:
        f.write(binary)

# ------------------ Save All Models ------------------
def save_all_models_to_realtime(model_dir="saved_models"):
    files_to_save = ["feature_names.pkl", "lightgbm_power_model.pt", "power_scaler.pkl"]
    ref = db.reference("models")  # root path in Realtime DB

    data = {}
    for file in files_to_save:
        file_path = os.path.join(model_dir, file)
        if os.path.exists(file_path):
            data[file] = encode_file_as_base64(file_path)

    ref.set(data)
    print("✅ All model files saved to Firebase Realtime Database!")

# ------------------ Load All Models ------------------
def load_all_models_from_realtime(output_dir="restored_models"):
    os.makedirs(output_dir, exist_ok=True)

    ref = db.reference("models")
    data = ref.get()
    if not data:
        raise ValueError("❌ No model files found in DB")

    for file_name, encoded_str in data.items():
        output_path = os.path.join(output_dir, file_name)
        decode_base64_to_file(encoded_str, output_path)
        print(f"✅ Restored {file_name} to {output_path}")
