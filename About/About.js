(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
        return;
    }

    const revealElements = document.querySelectorAll("[data-reveal]");
    document.body.classList.add("motion-ready");

    const observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                currentObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
    });

    revealElements.forEach((element) => observer.observe(element));
})();

(() => {
    const teamContainer = document.querySelector(".team-container");
    const storyDialog = document.querySelector("#team-story-dialog");

    if (!teamContainer || !storyDialog) {
        return;
    }

    const storyName = storyDialog.querySelector("#team-story-name");
    const storyRole = storyDialog.querySelector("#team-story-role");
    const storyText = storyDialog.querySelector("#team-story-text");
    const storyImage = storyDialog.querySelector("#team-story-image");

    teamContainer.addEventListener("click", (event) => {
        const trigger = event.target.closest(".team-card-trigger");
        if (!trigger) {
            return;
        }

        const card = trigger.closest(".team-card");
        const name = card.querySelector(".team-info h3").textContent.trim();

        storyName.textContent = name;
        storyRole.textContent = card.querySelector(".team-info p").textContent.trim();
        storyText.textContent = card.dataset.story;
        storyImage.src = card.querySelector("img").src;
        storyImage.alt = `Portrait of ${name}`;
        storyDialog.showModal();
    });

    storyDialog.querySelector(".team-story-close").addEventListener("click", () => {
        storyDialog.close();
    });

    storyDialog.addEventListener("click", (event) => {
        if (event.target === storyDialog) {
            storyDialog.close();
        }
    });
})();