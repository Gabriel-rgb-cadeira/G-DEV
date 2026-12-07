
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


// G DEV 2.0 - ORCAMENTO INTERATIVO

document.addEventListener("DOMContentLoaded", () => {

    const wizard = document.getElementById("budget-wizard");

    if (!wizard) return;

    let currentStep = 1;
    const totalSteps = 4;

    const panels = wizard.querySelectorAll(".wizard-panel");
    const indicators = wizard.querySelectorAll(".wizard-step");

    const progressBar = document.getElementById("wizard-progress-bar");
    const stepLabel = document.getElementById("wizard-step-label");

    const prevButton = document.getElementById("wizard-prev");
    const nextButton = document.getElementById("wizard-next");
    const sendButton = document.getElementById("wizard-send");

    const totalDisplay = document.getElementById("wizard-total");
    const itemsDisplay = document.getElementById("wizard-items");
    const feedback = document.getElementById("wizard-feedback");

    const clientName = document.getElementById("client-name");
    const clientCompany = document.getElementById("client-company");
    const clientDescription = document.getElementById("client-description");

    // FORMATACAO MONETARIA

    const formatBRL = value => {

        return value.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

    };

    // CALCULAR ORCAMENTO

    function getBudget() {

        const site = wizard.querySelector(
            'input[name="site-type"]:checked'
        );

        const extras = Array.from(
            wizard.querySelectorAll(
                'input[name="extra"]:checked'
            )
        );

        const items = [

            {
                name: site.dataset.name,
                price: Number(site.value)
            },

            ...extras.map(extra => ({
                name: extra.dataset.name,
                price: Number(extra.value)
            }))

        ];

        const total = items.reduce(
            (sum, item) => sum + item.price,
            0
        );

        return {

            site: site.dataset.name,
            extras: extras.map(extra => extra.dataset.name),
            items: items,
            total: total

        };

    }

    // ATUALIZAR INVESTIMENTO

    function updateTotal() {

        const budget = getBudget();

        totalDisplay.textContent = formatBRL(budget.total);

    }

    // GERAR RESUMO DO CLIENTE

    function updateReview() {

        const budget = getBudget();

        document.getElementById("review-name").textContent =
            clientName.value.trim();

        document.getElementById("review-company").textContent =
            clientCompany.value.trim() || "Empresa não informada";

        document.getElementById("review-description").textContent =
            clientDescription.value.trim() ||
            "Descrição não informada.";

        itemsDisplay.replaceChildren();

        budget.items.forEach(item => {

            const li = document.createElement("li");

            const name = document.createElement("span");
            name.textContent = item.name;

            const price = document.createElement("strong");
            price.textContent = formatBRL(item.price);

            li.append(name, price);

            itemsDisplay.appendChild(li);

        });

    }

    // EXIBIR ETAPA ATUAL

    function showStep(moveFocus = false) {

        panels.forEach(panel => {

            panel.hidden =
                Number(panel.dataset.step) !== currentStep;

        });

        indicators.forEach(indicator => {

            const step = Number(indicator.dataset.indicator);

            indicator.classList.toggle(
                "active",
                step === currentStep
            );

            indicator.classList.toggle(
                "completed",
                step < currentStep
            );

            indicator.querySelector("span").textContent =
                step < currentStep ? "✓" : step;

            if (step === currentStep) {

                indicator.setAttribute("aria-current", "step");

            } else {

                indicator.removeAttribute("aria-current");

            }

        });

        progressBar.style.width =
            `${(currentStep / totalSteps) * 100}%`;

        stepLabel.textContent =
            `ETAPA ${currentStep} DE ${totalSteps}`;

        prevButton.hidden = currentStep === 1;

        nextButton.hidden = currentStep === totalSteps;

        sendButton.hidden = currentStep !== totalSteps;

        feedback.textContent = "";

        if (currentStep === totalSteps) {

            updateReview();

        }

        updateTotal();

        if (moveFocus) {

            const heading = wizard.querySelector(
                `.wizard-panel[data-step="${currentStep}"] h3`
            );

            heading.setAttribute("tabindex", "-1");
            heading.focus({ preventScroll: true });

            const reducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

            document.getElementById("orcamento").scrollIntoView({

                behavior: reducedMotion ? "instant" : "smooth",
                block: "start"

            });

        }

    }

    // VALIDAR NOME DO CLIENTE

    function validateClient() {

        if (!clientName.value.trim()) {

            feedback.textContent =
                "Por favor, informe seu nome para continuar.";

            clientName.setAttribute("aria-invalid", "true");

            clientName.focus();

            return false;

        }

        clientName.removeAttribute("aria-invalid");

        return true;

    }

    // BOTAO CONTINUAR

    nextButton.addEventListener("click", () => {

        if (currentStep === 3 && !validateClient()) {

            return;

        }

        if (currentStep < totalSteps) {

            currentStep++;

            showStep(true);

        }

    });

    // BOTAO VOLTAR

    prevButton.addEventListener("click", () => {

        if (currentStep > 1) {

            currentStep--;

            showStep(true);

        }

    });

    // ATUALIZACAO AUTOMATICA DOS PRECOS

    wizard.querySelectorAll(
        'input[name="site-type"], input[name="extra"]'
    ).forEach(input => {

        input.addEventListener("change", updateTotal);

    });

    clientName.addEventListener("input", () => {

        if (clientName.value.trim()) {

            feedback.textContent = "";

            clientName.removeAttribute("aria-invalid");

        }

    });

    // ENVIAR ORCAMENTO PELO WHATSAPP

    sendButton.addEventListener("click", () => {

        if (!clientName.value.trim()) {

            currentStep = 3;

            showStep(true);

            validateClient();

            return;

        }

        const budget = getBudget();

        const message = [

            "Olá! Conheci a G Dev pelo site.",

            "",

            "*SOLICITAÇÃO DE ORÇAMENTO - G DEV*",

            "",

            "*Nome:* " + clientName.value.trim(),

            "*Empresa:* " +
                (clientCompany.value.trim() || "Não informada"),

            "",

            "*Projeto e funcionalidades:*",

            ...budget.items.map(item =>
                "- " + item.name + ": " + formatBRL(item.price)
            ),

            "",

            "*Descrição do projeto:*",

            clientDescription.value.trim() ||
                "Não informada.",

            "",

            "*Investimento estimado:*",

            "A partir de " + formatBRL(budget.total),

            "",

            "Gostaria de conversar sobre meu projeto!"

        ].join("\n");

        const whatsappURL = new URL(
            "https://wa.me/5511921606294"
        );

        whatsappURL.searchParams.set("text", message);

        window.open(
            whatsappURL.toString(),
            "_blank",
            "noopener,noreferrer"
        );

    });

    // INICIALIZAR SIMULADOR

    showStep();

});

// FIM DO ORCAMENTO INTERATIVO

// G DEV - ANIMACAO DE ENTRADA

(() => {

    const loader = document.getElementById("gdev-loader");

    if (!loader) return;

    if (window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches) return;

    try {

        if (sessionStorage.getItem("gdevVisited")) {
            return;
        }

        sessionStorage.setItem("gdevVisited", "true");

    } catch (error) {
        // Continua caso o armazenamento esteja indisponivel.
    }

    loader.classList.add("loader-active");

    setTimeout(() => {

        loader.classList.add("loader-hidden");

        setTimeout(() => {

            loader.remove();

        }, 500);

    }, 1200);

})();

// G DEV - MENU MOBILE INTERATIVO

document.addEventListener("DOMContentLoaded", () => {

    const toggle = document.getElementById("mobile-toggle");
    const menu = document.getElementById("mobile-menu");

    if (!toggle || !menu) return;

    function setMenu(open) {

        toggle.classList.toggle("active", open);
        menu.classList.toggle("active", open);

        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label",
            open ? "Fechar menu" : "Abrir menu"
        );

    }

    toggle.addEventListener("click", () => {

        setMenu(!menu.classList.contains("active"));

    });

    menu.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {
            setMenu(false);
        });

    });

    document.addEventListener("click", event => {

        if (!menu.contains(event.target) &&
            !toggle.contains(event.target)) {

            setMenu(false);

        }

    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            setMenu(false);
        }

    });

});

// =========================================
// G DEV 2.0 - ANIMACAO DO PROCESSO
// =========================================

document.addEventListener("DOMContentLoaded", () => {

    const processCards = document.querySelectorAll(
        ".process-card"
    );

    if (!processCards.length) return;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) return;

    if (!("IntersectionObserver" in window)) return;

    const processObserver = new IntersectionObserver(
        (entries) => {

            entries.forEach((entry) => {

                if (entry.isIntersecting) {

                    entry.target.classList.remove(
                        "process-hidden"
                    );

                    entry.target.classList.add(
                        "process-visible"
                    );

                    processObserver.unobserve(entry.target);

                }

            });

        },

        {
            threshold: 0.15
        }

    );

    processCards.forEach((card) => {

        card.classList.add("process-hidden");

        processObserver.observe(card);

    });

});

// FIM DA ANIMACAO DO PROCESSO

// =========================================
// G DEV 2.0 - ANO AUTOMATICO DO RODAPE
// =========================================

document.addEventListener("DOMContentLoaded", () => {

    const footerYear = document.getElementById("footer-year");

    if (footerYear) {
        footerYear.textContent = new Date().getFullYear();
    }

});

// FIM DO ANO AUTOMATICO
