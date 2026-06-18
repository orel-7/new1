// משתנים גלובליים
let currentUser = null;
let watchId = null;
let currentLocation = null;
let locationHistory = [];
let isTracking = false;
let peerConnection = null;
let dataChannel = null;
let mediaStream = null;
let recognition = null;
let isRecording = false;

// אתחול המערכת
document.addEventListener('DOMContentLoaded', () => {
    initializeSpeechRecognition();
    loadLocationHistory();
    showNotification('ברוכים הבאים למערכת האיתור המתקדמת!');
});

// התחברות למערכת
function login() {
    const username = document.getElementById('username').value.trim();
    if (!username) {
        showNotification('נא להזין שם משתמש', 'error');
        return;
    }
    
    currentUser = username;
    document.getElementById('loginScreen').classList.remove('active');
    document.getElementById('mainScreen').classList.add('active');
    
    showNotification(`שלום ${username}, ברוך הבא למערכת!`);
    getLocation();
}

// קבלת מיקום נוכחי
function getLocation() {
    if (!navigator.geolocation) {
        showNotification('הדפדפן שלך לא תומך במיקום', 'error');
        return;
    }
    
    navigator.geolocation.getCurrentPosition(
        (position) => {
            currentLocation = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: position.coords.accuracy,
                timestamp: new Date().toISOString()
            };
            
            updateLocationDisplay(currentLocation);
            addToHistory(currentLocation);
            updateMap(currentLocation);
            showNotification('מיקום עודכן בהצלחה!');
        },
        (error) => {
            let errorMessage = 'שגיאה בקבלת המיקום';
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage = 'יש לאשר גישה למיקום';
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage = 'מידע מיקום לא זמין';
                    break;
                case error.TIMEOUT:
                    errorMessage = 'הבקשה למיקום פג תוקף';
                    break;
            }
            showNotification(errorMessage, 'error');
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}

// עדכון תצוגת מיקום
function updateLocationDisplay(location) {
    document.getElementById('coordinates').textContent = 
        `קואורדינטות: ${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`;
    document.getElementById('accuracy').textContent = 
        `דיוק: ${Math.round(location.accuracy)} מטרים`;
    document.getElementById('address').textContent = 
        `עודכן: ${new Date(location.timestamp).toLocaleString('he-IL')}`;
}

// התחלת מעקב רציף
function startTracking() {
    if (isTracking) {
        showNotification('מעקב כבר פעיל', 'warning');
        return;
    }
    
    if (!navigator.geolocation) {
        showNotification('הדפדפן לא תומך במעקב מיקום', 'error');
        return;
    }
    
    watchId = navigator.geolocation.watchPosition(
        (position) => {
            currentLocation = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: position.coords.accuracy,
                timestamp: new Date().toISOString()
            };
            
            updateLocationDisplay(currentLocation);
            addToHistory(currentLocation);
            updateMap(currentLocation);
        },
        (error) => {
            showNotification('שגיאה במעקב מיקום', 'error');
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
    
    isTracking = true;
    showNotification('מעקב רציף הופעל');
}

// עצירת מעקב
function stopTracking() {
    if (!isTracking) {
        showNotification('מעקב לא פעיל', 'warning');
        return;
    }
    
    if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
    }
    
    isTracking = false;
    showNotification('מעקב רציף הופסק');
}

// עדכון מפה (סימולציה - ניתן לשלב עם Leaflet או Google Maps)
function updateMap(location) {
    const mapDiv = document.getElementById('map');
    mapDiv.innerHTML = `
        <div style="text-align: center;">
            <p style="font-size: 48px;">📍</p>
            <p><strong>מיקום נוכחי:</strong></p>
            <p>${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}</p>
            <p style="color: #28a745;">● חי</p>
        </div>
    `;
}

// חישוב מסלול
async function calculateRoute() {
    const destination = document.getElementById('destination').value.trim();
    const transportMode = document.getElementById('transportMode').value;
    
    if (!currentLocation) {
        showNotification('אין מיקום נוכחי זמין', 'error');
        return;
    }
    
    if (!destination) {
        showNotification('נא להזין יעד', 'error');
        return;
    }
    
    // סימולציה של חישוב מסלול
    // בפועל ניתן להשתמש ב-Google Maps API או OpenStreetMap
    showNotification('מחשב מסלול...', 'info');
    
    setTimeout(() => {
        const mockDistance = (Math.random() * 50 + 1).toFixed(2);
        const mockDuration = Math.round(mockDistance * 2);
        
        document.getElementById('distance').textContent = `מרחק: ${mockDistance} ק"מ`;
        document.getElementById('duration').textContent = `זמן משוער: ${mockDuration} דקות`;
        
        const instructions = getMockInstructions(transportMode, mockDistance);
        document.getElementById('instructions').innerHTML = instructions;
        
        showNotification('המסלול חושב בהצלחה!');
    }, 1500);
}

// קבלת הוראות ניווט מדומות
function getMockInstructions(mode, distance) {
    const modeNames = {
        'walking': '🚶 הליכה ברגל',
        'driving': '🚗 רכב',
        'transit': '🚌 תחבורה ציבורית',
        'bicycling': '🚴 אופניים'
    };
    
    return `
        <strong>${modeNames[mode]}</strong><br>
        • צאו מנקודת ההתחלה לכיוון היעד<br>
        • המשיכו לאורך הדרך הראשית (${(distance * 0.7).toFixed(1)} ק"מ)<br>
        • פנו ימינה והמשיכו ${(distance * 0.3).toFixed(1)} ק"מ נוספים<br>
        • הגעתם ליעד!
    `;
}

// התחלת שיחה קולית (WebRTC)
async function startVoiceChat() {
    try {
        // בקשת הרשאה למיקרופון
        mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        // יצירת חיבור WebRTC
        const configuration = {
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' }
            ]
        };
        
        peerConnection = new RTCPeerConnection(configuration);
        
        // הוספת stream לחיבור
        mediaStream.getTracks().forEach(track => {
            peerConnection.addTrack(track, mediaStream);
        });
        
        // יצירת ערוץ נתונים לתמלול
        dataChannel = peerConnection.createDataChannel('chat');
        dataChannel.onmessage = handleDataChannelMessage;
        
        // יצירת offer
        const offer = await peerConnection.createOffer();
        await peerConnection.setLocalDescription(offer);
        
        // עדכון סטטוס
        document.getElementById('callStatus').textContent = 'מחבר...';
        document.getElementById('callStatus').classList.add('active');
        
        showNotification('שיחה קולית הופעלה - המתין לחיבור');
        
        // בפועל כאן צריך שרת Signalings כדי לחבר בין משתמשים
        simulateCallConnection();
        
    } catch (error) {
        showNotification('שגיאה בהפעלת שיחה: ' + error.message, 'error');
    }
}

// סימולציה של חיבור שיחה
function simulateCallConnection() {
    setTimeout(() => {
        document.getElementById('callStatus').textContent = '● בשיחה פעילה';
        showNotification('השיחה מחוברת בהצלחה!');
        
        // הדגמה של משתתף
        const participantsDiv = document.getElementById('participants');
        participantsDiv.innerHTML = `
            <div style="padding: 10px; background: #d4edda; border-radius: 5px; margin-top: 10px;">
                <strong>משתתפים:</strong><br>
                👤 ${currentUser} (אתה)<br>
                👤 משתמש מרוחק
            </div>
        `;
    }, 2000);
}

// סיום שיחה
function endVoiceChat() {
    if (peerConnection) {
        peerConnection.close();
        peerConnection = null;
    }
    
    if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
        mediaStream = null;
    }
    
    document.getElementById('callStatus').textContent = 'לא בשיחה';
    document.getElementById('callStatus').classList.remove('active');
    document.getElementById('participants').innerHTML = '';
    
    showNotification('השיחה הסתיימה');
}

// השתקת מיקרופון
function toggleMute() {
    if (!mediaStream) {
        showNotification('אין שיחה פעילה', 'warning');
        return;
    }
    
    const audioTrack = mediaStream.getAudioTracks()[0];
    if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        showNotification(audioTrack.enabled ? 'המיקרופון דולק' : 'המיקרופון מושתק');
    }
}

// אתחול זיהוי דיבור
function initializeSpeechRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'he-IL';
        
        recognition.onresult = (event) => {
            let finalTranscript = '';
            let interimTranscript = '';
            
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                    addTranscriptEntry(finalTranscript, true);
                } else {
                    interimTranscript += transcript;
                }
            }
        };
        
        recognition.onerror = (event) => {
            showNotification('שגיאה בתמלול: ' + event.error, 'error');
        };
    } else {
        showNotification('הדפדפן לא תומך בזיהוי דיבור', 'warning');
    }
}

// הפעלת/כיבוי תמלול
function toggleSpeechRecognition() {
    if (!recognition) {
        showNotification('זיהוי דיבור לא זמין בדפדפן זה', 'error');
        return;
    }
    
    if (isRecording) {
        recognition.stop();
        isRecording = false;
        showNotification('תמלול הופסק');
    } else {
        recognition.start();
        isRecording = true;
        showNotification('תמלול הופעל - דבר עכשיו');
    }
}

// הוספת רשומת תמלול
function addTranscriptEntry(text, isFinal = false) {
    const transcriptDiv = document.getElementById('transcript');
    const entry = document.createElement('div');
    entry.className = 'transcript-entry' + (isFinal ? ' speaking' : '');
    entry.textContent = `[${new Date().toLocaleTimeString('he-IL')}] ${text}`;
    transcriptDiv.appendChild(entry);
    transcriptDiv.scrollTop = transcriptDiv.scrollHeight;
}

// ניקוי תמלול
function clearTranscript() {
    document.getElementById('transcript').innerHTML = '';
    showNotification('התמלול נוקה');
}

// הוספה להיסטוריית מיקומים
function addToHistory(location) {
    locationHistory.unshift(location);
    
    // שמירה ב-localStorage
    localStorage.setItem('locationHistory', JSON.stringify(locationHistory));
    
    updateHistoryDisplay();
}

// טעינת היסטוריה מ-localStorage
function loadLocationHistory() {
    const saved = localStorage.getItem('locationHistory');
    if (saved) {
        locationHistory = JSON.parse(saved);
        updateHistoryDisplay();
    }
}

// עדכון תצוגת היסטוריה
function updateHistoryDisplay() {
    const historyDiv = document.getElementById('locationHistory');
    historyDiv.innerHTML = '';
    
    locationHistory.slice(0, 10).forEach((loc, index) => {
        const item = document.createElement('div');
        item.className = 'history-item';
        item.innerHTML = `
            <strong>מיקום #${locationHistory.length - index}</strong><br>
            ${loc.latitude.toFixed(6)}, ${loc.longitude.toFixed(6)}<br>
            <small>${new Date(loc.timestamp).toLocaleString('he-IL')}</small>
        `;
        historyDiv.appendChild(item);
    });
}

// ייצוא היסטוריה
function exportHistory() {
    if (locationHistory.length === 0) {
        showNotification('אין היסטוריה לייצוא', 'warning');
        return;
    }
    
    const dataStr = JSON.stringify(locationHistory, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `location_history_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    showNotification('ההיסטוריה יוצאה בהצלחה!');
}

// הצגת התראה
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = 'notification show';
    
    if (type === 'error') {
        notification.style.background = '#dc3545';
    } else if (type === 'warning') {
        notification.style.background = '#ffc107';
        notification.style.color = '#333';
    } else if (type === 'info') {
        notification.style.background = '#17a2b8';
    } else {
        notification.style.background = '#28a745';
    }
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// טיפול בהודעות מערוץ נתונים
function handleDataChannelMessage(event) {
    const data = JSON.parse(event.data);
    if (data.type === 'transcript') {
        addTranscriptEntry(data.text, true);
    }
}

// חישוב מרחק בין שתי נקודות (נוסחת Haversine)
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // רדיוס כדור הארץ בק"מ
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    
    const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
        Math.sin(dLon/2) * Math.sin(dLon/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    
    return distance.toFixed(2);
}

function deg2rad(deg) {
    return deg * (Math.PI/180);
}
