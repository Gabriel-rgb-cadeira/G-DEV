
// G DEV 2.0 - INTERATIVIDADE

document.addEventListener("DOMContentLoaded", () => {

    const hero = document.querySelector(".hero");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const mouseAvailable = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    ).matches;

    // Iluminacao acompanhando o cursor

    if (hero && mouseAvailable && !reducedMotion) {

        hero.addEventListener("mousemove", (event) => {

            const area = hero.getBoundingClientRect();

            const x = event.clientX - area.left;
            const y = event.clientY - area.top;

            hero.style.setProperty("--mouse-x", `${x}px`);
            hero.style.setProperty("--mouse-y", `${y}px`);

        });

        hero.addEventListener("mouseleave", () => {

            hero.style.setProperty("--mouse-x", "70%");
            hero.style.setProperty("--mouse-y", "40%");

        });

    }

    // Animacoes durante a rolagem

    if (!reducedMotion && "IntersectionObserver" in window) {

        const elements = document.querySelectorAll(
            ".card, .project, .contact"
        );

        const observer = new IntersectionObserver((entries) => {

            entries.forEach((entry) => {

                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }

            });

        }, {
            threshold: 0.1
        });

        elements.forEach((element) => {
            element.classList.add("reveal");
            observer.observe(element);
        });

    }

});

// G DEV 2.0 - REDE DE PARTICULAS

document.addEventListener("DOMContentLoaded", () => {

    const hero = document.querySelector(".hero");

    if (!hero) return;

    if (window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches) return;

    const canvas = document.createElement("canvas");

    canvas.id = "particles-canvas";
    canvas.setAttribute("aria-hidden", "true");

    hero.prepend(canvas);

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    let width;
    let height;
    let particles = [];
    let animationId = null;

    const mouse = {
        x: -1000,
        y: -1000
    };

    // Criacao das particulas

    function resizeCanvas() {

        width = hero.clientWidth;
        height = hero.clientHeight;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = width * dpr;
        canvas.height = height * dpr;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const quantity = width < 768 ? 30 : 80;

        particles = [];

        for (let i = 0; i < quantity; i++) {

            particles.push({

                x: Math.random() * width,
                y: Math.random() * height,

                vx: (Math.random() - 0.5) * 0.7,
                vy: (Math.random() - 0.5) * 0.7,

                radius: Math.random() * 1.5 + 0.8

            });

        }

    }

    // Detectar movimento do mouse

    hero.addEventListener("pointermove", (event) => {

        if (event.pointerType === "touch") return;

        const rect = hero.getBoundingClientRect();

        mouse.x = event.clientX - rect.left;
        mouse.y = event.clientY - rect.top;

    });

    hero.addEventListener("pointerleave", () => {

        mouse.x = -1000;
        mouse.y = -1000;

    });

    // Desenhar conexoes

    function connect(a, b, opacity) {

        ctx.beginPath();

        ctx.strokeStyle =
            `rgba(98, 202, 255, ${opacity})`;

        ctx.lineWidth = 0.8;

        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);

        ctx.stroke();

    }

    // Animacao principal

    function animate() {

        ctx.clearRect(0, 0, width, height);

        particles.forEach((p, index) => {

            p.x += p.vx;
            p.y += p.vy;

            if (p.x <= 0 || p.x >= width) {
                p.vx *= -1;
                p.x = Math.max(0, Math.min(width, p.x));
            }

            if (p.y <= 0 || p.y >= height) {
                p.vy *= -1;
                p.y = Math.max(0, Math.min(height, p.y));
            }

            ctx.beginPath();

            ctx.fillStyle = "#62caff";

            ctx.arc(
                p.x,
                p.y,
                p.radius,
                0,
                Math.PI * 2
            );

            ctx.fill();

            // Conexoes entre particulas

            for (let j = index + 1;
                j < particles.length; j++) {

                const other = particles[j];

                const distance = Math.hypot(
                    p.x - other.x,
                    p.y - other.y
                );

                if (distance < 120) {

                    connect(
                        p,
                        other,
                        0.35 * (1 - distance / 120)
                    );

                }

            }

            // Conexoes com o cursor

            const mouseDistance = Math.hypot(
                p.x - mouse.x,
                p.y - mouse.y
            );

            if (mouseDistance < 180) {

                connect(
                    p,
                    mouse,
                    0.8 * (1 - mouseDistance / 180)
                );

            }

        });

        animationId = requestAnimationFrame(animate);

    }

    resizeCanvas();

    if ("ResizeObserver" in window) {
        new ResizeObserver(resizeCanvas).observe(hero);
    } else {
        window.addEventListener("resize", resizeCanvas);
    }

    // Pausar quando a secao estiver fora da tela

    if ("IntersectionObserver" in window) {

        const observer = new IntersectionObserver(entries => {

            if (entries[0].isIntersecting) {

                if (animationId === null) animate();

            } else {

                cancelAnimationFrame(animationId);
                animationId = null;

            }

        });

        observer.observe(hero);

    } else {

        animate();

    }

});

// G DEV 2.0 - EFEITO 3D NOS CARDS

document.addEventListener("DOMContentLoaded", () => {

    const cards = document.querySelectorAll(
        ".card, .project"
    );

    const mouseAvailable = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    ).matches;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!mouseAvailable || reducedMotion) return;

    cards.forEach(card => {

        card.classList.add("tilt-card");

        // Movimento do cursor

        card.addEventListener("pointermove", event => {

            if (event.pointerType === "touch") return;

            const rect = card.getBoundingClientRect();

            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((centerY - y) / centerY) * 10;

            const rotateY = ((x - centerX) / centerX) * 10;

            card.style.setProperty(
                "--rotate-x",
                `${rotateX}deg`
            );

            card.style.setProperty(
                "--rotate-y",
                `${rotateY}deg`
            );

            card.style.setProperty(
                "--glow-x",
                `${(x / rect.width) * 100}%`
            );

            card.style.setProperty(
                "--glow-y",
                `${(y / rect.height) * 100}%`
            );

            card.classList.add("is-tilting");

        });

        // Retornar a posicao original

        card.addEventListener("pointerleave", () => {

            card.classList.remove("is-tilting");

            card.style.setProperty("--rotate-x", "0deg");
            card.style.setProperty("--rotate-y", "0deg");

        });

    });

});

