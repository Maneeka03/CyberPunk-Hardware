import pandas as pd
from datetime import datetime
from dateutil.relativedelta import relativedelta

def filter_last_12_months(file_path, save_path=None):
    df = pd.read_csv(file_path, parse_dates=["Timestamp"])
    now = datetime.now()

    # Start of current month → exclude this incomplete month
    end_date = datetime(now.year, now.month, 1)
    # Last 12 months before end_date
    start_date = end_date - relativedelta(months=12)

    filtered_df = df[(df['Timestamp'] >= start_date) & (df['Timestamp'] < end_date)]

    if save_path:
        filtered_df.to_csv(save_path, index=False)
    
    return filtered_df
