document.addEventListener("DOMContentLoaded", () => {
    let offset = 0;
    const timeEl = document.getElementById("time");
    const dateEl = document.getElementById("date");
    const diffEl = document.getElementById("diff");

    async function fetchServerTime() {
        try {
            const t0 = performance.now();
            const res = await fetch("/api/time", { cache: "no-store" });
            const data = await res.json();
            const t1 = performance.now();

            const serverTimestamp = Date.parse(data.timestamp);
            if (isNaN(serverTimestamp))
                throw new Error("Invalid server timestamp");

            const roundTrip = (t1 - t0) / 2;
            offset = serverTimestamp + roundTrip - Date.now();
        } catch (err) {
            console.error("Failed to fetch server time:", err);
        }
    }

    function formatTime(now) {
        return now.toLocaleTimeString("en-GB", { hour12: false });
    }

    function formatDate(now) {
        const dateStr = now.toLocaleDateString("en-GB", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "2-digit",
        });
        const tzName = new Intl.DateTimeFormat("en-GB", {
            timeZoneName: "long",
        })
            .format(now)
            .split(", ")
            .pop();
        return `${dateStr}\n${tzName}`;
    }

    function formatOffset(offsetMs) {
        const abs = Math.abs(Math.round(offsetMs));
        if (abs < 100) return "your time is exact";
        return offsetMs > 0
            ? `your clock is ${abs} ms behind`
            : `your clock is ${abs} ms ahead`;
    }

    function displayTime() {
        const now = new Date(Date.now() + offset);
        timeEl.textContent = formatTime(now);
        dateEl.textContent = formatDate(now);
        diffEl.textContent = formatOffset(offset);
        requestAnimationFrame(displayTime);
    }

    fetchServerTime().then(() => displayTime());
    setInterval(fetchServerTime, 5000);

    let titleInterval = null;
    function updateTitle() {
        const now = new Date(Date.now() + offset);
        document.title = formatTime(now);
    }

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            updateTitle();
            titleInterval = setInterval(updateTitle, 1000);
        } else {
            clearInterval(titleInterval);
            titleInterval = null;
            document.title = "Garry's Clock";
        }
    });

    document.getElementById("year").textContent = new Date().getFullYear();
});
