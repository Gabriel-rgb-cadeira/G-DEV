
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

