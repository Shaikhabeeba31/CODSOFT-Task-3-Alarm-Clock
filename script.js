const currentTime = document.getElementById("currentTime");
const currentDate = document.getElementById("currentDate");
const alarmTime = document.getElementById("alarmTime");
const alarmTone = document.getElementById("alarmTone");
const setAlarmBtn = document.getElementById("setAlarm");
const alarmsList = document.getElementById("alarmsList");
const ringing = document.getElementById("ringing");
const snoozeBtn = document.getElementById("snooze");
const dismissBtn = document.getElementById("dismiss");

let alarms = [];
let activeAlarm = null;
let audioContext = null;
let soundInterval = null;

function updateClock() {
    const now = new Date();

    currentTime.textContent = now.toLocaleTimeString();
    currentDate.textContent = now.toDateString();

    const current = now.getHours().toString().padStart(2, "0")
        + ":" +
        now.getMinutes().toString().padStart(2, "0");

    alarms.forEach(alarm => {
        if (alarm.enabled && alarm.time === current && alarm.lastTriggered !== current + now.toDateString()) {
            alarm.lastTriggered = current + now.toDateString();
            startAlarm(alarm);
        }
    });
}

setInterval(updateClock, 1000);
updateClock();

setAlarmBtn.addEventListener("click", () => {
    const time = alarmTime.value;

    if (!time) {
        alert("Please select an alarm time!");
        return;
    }

    alarms.push({
        id: Date.now(),
        time: time,
        tone: alarmTone.value,
        enabled: true,
        lastTriggered: ""
    });

    displayAlarms();
    alarmTime.value = "";
});

function displayAlarms() {
    alarmsList.innerHTML = "";

    alarms.forEach(alarm => {
        const li = document.createElement("li");

        const timeText = document.createElement("span");
        timeText.textContent = alarm.time;

        const toggle = document.createElement("input");
        toggle.type = "checkbox";
        toggle.checked = alarm.enabled;
        toggle.title = "Enable or disable alarm";

        toggle.addEventListener("change", () => {
            alarm.enabled = toggle.checked;
            if (!alarm.enabled && activeAlarm === alarm) {
                stopAlarm();
            }
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", () => {
            if (activeAlarm === alarm) stopAlarm();
            alarms = alarms.filter(a => a.id !== alarm.id);
            displayAlarms();
        });

        li.append(timeText, toggle, deleteBtn);
        alarmsList.appendChild(li);
    });
}

function startAlarm(alarm) {
    if (activeAlarm) return;

    activeAlarm = alarm;
    ringing.style.display = "block";

    playSound(alarm.tone);
}

function playSound(tone) {
    stopSound();

    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        audioContext = new AudioContextClass();

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        let count = 0;

        function beep() {
            if (!audioContext || audioContext.state === "closed") return;

            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();

            oscillator.type = tone === "tone2" ? "square" : "sine";
            oscillator.frequency.value =
                tone === "tone3" ? 880 : tone === "tone2" ? 660 : 520;

            gain.gain.value = 0.15;

            oscillator.connect(gain);
            gain.connect(audioContext.destination);

            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.3);

            count++;
        }

        beep();
        soundInterval = setInterval(beep, 700);

    } catch (error) {
        console.log("Audio could not start:", error);
    }
}

function stopSound() {
    if (soundInterval) {
        clearInterval(soundInterval);
        soundInterval = null;
    }

    if (audioContext && audioContext.state !== "closed") {
        audioContext.close();
        audioContext = null;
    }
}

function stopAlarm() {
    stopSound();
    activeAlarm = null;
    ringing.style.display = "none";
}

snoozeBtn.addEventListener("click", () => {
    if (!activeAlarm) return;

    const snoozeAlarm = activeAlarm;
    const snoozeTime = new Date(Date.now() + 5 * 60 * 1000);

    snoozeAlarm.time =
        snoozeTime.getHours().toString().padStart(2, "0")
        + ":" +
        snoozeTime.getMinutes().toString().padStart(2, "0");

    snoozeAlarm.lastTriggered = "";
    stopAlarm();
    displayAlarms();
});

dismissBtn.addEventListener("click", () => {
    stopAlarm();
});
