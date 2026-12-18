(() => {
    const storageKey = "kotlin-burger-order";
    const cartLink = document.querySelector(".cart");

    if (!cartLink) {
        return;
    }

    const dialog = document.createElement("dialog");
    dialog.className = "order-dialog";
    dialog.setAttribute("aria-labelledby", "order-dialog-title");
    dialog.innerHTML = `
        <div class="order-drawer">
            <header class="order-dialog-header">
                <div>
                    <span class="order-dialog-eyebrow">YOUR ORDER</span>
                    <h2 id="order-dialog-title">Order list</h2>
                </div>
                <button class="order-close" type="button" aria-label="Close order list">×</button>
            </header>
            <p class="order-status" role="status" aria-live="polite"></p>
            <div class="order-items" aria-live="polite"></div>
            <footer class="order-dialog-footer">
                <div class="order-total-row">
                    <span>Total</span>
                    <strong class="order-total">$0.00</strong>
                </div>
                <p class="order-total-note">Order total before taxes or delivery.</p>
                <a class="order-browse" href="/Menu/Menu.HTML#menu">Add more items</a>
                <button class="order-pay" type="button" disabled>Proceed to Payment</button>
                <button class="order-clear" type="button">Clear order</button>
            </footer>
        </div>`;
    document.body.append(dialog);

    const paymentDialog = document.createElement("dialog");
    paymentDialog.className = "payment-dialog";
    paymentDialog.setAttribute("aria-labelledby", "payment-dialog-title");
    paymentDialog.innerHTML = `
        <div class="payment-panel">
            <header class="payment-header">
                <div>
                    <span class="order-dialog-eyebrow">SECURE CHECKOUT</span>
                    <h2 id="payment-dialog-title">Choose Payment</h2>
                </div>
                <button class="payment-close" type="button" aria-label="Close payment options">×</button>
            </header>
            <div class="payment-summary">
                <div class="payment-summary-row">
                    <span>Subtotal</span>
                    <strong class="payment-subtotal">$0.00</strong>
                </div>
                <div class="payment-summary-row payment-discount-row" hidden>
                    <span>Promo discount</span>
                    <strong class="payment-discount">-$0.00</strong>
                </div>
            </div>
            <form class="payment-promo-form">
                <label for="payment-promo-code">Promo code</label>
                <div class="payment-promo-controls">
                    <input id="payment-promo-code" name="promo-code" type="text" maxlength="32"
                        autocomplete="off" placeholder="Enter promo code">
                    <button type="submit">Apply</button>
                </div>
                <p class="payment-promo-status" role="status" aria-live="polite"></p>
            </form>
            <div class="payment-due">
                <span>Amount due</span>
                <strong class="payment-total">$0.00</strong>
            </div>
            <div class="payment-methods" role="group" aria-label="Choose a payment method">
                <button class="payment-method is-selected" type="button" data-payment-method="qr" aria-pressed="true">
                    <span class="payment-method-icon" aria-hidden="true">▦</span>
                    <span>QR payment</span>
                </button>
                <button class="payment-method" type="button" data-payment-method="card" aria-pressed="false">
                    <span class="payment-method-icon" aria-hidden="true">▭</span>
                    <span>Credit card</span>
                </button>
            </div>
            <section class="payment-method-panel" data-payment-panel="qr" aria-labelledby="qr-payment-title">
                <h3 id="qr-payment-title">Pay by QR code</h3>
                <img class="payment-qr-code" src="/PaymentQR.png"
                    alt="Payment QR code to scan with your banking app">
                <p>Scan with your banking app and verify the recipient and amount. After paying, tap below and keep your receipt.</p>
                <button class="payment-confirm-button" type="button">I've completed payment - show receipt</button>
            </section>
            <section class="payment-method-panel" data-payment-panel="card" aria-labelledby="card-payment-title" hidden>
                <h3 id="card-payment-title">Pay by credit card</h3>
                <div class="payment-card-placeholder" aria-hidden="true">
                    <span>▭</span>
                    <span>VISA&nbsp;&nbsp; MASTERCARD</span>
                </div>
                <p>Card payments need a secure payment provider. No card details are collected on this demo page.</p>
                <button class="payment-action" type="button" disabled>Card payment not configured</button>
            </section>
            <p class="payment-safety-note" role="status" aria-live="polite">This demo cannot verify QR payments or confirm orders automatically.</p>
            <button class="payment-back" type="button">Back to order</button>
        </div>`;
    document.body.append(paymentDialog);

    const receiptDialog = document.createElement("dialog");
    receiptDialog.className = "receipt-dialog";
    receiptDialog.setAttribute("aria-labelledby", "receipt-dialog-title");
    receiptDialog.innerHTML = `
        <div class="receipt-panel">
            <header class="receipt-header">
                <div>
                    <span class="order-dialog-eyebrow">PAYMENT RECEIPT</span>
                    <h2 id="receipt-dialog-title">Kotlin Burger</h2>
                </div>
                <button class="receipt-close" type="button" aria-label="Close receipt">×</button>
            </header>
            <div class="receipt-meta">
                <p><span>Receipt no.</span><strong class="receipt-number"></strong></p>
                <p><span>Date</span><strong class="receipt-date"></strong></p>
                <p><span>Payment method</span><strong class="receipt-method"></strong></p>
            </div>
            <div class="receipt-items" aria-label="Purchased items"></div>
            <div class="receipt-totals">
                <p><span>Subtotal</span><strong class="receipt-subtotal"></strong></p>
                <p class="receipt-discount-row" hidden><span>Promo discount</span><strong class="receipt-discount"></strong></p>
                <p class="receipt-grand-total"><span>Total paid</span><strong class="receipt-total"></strong></p>
            </div>
            <p class="receipt-verification-note" role="note"></p>
            <footer class="receipt-actions">
                <button class="receipt-print" type="button">Print / Save PDF</button>
                <button class="receipt-done" type="button">Done</button>
            </footer>
        </div>`;
    document.body.append(receiptDialog);

    const badge = document.createElement("span");
    badge.className = "cart-badge";
    badge.setAttribute("aria-hidden", "true");
    cartLink.append(badge);

    const itemsContainer = dialog.querySelector(".order-items");
    const totalElement = dialog.querySelector(".order-total");
    const statusElement = dialog.querySelector(".order-status");
    const clearButton = dialog.querySelector(".order-clear");
    const payButton = dialog.querySelector(".order-pay");
    const paymentTotalElement = paymentDialog.querySelector(".payment-total");
    const paymentSubtotalElement = paymentDialog.querySelector(".payment-subtotal");
    const paymentDiscountRow = paymentDialog.querySelector(".payment-discount-row");
    const paymentDiscountElement = paymentDialog.querySelector(".payment-discount");
    const paymentSafetyNote = paymentDialog.querySelector(".payment-safety-note");
    const promoForm = paymentDialog.querySelector(".payment-promo-form");
    const promoInput = paymentDialog.querySelector("#payment-promo-code");
    const promoStatus = paymentDialog.querySelector(".payment-promo-status");
    const paymentMethodButtons = Array.from(paymentDialog.querySelectorAll("[data-payment-method]"));
    const paymentPanels = Array.from(paymentDialog.querySelectorAll("[data-payment-panel]"));
    const receiptItemsElement = receiptDialog.querySelector(".receipt-items");
    const receiptDiscountRow = receiptDialog.querySelector(".receipt-discount-row");
    let order = [];
    let statusMessage = "";
    let appliedPromoCode = "";
    let storageAvailable = true;

    const formatPrice = (price) => `$${price.toFixed(2)}`;
    const getOrderItemId = (name, ingredients) => {
        const baseId = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        if (!Array.isArray(ingredients)) {
            return baseId;
        }

        const ingredientKey = ingredients
            .map((ingredient) => ingredient.toLowerCase().replace(/[^a-z0-9]+/g, "-"))
            .join("--") || "none";
        return `${baseId}--custom--${ingredientKey}`;
    };

    const updatePaymentSummary = () => {
        const subtotal = order.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const discount = appliedPromoCode === "BURGER30"
            ? Math.round(subtotal * 0.3 * 100) / 100
            : 0;

        paymentSubtotalElement.textContent = formatPrice(subtotal);
        paymentDiscountElement.textContent = `-${formatPrice(discount)}`;
        paymentDiscountRow.hidden = discount === 0;
        paymentTotalElement.textContent = formatPrice(subtotal - discount);
    };
    const isValidItem = (item) => item
        && typeof item.id === "string"
        && typeof item.name === "string"
        && Number.isFinite(item.price)
        && item.price >= 0
        && Number.isInteger(item.quantity)
        && item.quantity > 0
        && (item.ingredients === undefined
            || (Array.isArray(item.ingredients) && item.ingredients.every((ingredient) => typeof ingredient === "string")))
        && (item.ingredientOptions === undefined
            || (Array.isArray(item.ingredientOptions) && item.ingredientOptions.every((ingredient) => typeof ingredient === "string")))
        && (item.customizable === undefined || typeof item.customizable === "boolean");

    let savedOrder = null;
    try {
        savedOrder = window.localStorage.getItem(storageKey);
    } catch (error) {
        storageAvailable = false;
        statusMessage = "Your order can be used in this tab, but browser storage is unavailable.";
        console.error("Could not read the saved order.", error);
    }

    if (savedOrder && storageAvailable) {
        try {
            const parsedOrder = JSON.parse(savedOrder);
            if (Array.isArray(parsedOrder)) {
                order = parsedOrder.filter(isValidItem);
                if (order.length !== parsedOrder.length) {
                    statusMessage = "Some invalid items in the saved order were skipped.";
                }
            } else {
                statusMessage = "The saved order could not be read, so a new order list was started.";
            }
        } catch (error) {
            if (!(error instanceof SyntaxError)) {
                throw error;
            }
            statusMessage = "The saved order could not be read, so a new order list was started.";
        }
    }

    const saveOrder = () => {
        if (!storageAvailable) {
            return;
        }

        try {
            window.localStorage.setItem(storageKey, JSON.stringify(order));
        } catch (error) {
            storageAvailable = false;
            statusMessage = "Your order is available in this tab but could not be saved in this browser.";
            console.error("Could not save the order.", error);
        }
    };

    const updateBadge = () => {
        const quantity = order.reduce((total, item) => total + item.quantity, 0);
        badge.textContent = quantity > 99 ? "99+" : String(quantity);
        badge.hidden = quantity === 0;
        cartLink.setAttribute("aria-label", `Shopping cart, ${quantity} item${quantity === 1 ? "" : "s"}`);
    };

    const createOrderItem = (item) => {
        const row = document.createElement("article");
        row.className = "order-item";
        row.dataset.itemId = item.id;

        const image = document.createElement("img");
        image.className = "order-item-image";
        image.src = item.image;
        image.alt = "";

        const details = document.createElement("div");
        details.className = "order-item-details";

        const name = document.createElement("h3");
        name.textContent = item.name;

        const unitPrice = document.createElement("p");
        unitPrice.className = "order-item-price";
        unitPrice.textContent = `${formatPrice(item.price)} each`;

        if (Array.isArray(item.ingredients)) {
            const ingredients = document.createElement("p");
            ingredients.className = "order-item-customization";
            ingredients.textContent = item.ingredients.length
                ? `Includes: ${item.ingredients.join(", ")}`
                : "No ingredients selected";
            details.append(name, unitPrice, ingredients);
        } else {
            details.append(name, unitPrice);
        }

        const controls = document.createElement("div");
        controls.className = "order-item-controls";

        const decreaseButton = document.createElement("button");
        decreaseButton.className = "order-quantity-button";
        decreaseButton.type = "button";
        decreaseButton.dataset.action = "decrease";
        decreaseButton.setAttribute("aria-label", `Decrease ${item.name} quantity`);
        decreaseButton.textContent = "-";

        const quantity = document.createElement("span");
        quantity.className = "order-item-quantity";
        quantity.textContent = String(item.quantity);
        quantity.setAttribute("aria-label", `Quantity ${item.quantity}`);

        const increaseButton = document.createElement("button");
        increaseButton.className = "order-quantity-button";
        increaseButton.type = "button";
        increaseButton.dataset.action = "increase";
        increaseButton.setAttribute("aria-label", `Increase ${item.name} quantity`);
        increaseButton.textContent = "+";

        controls.append(decreaseButton, quantity, increaseButton);
        details.append(controls);

        let ingredientEditor = null;
        if (item.customizable && Array.isArray(item.ingredientOptions) && Array.isArray(item.ingredients)) {
            const customizeButton = document.createElement("button");
            customizeButton.className = "order-item-customize";
            customizeButton.type = "button";
            customizeButton.dataset.action = "customize";
            customizeButton.setAttribute("aria-expanded", "false");
            customizeButton.textContent = "Edit ingredients";

            ingredientEditor = document.createElement("div");
            ingredientEditor.className = "order-item-ingredient-editor";
            ingredientEditor.hidden = true;

            const editorLabel = document.createElement("p");
            editorLabel.textContent = "Choose ingredients to include:";
            ingredientEditor.append(editorLabel);

            const options = document.createElement("div");
            options.className = "order-item-ingredient-options";
            item.ingredientOptions.forEach((ingredient) => {
                const label = document.createElement("label");
                const checkbox = document.createElement("input");
                checkbox.type = "checkbox";
                checkbox.dataset.action = "toggle-ingredient";
                checkbox.value = ingredient;
                checkbox.checked = item.ingredients.includes(ingredient);

                const ingredientName = document.createElement("span");
                ingredientName.textContent = ingredient;
                label.append(checkbox, ingredientName);
                options.append(label);
            });

            ingredientEditor.append(options);
            details.append(customizeButton);
        }

        const trailing = document.createElement("div");
        trailing.className = "order-item-trailing";

        const lineTotal = document.createElement("strong");
        lineTotal.className = "order-item-total";
        lineTotal.textContent = formatPrice(item.price * item.quantity);

        const removeButton = document.createElement("button");
        removeButton.className = "order-item-remove";
        removeButton.type = "button";
        removeButton.dataset.action = "remove";
        removeButton.setAttribute("aria-label", `Remove ${item.name} from order`);
        removeButton.textContent = "Remove";

        trailing.append(lineTotal, removeButton);
        row.append(image, details, trailing);
        if (ingredientEditor) {
            row.append(ingredientEditor);
        }
        return row;
    };

    const renderOrder = () => {
        itemsContainer.replaceChildren();
        statusElement.textContent = statusMessage;
        clearButton.disabled = order.length === 0;
        payButton.disabled = order.length === 0;

        if (order.length === 0) {
            const emptyState = document.createElement("p");
            emptyState.className = "order-empty";
            emptyState.textContent = "Your order list is empty. Add something delicious from the menu.";
            itemsContainer.append(emptyState);
        } else {
            order.forEach((item) => itemsContainer.append(createOrderItem(item)));
        }

        const total = order.reduce((sum, item) => sum + item.price * item.quantity, 0);
        totalElement.textContent = formatPrice(total);
        updatePaymentSummary();
        updateBadge();
    };

    const clearOrder = (message = "") => {
        order = [];
        statusMessage = message;
        appliedPromoCode = "";
        promoInput.value = "";
        promoStatus.textContent = "";
        promoStatus.classList.remove("is-success", "is-error");
        saveOrder();
        renderOrder();
    };

    const openOrder = () => {
        renderOrder();
        if (!dialog.open) {
            dialog.showModal();
        }
    };

    cartLink.addEventListener("click", (event) => {
        event.preventDefault();
        openOrder();
    });

    dialog.querySelector(".order-close").addEventListener("click", () => dialog.close());
    dialog.querySelector(".order-browse").addEventListener("click", () => dialog.close());
    dialog.querySelector(".order-pay").addEventListener("click", () => {
        if (order.length > 0 && !paymentDialog.open) {
            paymentDialog.showModal();
        }
    });
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) {
            dialog.close();
        }
    });
    paymentDialog.querySelector(".payment-close").addEventListener("click", () => paymentDialog.close());
    paymentDialog.querySelector(".payment-back").addEventListener("click", () => paymentDialog.close());
    paymentDialog.querySelector(".payment-confirm-button").addEventListener("click", () => {
        const selectedPaymentMethod = paymentMethodButtons.find(
            (button) => button.getAttribute("aria-pressed") === "true"
        );
        if (order.length === 0) {
            statusMessage = "Your order is empty. Add items before generating a receipt.";
            paymentDialog.close();
            openOrder();
            return;
        }
        if (!selectedPaymentMethod) {
            paymentSafetyNote.textContent = "Choose a payment method before generating a receipt.";
            return;
        }

        const subtotal = order.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const discount = appliedPromoCode === "BURGER30"
            ? Math.round(subtotal * 0.3 * 100) / 100
            : 0;
        receiptDialog.querySelector(".receipt-number").textContent = `KB-${Date.now().toString(36).toUpperCase()}`;
        receiptDialog.querySelector(".receipt-date").textContent = new Date().toLocaleString();
        receiptDialog.querySelector(".receipt-method").textContent =
            selectedPaymentMethod.dataset.paymentMethod === "qr" ? "QR payment" : "Credit card";
        receiptDialog.querySelector(".receipt-subtotal").textContent = formatPrice(subtotal);
        receiptDialog.querySelector(".receipt-discount").textContent = `-${formatPrice(discount)}`;
        receiptDiscountRow.hidden = discount === 0;
        receiptDialog.querySelector(".receipt-total").textContent = formatPrice(subtotal - discount);
        receiptDialog.querySelector(".receipt-verification-note").textContent =
            "Payment was reported by the customer and has not been verified by this demo.";

        receiptItemsElement.replaceChildren();
        order.forEach((item) => {
            const row = document.createElement("div");
            row.className = "receipt-item";

            const details = document.createElement("div");
            details.className = "receipt-item-details";

            const name = document.createElement("strong");
            name.textContent = `${item.name} x ${item.quantity}`;
            details.append(name);

            if (Array.isArray(item.ingredients)) {
                const ingredients = document.createElement("span");
                ingredients.textContent = item.ingredients.length
                    ? `Includes: ${item.ingredients.join(", ")}`
                    : "No ingredients selected";
                details.append(ingredients);
            }

            const lineTotal = document.createElement("strong");
            lineTotal.textContent = formatPrice(item.price * item.quantity);
            row.append(details, lineTotal);
            receiptItemsElement.append(row);
        });

        clearOrder("Payment marked complete. Your order list has been cleared.");
        paymentDialog.close();
        receiptDialog.showModal();
    });
    receiptDialog.querySelector(".receipt-close").addEventListener("click", () => receiptDialog.close());
    receiptDialog.querySelector(".receipt-done").addEventListener("click", () => receiptDialog.close());
    receiptDialog.querySelector(".receipt-print").addEventListener("click", () => window.print());
    receiptDialog.addEventListener("click", (event) => {
        if (event.target === receiptDialog) {
            receiptDialog.close();
        }
    });
    paymentDialog.addEventListener("click", (event) => {
        if (event.target === paymentDialog) {
            paymentDialog.close();
        }
    });
    promoForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const enteredCode = promoInput.value.trim().toUpperCase();
        const isValidPromo = enteredCode === "BURGER30";

        appliedPromoCode = isValidPromo ? enteredCode : "";
        promoStatus.textContent = isValidPromo
            ? "BURGER30 applied — 30% off your order."
            : enteredCode
                ? "That promo code isn't valid."
                : "Enter a promo code to apply a discount.";
        promoStatus.classList.toggle("is-success", isValidPromo);
        promoStatus.classList.toggle("is-error", !isValidPromo);
        updatePaymentSummary();
    });

    paymentMethodButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const selectedMethod = button.dataset.paymentMethod;
            paymentSafetyNote.textContent = "This demo cannot verify QR payments or confirm orders automatically.";
            paymentMethodButtons.forEach((methodButton) => {
                const isSelected = methodButton === button;
                methodButton.classList.toggle("is-selected", isSelected);
                methodButton.setAttribute("aria-pressed", String(isSelected));
            });
            paymentPanels.forEach((panel) => {
                panel.hidden = panel.dataset.paymentPanel !== selectedMethod;
            });
        });
    });

    itemsContainer.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-action]");
        if (!button) {
            return;
        }

        const row = button.closest(".order-item");
        const item = order.find((orderItem) => orderItem.id === row.dataset.itemId);
        if (!item) {
            return;
        }

        if (button.dataset.action === "customize") {
            const editor = row.querySelector(".order-item-ingredient-editor");
            const expanded = button.getAttribute("aria-expanded") !== "true";
            editor.hidden = !expanded;
            button.setAttribute("aria-expanded", String(expanded));
            button.textContent = expanded ? "Done" : "Edit ingredients";
            return;
        }

        statusMessage = "";
        if (button.dataset.action === "increase") {
            item.quantity += 1;
        } else if (button.dataset.action === "decrease" && item.quantity > 1) {
            item.quantity -= 1;
        } else {
            order = order.filter((orderItem) => orderItem.id !== item.id);
        }

        saveOrder();
        renderOrder();
    });

    itemsContainer.addEventListener("change", (event) => {
        const checkbox = event.target.closest('input[data-action="toggle-ingredient"]');
        if (!checkbox) {
            return;
        }

        const row = checkbox.closest(".order-item");
        const item = order.find((orderItem) => orderItem.id === row.dataset.itemId);
        if (!item) {
            return;
        }

        const selectedIngredients = new Set(item.ingredients);
        if (checkbox.checked) {
            selectedIngredients.add(checkbox.value);
        } else {
            selectedIngredients.delete(checkbox.value);
        }

        const ingredients = item.ingredientOptions.filter((ingredient) => selectedIngredients.has(ingredient));
        const updatedId = getOrderItemId(item.name, ingredients);
        const duplicateItem = order.find((orderItem) => orderItem !== item && orderItem.id === updatedId);

        if (duplicateItem) {
            duplicateItem.quantity += item.quantity;
            order = order.filter((orderItem) => orderItem !== item);
            saveOrder();
            renderOrder();
            return;
        }

        item.ingredients = ingredients;
        item.id = updatedId;
        row.dataset.itemId = updatedId;
        const ingredientSummary = row.querySelector(".order-item-customization");
        ingredientSummary.textContent = ingredients.length
            ? `Includes: ${ingredients.join(", ")}`
            : "No ingredients selected";
        saveOrder();
    });

    clearButton.addEventListener("click", () => {
        clearOrder();
    });

    document.addEventListener("click", (event) => {
        const addButton = event.target.closest(
            ".cart-btn, .deal-link, .offer-detail-order, .detail-add-to-order, .featured-deal .button-primary"
        );
        if (!addButton) {
            return;
        }

        event.preventDefault();

        const menuCard = addButton.closest(".hero-card");
        const dealCard = addButton.closest(".deal-card");
        const dealDialog = addButton.closest(".offer-detail-dialog");
        const menuDialog = addButton.closest(".menu-detail-dialog");
        const featuredDeal = addButton.closest(".featured-deal");
        const name = menuCard?.querySelector(".burger-info h3")?.textContent.trim()
            || dealCard?.querySelector("h3")?.textContent.trim()
            || dealDialog?.querySelector("#offer-detail-title")?.textContent.trim()
            || menuDialog?.querySelector("#detail-title")?.textContent.trim()
            || featuredDeal?.dataset.orderName;
        const priceText = menuCard?.querySelector(".price")?.textContent
            || dealCard?.querySelector(".deal-card-price strong")?.textContent
            || dealDialog?.querySelector("#offer-current-price")?.textContent
            || menuDialog?.querySelector("#detail-price")?.textContent
            || featuredDeal?.querySelector(".current-price")?.textContent;
        const image = menuCard?.querySelector(".img img")
            || dealCard?.querySelector(".deal-image img")
            || dealDialog?.querySelector("#offer-detail-image")
            || menuDialog?.querySelector("#detail-image")
            || featuredDeal?.querySelector(".featured-image img");
        const ingredientSource = menuDialog || menuCard;
        const hasIngredientOptions = Boolean(ingredientSource?.dataset.ingredientOptions);
        const ingredients = hasIngredientOptions
            ? JSON.parse(ingredientSource.dataset.orderIngredients || "[]")
            : null;
        const ingredientOptions = hasIngredientOptions
            ? JSON.parse(ingredientSource.dataset.ingredientOptions)
            : null;
        const price = Number.parseFloat(priceText?.replace(/[^\d.]/g, "") || "");

        if (!name || !Number.isFinite(price) || !image) {
            statusMessage = "This item could not be added because its details are missing.";
            console.error("Could not add an item: its name, price, or image is missing.");
            openOrder();
            return;
        }

        if (dealDialog?.open) {
            dealDialog.close();
        }
        if (menuDialog?.open) {
            menuDialog.close();
        }

        const id = getOrderItemId(name, ingredients);
        const existingItem = order.find((item) => item.id === id);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            const item = {
                id,
                name,
                price,
                image: image.src,
                quantity: 1
            };
            if (ingredients) {
                item.ingredients = ingredients;
                item.ingredientOptions = ingredientOptions;
                item.customizable = true;
            }
            order.push(item);
        }

        statusMessage = `Added ${name} to your order.`;
        saveOrder();
        openOrder();
    });

    renderOrder();
})();
