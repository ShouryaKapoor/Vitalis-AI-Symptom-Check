const recordBtn = document.getElementById('recordBtn');
const statusText = document.getElementById('status');
const loadingDiv = document.getElementById('loading');
const resultsDiv = document.getElementById('results');

let mediaRecorder;
let audioChunks = [];
let isRecording = false;

// Request microphone access on load
navigator.mediaDevices.getUserMedia({ audio: true })
    .then(stream => {
        mediaRecorder = new MediaRecorder(stream);

        mediaRecorder.ondataavailable = event => {
            audioChunks.push(event.data);
        };

        mediaRecorder.onstop = async () => {
            const audioBlob = new Blob(audioChunks, { type: 'audio/m4a' }); // or audio/wav
            await sendAudio(audioBlob);
            audioChunks = [];
        };
    })
    .catch(err => {
        console.error("Error accessing microphone:", err);
        statusText.textContent = "Microphone access denied.";
        recordBtn.disabled = true;
    });

recordBtn.addEventListener('click', () => {
    if (!isRecording) {
        // Start Recording
        mediaRecorder.start();
        isRecording = true;
        recordBtn.classList.add('recording');
        recordBtn.innerHTML = '<ion-icon name="stop-outline"></ion-icon>';
        statusText.textContent = "Listening...";
        resultsDiv.classList.remove('visible'); // Hide previous results
    } else {
        // Stop Recording
        mediaRecorder.stop();
        isRecording = false;
        recordBtn.classList.remove('recording');
        recordBtn.innerHTML = '<ion-icon name="mic-outline"></ion-icon>';
        statusText.textContent = "Processing...";
    }
});

async function sendAudio(blob) {
    loadingDiv.style.display = 'block';
    statusText.textContent = "Analyzing...";

    const formData = new FormData();
    // Filename is important for extension detection in some backends, though we handle it
    formData.append('file', blob, 'recording.m4a');

    try {
        const response = await fetch('/analyze', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) throw new Error('Analysis failed');

        const data = await response.json();
        displayResults(data);
    } catch (error) {
        console.error(error);
        statusText.textContent = "Error occurred. Please try again.";
        alert("Failed to analyze audio. Please check console.");
    } finally {
        loadingDiv.style.display = 'none';

        if (!isRecording) {
            statusText.textContent = "Tap to Speak";
        }
    }
}

function displayResults(data) {
    // Parse the inner JSON string if it's stringified
    let analysis;
    try {
        analysis = JSON.parse(data.analysis);
    } catch (e) {
        analysis = data.analysis; // It might already be an object
    }

    document.getElementById('transcription').textContent = `"${data.transcription}"`;

    // Conditions
    const conditionsDiv = document.getElementById('conditions');
    conditionsDiv.innerHTML = '';
    analysis.potential_conditions.forEach(cond => {
        const span = document.createElement('span');
        span.className = 'tag';
        span.textContent = cond;
        conditionsDiv.appendChild(span);
    });

    // Meds
    const medsDiv = document.getElementById('meds');
    medsDiv.innerHTML = '';
    analysis.suggested_otc_medications.forEach(med => {
        const span = document.createElement('span');
        span.className = 'tag';
        span.textContent = med;
        medsDiv.appendChild(span);
    });

    // Advice
    document.getElementById('advice').textContent = analysis.advice;

    // Urgency
    const urgencyDiv = document.getElementById('urgency');
    const level = analysis.urgency_level || "Home Care";
    urgencyDiv.textContent = level;

    // Reset classes
    urgencyDiv.className = 'urgency-badge';
    if (level.includes('Emergency')) urgencyDiv.classList.add('urgency-emergency');
    else if (level.includes('Doctor')) urgencyDiv.classList.add('urgency-doctor');
    else urgencyDiv.classList.add('urgency-home');

    // Show card
    resultsDiv.classList.add('visible');
}
