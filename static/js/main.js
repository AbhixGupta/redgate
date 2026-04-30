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
        const totalMinutes = Math.floor(diffMs / 1000 / 60);
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;

        if (hours > 0) {
            timerElement.textContent = `${hours} hr ${minutes} min`;
        } else {
            timerElement.textContent = `${minutes} min`;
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
