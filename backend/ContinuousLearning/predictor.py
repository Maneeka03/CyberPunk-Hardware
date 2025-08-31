# predictor.py
import pandas as pd
import numpy as np
import torch
import lightgbm as lgb
import joblib
from datetime import datetime, timedelta
import warnings

warnings.filterwarnings("ignore")

class PowerConsumptionPredictor:
    def __init__(self, model_dir="./saved_models"):
        self.model_dir = model_dir
        self.model = None
        self.scaler = None
        self.features = None
        self.load_model()

    def load_model(self):
        """Load trained model, scaler and features."""
        try:
            booster_str = torch.load(f"{self.model_dir}/lightgbm_power_model.pt")
            self.model = lgb.Booster(model_str=booster_str)
            self.scaler = joblib.load(f"{self.model_dir}/power_scaler.pkl")
            self.features = joblib.load(f"{self.model_dir}/feature_names.pkl")
            print("Model loaded successfully")
        except Exception as e:
            print(f"Failed to load model: {e}")
            raise

    def create_features(self, timestamps):
        """Create features for prediction."""
        df = pd.DataFrame({'Timestamp': timestamps})
        
        # Add Solar_Generation_kW with realistic values based on hour
        df['hour'] = df['Timestamp'].dt.hour
        # Solar generation is higher during day hours (6-18), zero at night
        df['Solar_Generation_kW'] = np.where(
            (df['hour'] >= 6) & (df['hour'] <= 18),
            4.0 + 2.0 * np.sin(np.pi * (df['hour'] - 6) / 12),  # Peak around noon
            0.0  # No solar at night
        )
        
        # Time features
        df['dayofweek'] = df['Timestamp'].dt.dayofweek
        df['month'] = df['Timestamp'].dt.month
        df['is_weekend'] = df['dayofweek'].isin([5,6]).astype(int)
        
        # Cyclic encoding
        df['hour_sin'] = np.sin(2 * np.pi * df['hour'] / 24)
        df['hour_cos'] = np.cos(2 * np.pi * df['hour'] / 24)
        df['month_sin'] = np.sin(2 * np.pi * df['month'] / 12)
        df['month_cos'] = np.cos(2 * np.pi * df['month'] / 12)
        
        # Default values for lag and rolling features
        avg_power = 2.0
        
        # Lag features
        for lag in range(1, 73):
            df[f'lag_{lag}'] = avg_power
        
        # Rolling features
        for w in [6, 24, 48, 72]:
            df[f'rolling_mean_{w}'] = avg_power
            df[f'rolling_std_{w}'] = 0.5
        
        # Other features
        df['diff_1'] = 0.0
        df['diff_24'] = 0.0
        df['ratio_rolling6_24'] = 1.0
        df['ratio_rolling24_72'] = 1.0
        
        # Add any missing features with default values
        for feature in self.features:
            if feature not in df.columns:
                df[feature] = 0.0
        
        # Select only required features
        return df[self.features]

    def calculate_electricity_bill(self, kwh_consumption):
        """Calculate electricity bill based on tiered pricing."""
        # Pricing tiers
        tier1_rate = 3.05  # 0-50 kWh
        tier2_rate = 3.50  # 51-100 kWh
        tier3_rate = 4.15  # 101-250 kWh
        tier4_rate = 5.20  # Above 250 kWh
        fuel_surcharge = 2.85  # per unit
        electricity_duty_rate = 0.15  # 15%
        
        energy_charge = 0
        
        if kwh_consumption <= 50:
            energy_charge = kwh_consumption * tier1_rate
        elif kwh_consumption <= 100:
            energy_charge = (50 * tier1_rate) + ((kwh_consumption - 50) * tier2_rate)
        elif kwh_consumption <= 250:
            energy_charge = (50 * tier1_rate) + (50 * tier2_rate) + ((kwh_consumption - 100) * tier3_rate)
        else:
            energy_charge = (50 * tier1_rate) + (50 * tier2_rate) + (150 * tier3_rate) + ((kwh_consumption - 250) * tier4_rate)
        
        # Add fuel surcharge
        fuel_charge = kwh_consumption * fuel_surcharge
        
        # Calculate electricity duty (15% on energy charge)
        electricity_duty = energy_charge * electricity_duty_rate
        
        total_bill = energy_charge + fuel_charge + electricity_duty
        
        return {
            'kwh_consumption': round(kwh_consumption, 2),
            'energy_charge': round(energy_charge, 2),
            'fuel_surcharge': round(fuel_charge, 2),
            'electricity_duty': round(electricity_duty, 2),
            'total_bill': round(total_bill, 2),
            'rate_per_kwh': round(total_bill / kwh_consumption if kwh_consumption > 0 else 0, 2)
        }

    def predict_current_month(self):
        """Predict daily consumption with cumulative bill progression for current month."""
        try:
            now = datetime.now()
            start_date = datetime(now.year, now.month, 1)

            # Get last day of current month
            if now.month == 12:
                end_date = datetime(now.year + 1, 1, 1) - timedelta(days=1)
            else:
                end_date = datetime(now.year, now.month + 1, 1) - timedelta(days=1)

            end_date = end_date.replace(hour=23)

            # Generate hourly timestamps
            timestamps = pd.date_range(start=start_date, end=end_date, freq="H")

            # Create features and predict
            X = self.create_features(timestamps)
            predictions_scaled = self.model.predict(X)
            predictions = self.scaler.inverse_transform(predictions_scaled.reshape(-1, 1)).flatten()

            # Convert to daily totals
            df = pd.DataFrame({"Timestamp": timestamps, "Power_kW": predictions})
            df["Date"] = df["Timestamp"].dt.date
            daily_totals = df.groupby("Date")["Power_kW"].sum().reset_index()

            # Track cumulative results
            cumulative_consumption = 0.0
            results = []

            for _, row in daily_totals.iterrows():
                daily_consumption = row["Power_kW"]
                cumulative_consumption += daily_consumption

                # Bill is always based on cumulative consumption
                billing_info = self.calculate_electricity_bill(cumulative_consumption)

                results.append({
                    "Date": str(row["Date"]),
                    "daily_consumption_kwh": round(daily_consumption, 2),
                    "cumulative_consumption_kwh": billing_info["kwh_consumption"],
                    "cumulative_bill": billing_info["total_bill"],
                    "rate_per_kwh": billing_info["rate_per_kwh"]
                })

            return {"status": "success", "daily_data": results}

        except Exception as e:
            return {"status": "error", "message": str(e)}
