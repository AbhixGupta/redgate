// Live timer for active session
function updateTimer() {
    const timerElement = document.getElementById('timer');
    if (!timerElement) return;

    const startTimeStr = timerElement.dataset.start;
    const startTime = new Date(startTimeStr);

    // Initial update
    updateDuration();

    // Update every second
    setInterval(updateDuration, 1000);

    function updateDuration() {
        const now = new Date();
        const diffMs = now - startTime;
        const totalSeconds = Math.floor(diffMs / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        if (hours > 0) {
            timerElement.textContent = `${hours} hr ${minutes} min ${seconds} sec`;
        } else if (minutes > 0) {
            timerElement.textContent = `${minutes} min ${seconds} sec`;
        } else {
            timerElement.textContent = `${seconds} sec`;
        }
    }
}

// Auto-dismiss alerts
function autoDismissAlerts() {
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach(alert => {
        setTimeout(() => {
            alert.style.transition = 'opacity 0.5s';
            alert.style.opacity = '0';
            setTimeout(() => alert.remove(), 500);
        }, 5000);
    });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateTimer();
    autoDismissAlerts();
});
