# trainer.py
import os
import threading
import pandas as pd
import numpy as np
import torch
import lightgbm as lgb
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import joblib
import warnings

# ------------------ Suppress warnings ------------------
os.environ["LOKY_MAX_CPU_COUNT"] = "4"
warnings.filterwarnings("ignore", category=UserWarning)

# ------------------ Trainer Class ------------------
class PowerConsumptionTrainer:
    def __init__(self, data_path, save_dir="./saved_models"):
        self.data_path = data_path
        self.save_dir = save_dir
        self.model = None
        self.scaler = MinMaxScaler()
        self.features = None
        self.status = "idle"   # "idle", "running", "completed", "error"
        os.makedirs(save_dir, exist_ok=True)

    def _prepare_data(self):
        df = pd.read_csv(self.data_path)
        df['Timestamp'] = pd.to_datetime(df['Timestamp'])
        df = df.sort_values('Timestamp')

        # Feature engineering
        df['hour'] = df['Timestamp'].dt.hour
        df['dayofweek'] = df['Timestamp'].dt.dayofweek
        df['month'] = df['Timestamp'].dt.month
        df['is_weekend'] = df['dayofweek'].isin([5,6]).astype(int)

        # Cyclic encoding
        df['hour_sin'] = np.sin(2 * np.pi * df['hour'] / 24)
        df['hour_cos'] = np.cos(2 * np.pi * df['hour'] / 24)
        df['month_sin'] = np.sin(2 * np.pi * df['month'] / 12)
        df['month_cos'] = np.cos(2 * np.pi * df['month'] / 12)

        target_col = 'Power_Consumption_kW'

        # Lag features
        for lag in range(1, 73):
            df[f'lag_{lag}'] = df[target_col].shift(lag)

        # Rolling stats
        for w in [6, 24, 48, 72]:
            df[f'rolling_mean_{w}'] = df[target_col].shift(1).rolling(window=w).mean()
            df[f'rolling_std_{w}'] = df[target_col].shift(1).rolling(window=w).std()

        # Diff & ratio
        df['diff_1'] = df[target_col] - df['lag_1']
        df['diff_24'] = df[target_col] - df['lag_24']
        df['ratio_rolling6_24'] = df['rolling_mean_6'] / (df['rolling_mean_24'] + 1e-5)
        df['ratio_rolling24_72'] = df['rolling_mean_24'] / (df['rolling_mean_72'] + 1e-5)

        df = df.dropna()

        features = df.drop(columns=['Timestamp', target_col, 'Room', 'Appliance'], errors='ignore')
        target = df[target_col]

        split = int(0.8 * len(df))
        X_train, X_test = features.iloc[:split], features.iloc[split:]
        y_train, y_test = target.iloc[:split], target.iloc[split:]

        y_train_scaled = self.scaler.fit_transform(y_train.values.reshape(-1,1)).flatten()
        y_test_scaled = self.scaler.transform(y_test.values.reshape(-1,1)).flatten()

        self.features = features.columns.tolist()
        return X_train, X_test, y_train_scaled, y_test_scaled, y_test

    def _train_model(self):
        try:
            self.status = "running"
            X_train, X_test, y_train_scaled, y_test_scaled, y_test = self._prepare_data()

            self.model = lgb.LGBMRegressor(
                n_estimators=5000,
                learning_rate=0.005,
                num_leaves=128,
                max_depth=12,
                min_child_samples=20,
                reg_alpha=0.1,
                reg_lambda=0.1,
                subsample=0.9,
                colsample_bytree=0.9,
                random_state=42,
                verbose=-1,
                force_col_wise=True
            )

            self.model.fit(
                X_train, y_train_scaled,
                eval_set=[(X_test, y_test_scaled)],
                eval_metric='rmse',
                callbacks=[lgb.early_stopping(stopping_rounds=200, verbose=False)]
            )

            # ------------------ Save Model ------------------
            booster_str = self.model.booster_.model_to_string()
            torch.save(booster_str, os.path.join(self.save_dir, "lightgbm_power_model.pt"))

            # Save scaler and features using joblib for safe loading
            joblib.dump(self.scaler, os.path.join(self.save_dir, "power_scaler.pkl"))
            joblib.dump(self.features, os.path.join(self.save_dir, "feature_names.pkl"))
            # -------------------------------------------------

            # Evaluate
            y_pred_scaled = self.model.predict(X_test)
            y_pred = self.scaler.inverse_transform(y_pred_scaled.reshape(-1,1)).flatten()

            mae = mean_absolute_error(y_test, y_pred)
            rmse = np.sqrt(mean_squared_error(y_test, y_pred))
            r2 = r2_score(y_test, y_pred)

            print("Training completed")
            print(f"MAE={mae:.2f}, RMSE={rmse:.2f}, R²={r2:.4f}")

            self.status = "completed"
        except Exception as e:
            self.status = "error"
            print(f"Training failed: {e}")

    def train_async(self):
        """Run training in a separate thread and return thread."""
        thread = threading.Thread(target=self._train_model)
        thread.start()
        return thread

    def get_status(self):
        """Return current training status: idle/running/completed/error."""
        return self.status
