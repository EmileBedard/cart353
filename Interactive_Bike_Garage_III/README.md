# Interactive Bike Garage III
### Interactive Installation

Émile Bédard. CART 353. Fall 2026

---

This experience is made to be witnessed in person. to see a demo web version of the projected component, click on this link!: [Interactive Bike Garage III](https://emilebedard.github.io/cart263/Projects/project2/interactive_bike_garage_ii/)

## IMU cursor control

The ESP32 sketch at `ino/rotation_vector/rotation_vector.ino` reads the BNO08x over I²C, creates a Wi-Fi access point named `BikeGarageIMU`, and broadcasts yaw in degrees over WebSocket at `ws://192.168.4.1:81`.

1. Install the Adafruit BNO08x Arduino library and the WebSockets library by Links2004.
2. Upload the sketch to the ESP32-WROOM-32. Keep the IMU in I²C mode, wired to 3V3, GND, GPIO 21 (SDA), and GPIO 22 (SCL).
3. Join the computer to `BikeGarageIMU` using password `BikeGarage353`. This network does not provide internet access.
4. Serve this project locally (for example, with `npx browser-sync start --server --files "**/*.html, **/*.css, **/*.js"`), then open the local site in a browser. The browser calibrates the first received yaw as center and maps ±45 degrees across the screen.

The page's Three.js import map still points to jsDelivr, so the complete 3D site currently needs internet unless that dependency is moved into the project.

// Source for reMap function - https://stackoverflow.com/a/23202637
// Posted by August Miller, modified by community. See post 'Timeline' for change history
// Retrieved 2026-11-11, License - CC BY-SA 4.0


## License

> This project is licensed under a Creative Commons Attribution ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.en)) license with the exception of libraries and other components with their own licenses.

