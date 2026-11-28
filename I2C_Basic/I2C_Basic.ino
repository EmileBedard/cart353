/*  I2C_Basic.ino  —  7Semi BNO08x (SHTP) example over I²C
 *
 *  What this does
 *  - Creates an I²C transport (default 0x4B, 400 kHz)
 *  - Starts the BNO08x
 *  - Enables several sensor reports at ~100 Hz
 *  - In loop(), calls processData() to read+decode packets (if any)
 *  - Prints the most recent values every 250 ms
 *
 *  Wiring (typical 3V3 MCU)
 *    VDD -> 3V3
 *    GND -> GND
 *    SDA -> MCU SDA
 *    SCL -> MCU SCL
 *    PS0 -> LOW
 *    PS1 -> LOW
 *
 *  Notes
 *  - If your board is at 0x4A instead of 0x4B, change the constructor below.
 */
#define BNO_USE_I2C
#include <7Semi_BNO08x.h>  // main driver (BNO08x_7Semi + SH2_* IDs)


// ---------- Transport & device ----------
// Many BNO08x boards use 0x4B (sometimes 0x4A). Start at 400 kHz.
//For Arduino
int8_t BNO_SDA = -1;
int8_t BNO_SCL = -1;
uint32_t BNO_clock = 100000;
// int8_t BNO_SDA = 21;
// int8_t BNO_SCL = 22;
constexpr int PIN_INTN = -1;  // Not connected
constexpr int PIN_RST = -1;   // Not connected
static BnoI2CBus bus(Wire, BNO_SDA, BNO_SCL, 0x4B, BNO_clock, PIN_INTN,
                     PIN_RST);
static BNO08x_7Semi bno(bus);

struct ImuData {
  float ax, ay, az;      // Accelerometer
  float gx, gy, gz;      // Gyroscope
  float mx, my, mz;      // Magnetometer
  float qi, qj, qk, qr;  // Rotation Vector
  float lax, lay, laz;   // Linear acceleration
};
ImuData d;
static uint32_t t = 0;

void setup() {
  Serial.begin(115200);
  while (!Serial) { /* wait for USB */
  }
  Serial.println(F("\n[7Semi BNO08x — I2C_Basic]"));

  if (!bno.begin()) {
    Serial.println(" BNO08x initialization failed");
    while (1) delay(1000);
  }

 Serial.println("Starting I2C bus");
if (!bno.begin()) {
  Serial.println("I2C bus start failed");
  while (true) delay(1000);
}
Serial.println("I2C bus started");

Serial.println("Enabling rotation-vector report");
bool rvEnabled = bno.enableRotationVector(50);
Serial.print("Rotation-vector report: ");
Serial.println(rvEnabled ? "OK" : "FAILED");
Serial.println("Setup complete");

}
void loop() {
  bno.processData();

  static uint32_t lastHeartbeat = 0;
  if (millis() - lastHeartbeat >= 1000) {
    lastHeartbeat = millis();
    Serial.println("Loop alive");
  }

  if (bno.getQuaternion(d.qi, d.qj, d.qk, d.qr)) {
    Serial.print("RV: ");
    Serial.print(d.qi, 3);
    Serial.print(' ');
    Serial.print(d.qj, 3);
    Serial.print(' ');
    Serial.print(d.qk, 3);
    Serial.print(' ');
    Serial.println(d.qr, 3);
  }
}
