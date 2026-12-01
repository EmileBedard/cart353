// target animations variables
let currentTargetElement = null;
let hoverTimer = null;
let animationFrameId = null;
const hoverDuration = 3000; //in milliseconds // current ideal timing 3000

//web socket and IMU setup
const imuWebSocketUrl = 'ws://192.168.4.1:81'; //web adress
const imuYawRangeDegrees = 45; //degrees of freedom for IMU

//variables for connection
let imuSocket = null;
let imuConnected = false;
let imuLastMessageAt = 0;
let imuNeutralYaw = null;
let smoothedImuYaw = 0;

//dwell timer variables
const idleDelay = 500; // wait this long after movement before starting dwell
let bikeQuestions = [];
let questionIndex = 0;
let idleTimer = null;
let dwellFrame = null;
let dwellStartedAt = null;
let lastX = null;

// start is used for animations
let start = null;

// handles mapping of names and values fo each question
const startID = ['Tilt right to start', 'Tilt right to start', 'START'];
const bikeNames = ['Raleigh GP', 'Trek Domane', 'X-LAB RS7', 'Canyon Aeroad', 'Van-Rysel CFR', 'Marinoni Piuma', 'Pinarello Dogma', 'Specialized SL7', 'Argon18 Krypton', 'Opus Vivace F1', 'Cervelo R5'];
const groupsets = {
    1: 'SRAM',
    2: 'Shimano',
    3: 'Campagnolo'
};
const bikeSpeeds = ['Single Speed', '3 speeds', '6 speeds', '7 speeds', '8 speeds', '11 speeds', '12 speeds', '14 speeds', '18 speeds', '21 speeds', '24 speeds',]

const bikeAnswers = [];


document.addEventListener('DOMContentLoaded', () => {

    //if index page
    const isIndexPage = window.location.pathname.includes('index.html');
    if (isIndexPage) {

        //create custom cursor
        const customCursor = document.createElement("div");
        customCursor.id = "custom-cursor";
        document.body.appendChild(customCursor);
        updateCursorPosition(1920 / 2);
    }

    //is id page
    const isIDPage = window.location.pathname.includes('bike_id.html');
    if (isIDPage) {
        initializeBikeQuestions();
    }

    //is maintenance page
    const isMaintenancePage = window.location.pathname.includes('maintenance.html');
    if (isMaintenancePage) {

        //create custom cursor
        const customCursor = document.createElement("div");
        customCursor.id = "custom-cursor";
        document.body.appendChild(customCursor);
        updateCursorPosition(1920 / 2);
    }

    connectToImu(isIDPage);

    document.addEventListener('mousemove', (event) => {
        //check for imu data streams
        if (imuConnected && Date.now() - imuLastMessageAt < 1000) return;

        //handles movement for the other 2 pages
        updateCursorPosition(event.clientX);

        //handles movement for bike id
        if (isIDPage) {
            handleBikeCursorMove(event.clientX);
        }
    });

});

// connectToImu allows communication between the IMU websocket and the internal update cursor position function
// Attribution: This function logic was initially created with GENAI before modification by me.
function connectToImu(isIDPage) {
    const socket = new WebSocket(imuWebSocketUrl);
    imuSocket = socket;

    socket.addEventListener('open', () => {
        if (imuSocket !== socket) return;
        imuConnected = true;
        console.info('Connected to ESP32 IMU');
    });

    socket.addEventListener('message', (event) => {
        if (imuSocket !== socket) return;

        const yawDegrees = Number(event.data);
        if (!Number.isFinite(yawDegrees)) return;
        imuLastMessageAt = Date.now();

        if (imuNeutralYaw === null) {
            imuNeutralYaw = yawDegrees;
            smoothedImuYaw = 0;
        }

        let relativeYaw = ((yawDegrees - imuNeutralYaw + 540) % 360) - 180;


        if (Math.abs(relativeYaw) < 0.6) relativeYaw = 0;
        smoothedImuYaw += (relativeYaw - smoothedImuYaw) * 0.2;

        //maps the yaw freedom to -45 to 45
        const normalizedYaw = Math.max(
            -imuYawRangeDegrees,
            Math.min(imuYawRangeDegrees, -smoothedImuYaw) //flips orientation here with the minus charachter
        );
        const xPos = window.innerWidth * (0.5 + normalizedYaw / (2 * imuYawRangeDegrees));

        updateCursorPosition(xPos);
        if (isIDPage) {
            handleBikeCursorMove(xPos);
        }
    });

    socket.addEventListener('close', () => {
        if (imuSocket !== socket) return;
        imuSocket = null;
        imuConnected = false;
        imuLastMessageAt = 0;
        imuNeutralYaw = null;
        if (isIDPage) cancelBikeDwell();
        console.warn('ESP32 IMU disconnected; mouse control is available');
        setTimeout(() => connectToImu(isIDPage), 1500);
    });

    socket.addEventListener('error', () => {
        console.error('Could not connect to the ESP32 IMU WebSocket');
    });
}

//this function updates the cursor position
function updateCursorPosition(xPos) {

    //index page cursor logic
    const isIndexpage = window.location.pathname.includes('index.html');
    const isMaintenancepage = window.location.pathname.includes('maintenance.html');

    if (isIndexpage) {
        const minX = 540;
        const maxX = window.innerWidth - 540;
        //clampedX outputs the position of the cursor limited to minX and maxX. Math.min outputs the min from the sequence and Math.max does similarly with maximum value
        const clampedX = Math.max(minX, Math.min(maxX, xPos));
        const fixedY = window.innerHeight / 2;

        if (document.querySelector('.spotLight')) {
            const spotCenter = document.querySelector('.spotLight');
            spotCenter.style.left = `${clampedX}px`;
            spotCenter.style.top = `${fixedY}px`;
        }

        if (document.getElementById("custom-cursor")) {
            const customCursor = document.getElementById("custom-cursor");
            customCursor.style.left = `${clampedX}px`;
            customCursor.style.top = `${fixedY}px`;
        }

        // returns the element underneath
        let currentElement = null;
        const elementAtPoint = document.elementFromPoint(clampedX, fixedY);

        if (currentElement !== elementAtPoint) {
            currentElement = elementAtPoint;
            const interactiveElement = currentElement?.closest('button, a, .clickable, circle');
            handleHoverLogic(interactiveElement);

        }
    }
    if (isMaintenancepage) {
        const minX = 50;
        const maxX = window.innerWidth - 50;
        //clampedX outputs the position of the cursor limited to minX and maxX. Math.min outputs the min from the sequence and Math.max does similarly with maximum value
        const clampedX = Math.max(minX, Math.min(maxX, xPos));
        const fixedY = window.innerHeight / 2;

        if (document.getElementById("custom-cursor")) {
            const customCursor = document.getElementById("custom-cursor");
            customCursor.style.left = `${clampedX}px`;
            customCursor.style.top = `${fixedY}px`;
        }

        // returns the element underneath
        let currentElement = null;
        const elementAtPoint = document.elementFromPoint(clampedX, fixedY);

        if (currentElement !== elementAtPoint) {
            currentElement = elementAtPoint;
            const interactiveElement = currentElement?.closest('button, a, .clickable, circle');
            handleHoverLogic(interactiveElement);

        }
    }
}

// this function handles the animations of morph targets in three js and the dwell selction and timers of different html elements
function handleHoverLogic(newTarget) {
    //animation logics to be triggered for the three.js scene
    //index animations
    const wasOnId = currentTargetElement?.closest("#bike-id-button");
    const isOnId = newTarget?.closest("#bike-id-button");
    if (wasOnId !== isOnId) {
        window.dispatchEvent(new CustomEvent("id-anim", { detail: !!isOnId }));
    }
    const wasOnMaintenance = currentTargetElement?.closest("#maintenance-button");
    const isOnMaintenance = newTarget?.closest("#maintenance-button");
    if (wasOnMaintenance !== isOnMaintenance) {
        window.dispatchEvent(new CustomEvent("maintenance-anim", { detail: !!isOnMaintenance }));
    }

    //maintenance animations
    const wasOnChain = currentTargetElement?.closest("#chain-button");
    const isOnChain = newTarget?.closest("#chain-button");
    if (wasOnChain !== isOnChain) {
        window.dispatchEvent(new CustomEvent("chain-anim", { detail: !!isOnChain }));
    }
    const wasOninnertube = currentTargetElement?.closest("#innertube-button");
    const isOninnertube = newTarget?.closest("#innertube-button");
    if (wasOninnertube !== isOninnertube) {
        window.dispatchEvent(new CustomEvent("innertube-anim", { detail: !!isOninnertube }));
    }
    const wasOnpads = currentTargetElement?.closest("#pads-button");
    const isOnpads = newTarget?.closest("#pads-button");
    if (wasOnpads !== isOnpads) {
        window.dispatchEvent(new CustomEvent("pads-anim", { detail: !!isOnpads }));
    }


    if (newTarget !== currentTargetElement) {
        resetHoverTimer();
        currentTargetElement = newTarget;

        if (!currentTargetElement) return;

        currentTargetElement.classList.add('hover-active');
        currentTargetElement.style.strokeDasharray = '0 100';

        if (currentTargetElement.parentElement.parentElement.firstElementChild.nodeName === "P") {
            const pText = currentTargetElement.parentElement.parentElement.firstElementChild
            pText.classList.add('hover-active');
        }

        animationFrameId = requestAnimationFrame(timestamp => animateProgress(currentTargetElement, timestamp));
        hoverTimer = setTimeout(() => {
            triggerDwellClick(currentTargetElement);

        }, hoverDuration);
    }

}

//used to animate the selectable shapes
function animateProgress(target, timestamp) {
    if (target !== currentTargetElement) return;

    if (start === null) {
        start = timestamp;
    }

    const elapsed = timestamp - start;
    const progress = Math.min(100 * elapsed / hoverDuration, 100);
    target.style.strokeDasharray = `${progress} 100`;

    if (progress < 100) {
        animationFrameId = requestAnimationFrame(nextTimestamp =>
            animateProgress(target, nextTimestamp)
        );
    } else {
        animationFrameId = null;
    }
}

// used to start the bike question process
function initializeBikeQuestions() {
    bikeQuestions = [...document.querySelectorAll('.question')];
    bikeQuestions.forEach((question, index) => {
        question.hidden = index !== 0;
    });
}

// updates the position and value of the bike slider in bike id
function updateBikeSlider(x) {
    const question = bikeQuestions[questionIndex];
    const valueText = question?.querySelector('.value')
    const slider = question?.querySelector('.slider');
    if (!slider || !valueText) return;

    const rect = slider.getBoundingClientRect();
    const fraction = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
    const min = Number(slider.min);
    const max = Number(slider.max);
    slider.value = String(Math.round(min + fraction * (max - min)));

    let valueTextPos = reMap(fraction, 0, 1, 0, 100);
    valueText.style.left = `${valueTextPos}%`;
    updateAnswerDisplay(question, questionIndex, slider);
}

// convert the x position of the user to the bike id questionnaire
function handleBikeCursorMove(x) {
    updateBikeSlider(x);

    //make the integer value greater here to reduce sensibility
    if (lastX !== null && Math.abs(x - lastX) < 25) return;
    lastX = x;

    clearTimeout(idleTimer);
    cancelAnimationFrame(dwellFrame);
    dwellStartedAt = null;

    const question = bikeQuestions[questionIndex];

    //check for cursor on right side to start the question process
    if (questionIndex === 0 && x < window.innerWidth * 0.75) return;

    const progressBar = question?.querySelector('.progressBar');
    if (!question || !progressBar) return; //making sure we have these elements before going further

    progressBar.style.width = '0%';

    idleTimer = setTimeout(() => {
        const tick = (timestamp) => {
            if (dwellStartedAt === null) dwellStartedAt = timestamp;

            const progress = Math.min((timestamp - dwellStartedAt) / hoverDuration, 1);
            progressBar.style.width = `${progress * 100}%`;

            if (progress === 1) {
                saveBikeAnswer(question);
            } else {
                dwellFrame = requestAnimationFrame(tick);
            }
        };

        dwellFrame = requestAnimationFrame(tick);
    }, idleDelay);
}

//handles answer registration for label
function getAnswer(questionIndex, slider) {
    const value = Number(slider.value);

    if (questionIndex === 0) return startID[value - 1];
    if (questionIndex === 1) return bikeNames[value - 1];
    if (questionIndex === 2) return bikeSpeeds[value - 1];
    if (questionIndex === 3) return groupsets[value];

    return value;
}

//updates the p tag under the slider for bike id
function updateAnswerDisplay(question, questionIndex, slider) {
    const output = question.querySelector('.value p');
    if (output) {
        output.textContent = String(getAnswer(questionIndex, slider));
    }
};

// cancels the progress dwell on clickable elements
function cancelBikeDwell() {
    if (idleTimer !== null) {
        clearTimeout(idleTimer);
        idleTimer = null;
    }

    if (dwellFrame !== null) {
        cancelAnimationFrame(dwellFrame);
        dwellFrame = null;
    }

    dwellStartedAt = null;
    lastX = null;

    const progressBar = bikeQuestions[questionIndex]?.querySelector('.progressBar');
    if (progressBar) progressBar.style.width = '0%';
}

//used to store the recorded values in the right variables
function saveBikeAnswer(question) {

    const slider = question.querySelector('.slider');
    const keys = ['bikeName', 'speeds', 'groupset'];

    if (!(slider instanceof HTMLInputElement)) return;

    bikeAnswers[questionIndex] = getAnswer(questionIndex, slider);
    question.hidden = true;
    questionIndex++;

    if (questionIndex < bikeQuestions.length) {
        bikeQuestions[questionIndex].hidden = false;
    } else {
        console.log('Bike ID answers:', bikeAnswers);

        //send the answers to the printer
        printBikeLabel();

        window.dispatchEvent(new CustomEvent("three-camera-move", {
            detail: {
                position: [1.423, 1.497, 6.699], // Replace with the index camera position
                onComplete: () => { window.location.href = "index.html" }
            }
        }));
    }

}

//this function rewrites the innercontent of the html label before printing it.
// Attribution: This function logic was initially created with GENAI before modification by me and Philippe Beauchemin. Check readme for further attribution details
function printBikeLabel() {

    document.getElementById("label-name").textContent = bikeAnswers[1];
    document.getElementById("label-speeds").textContent = bikeAnswers[2];
    document.getElementById("label-groupset").textContent = bikeAnswers[3];

    document.getElementById("barcode-name").textContent = bikeAnswers[1];
    document.getElementById("sentence-speed-groupset").textContent = `${bikeAnswers[2]},${bikeAnswers[3]} group`;

    window.print();
}

// this function triggers the click on the "clickable" elements
function triggerDwellClick(element) {

    //checks if it is the same target before proceeding
    if (element === currentTargetElement) {

        resetHoverTimer();

        //resets elements and visibility
        currentTargetElement = null;

        const link = element.closest("a");

        //index page target clicks
        if (window.location.pathname.includes('index.html')) {
            document.querySelector(".main-zone").style.display = "none";

            if (element.closest("#bike-id-button")) {
                window.dispatchEvent(new CustomEvent("three-camera-move", {
                    detail: {
                        position: [-24, 1.1, 9], // Replace with the destination camera position
                        onComplete: () => link?.click()
                    }
                }));
            }
            if (element.closest("#maintenance-button")) {
                window.dispatchEvent(new CustomEvent("three-camera-move", {
                    detail: {
                        position: [28, 1.1, 8], // Replace with the destination camera position
                        onComplete: () => link?.click()
                    }
                }));
            }
        }

        //maintenance page target clicks
        if (window.location.pathname.includes('maintenance.html')) {

            //maintenance imgs popups
            if (element.closest("#chain-button")) {
                document.querySelector(".maintenance-main-zone").style.display = "none";
                document.querySelector(".maintenance-imgs-zone").style.pointerEvents = "all";

                document.getElementById("chain-img").style.display = "block";
                document.querySelector(".fixed-spotLight").classList.add("fixed-spotLight-dimmed");

                document.getElementById("menu-button").style.visibility = "visible";
                document.getElementById("return-button").style.visibility = "visible";
            }
            if (element.closest("#innertube-button")) {
                document.querySelector(".maintenance-main-zone").style.display = "none";
                document.querySelector(".maintenance-imgs-zone").style.pointerEvents = "all";

                document.getElementById("innertube-img").style.display = "block";
                document.querySelector(".fixed-spotLight").classList.add("fixed-spotLight-dimmed");

                document.getElementById("menu-button").style.visibility = "visible";
                document.getElementById("return-button").style.visibility = "visible";

            }
            if (element.closest("#pads-button")) {
                document.querySelector(".maintenance-main-zone").style.display = "none";
                document.querySelector(".maintenance-imgs-zone").style.pointerEvents = "all";

                document.getElementById("pads-img").style.display = "block";
                document.querySelector(".fixed-spotLight").classList.add("fixed-spotLight-dimmed");

                document.getElementById("menu-button").style.visibility = "visible";
                document.getElementById("return-button").style.visibility = "visible";

            }

            //navigation buttons
            if (element.closest("#menu-button")) {
                document.querySelector(".maintenance-imgs-zone").style.display = "none";
                document.querySelector(".fixed-spotLight").classList.remove("fixed-spotLight-dimmed");

                window.dispatchEvent(new CustomEvent("three-camera-move", {
                    detail: {
                        position: [1.423, 1.497, 6.699], // Replace with the index camera position
                        onComplete: () => link?.click()
                    }
                }));
            }
            if (element.closest("#return-button")) {
                document.querySelector(".fixed-spotLight").classList.remove("fixed-spotLight-dimmed");
                document.querySelector(".maintenance-imgs-zone").style.pointerEvents = "none";
                document.getElementById("menu-button").style.visibility = "hidden";
                document.getElementById("return-button").style.visibility = "hidden";
                document.querySelectorAll(".maintenance-artwork").forEach(artwork => {
                    artwork.style.display = "none";
                });

                document.querySelector(".maintenance-main-zone").style.display = "grid";
            }
        }
    }
    else {
        return;
    };

}

// used to reset animation frame timers
function resetHoverTimer() {
    if (hoverTimer !== null) {
        clearTimeout(hoverTimer);
        hoverTimer = null;
    }

    if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }

    if (currentTargetElement) {
        currentTargetElement.style.strokeDasharray = '100 100';
        currentTargetElement.classList.remove('hover-active');
        currentTargetElement.closest('a')?.querySelector('p')?.classList.remove('hover-active');
    }

    start = null;
}


// Source for reMap function - https://stackoverflow.com/a/23202637
// Posted by August Miller, modified by community. See post 'Timeline' for change history
// Retrieved 2026-11-11, License - CC BY-SA 4.0
function reMap(number, inMin, inMax, outMin, outMax) {
    return (number - inMin) * (outMax - outMin) / (inMax - inMin) + outMin;
}
