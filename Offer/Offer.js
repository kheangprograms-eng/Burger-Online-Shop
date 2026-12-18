const copyCodeButton = document.querySelector("#copy-code");
const promoCode = document.querySelector("#promo-code");
const copyStatus = document.querySelector("#copy-status");

const copyPromoCode = async () => {
    const code = promoCode.textContent.trim();

    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(code);
        } else {
            const temporaryField = document.createElement("textarea");
            temporaryField.value = code;
            temporaryField.setAttribute("readonly", "");
            temporaryField.style.position = "fixed";
            temporaryField.style.opacity = "0";
            document.body.append(temporaryField);
            temporaryField.select();

            let copied;
            try {
                copied = document.execCommand("copy");
            } finally {
                temporaryField.remove();
            }

            if (!copied) {
                throw new Error("The browser could not copy the promo code.");
            }
        }

        copyCodeButton.textContent = "Copied!";
        copyStatus.textContent = `${code} copied. Apply it at checkout.`;
        window.setTimeout(() => {
            copyCodeButton.textContent = "Copy";
        }, 1800);
    } catch (error) {
        copyStatus.textContent = `Copy unavailable. Enter ${code} at checkout.`;
        console.error("Could not copy the promo code.", error);
    }
};

copyCodeButton.addEventListener("click", copyPromoCode);

const offerCards = Array.from(document.querySelectorAll(".deal-card"));
const offerDetailDialog = document.querySelector("#offer-detail-dialog");
const offerDetailImage = document.querySelector("#offer-detail-image");
const offerDetailType = document.querySelector("#offer-detail-type");
const offerDetailTitle = document.querySelector("#offer-detail-title");
const offerDetailDescription = document.querySelector("#offer-detail-description");
const offerIngredients = document.querySelector("#offer-ingredients");
const offerOriginalPrice = document.querySelector("#offer-original-price");
const offerCurrentPrice = document.querySelector("#offer-current-price");
const offerDetailCloseButton = document.querySelector("#offer-detail-close");
let activeOfferCard = null;

const showOfferDetails = (card) => {
    const image = card.querySelector(".deal-image img");
    const ingredients = card.dataset.ingredients.split("|");

    activeOfferCard = card;
    offerDetailImage.src = image.src;
    offerDetailImage.alt = image.alt;
    offerDetailType.textContent = card.querySelector(".deal-type").textContent.trim();
    offerDetailTitle.textContent = card.querySelector("h3").textContent.trim();
    offerDetailDescription.textContent = card.querySelector(".deal-card-content > p").textContent.trim();
    offerOriginalPrice.textContent = card.querySelector(".deal-card-price del").textContent.trim();
    offerCurrentPrice.textContent = card.querySelector(".deal-card-price strong").textContent.trim();
    offerIngredients.replaceChildren();

    ingredients.forEach((ingredient) => {
        const item = document.createElement("li");
        item.textContent = ingredient;
        offerIngredients.append(item);
    });

    offerDetailDialog.showModal();
};

offerCards.forEach((card) => {
    const title = card.querySelector("h3").textContent.trim();
    card.tabIndex = 0;
    card.setAttribute("role", "group");
    card.setAttribute("aria-haspopup", "dialog");
    card.setAttribute("aria-label", `${title} deal. Press Enter or Space to view details.`);
    card.addEventListener("click", (event) => {
        if (!event.target.closest(".deal-link")) {
            showOfferDetails(card);
        }
    });
    card.addEventListener("keydown", (event) => {
        if (event.target === card && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            showOfferDetails(card);
        }
    });
});

offerDetailCloseButton.addEventListener("click", () => offerDetailDialog.close());
offerDetailDialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        event.preventDefault();
        offerDetailDialog.close();
    }
});
offerDetailDialog.addEventListener("click", (event) => {
    if (event.target === offerDetailDialog) {
        offerDetailDialog.close();
    }
});
offerDetailDialog.addEventListener("close", () => activeOfferCard?.focus());