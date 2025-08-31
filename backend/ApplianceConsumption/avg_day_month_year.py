import pandas as pd
from datetime import datetime,timedelta
from dateutil.relativedelta import relativedelta
import calendar



def get_daily_avg_consumption(file_path: str = r"D:\Intellify\filtered_solar_power_usage.csv"):
    df = pd.read_csv(file_path, parse_dates=["Timestamp"])
    df["Year"] = df["Timestamp"].dt.year
    df["Date"] = df["Timestamp"].dt.date
    current_year = datetime.now().year
    df_current_year = df[df["Year"] == current_year]
    daily_consumption = (
        df_current_year.groupby(["Date", "Room", "Appliance"])["Power_Consumption_kW"]
        .sum()
        .reset_index()
    )
    avg_daily_consumption = (
        daily_consumption.groupby(["Room", "Appliance"])["Power_Consumption_kW"]
        .mean()
        .reset_index()
    )
    avg_daily_consumption["Appliance_Room"] = (
        avg_daily_consumption["Appliance"] + " " + avg_daily_consumption["Room"]
    )
    result = avg_daily_consumption[
        ["Appliance_Room", "Power_Consumption_kW"]
    ].to_dict(orient="records")
    return result



def get_monthly_avg_consumption(file_path: str = r"D:\Intellify\filtered_solar_power_usage.csv"):
    df = pd.read_csv(file_path, parse_dates=["Timestamp"])
    df["Year"] = df["Timestamp"].dt.year
    df["Month"] = df["Timestamp"].dt.to_period("M").astype(str)  # "YYYY-MM"
    df["Date"] = df["Timestamp"].dt.date
    current_year = datetime.now().year
    df_current_year = df[df["Year"] == current_year]
    daily_consumption = (
        df_current_year.groupby(["Date", "Month", "Room", "Appliance"])["Power_Consumption_kW"]
        .sum()
        .reset_index()
    )
    monthly_avg = (
        daily_consumption.groupby(["Month", "Room", "Appliance"])["Power_Consumption_kW"]
        .mean()
        .reset_index()
    )
    monthly_avg["Appliance_Room"] = (
        monthly_avg["Appliance"] + " " + monthly_avg["Room"]
    )
    yearly_avg = (
        monthly_avg.groupby("Appliance_Room")["Power_Consumption_kW"]
        .mean()
        .reset_index()
    )
    result = yearly_avg.to_dict(orient="records")
    return result





def get_yearly_avg_consumption(file_path: str = r"D:\Intellify\filtered_solar_power_usage.csv"):
    df = pd.read_csv(file_path, parse_dates=["Timestamp"])
    now = datetime.now()
    end_date = datetime(now.year, now.month, 1)
    start_date = end_date - relativedelta(months=12)
    df_filtered = df[(df["Timestamp"] >= start_date) & (df["Timestamp"] < end_date)]
    monthly_consumption = (
        df_filtered.groupby([df_filtered["Timestamp"].dt.to_period("M"), "Room", "Appliance"])["Power_Consumption_kW"]
        .sum()
        .reset_index()
    )
    monthly_consumption["Appliance_Room"] = (
        monthly_consumption["Appliance"] + " " + monthly_consumption["Room"]
    )
    yearly_avg = (
        monthly_consumption.groupby("Appliance_Room")["Power_Consumption_kW"]
        .mean()
        .reset_index()
    )
    return {
        "range": f"{start_date.strftime('%B %Y')} to {(end_date - relativedelta(months=1)).strftime('%B %Y')}",
        "data": yearly_avg.to_dict(orient="records")
    }
    
    
    



CSV_FILE_PATH = r"D:\Intellify\filtered_solar_power_usage.csv"  # Update if needed

def get_daily_consumption_for_month(room: str, year: int, month: int, file_path: str = CSV_FILE_PATH):
    try:
        df = pd.read_csv(file_path, parse_dates=["Timestamp"])
    except FileNotFoundError:
        num_days = calendar.monthrange(year, month)[1]
        return [{"day": i, "total_consumption_kW": 0} for i in range(1, num_days + 1)]

    df_room = df[
        (df["Timestamp"].dt.year == year) &
        (df["Timestamp"].dt.month == month) &
        (df["Room"] == room)
    ]

    num_days = calendar.monthrange(year, month)[1]
    daily_totals = []

    for day in range(1, num_days + 1):
        day_start = datetime(year, month, day)
        day_end = day_start + timedelta(days=1)
        df_day = df_room[(df_room["Timestamp"] >= day_start) & (df_room["Timestamp"] < day_end)]
        total = df_day["Power_Consumption_kW"].sum() if not df_day.empty else 0
        daily_totals.append({"day": day, "total_consumption_kW": total})

    return daily_totals









def get_last_month_house_consumption(file_path: str = r"D:\Intellify\filtered_solar_power_usage.csv"):
    df = pd.read_csv(file_path, parse_dates=["Timestamp"])
    df["Date"] = df["Timestamp"].dt.date

    # --- Find last full month ---
    today = datetime.now()
    first_day_this_month = datetime(today.year, today.month, 1)
    last_month_end = first_day_this_month - timedelta(days=1)   # last day of previous month
    last_month_start = datetime(last_month_end.year, last_month_end.month, 1)

    # --- Filter last month ---
    mask = (df["Timestamp"] >= last_month_start) & (df["Timestamp"] <= last_month_end)
    df_last_month = df.loc[mask]

    if df_last_month.empty:
        return {"status": "error", "message": "No data available for last month"}

    # --- House daily totals for last month ---
    house_daily = (
        df_last_month.groupby("Date")["Power_Consumption_kW"]
        .sum()
        .reset_index()
        .rename(columns={"Power_Consumption_kW": "House_Daily_Total_kW"})
    )

    result = {
        "month": last_month_start.strftime("%B %Y"),   # e.g. "August 2025"
        "daily_totals": house_daily.to_dict(orient="records")
    }
    return result


def get_previous_year_monthly_totals(file_path: str = r"D:\Intellify\filtered_solar_power_usage.csv"):
    df = pd.read_csv(file_path, parse_dates=["Timestamp"])
    df["Month"] = df["Timestamp"].dt.to_period("M").astype(str)  # YYYY-MM

    # --- Define 12-month window (exclude current month) ---
    now = datetime.now()
    end_date = datetime(now.year, now.month, 1)   # first day of current month
    start_date = end_date - relativedelta(months=12)

    # --- Filter ---
    mask = (df["Timestamp"] >= start_date) & (df["Timestamp"] < end_date)
    df_period = df.loc[mask]

    if df_period.empty:
        return {"status": "error", "message": "No data available for last 12 months"}

    # --- Monthly totals (sum per month for entire house) ---
    house_monthly = (
        df_period.groupby("Month")["Power_Consumption_kW"]
        .sum()
        .reset_index()
        .rename(columns={"Power_Consumption_kW": "House_Monthly_Total_kW"})
    )

    # --- Overall yearly total ---
    yearly_total = house_monthly["House_Monthly_Total_kW"].sum()

    result = {
        "start_month": start_date.strftime("%B %Y"),
        "end_month": (end_date - relativedelta(days=1)).strftime("%B %Y"),
        "monthly_totals": house_monthly.to_dict(orient="records"),
        "yearly_total": yearly_total
    }
    return result


def get_previous_month_room_appliance_consumption(file_path: str = r"D:\Intellify\filtered_solar_power_usage.csv"):
    df = pd.read_csv(file_path, parse_dates=["Timestamp"])

    # --- Determine last full month ---
    today = datetime.now()
    first_day_this_month = datetime(today.year, today.month, 1)
    last_month_end = first_day_this_month - timedelta(days=1)   # last day of prev month
    last_month_start = datetime(last_month_end.year, last_month_end.month, 1)

    # --- Filter last month ---
    mask = (df["Timestamp"] >= last_month_start) & (df["Timestamp"] <= last_month_end)
    df_last_month = df.loc[mask]

    if df_last_month.empty:
        return {"status": "error", "message": "No data available for last month"}

    # --- Appliance consumption per room (sum for month) ---
    room_appliance = (
        df_last_month.groupby(["Room", "Appliance"])["Power_Consumption_kW"]
        .sum()
        .reset_index()
        .rename(columns={"Power_Consumption_kW": "Monthly_Consumption_kW"})
    )

    # --- Monthly total for house (sum across everything) ---
    monthly_total = room_appliance["Monthly_Consumption_kW"].sum()

    result = {
        "month": last_month_start.strftime("%B %Y"),   # e.g. "August 2025"
        "room_appliance_totals": room_appliance.to_dict(orient="records"),
        "monthly_total": monthly_total
    }
    return result


import pandas as pd
from datetime import datetime, timedelta

def get_previous_year_room_appliance_consumption(file_path: str = r"D:\Intellify\filtered_solar_power_usage.csv"):
    df = pd.read_csv(file_path, parse_dates=["Timestamp"])

    # --- Determine last full year ---
    today = datetime.now()
    last_year = today.year - 1
    start_of_last_year = datetime(last_year, 1, 1)
    end_of_last_year = datetime(last_year, 12, 31, 23, 59, 59)

    # --- Filter data for last year ---
    mask = (df["Timestamp"] >= start_of_last_year) & (df["Timestamp"] <= end_of_last_year)
    df_last_year = df.loc[mask]

    if df_last_year.empty:
        return {"status": "error", "message": f"No data available for {last_year}"}

    # --- Appliance consumption per room (sum for year) ---
    room_appliance = (
        df_last_year.groupby(["Room", "Appliance"])["Power_Consumption_kW"]
        .sum()
        .reset_index()
        .rename(columns={"Power_Consumption_kW": "Yearly_Consumption_kW"})
    )

    # --- Yearly total for house ---
    yearly_total = room_appliance["Yearly_Consumption_kW"].sum()

    result = {
        "year": str(last_year),
        "room_appliance_totals": room_appliance.to_dict(orient="records"),
        "yearly_total": yearly_total
    }
    return result
