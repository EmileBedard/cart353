/*  I2C_Basic.ino  —  7Semi BNO08x (SHTP) example over I²C
 *
 *  What this does
 *  - Starts I²C on ESP32 GPIO 21 (SDA) and GPIO 22 (SCL)
 *  - Scans the common BNO08x addresses (0x4A and 0x4B)
 *  - Enables the rotation-vector report
 *  - Prints each newly received quaternion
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
 *  - Automatically uses whichever of 0x4A or 0x4B responds (prefers 0x4B).
 */
#define BNO_USE_I2C
#include <7Semi_BNO08x.h>  // main driver (BNO08x_7Semi + SH2_* IDs)


// ---------- Transport & device ----------
constexpr int8_t BNO_SDA = 21;
constexpr int8_t BNO_SCL = 22;
constexpr uint32_t BNO_clock = 100000;
constexpr uint8_t DEFAULT_BNO_ADDRESS = 0x4B;
constexpr int PIN_INTN = -1;  // Not connected
constexpr int PIN_RST = -1;   // Not connected
static BnoI2CBus bus(Wire, BNO_SDA, BNO_SCL, DEFAULT_BNO_ADDRESS, BNO_clock, PIN_INTN,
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

  Serial.println("Starting I2C bus");
  if (!bno.begin()) {
    Serial.println("I2C bus start failed");
    while (true) delay(1000);
  }
  Serial.println("I2C bus started; scanning 0x4A and 0x4B");

  uint8_t detectedAddress = 0;
  for (uint8_t address = 0x4A; address <= 0x4B; address++) {
    Wire.beginTransmission(address);
    if (Wire.endTransmission() == 0) {
      Serial.print("I2C device found at 0x");
      Serial.println(address, HEX);
      if (detectedAddress == 0 || address == DEFAULT_BNO_ADDRESS) {
        detectedAddress = address;
      }
    }
  }

  if (detectedAddress == 0) {
    Serial.println("No device found at 0x4A or 0x4B; check wiring and PS0/PS1 mode");
    while (true) delay(1000);
  }

  bus.addr = detectedAddress;
  Serial.print("Using I2C address 0x");
  Serial.println(bus.addr, HEX);

  Serial.println("Enabling rotation-vector report");
  const bool rvEnabled = bno.enableRotationVector(50);
  if (rvEnabled) {
    Serial.println("Rotation-vector report: OK");
  } else {
    Serial.println("Rotation-vector report: FAILED (expected acknowledgement not received)");
    Serial.println("Continuing to check whether rotation-vector data arrives");
  }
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
