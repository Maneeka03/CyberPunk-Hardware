
# 🌐 API Documentation

## 📥 GET APIs

### 1. **All Appliances Data**

* **Name:** `Applicances_data`
* **Endpoint:** `http://127.0.0.1:8888/Applicances_data`
* **Token:** `A*MlaUWI0x2rYph6vng$OPeGFsVSifL8`
* **Result:** 

```json
{
    "AC": {
        "Condition": 0
    },
    "Door": {
        "Condition": 0
    },
    "Fan": {
        "Condition": 1
    },
    "Light": {
        "Condition": 0
    },
    "TV": {
        "Condition": 1
    },
    "Window": {
        "Condition": 0
    }
}
```
---

### 2. **Room 1 Appliances Data**

* **Name:** `Room1_Applicances_data`
* **Endpoint:** `http://127.0.0.1:8888/Room1_Applicances_data`
* **Token:** `ApMaXzcFoSvjB*&KlGP0CTtsR#H4N8m7`
* **Result:
```json
{
    "Door": {
        "condition": 0
    },
    "Fan": {
        "condition": 1
    },
    "Light": {
        "condition": 0
    },
    "Window": {
        "condition": 0
    }
}
```

---

### 3. **Temperature Average**

* **Name:** `tempAverage`
* **Endpoint:** `http://127.0.0.1:8888/tempAverage`
* **Token:** `jcN0tgGXS7JUiv*dxeAaP5uokRsIpmZD`
* **Result:** *(Not specified)*
```json
[
    27.96,
    "5:30",
    "17:52"
]
```
---

### 4. **Weather Daily**

* **Name:** `wheather_daily`
* **Endpoint:** `http://127.0.0.1:8888/wheather_daily`
* **Token:** `95ymDW3pIjNUgsMvd*ZLVwqrGHSFORt2`
* **Result:** JSON object with hourly data (Temperature, Humidity, Wind, Condition, Time)

---

### 5. **Weather Weekly**

* **Name:** `wheather_weekly`
* **Endpoint:** `http://127.0.0.1:8888/wheather_weekly`
* **Token:** `xh9s0BcRp4SG1Pyz7ikK8f$jDlFXrUmTw`
* **Result:** JSON object with daily forecasts:

  * Condition
  * Humidity
  * Temperature (Max/Min)
  * Wind

---

### 6. **Average Temperature of the Day**

* **Name:** `Average_Temp_Day`
* **Endpoint:** `http://127.0.0.1:8888/Average_Temp_Day`
* **Token:** `IC7RWwkq0J5NP#m&nLa*Os1@cSUK4pyA`
* **Result:** `34.93`

---

### 7. **All Sensor Reports**

* **Name:** `all_sensor_report`
* **Endpoint:** `http://127.0.0.1:8888/all_sensor_report`
* **Token:** `16nwITcVQF05HimrDlP3@LhABUxW$Sbt`
* **Result:** JSON with `airquality`, `humidity`, `temperature`, `time` for each reading

---

### 8. **Fetch Sensor Data**

* **Name:** `fetch_sensor_data`
* **Endpoint:** `http://127.0.0.1:8888/fetch_sensor_data`
* **Token:** `uRldjOyFtLTMoA78gq2KrSXeB0Czhk31`
* **Result:** `null`

---

## 📤 POST APIs

### 1. **Toggle Appliance (General)**

* **Name:** `apptoogle`
* **Endpoint:** `http://127.0.0.1:8888/apptoogle`
* **Token:** `5G%6wtJuohaDKnOHbQzVTl*IA3ixgN8@`
* **Body:**

```json
{
  "Appliance_name": "Fan",
  "state": 1
}
```

* **Result:** `true`

---

### 2. **Toggle Appliance (Room 1)**

* **Name:** `Room1_apptoogle`
* **Endpoint:** `http://127.0.0.1:8888/Room1_apptoogle`
* **Token:** `W67hxfsn8BPTGbO5yzA9VgNFXmk1it*v`
* **Body:**

```json
{
  "Appliance_name": "Fan",
  "state": 1
}
```

* **Result:** `true`

---

### 3. **Login**

* **Name:** `login`
* **Endpoint:** `http://127.0.0.1:8888/login`
* **Token:** `9EUvfRJuWD6eT*r2tHbkOz5pj#LNV%Zi`
* **Body:**

```json
{
  "userID": "Alkyema",
  "Password": "Satwik@890"
}
```

* **Result:** `true`

---

### 4. **Signup**

* **Name:** `singup`
* **Endpoint:** `http://127.0.0.1:8888/singup`
* **Token:** `eAg09@C$tPn4vJWZ&I6XKcL%Tw53kzxr`
* **Body:**

```json
{
  "Username": "sads",
  "userID": "asdw",
  "Email": "sadwasd@gmail.com",
  "Contact": "1234554667",
  "Password": "Satwik@890"
}
```

* **Result:** `"Document successfully written!"`

---

### 5. **Generate OTP**

* **Name:** `generateOTP`
* **Endpoint:** `http://127.0.0.1:8888/generateOTP`
* **Token:** `R&2Bop#0Qcden9FS%$muODhv6ZHw31xj`
* **Body:**

```json
{
  "Email": "satwikkishore6953@gmail.com"
}
```

* **Result:** `163231`

---

### 6. **Verify OTP**

* **Name:** `OTPverify`
* **Endpoint:** `http://127.0.0.1:8888/OTPverify`
* **Token:** `LYgWqUhly3MVwIDmxbBZtTA#p9*PEHJ8`
* **Body:**

```json
{
  "verOTP": "163231"
}
```

* **Result:** `true`

---

### 7. **Generate Token**

* **Name:** `generateToken`
* **Endpoint:** `http://127.0.0.1:8888/generateToken`
* **Token:** `X4EUbRs8g3vh%owJpkCFmABKD9aiNVGe`
* **Body:**

```json
{
  "UserID": "Alkyema"
}
```

* **Result:** `"zXmw7GLhjlvMf#o4U52$JE3&SiYgHK%9"`

---

### 8. **Check Token Validity**

* **Name:** `checkToken`
* **Endpoint:** `http://127.0.0.1:8888/checkToken`
* **Token:** `xu0TNCZzEJwHBr9IdYfk6XSe51$jUhA3`
* **Body:**

```json
{
  "Token": "zXmw7GLhjlvMf#o4U52$JE3&SiYgHK%9"
}
```

* **Result:** `True`

---

### 9. **Forgot Password - Send OTP**

* **Name:** `forgotPasswordMail`
* **Endpoint:** `http://127.0.0.1:8888/forgotPasswordMail`
* **Token:** `V#p2Pb4ZB&zaNjsl8MOYfuEA3nyLtT5I`
* **Body:**

```json
{
  "Email": "satwikkishore6953@gmail.com"
}
```

* **Result:** `"User Found! Sending OTP"`

---

### 10. **Change Password**

* **Name:** `PasswordChange`
* **Endpoint:** `http://127.0.0.1:8888/PasswordChange`
* **Token:** `FM#AUmhV2TSLyzQO3bGlx0rYsIKBtZia`
* **Body:**

```json
{
  "Email": "satwikkishore6953@gmail.com",
  "Password": "Satwik@8"
}
```

* **Result:** `"Password successfully updated for user with email 'satwikkishore6953@gmail.com'!"`
