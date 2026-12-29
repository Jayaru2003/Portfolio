import portfolioData from './data.js';
import { startPointCloud } from './pointcloud.js';

const { profile, projects, skills, background } = portfolioData;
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
        [profile.linkedinUrl, 'LinkedIn', 'fa-linkedin'],
        [profile.instagramUrl, 'Instagram', 'fa-instagram']
    ].filter(([url]) => url);
    $$('[data-social]').forEach(el => {
        el.innerHTML = social.map(([url, name, icon]) =>
            `<a href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${name}"><i class="fab ${icon}" aria-hidden="true"></i></a>`
        ).join('');
    });

    $('#contactEmail').textContent = profile.emailAddress;
    $('#contactEmail').href = `mailto:${profile.emailAddress}`;
    $('#contactPhone').textContent = profile.phoneNumber;
    $('#contactPhone').href = `tel:${profile.phoneNumber.replace(/[^+\d]/g, '')}`;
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

    // Each row is one layer of the particle stack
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
function loadProjects() {
    const list = $('#projectsGrid');
    if (!projects.length) {
        list.innerHTML = '<p>No projects here yet. Add one in js/data.js.</p>';
        return;
    }

    const links = project => `
        <div class="project-links">
            ${project.liveUrl ? `<a href="${project.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Open site</a>` : ''}
            ${project.demoUrl ? `<a href="${project.demoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Watch demo</a>` : ''}
            ${project.githubUrl ? `<a href="${project.githubUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">View code</a>` : ''}
        </div>`;
    const details = project => `
        <h3 class="project-title">${project.title}</h3>
        <p class="project-date">${project.date}</p>
        <p class="project-description">${project.description}</p>
        <p class="project-tech">${project.techStack}</p>
        ${project.liveUrl || project.demoUrl || project.githubUrl ? links(project) : ''}`;
    const visual = (project, i) => project.services ? `
        <div class="services">
            <p class="service service-entry">${project.services.entry}</p>
            <ul>${project.services.items.map(name =>
                `<li class="service">${name}</li>`).join('')}</ul>
        </div>` : `
        <button class="project-shot" data-project="${i}" aria-label="Enlarge screenshot of ${project.title}">
            <img src="${project.imageUrl}" alt="" loading="lazy">
        </button>`;

    const isLarge = project => project.imageUrl || project.services;
    list.innerHTML = projects.map((project, i) => isLarge(project) ? `
        <article class="project">${visual(project, i)}<div>${details(project)}</div></article>` : '').join('');

    const more = projects.filter(project => !isLarge(project));
    $('#moreProjects').innerHTML = more.map(project => `<article class="project-small">${details(project)}</article>`).join('');
    $('#moreProjectsTitle').hidden = !more.length;

    const modal = $('#projectModal');
    $$('.project-shot').forEach(shot => {
        const project = projects[shot.dataset.project];
        shot.addEventListener('click', () => {
            $('#modalImage').src = project.imageUrl;
            $('#modalImage').alt = `Screenshot of ${project.title}`;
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

// ===== Education, certificates and activities =====
function loadBackground() {
    $('#backgroundList').innerHTML = Object.entries(background).map(([heading, items]) => `
        <div>
            <h3>${heading}</h3>
            <ul>${items.map(([name, detail]) => `<li>${name}<span>${detail}</span></li>`).join('')}</ul>
        </div>`).join('');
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

// ===== Contact form (EmailJS) =====
function initContactForm(pointCloud) {
    const form = $('#contactForm');
    const status = $('#formMessage');
    const button = form.querySelector('.btn-submit');
    const show = (type, text) => {
        status.className = `form-message ${type}`;
        status.textContent = text;
    };

    form.addEventListener('submit', async e => {
        e.preventDefault();
        const { name, email, message } = Object.fromEntries(new FormData(form));
        button.disabled = true;
        button.textContent = 'Sending…';
        show('', '');
        try {
            window.emailjs.init('I05yosMVfcFPJsYw-');
            await window.emailjs.send('Jayaru2003', 'template_m1y55x9', {
                from_name: name, from_email: email, message, name, email
            });
            show('success', 'Message sent. Thank you!');
            form.reset();
            pointCloud.pulse();
        } catch (error) {
            console.error('Email send failed:', error);
            show('error', `Your message wasn't sent. Try again, or email ${profile.emailAddress}.`);
        } finally {
            button.disabled = false;
            button.textContent = 'Send message';
        }
    });
}

// ===== Start =====
loadProfile();
loadProjects();
loadBackground();

let pointCloud = { highlight() {}, pulse() {} };
try {
    pointCloud = startPointCloud($('#pointCloud'), { reducedMotion });
} catch (error) {
    console.warn('Point cloud unavailable:', error); // the page works without it
}

loadSkills(pointCloud);
initHeroName();
initScroll();
initContactForm(pointCloud);
