import portfolioData from './data.js?v=12';
import { startPointCloud } from './pointcloud.js?v=3';
import { startSnow } from './snow.js?v=1';
import { startCountdown } from './countdown.js?v=1';

const { profile, projects, skills, education } = portfolioData;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ===== Profile =====
function loadProfile() {
    $$('[data-field]').forEach(el => {
        const value = profile[el.dataset.field];
        if (value) el.textContent = value;
    });

    $('#aboutDescription').replaceChildren(
        ...profile.aboutDescription.map(text => {
            const p = document.createElement('p');
            p.textContent = text;
            return p;
        })
    );

    if (profile.profileImageUrl) {
        const img = $('#profileImage');
        img.alt = `Portrait of ${profile.fullName}`;
        img.onload = () => { img.hidden = false; };
        img.src = profile.profileImageUrl;
    }

    if (profile.cvUrl && profile.cvUrl !== '#') {
        $('#cvLink').href = profile.cvUrl;
        $('#cvLink').hidden = false;
    }

    const social = [
        [profile.githubUrl, 'GitHub', 'fa-github'],
        [profile.linkedinUrl, 'LinkedIn', 'fa-linkedin']
    ].filter(([url]) => url);
    $$('[data-social]').forEach(el => {
        el.innerHTML = social.map(([url, name, icon]) =>
            `<a href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${name}"><i class="fab ${icon}" aria-hidden="true"></i></a>`
        ).join('');
    });

    // Shown in the contact section and the footer
    $$('[data-email]').forEach(el => {
        el.textContent = profile.emailAddress;
        el.href = `mailto:${profile.emailAddress}`;
    });
    $$('[data-phone]').forEach(el => {
        el.textContent = profile.phoneNumber;
        el.href = `tel:${profile.phoneNumber.replace(/[^+\d]/g, '')}`;
    });
}

// ===== Skills =====
const skillIcons = {
    'AWS': 'fab fa-aws', 'Azure': 'fab fa-microsoft', 'Docker': 'fab fa-docker', 'Terraform': 'fas fa-cubes',
    'GitHub Actions': 'fab fa-github', 'Linux': 'fab fa-linux', 'Node.js': 'fab fa-node-js',
    'Spring Boot': 'fas fa-leaf', 'React': 'fab fa-react', 'HTML': 'fab fa-html5', 'CSS': 'fab fa-css3-alt',
    'Android': 'fab fa-android', 'Java': 'fab fa-java', 'JavaScript': 'fab fa-js', 'Python': 'fab fa-python'
};

function loadSkills(pointCloud) {
    const list = $('#skillsList');
    list.innerHTML = Object.entries(skills).map(([category, items]) => `
        <li class="skill-row">
            <h3>${category}</h3>
            <ul>${items.map(skill =>
                `<li>${skillIcons[skill] ? `<i class="${skillIcons[skill]}" aria-hidden="true"></i>` : ''}${skill}</li>`).join('')}</ul>
        </li>`).join('');

    // Each row is one orbit in the particle system
    const rows = [...list.children];
    let current = -1;
    const activate = index => {
        if (index === current) return;
        current = index;
        rows.forEach((row, i) => row.classList.toggle('active', i === index));
        pointCloud.highlight(index);
    };
    rows.forEach((row, i) => row.addEventListener('pointerenter', () => activate(i)));
    activate(0);

    // Without a mouse, the row nearest the middle of the screen lights up
    if (!window.matchMedia('(hover: hover)').matches) {
        window.addEventListener('scroll', () => {
            const distance = rows.map(row => {
                const r = row.getBoundingClientRect();
                return Math.abs(r.top + r.height / 2 - window.innerHeight * 0.6);
            });
            activate(distance.indexOf(Math.min(...distance)));
        }, { passive: true });
    }
}

// ===== Projects =====
// Moves the line to the left. A second copy of the cards makes the loop seamless.
// It is a real scroll container, so swiping and arrow keys still work.
function moveProjects(line) {
    const speed = 45; // pixels per second
    const set = line.firstElementChild;
    const copy = set.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.querySelectorAll('a, button').forEach(el => { el.tabIndex = -1; });
    copy.querySelectorAll('.project-details').forEach(el => el.removeAttribute('id'));
    line.append(copy);

    let hovered = false, touchedAt = -Infinity, visible = false;
    let position = 0, last = 0, frame = 0;

    line.addEventListener('pointerenter', e => { hovered = e.pointerType !== 'touch'; });
    line.addEventListener('pointerleave', () => { hovered = false; });
    // After a swipe, wheel or key press, wait before moving again
    ['touchstart', 'touchmove', 'touchend', 'wheel', 'keydown'].forEach(type =>
        line.addEventListener(type, () => { touchedAt = performance.now(); }, { passive: true }));

    const step = now => {
        const dt = Math.min(now - last, 50) / 1000;
        last = now;
        const resting = hovered || now - touchedAt < 2500
            || line.matches(':focus-visible') || line.querySelector(':focus-visible')
            || line.querySelector('.project-details:not([hidden])') || $('#projectModal').open;
        if (!resting) {
            // Follow any scrolling done by hand
            if (Math.abs(line.scrollLeft - position) > 2) position = line.scrollLeft;
            position = (position + speed * dt) % set.offsetWidth;
            line.scrollLeft = position;
        }
        frame = visible ? requestAnimationFrame(step) : 0;
    };
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !frame) {
            last = performance.now();
            frame = requestAnimationFrame(step);
        }
    }).observe(line);
}

function loadProjects() {
    const list = $('#projectsLine');
    if (!projects.length) {
        list.innerHTML = '<p>No projects here yet. Add one in js/data.js.</p>';
        return;
    }

    const links = project => `
        <div class="project-links">
            ${project.liveUrl ? `<a href="${project.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Live demo</a>` : ''}
            ${project.demoUrl ? `<a href="${project.demoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Watch demo</a>` : ''}
            ${project.githubUrl ? `<a href="${project.githubUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">View code</a>` : ''}
        </div>`;
    const summary = (project, i) => `
        <div class="project-summary">
            <h3 class="project-title">${project.title}</h3>
            <button type="button" class="btn btn-secondary project-toggle" data-project="${i}" aria-expanded="false" aria-controls="projectDetails${i}" aria-label="Details of ${project.title}">Details</button>
        </div>`;
    const details = project => `
        <p class="project-date">${project.date}</p>
        <p class="project-description">${project.description}</p>
        ${project.imageUrl || project.services ? `<p class="project-tech">${project.techStack}</p>` : ''}
        ${project.liveUrl || project.demoUrl || project.githubUrl ? links(project) : ''}`;
    const visual = (project, i) => !project.imageUrl && project.services ? `
        <div class="services">
            <p class="service service-entry">${project.services.entry}</p>
            <ul>${project.services.items.map(name =>
                `<li class="service">${name}</li>`).join('')}</ul>
        </div>` : !project.imageUrl ? `
        <ul class="services tech-tiles">${project.techStack.split(', ').map(name =>
            `<li class="service">${name}</li>`).join('')}</ul>` : `
        <button class="project-shot" data-project="${i}" aria-label="Enlarge image of ${project.title}">
            <img src="${project.imageUrl}" alt="" loading="lazy"${project.imagePosition ? ` style="object-position: ${project.imagePosition}"` : ''}>
        </button>`;

    const cards = projects.map((project, i) => `
        <article class="project">${visual(project, i)}${summary(project, i)}
            <div id="projectDetails${i}" class="project-details" data-project="${i}" hidden>${details(project)}</div></article>`).join('');
    list.innerHTML = `<div class="projects-set">${cards}</div>`;
    if (!reducedMotion) moveProjects(list);

    // One project open at a time. Both copies of a card change together, so the loop stays seamless.
    list.addEventListener('click', e => {
        const button = e.target.closest('.project-toggle');
        if (!button) return;
        const opened = button.getAttribute('aria-expanded') === 'true' ? null : button.dataset.project;
        list.querySelectorAll('.project-toggle').forEach(el => {
            const open = el.dataset.project === opened;
            el.setAttribute('aria-expanded', open);
            el.textContent = open ? 'Close' : 'Details';
            el.setAttribute('aria-label', `${open ? 'Close details' : 'Details'} of ${projects[el.dataset.project].title}`);
        });
        list.querySelectorAll('.project-details').forEach(el => { el.hidden = el.dataset.project !== opened; });
    });

    const modal = $('#projectModal');
    $$('.project-shot').forEach(shot => {
        const project = projects[shot.dataset.project];
        shot.addEventListener('click', () => {
            $('#modalImage').src = project.imageUrl;
            $('#modalImage').alt = `Image of ${project.title}`;
            $('#modalTitle').textContent = project.title;
            modal.showModal();
        });

        // Tilt towards the pointer
        if (reducedMotion) return;
        shot.addEventListener('pointermove', e => {
            if (e.pointerType === 'touch') return;
            const r = shot.getBoundingClientRect();
            shot.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 12);
            shot.style.setProperty('--rx', (0.5 - (e.clientY - r.top) / r.height) * 9);
            shot.style.setProperty('--lift', 1.02);
        });
        shot.addEventListener('pointerleave', () => {
            ['--rx', '--ry', '--lift'].forEach(p => shot.style.removeProperty(p));
        });
    });
    modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
}

// ===== Education =====
function loadEducation() {
    $('#educationList').innerHTML = education.map(({ title, place, logoUrl }) => `
        <li>
            <img src="${logoUrl}" alt="" loading="lazy">
            <div><h3>${title}</h3><p>${place}</p></div>
        </li>`).join('');
}

// ===== Hero name: letters widen on load and near the pointer =====
function initHeroName() {
    const title = $('#heroTitle');
    title.setAttribute('aria-label', profile.fullName);
    title.innerHTML = profile.fullName.split(' ').map(word =>
        `<span class="line" aria-hidden="true">${[...word].map(c => `<span class="letter">${c}</span>`).join('')}</span>`
    ).join('');
    if (reducedMotion) return;

    const REST = 100;
    const letters = $$('.letter').map((el, i) => ({ el, width: 50, delay: 250 + i * 55 }));
    const pointer = { x: -9999, y: -9999 };
    const setWidth = l => { l.el.style.fontStretch = `${l.width.toFixed(1)}%`; };
    letters.forEach(setWidth);

    let running = false, begin = null, last = 0;
    function step(now) {
        begin ??= now;
        const ease = 1 - Math.exp(-Math.min(0.05, (now - last) / 1000) * 6);
        last = now;
        // Read every position first, then write, to avoid repeated layout
        const targets = letters.map(l => {
            if (now - begin < l.delay) return 50;
            const r = l.el.getBoundingClientRect();
            const d = Math.hypot(pointer.x - (r.left + r.width / 2), pointer.y - (r.top + r.height / 2));
            return REST + 45 * Math.pow(clamp(1 - d / 260, 0, 1), 1.5);
        });
        let moving = now - begin < 2000;
        letters.forEach((l, i) => {
            const gap = targets[i] - l.width;
            if (Math.abs(gap) < 0.1) return;
            moving = true;
            l.width += gap * ease;
            setWidth(l);
        });
        running = moving;
        if (moving) requestAnimationFrame(step);
    }
    function wake() {
        if (running) return;
        running = true;
        last = performance.now();
        requestAnimationFrame(step);
    }
    $('#home').addEventListener('pointermove', e => {
        if (e.pointerType === 'touch') return;
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        wake();
    });
    $('#home').addEventListener('pointerleave', () => { pointer.x = pointer.y = -9999; wake(); });
    wake();
}

// ===== Navigation and scroll =====
function initScroll() {
    const navbar = $('#navbar');
    const toggle = $('.menu-toggle');
    const setMenu = open => {
        navbar.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', open);
        toggle.textContent = open ? 'Close' : 'Menu';
    };
    toggle.addEventListener('click', () => setMenu(!navbar.classList.contains('open')));
    $$('.nav-link').forEach(link => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

    const sections = $$('main > section');
    const titles = $$('.section-title');
    let queued = false;
    function update() {
        queued = false;
        const vh = window.innerHeight;
        navbar.classList.toggle('scrolled', window.scrollY > 40);

        const atEnd = window.scrollY + vh >= document.documentElement.scrollHeight - 4;
        const current = atEnd ? sections.at(-1) : sections.findLast(s => s.getBoundingClientRect().top < vh * 0.45);
        $$('.nav-link').forEach(link => {
            const on = link.hash === `#${current?.id}`;
            link.classList.toggle('active', on);
            on ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current');
        });

        // Headings stretch open as they rise up the screen
        if (!reducedMotion) titles.forEach(title => {
            const t = clamp((vh - title.getBoundingClientRect().top) / (vh * 0.6), 0, 1);
            title.style.setProperty('--stretch', (50 + 85 * (1 - Math.pow(1 - t, 2))).toFixed(1));
        });
    }
    const request = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
}

// ===== Contact form =====
// Sent by our own function in api/contact.js, through Gmail.
function initContactForm(pointCloud) {
    const form = $('#contactForm');
    const status = $('#formMessage');
    const button = form.querySelector('.btn-submit');
    const copy = $('#copyMessage');
    let text = '';
    const show = (type, message) => {
        status.className = `form-message ${type}`;
        status.textContent = message;
    };

    form.addEventListener('submit', async e => {
        e.preventDefault();
        const data = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
        const { name, email, message } = data;
        if (!name || !message) {
            show('error', 'Please fill in your name and a message.');
            return;
        }
        button.disabled = true;
        button.textContent = 'Sending…';
        copy.hidden = true;
        show('', '');
        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await response.json();
            if (!result.ok) throw new Error(result.error);
            show('success', "Message sent. Thank you! I'll reply by email.");
            form.reset();
            pointCloud.pulse();
        } catch (error) {
            console.error('Contact form:', error);
            // Nothing typed is lost: offer the visitor's own email app, or copying
            text = `${message.replace(/\r?\n/g, '\r\n')}\r\n\r\n${name}\r\n${email}`;
            const link = document.createElement('a');
            link.href = `mailto:${profile.emailAddress}?subject=${encodeURIComponent(`Portfolio message from ${name}`)}&body=${encodeURIComponent(text)}`;
            link.textContent = 'send it from your email app';
            show('error', "Your message wasn't sent. Try again, or ");
            status.append(link, ` to ${profile.emailAddress}.`);
            copy.textContent = 'Copy message';
            copy.hidden = false;
        } finally {
            button.disabled = false;
            button.textContent = 'Send message';
        }
    });

    copy.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(text);
            copy.textContent = 'Copied';
        } catch {
            show('error', `Copying didn't work. Select your message above and email it to ${profile.emailAddress}.`);
        }
    });
}

// ===== Start =====
loadProfile();
loadProjects();
loadEducation();

let pointCloud = { highlight() {}, pulse() {} };
try {
    pointCloud = startPointCloud($('#pointCloud'), {
        reducedMotion,
        planets: Object.values(skills).map(items => items.length)
    });
} catch (error) {
    console.warn('Point cloud unavailable:', error); // the page works without it
}

if (!reducedMotion) startSnow($('#snow'));
startCountdown($('#countdown'));
loadSkills(pointCloud);
initHeroName();
initScroll();
initContactForm(pointCloud);
