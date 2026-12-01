# Interactive Bike Garage III
### Interactive Installation

Émile Bédard. CART 353. Fall 2026

---

This experience is made to be witnessed in person. to see a demo web version of the projected component, click on this link!: [Interactive Bike Garage III](https://emilebedard.github.io/cart263/Projects/project2/interactive_bike_garage_ii/)

**Interactive Bike Garage is made for cycling enthusiasts to register bike parts, maintain their vehicles and enjoy their passion of cycling. It serves as a comprehensive inventory for bike parts and a record for both daily upkeep and professional shop visits.**

**Version III implements a brand new interactive experience with your real bicycle and analogous interactions with handlebar control and label printing!**

---
## Instructions

To experience Interactive Bike Garage III, users are invited to come with their own bicycle to register their bike parts and learn more about their vehicle maintenance!

> 1- Bring you bike and attach the provided "light" sensor to your handlebar
> 2- Navigate the experience by tilting your handlebar left to right
> 3- After going through the bike id process, attach the printed thermal label to your bicycle for your next visit to a bike shop near you!

---
## Process and implemented tools

Interactive Bike Garage III runs locally and offline on a self hosted Node.js server displayed in a browser window, projected onto the wall. It receives yaw input from the "light" sensor attached to the user's bike. This sensor consists of an ESP-WROOM-32 running the GENAI adapted code from Adafruit industries for assimilation of the BNO08X IMU that register tilt data. This data is streamed over wifi connectivity to the computer over websockets. 
> Check code for websocket connectivity, SSID and Password
The whole experience is visualized with three.js served locally and with a maplibre map styled with leaflet and a greybeard style json. The map displays a locally hosted pmtile file of the montreal region and can be adjusted to ant locations in the city. The shops latitudes and longitudes are from Google Maps.

---
## Image of the Experience:

![ScreenShot](assets/demo-screenshot-ibgiii.png)

## Process and implemented tools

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

