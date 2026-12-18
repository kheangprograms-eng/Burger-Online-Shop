const contactForm = document.querySelector("#contact-form");
const contactFormStatus = document.querySelector("#contact-form-status");
const requiredFields = Array.from(contactForm.querySelectorAll("[required]"));

requiredFields.forEach((field) => {
    field.addEventListener("input", () => {
        field.setCustomValidity("");
        contactFormStatus.textContent = "";
        contactFormStatus.classList.remove("is-visible");
    });
});

contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    requiredFields.forEach((field) => {
        const value = field.value.trim();
        const minimumLength = Number(field.getAttribute("minlength") || 0);

        if (!value) {
            field.setCustomValidity("Please complete this field.");
        } else if (value.length < minimumLength) {
            field.setCustomValidity(`Please enter at least ${minimumLength} characters.`);
        } else {
            field.setCustomValidity("");
        }
    });

    if (!contactForm.reportValidity()) {
        contactFormStatus.textContent = "Please correct the highlighted fields before continuing.";
        contactFormStatus.classList.add("is-visible");
        return;
    }

    const name = contactForm.elements.fullName.value.trim();
    contactFormStatus.textContent = `Thank you, ${name}! We appreciate you taking the time to reach out. We hope to welcome you to Kotlin Burger soon.`;
    contactFormStatus.classList.add("is-visible");
});