# Interactive Bike Garage III
### Interactive Installation
Émile Bédard. CART 353. Fall 2026

---

 This experience is made to be witnessed in person. no functional demo version is available due to self hosted content for offlines capabilities.

**Interactive Bike Garage is made for cycling enthusiasts to register bike parts, maintain their vehicles and enjoy their passion of cycling. It serves as a comprehensive inventory for bike parts and a record for both daily upkeep and professional shop visits.**

Version III implements a brand new interactive experience with your real bicycle and analogous interactions with handlebar control and label printing!


## Instructions

To experience Interactive Bike Garage III, users are invited to come with their own bicycle to register their bike parts and learn more about their vehicle maintenance!

> 1- Bring you bike and attach the provided "light" sensor to your handlebar <br>
> 2- Navigate the experience by tilting your handlebar left to right <br>
> 3- After going through the bike id process, attach the printed thermal label to your bicycle for your next visit to a bike shop near you!


## Process and implemented tools

Interactive Bike Garage III runs locally and offline on a self hosted Node.js server displayed in a browser window, projected onto the wall. It receives yaw input from the "light" sensor attached to the user's bike. This sensor consists of an ESP-WROOM-32 running the GENAI adapted code from Adafruit industries for assimilation of the BNO08X IMU that register tilt data. This data is streamed over wifi connectivity to the computer over websockets. 
> Check code for websocket connectivity, SSID and Password

The whole experience is visualized with three.js served locally and with a maplibre map styled with leaflet and a greybeard style json. The map displays a locally hosted pmtile file of the montreal region and can be adjusted to ant locations in the city. The shops latitudes and longitudes are from Google Maps.

The esp32 casing and composite wood tower are my own design and conception. I worked in fusion360 to 3d model the case and tower and 3d printed the case to receive the soldered IMU chip and esp32 microcontroller.

## Relationship to 353 course content

The main aspect I tackled is tangible interface and electronics. By attaching the sensor, the bike itself becomes an alternative controller and the only way to reach into the virtual world of the bike garage. Bu utilizing projection mapping, the light from the bike becomes a doorway to literacy, offering the user an alternative way to perceive bike mechanics.

Emergence was approached in the Bike ID portion. Users choose themselves their bike name, bike speed and groupset brand, this combination then becomes tangible through the directly printed thermal label. Knowing that many combinations are possible for the final label, every user becomes their own bike mechanic for a moment, responding to simple yet important mechanical prompts and proving they can indeed be their own solution to their problems.


## Image of the Experience:

Main page screenshot | Installation | Printed thermal label after Bike ID
:-------------------------:|:-------------------------:|:-------------------------:
<img src="assets/demo-screenshot-ibgiii.png" width="600" height="auto"> | <img src="assets/ibgiii-insitu.jpg" width="600" height="auto"> | <img src="assets/ibgiii-label.jpg" width="600" height="auto">


## Documentation Video

**Click on this link to see the installation in action !** <br>
[Interactive Bike Garage III Documentation Video](https://youtu.be/69wZuo9jSkA)


## Attributions

- This project uses Javascript, Three.JS, Html5, css and C++ (as mentionned in the code, the C++ code is GENAI written. I do not know this language)
- Leaflet, maplibre and openstreet maps libraries are used in this project
- The image is a screenshot of the *index* page
- More than 90% of the code is human written but GenAI helped for certain issues. **see in line attributions for each part where GENAI was used to help
- I collaborated with [Philippe Beauchemin](https://github.com/philippe-bn) for the logic and process of thermal label printing 
- The reMap function is by August Miller, found on [stack overflow](https://stackoverflow.com/a/23202637) License - CC BY-SA 4.0
- I used the Adafruit BNO08X example code for the esp32 base rotation_vector logic. adapted with GENAI
- All the visuals and 3D models are made by the visuals except for the Bicycle
- The bicycle 3D models are made by Poojan Pandya, [found on sketchfab.com](https://skfb.ly/pttrz)


## License

> This project is licensed under a Creative Commons Attribution ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.en)) license with the exception of libraries and other components with their own licenses.

