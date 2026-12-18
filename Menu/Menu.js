const menuSearch = document.querySelector("#menu-search");
const menuSearchForm = document.querySelector("#menu-search-form");
const minPriceInput = document.querySelector("#menu-min-price");
const maxPriceInput = document.querySelector("#menu-max-price");
const clearPriceButton = document.querySelector("#menu-price-clear");
const emptyState = document.querySelector("#menu-empty-state");
const comingSoonHeading = document.querySelector("#Coming");
const comingSoonGrid = comingSoonHeading ? comingSoonHeading.nextElementSibling : null;
const categoryButtons = Array.from(document.querySelectorAll(".category-button"));
const originalGrids = Array.from(document.querySelectorAll(".hero-container"));
const comingSoonCards = new Set(comingSoonGrid ? comingSoonGrid.querySelectorAll(".hero-card") : []);
const menuCards = originalGrids.flatMap((grid) => Array.from(grid.querySelectorAll(".hero-card")));
const categories = [
    { id: "burger", title: "Burgers", icon: "icon-burger", label: "BURGERS", description: "Made fresh with premium ingredients and stacked with flavor." },
    { id: "drink", title: "Drinks", icon: "icon-drink", label: "DRINKS", description: "A refreshing sip to pair with your favorite meal." },
    { id: "chicken", title: "Chicken", icon: "icon-chicken", label: "CHICKEN", description: "Golden, savory favorites prepared fresh to order." },
    { id: "sides", title: "Sides", icon: "icon-fries", label: "SIDES", description: "A delicious little extra to make your meal complete." },
];
let selectedCategory = "all";

const createGrid = (cards) => {
    const grid = document.createElement("div");
    grid.className = "hero-container";
    cards.forEach((card) => grid.append(card));
    return grid;
};

const createIcon = (name, className) => {
    const svgNamespace = "http://www.w3.org/2000/svg";
    const icon = document.createElementNS(svgNamespace, "svg");
    const use = document.createElementNS(svgNamespace, "use");
    icon.setAttribute("class", className);
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    use.setAttribute("href", `/site-icons.svg#${name}`);
    icon.append(use);
    return icon;
};

const cardsByCategory = new Map(categories.map((category) => [category.id, []]));
menuCards.forEach((card) => {
    const category = card.dataset.category === "side" ? "sides" : card.dataset.category;
    const categoryDetails = categories.find((item) => item.id === category);
    if (!categoryDetails) {
        throw new Error(`Unknown menu category "${category}".`);
    }

    card.dataset.category = category;
    cardsByCategory.get(category)?.push(card);

    const image = card.querySelector(".img");
    const info = card.querySelector(".burger-info");
    const details = card.querySelector(".burger-details");
    const title = info.querySelector("h3");
    const rating = details.querySelector(".rating");
    const description = document.createElement("p");
    const categoryLabel = document.createElement("span");

    categoryLabel.className = "product-category";
    categoryLabel.textContent = categoryDetails.label;
    info.insertBefore(categoryLabel, title);

    description.className = "card-description";
    description.textContent = categoryDetails.description;
    info.insertBefore(description, details);

    image.append(rating);

    const orderButton = card.querySelector(".cart-btn");
    orderButton.replaceChildren("Order ");
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    orderButton.append(arrow);
});

const menuDetailDialog = document.querySelector("#menu-detail-dialog");
const detailImage = document.querySelector("#detail-image");
const detailCategory = document.querySelector("#detail-category");
const detailTitle = document.querySelector("#detail-title");
const detailDescription = document.querySelector("#detail-description");
const detailRating = document.querySelector("#detail-rating");
const detailPrice = document.querySelector("#detail-price");
const ingredientList = document.querySelector("#ingredient-list");
const customizeIngredientsButton = document.querySelector("#customize-ingredients");
const ingredientCustomizer = document.querySelector("#ingredient-customizer");
const ingredientOptions = document.querySelector("#ingredient-options");
const addCustomizedItemButton = document.querySelector("#detail-add-to-order");
const detailCloseButton = document.querySelector("#detail-close");
let activeMenuCard = null;
let currentIngredientChoices = [];
let currentSelectedIngredients = new Set();
const extraBurgerIngredients = [
    "Extra cheese",
    "Bacon",
    "Jalapenos",
    "Mushrooms",
    "Avocado",
    "Grilled pineapple",
    "Smoky BBQ sauce",
];

const getTypicalIngredients = (category, itemName) => {
    const name = itemName.toLowerCase();

    if (category === "burger") {
        let protein = "Beef patty";
        if (name.includes("chicken")) {
            protein = "Chicken patty";
        } else if (name.includes("fish")) {
            protein = "Crispy fish fillet";
        } else if (name.includes("veggie")) {
            protein = "Vegetable patty";
        }

        const ingredients = ["Toasted bun", protein];
        if (name.includes("double") || name.includes("cheese") || name.includes("classic")) {
            ingredients.push(name.includes("double") ? "Double cheese" : "Cheese");
        }
        if (name.includes("bacon")) {
            ingredients.push("Smoky bacon");
        }
        if (name.includes("mushroom")) {
            ingredients.push("Mushrooms");
        }
        if (name.includes("avocado")) {
            ingredients.push("Avocado");
        }
        if (name.includes("hawaiian")) {
            ingredients.push("Grilled pineapple");
        }
        if (name.includes("jalapeno") || name.includes("spicy")) {
            ingredients.push("Jalapenos and spicy sauce");
        }
        if (name.includes("bbq") || name.includes("smoky")) {
            ingredients.push("Smoky BBQ sauce");
        }
        if (name.includes("korean")) {
            ingredients.push("Korean-style glaze");
        }
        return [...ingredients, "Lettuce", "Tomato", "House sauce"];
    }

    if (category === "drink") {
        if (name.includes("milkshake")) {
            const flavor = name.includes("chocolate") ? "Chocolate" : name.includes("strawberry") ? "Strawberry" : "Vanilla";
            return ["Milk", "Ice cream", `${flavor} flavoring`];
        }
        if (name.includes("coffee")) {
            return ["Brewed coffee", "Milk", "Ice"];
        }
        if (name.includes("matcha")) {
            return ["Matcha", "Milk", "Ice"];
        }
        if (name.includes("tea") || name.includes("lemon")) {
            return ["Brewed tea", "Lemon", "Ice"];
        }
        if (name.includes("orange")) {
            return ["Orange juice"];
        }
        if (name.includes("water")) {
            return ["Mineral water"];
        }
        return ["Carbonated water", "Flavored syrup", "Ice"];
    }

    if (category === "chicken") {
        if (name.includes("combo")) {
            return ["Assorted chicken pieces", "French fries", "Dipping sauce"];
        }
        if (name.includes("buffalo")) {
            return ["Chicken wings", "Buffalo-style sauce", "Seasoning"];
        }
        if (name.includes("wing")) {
            return ["Chicken wings", "Spiced glaze", "Seasoning"];
        }
        if (name.includes("nugget")) {
            return ["Chicken", "Crispy seasoned coating", "Dipping sauce"];
        }
        if (name.includes("tender")) {
            return ["Chicken breast strips", "Crispy coating", "Seasoning"];
        }
        if (name.includes("popcorn") || name.includes("bite")) {
            return ["Bite-sized chicken", "Seasoned coating", "Dipping sauce"];
        }
        if (name.includes("honey")) {
            return ["Chicken", "Honey glaze", "Seasoning"];
        }
        if (name.includes("korean")) {
            return ["Fried chicken", "Korean-style glaze", "Sesame"];
        }
        if (name.includes("garlic")) {
            return ["Chicken", "Garlic butter", "Herbs"];
        }
        return ["Chicken pieces", "Crispy seasoned coating", "Cooking oil"];
    }

    if (name.includes("coleslaw")) {
        return ["Cabbage", "Carrot", "Creamy dressing"];
    }
    if (name.includes("mashed")) {
        return ["Potatoes", "Butter", "Cream"];
    }
    if (name.includes("garlic bread")) {
        return ["Bread", "Garlic butter", "Herbs"];
    }
    if (name.includes("onion")) {
        return ["Onion", "Crispy coating", "Seasoning"];
    }
    if (name.includes("nachos")) {
        return ["Tortilla chips", "Cheese", "Toppings"];
    }
    if (name.includes("mozzarella")) {
        return ["Mozzarella cheese", "Crispy coating", "Marinara dip"];
    }
    if (name.includes("cheese ball")) {
        return ["Cheese", "Seasoned coating", "Cooking oil"];
    }

    const ingredients = ["Potatoes", "Seasoning", "Cooking oil"];
    if (name.includes("cheese")) {
        ingredients.push("Cheese");
    }
    if (name.includes("chili")) {
        ingredients.push("Chili");
    }
    return ingredients;
};

const renderIngredientSummary = () => {
    const selectedIngredients = currentIngredientChoices
        .filter((ingredient) => currentSelectedIngredients.has(ingredient));

    ingredientList.replaceChildren();
    selectedIngredients.forEach((ingredient) => {
        const item = document.createElement("li");
        item.textContent = ingredient;
        ingredientList.append(item);
    });

    menuDetailDialog.dataset.orderIngredients = JSON.stringify(selectedIngredients);
};

const renderIngredientOptions = () => {
    ingredientOptions.replaceChildren();

    currentIngredientChoices.forEach((ingredient) => {
        const label = document.createElement("label");
        label.className = "ingredient-option";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.value = ingredient;
        checkbox.checked = currentSelectedIngredients.has(ingredient);
        checkbox.addEventListener("change", () => {
            if (checkbox.checked) {
                currentSelectedIngredients.add(ingredient);
            } else {
                currentSelectedIngredients.delete(ingredient);
            }
            renderIngredientSummary();
        });

        const name = document.createElement("span");
        name.textContent = ingredient;
        label.append(checkbox, name);
        ingredientOptions.append(label);
    });
};

const showMenuDetails = (card) => {
    const title = card.querySelector(".burger-info h3").textContent.trim();
    const image = card.querySelector(".img img");
    const category = categories.find((item) => item.id === card.dataset.category);

    activeMenuCard = card;
    detailImage.src = image.src;
    detailImage.alt = image.alt;
    detailCategory.textContent = category.title;
    detailTitle.textContent = title;
    detailDescription.textContent = card.querySelector(".card-description").textContent;
    detailRating.textContent = card.querySelector(".rating").textContent.trim();
    detailPrice.textContent = card.querySelector(".price").textContent.trim();
    const baseIngredients = getTypicalIngredients(card.dataset.category, title);
    const addableIngredients = card.dataset.category === "burger" ? extraBurgerIngredients : [];
    currentIngredientChoices = [...new Set([...baseIngredients, ...addableIngredients])];
    currentSelectedIngredients = new Set(baseIngredients);
    menuDetailDialog.dataset.ingredientOptions = JSON.stringify(currentIngredientChoices);
    customizeIngredientsButton.hidden = card.dataset.category !== "burger";
    customizeIngredientsButton.setAttribute("aria-expanded", "false");
    customizeIngredientsButton.textContent = "Customize ingredients";
    addCustomizedItemButton.textContent = `Add ${title} to order`;
    ingredientCustomizer.hidden = true;
    renderIngredientSummary();
    renderIngredientOptions();

    menuDetailDialog.showModal();
};

customizeIngredientsButton.addEventListener("click", () => {
    const expanded = customizeIngredientsButton.getAttribute("aria-expanded") !== "true";
    customizeIngredientsButton.setAttribute("aria-expanded", String(expanded));
    customizeIngredientsButton.textContent = expanded ? "Hide ingredient options" : "Customize ingredients";
    ingredientCustomizer.hidden = !expanded;
});

menuCards.forEach((card) => {
    const title = card.querySelector(".burger-info h3").textContent.trim();
    if (card.dataset.category === "burger") {
        const baseIngredients = getTypicalIngredients("burger", title);
        card.dataset.orderIngredients = JSON.stringify(baseIngredients);
        card.dataset.ingredientOptions = JSON.stringify([
            ...new Set([...baseIngredients, ...extraBurgerIngredients]),
        ]);
    }

    card.tabIndex = 0;
    card.setAttribute("role", "group");
    card.setAttribute("aria-haspopup", "dialog");
    card.setAttribute("aria-label", `${title}. Press Enter or Space to view ingredients.`);
    card.addEventListener("click", (event) => {
        if (!event.target.closest(".cart-btn")) {
            showMenuDetails(card);
        }
    });
    card.addEventListener("keydown", (event) => {
        if (event.target === card && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            showMenuDetails(card);
        }
    });
});

detailCloseButton.addEventListener("click", () => menuDetailDialog.close());
menuDetailDialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        event.preventDefault();
        menuDetailDialog.close();
    }
});
menuDetailDialog.addEventListener("click", (event) => {
    if (event.target === menuDetailDialog) {
        menuDetailDialog.close();
    }
});
menuDetailDialog.addEventListener("close", () => activeMenuCard?.focus());

const menuSectionNodes = new Map();
const menuContent = document.querySelector(".hero");
categories.forEach((category) => {
    const section = document.createElement("section");
    section.className = "menu-section";
    section.dataset.menuSection = category.id;
    section.setAttribute("aria-labelledby", `menu-section-${category.id}`);

    const heading = document.createElement("h2");
    heading.className = "menu-section-title";
    heading.id = `menu-section-${category.id}`;
    heading.append(createIcon(category.icon, "menu-section-icon"), document.createTextNode(category.title));
    section.append(heading);

    const cards = cardsByCategory.get(category.id);
    if (category.id === "burger") {
        const upcomingCards = cards.filter((card) => comingSoonCards.has(card));
        const currentCards = cards.filter((card) => !comingSoonCards.has(card));
        section.append(createGrid(currentCards));

        if (upcomingCards.length) {
            const upcomingHeading = document.createElement("h3");
            upcomingHeading.className = "menu-subheading";
            upcomingHeading.textContent = "Coming Soon...";
            section.append(upcomingHeading, createGrid(upcomingCards));
            menuSectionNodes.set(category.id, { section, cards, upcomingCards, upcomingHeading });
            return;
        }
    } else {
        section.append(createGrid(cards));
    }

    menuSectionNodes.set(category.id, { section, cards, upcomingCards: [], upcomingHeading: null });
});

originalGrids.forEach((grid) => grid.remove());
if (comingSoonHeading) {
    comingSoonHeading.remove();
}
menuSectionNodes.forEach(({ section }) => menuContent.insertBefore(section, emptyState));

menuCards.forEach((card, index) => {
    card.style.setProperty("--card-delay", `${Math.min(index * 55, 550)}ms`);
});

const filterMenu = () => {
    const query = menuSearch.value.trim().toLowerCase();
    const minPrice = minPriceInput.value === "" ? null : Number(minPriceInput.value);
    const maxPrice = maxPriceInput.value === "" ? null : Number(maxPriceInput.value);
    const hasPriceFilter = minPrice !== null || maxPrice !== null;
    const validPriceRange = minPrice === null || maxPrice === null || minPrice <= maxPrice;
    clearPriceButton.hidden = !hasPriceFilter;

    menuCards.forEach((card) => {
        const matchesCategory = selectedCategory === "all" || card.dataset.category === selectedCategory;
        const matchesSearch = card.textContent.toLowerCase().includes(query);
        const price = Number.parseFloat(card.querySelector(".price").textContent.replace(/[^\d.]/g, ""));
        const matchesPrice = validPriceRange
            && (minPrice === null || price >= minPrice)
            && (maxPrice === null || price <= maxPrice);
        const matches = matchesCategory && matchesSearch && matchesPrice;
        card.hidden = !matches;

        if (matches) {
            card.classList.remove("menu-card-reveal");
            void card.offsetWidth;
            card.classList.add("menu-card-reveal");
        } else {
            card.classList.remove("menu-card-reveal");
        }
    });

    const hasVisibleCards = menuCards.some((card) => !card.hidden);
    emptyState.hidden = hasVisibleCards;

    if (!hasVisibleCards) {
        const categoryName = selectedCategory === "all"
            ? "menu"
            : categoryButtons
            .find((button) => button.dataset.category === selectedCategory)
            .lastElementChild.textContent.trim();
        if (!validPriceRange) {
            emptyState.textContent = "Minimum price must be less than or equal to maximum price.";
        } else if (query && hasPriceFilter) {
            emptyState.textContent = `No items in the ${categoryName} match your search and price range.`;
        } else if (hasPriceFilter) {
            emptyState.textContent = `No items in the ${categoryName} match that price range.`;
        } else if (query) {
            emptyState.textContent = `No items in the ${categoryName} match your search. Try another name.`;
        } else {
            emptyState.textContent = `No items are available in the ${categoryName} yet. Check back soon.`;
        }
    }

    menuSectionNodes.forEach(({ section, cards, upcomingCards, upcomingHeading }) => {
        section.hidden = !cards.some((card) => !card.hidden);
        if (upcomingHeading) {
            upcomingHeading.hidden = !upcomingCards.some((card) => !card.hidden);
        }
    });
};

categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
        selectedCategory = button.dataset.category;
        categoryButtons.forEach((categoryButton) => {
            const isSelected = categoryButton === button;
            categoryButton.classList.toggle("active", isSelected);
            categoryButton.setAttribute("aria-pressed", String(isSelected));
        });
        filterMenu();
    });
});

menuSearch.addEventListener("input", filterMenu);
minPriceInput.addEventListener("input", filterMenu);
maxPriceInput.addEventListener("input", filterMenu);

clearPriceButton.addEventListener("click", () => {
    minPriceInput.value = "";
    maxPriceInput.value = "";
    filterMenu();
});

menuSearchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    filterMenu();
});

filterMenu();

document.querySelectorAll(".cart-btn").forEach((button) => {
    button.addEventListener("click", () => {
        button.classList.remove("added");
        void button.offsetWidth;
        button.classList.add("added");
    });
});