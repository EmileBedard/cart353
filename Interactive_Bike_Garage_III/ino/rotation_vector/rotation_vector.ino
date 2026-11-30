// Basic demo for readings from Adafruit BNO08x. adapted with GENAI
#include <Adafruit_BNO08x.h>
#include <WiFi.h>
#include <WebSocketsServer.h>

#define BNO08X_RESET -1 //sets rst pin to low

const char *AP_SSID = "BikeGarageIMU";    //wifi name
const char *AP_PASSWORD = "BikeGarage353";  //wifi password

WebSocketsServer webSocket(81);
Adafruit_BNO08x bno08x(BNO08X_RESET);
sh2_SensorValue_t sensorValue;

void setup(void) {
  Serial.begin(115200); //baud rate
  while (!Serial) delay(10);     // will pause Zero, Leonardo, etc until serial console opens

  Serial.println("Starting BNO08x cursor controller");

  if (!bno08x.begin_I2C(0x4B, &Wire)) {
    Serial.println("Failed to initialize BNO08x at I2C address 0x4B");
    while (1) { delay(10); }
  }
  Serial.println("BNO08x Found!");

  setReports();

  WiFi.mode(WIFI_AP);
  if (!WiFi.softAP(AP_SSID, AP_PASSWORD)) {
    Serial.println("Failed to start IMU Wi-Fi access point");
    while (1) { delay(10); }
  }

  Serial.print("Wi-Fi network: ");
  Serial.println(AP_SSID);
  Serial.print("Access point IP: ");
  Serial.println(WiFi.softAPIP());

  webSocket.begin();
  Serial.println("WebSocket server listening on port 81");
}

void setReports(void) {
  Serial.println("Enabling game rotation vector");
  if (! bno08x.enableReport(SH2_GAME_ROTATION_VECTOR)) {
    Serial.println("Could not enable game rotation vector");
  }
}

void loop() {
  webSocket.loop();
  delay(10);

  if (bno08x.wasReset()) {
    Serial.println("Sensor reset; re-enabling reports");
    setReports();
  }

  if (! bno08x.getSensorEvent(&sensorValue)) {
    return;
  }

  if (sensorValue.sensorId == SH2_GAME_ROTATION_VECTOR) {
    const float x = sensorValue.un.gameRotationVector.i;
    const float y = sensorValue.un.gameRotationVector.j;
    const float z = sensorValue.un.gameRotationVector.k;
    const float w = sensorValue.un.gameRotationVector.real;
    const float yawRadians = atan2f(2.0f * (w * z + x * y),
                                    1.0f - 2.0f * (y * y + z * z));
    const float yawDegrees = yawRadians * 180.0f / PI;

    String yawMessage(yawDegrees, 4);
    webSocket.broadcastTXT(yawMessage);

    Serial.print("Yaw degrees: ");
    Serial.println(yawDegrees, 2);
  }
}