// New Year countdown, in the visitor's own time zone.
// Shows during December, wishes a happy new year until 7 January, and hides the rest of the year.
const GREETING_DAYS = 7;

export function startCountdown(el, now = () => new Date()) {
    const label = el.querySelector('.countdown-label');
    const clock = el.querySelector('.countdown-clock');
    const cells = Object.fromEntries([...el.querySelectorAll('[data-unit]')].map(cell => [cell.dataset.unit, cell]));

    function update() {
        const date = now();
        const year = date.getFullYear(), month = date.getMonth();
        const counting = month === 11;
        const greeting = month === 0 && date.getDate() <= GREETING_DAYS;

        el.hidden = !counting && !greeting;
        el.classList.toggle('arrived', greeting);
        clock.hidden = !counting;
        const text = greeting ? `Happy New Year ${year}!` : `${year + 1} begins in`;
        if (label.textContent !== text) label.textContent = text;

        if (counting) {
            const left = Math.ceil((new Date(year + 1, 0, 1) - date) / 1000);
            const values = {
                days: Math.floor(left / 86400),
                hours: Math.floor(left / 3600) % 24,
                minutes: Math.floor(left / 60) % 60,
                seconds: left % 60
            };
            for (const [unit, value] of Object.entries(values)) {
                cells[unit].textContent = String(value).padStart(2, '0');
            }
        }
        // Wake just after the next full second
        setTimeout(update, 1005 - date.getMilliseconds());
    }
    update();
}
