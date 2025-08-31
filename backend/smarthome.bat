@echo off
setlocal

REM === Configuration ===
set ENV_NAME=smarthome
set ENV_PYTHON=3.10
set REQUIREMENTS=requirements.txt
set PROJECT_DIR=C:\Users\satwik\Downloads\Smart_Home_Automation\Backend

REM === Check if environment exists ===
call conda info --envs | findstr /C:"%ENV_NAME%" >nul
if errorlevel 1 (
    echo ⚠️ Conda environment '%ENV_NAME%' not found.
    echo ▶️ Creating environment...
    call conda create -n %ENV_NAME% python=%ENV_PYTHON% -y

    if errorlevel 1 (
        echo ❌ Failed to create environment.
        pause
        exit /b
    )

    echo ✅ Environment created successfully.

    REM === Activate and install requirements if environment was just created ===
    call conda activate %ENV_NAME%
    cd /d %PROJECT_DIR%

    if exist "%REQUIREMENTS%" (
        echo 📦 Installing Python dependencies...
        pip install -r %REQUIREMENTS%
    ) else (
        echo ⚠️ requirements.txt not found in %PROJECT_DIR%
    )

) else (
    REM === Environment exists: just activate ===
    call conda activate %ENV_NAME%
    cd /d %PROJECT_DIR%
)

REM === Run the backend ===
echo 🚀 Launching Smart Home Automation backend...
uvicorn mainAPI:app --port 8888 --host 0.0.0.0 --workers 4

pause
