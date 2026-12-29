
(function () {
    "use strict";

    const CART_KEY = "softina_ventures_cart";

    // CART TRANSLATIONS
    const CART_TEXT = {
        en: {
            emptyTitle: "Your cart is empty",
            emptyDescription: "You have not added any products to your cart yet.",
            explore: "Explore Products",
            decrease: "Decrease quantity",
            increase: "Increase quantity",
            remove: "Remove",
            browse: "Browse products",
            emptyCheckout: "Your cart is empty.",
            checkedMessage: "Your details have been checked in this browser. Order submission will be enabled after the secure backend is connected.",
            emptyMessage: "Your cart is empty. Please add a product first.",
            storageError: "Your cart could not be saved. Please check your browser storage.",
            invalidProduct: "This product information is invalid.",
            quantityError: "The requested quantity is invalid."
        },
        ha: {
            emptyTitle: "Kwandon sayayya babu komai",
            emptyDescription: "Ba ka saka wani kaya a cikin kwandon sayayyarka ba tukuna.",
            explore: "Duba Kayayyaki",
            decrease: "Rage adadin kaya",
            increase: "Ƙara adadin kaya",
            remove: "Cire",
            browse: "Duba kayayyaki",
            emptyCheckout: "Kwandon sayayya babu komai.",
            checkedMessage: "An duba bayananka a wannan browser. Za a kunna aika oda bayan haɗa ingantaccen tsarin backend.",
            emptyMessage: "Kwandon sayayya babu komai. Da fatan za ka fara saka kaya.",
            storageError: "Ba a iya adana kwandon sayayyarka ba. Duba ajiyar browser ɗinka.",
            invalidProduct: "Bayanan wannan kaya ba su inganta ba.",
            quantityError: "Adadin kayan da aka nema bai inganta ba."
        }
    };

    function getLanguage() {
        try {
            const language = localStorage.getItem("softina_language");
            return CART_TEXT[language] ? language : "en";
        } catch (error) {
            return "en";
        }
    }

    function translate(key) {
        const language = getLanguage();
        return CART_TEXT[language][key] || CART_TEXT.en[key] || key;
    }

    // GET CART
    function getCart() {
        try {
            const storedCart = JSON.parse(localStorage.getItem(CART_KEY));

            if (!Array.isArray(storedCart)) {
                return [];
            }

            return storedCart
                .filter(function (item) {
                    return (
                        item &&
                        item.id !== undefined &&
                        item.id !== null &&
                        String(item.id).trim() !== "" &&
                        typeof item.name === "string" &&
                        Number.isFinite(Number(item.price)) &&
                        Number(item.price) >= 0 &&
                        Number.isInteger(Number(item.quantity)) &&
                        Number(item.quantity) > 0
                    );
                })
                .map(function (item) {
                    return {
                        id: String(item.id),
                        name: String(item.name),
                        price: Number(item.price),
                        image: typeof item.image === "string" ? item.image : "",
                        quantity: Number(item.quantity)
                    };
                });

        } catch (error) {
            return [];
        }
    }

    // SAVE CART
    function saveCart(cart) {
        try {
            localStorage.setItem(CART_KEY, JSON.stringify(cart));
            updateCartCount();
            return true;
        } catch (error) {
            console.error("Softina cart storage error:", error);
            return false;
        }
    }

    // FORMAT MONEY
    function formatMoney(amount) {
        return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            maximumFractionDigits: 0
        }).format(Number(amount) || 0);
    }

    // CART CALCULATIONS
    function cartQuantity(cart) {
        return cart.reduce(function (total, item) {
            return total + Number(item.quantity || 0);
        }, 0);
    }

    function cartSubtotal(cart) {
        return cart.reduce(function (total, item) {
            return total + (Number(item.price) * Number(item.quantity));
        }, 0);
    }

    // ESCAPE HTML
    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, function (character) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[character];
        });
    }

    // VALIDATE IMAGE URL
    function safeImageURL(value) {
        if (typeof value !== "string" || !value.trim()) {
            return "";
        }

        try {
            const url = new URL(value, window.location.href);

            if (url.protocol !== "http:" && url.protocol !== "https:") {
                return "";
            }

            return url.href;
        } catch (error) {
            return "";
        }
    }

    // UPDATE CART COUNT
    function updateCartCount() {
        const count = cartQuantity(getCart());

        document.querySelectorAll(".cart-count").forEach(function (element) {
            element.textContent = count;
        });
    }

    // ADD PRODUCT TO CART
    window.addToCart = function (product) {

        if (
            !product ||
            product.id === undefined ||
            product.id === null ||
            String(product.id).trim() === "" ||
            typeof product.name !== "string" ||
            !product.name.trim() ||
            !Number.isFinite(Number(product.price)) ||
            Number(product.price) < 0
        ) {
            alert(translate("invalidProduct"));
            return false;
        }

        const cart = getCart();

        const existing = cart.find(function (item) {
            return String(item.id) === String(product.id);
        });

        if (existing) {
            if (!Number.isSafeInteger(existing.quantity + 1)) {
                alert(translate("quantityError"));
                return false;
            }

            existing.quantity += 1;

        } else {
            cart.push({
                id: String(product.id),
                name: product.name.trim(),
                price: Number(product.price),
                image: typeof product.image === "string" ? product.image : "",
                quantity: 1
            });
        }

        const saved = saveCart(cart);

        if (saved) {
            renderCart();
            renderCheckout();
        } else {
            alert(translate("storageError"));
        }

        return saved;
    };

    // REMOVE PRODUCT
    window.removeFromCart = function (productId) {

        const updatedCart = getCart().filter(function (item) {
            return String(item.id) !== String(productId);
        });

        if (!saveCart(updatedCart)) {
            alert(translate("storageError"));
            return false;
        }

        renderCart();
        renderCheckout();

        return true;
    };

    // CHANGE PRODUCT QUANTITY
    window.changeCartQuantity = function (productId, change) {

        const quantityChange = Number(change);

        if (!Number.isInteger(quantityChange) || quantityChange === 0) {
            return false;
        }

        const cart = getCart();

        const item = cart.find(function (product) {
            return String(product.id) === String(productId);
        });

        if (!item) return false;

        const newQuantity = item.quantity + quantityChange;

        if (!Number.isSafeInteger(newQuantity)) {
            alert(translate("quantityError"));
            return false;
        }

        item.quantity = newQuantity;

        const updatedCart = cart.filter(function (product) {
            return product.quantity > 0;
        });

        if (!saveCart(updatedCart)) {
            alert(translate("storageError"));
            return false;
        }

        renderCart();
        renderCheckout();

        return true;
    };

    // RENDER CART PAGE
    function renderCart() {

        const container = document.getElementById("cartItems");

        if (!container) return;

        const cart = getCart();

        if (cart.length === 0) {

            container.innerHTML = `
                <div class="empty-cart">
                    <h3>${escapeHTML(translate("emptyTitle"))}</h3>
                    <p>${escapeHTML(translate("emptyDescription"))}</p>
                    <a href="products.html" class="btn btn-primary">
                        ${escapeHTML(translate("explore"))}
                    </a>
                </div>
            `;

        } else {

            container.innerHTML = cart.map(function (item) {

                const imageURL = safeImageURL(item.image);

                return `
                    <article class="cart-item">

                        <div class="cart-item-image">
                            ${
                                imageURL
                                    ? `<img src="${escapeHTML(imageURL)}" alt="${escapeHTML(item.name)}" loading="lazy">`
                                    : `<div class="cart-image-placeholder">Softina</div>`
                            }
                        </div>

                        <div class="cart-item-details">

                            <h3>${escapeHTML(item.name)}</h3>

                            <strong>${formatMoney(item.price)}</strong>

                            <div class="quantity-control">

                                <button
                                    type="button"
                                    data-cart-action="decrease"
                                    data-id="${escapeHTML(item.id)}"
                                    aria-label="${escapeHTML(translate("decrease"))}">
                                    −
                                </button>

                                <span>${item.quantity}</span>

                                <button
                                    type="button"
                                    data-cart-action="increase"
                                    data-id="${escapeHTML(item.id)}"
                                    aria-label="${escapeHTML(translate("increase"))}">
                                    +
                                </button>

                            </div>

                            <button
                                type="button"
                                class="remove-cart-item"
                                data-cart-action="remove"
                                data-id="${escapeHTML(item.id)}">
                                ${escapeHTML(translate("remove"))}
                            </button>

                        </div>

                        <div class="cart-item-total">
                            ${formatMoney(item.price * item.quantity)}
                        </div>

                    </article>
                `;

            }).join("");

        }

        const subtotal = cartSubtotal(cart);

        const subtotalElement = document.getElementById("cartSubtotal");
        const totalElement = document.getElementById("cartTotal");
        const checkoutButton = document.getElementById("checkoutButton");

        if (subtotalElement) {
            subtotalElement.textContent = formatMoney(subtotal);
        }

        if (totalElement) {
            totalElement.textContent = formatMoney(subtotal);
        }

        if (checkoutButton) {
            checkoutButton.style.pointerEvents = cart.length ? "auto" : "none";
            checkoutButton.style.opacity = cart.length ? "1" : "0.5";
            checkoutButton.setAttribute("aria-disabled", String(cart.length === 0));
        }
    }

    // RENDER CHECKOUT SUMMARY
    function renderCheckout() {

        const container = document.getElementById("checkoutItems");

        if (!container) return;

        const cart = getCart();

        if (!cart.length) {

            container.innerHTML = `
                <p>
                    ${escapeHTML(translate("emptyCheckout"))}
                    <a href="products.html">${escapeHTML(translate("browse"))}</a>.
                </p>
            `;

        } else {

            container.innerHTML = cart.map(function (item) {

                return `
                    <div class="checkout-item">

                        <span>
                            ${escapeHTML(item.name)} × ${item.quantity}
                        </span>

                        <strong>
                            ${formatMoney(item.price * item.quantity)}
                        </strong>

                    </div>
                `;

            }).join("");

        }

        const subtotal = cartSubtotal(cart);

        const subtotalElement = document.getElementById("checkoutSubtotal");
        const totalElement = document.getElementById("checkoutTotal");

        if (subtotalElement) {
            subtotalElement.textContent = formatMoney(subtotal);
        }

        if (totalElement) {
            totalElement.textContent = formatMoney(subtotal);
        }
    }

    // CART BUTTON ACTIONS
    document.addEventListener("click", function (event) {

        const target = event.target;

        if (!target || typeof target.closest !== "function") return;

        const button = target.closest("[data-cart-action]");

        if (!button) return;

        const action = button.dataset.cartAction;
        const id = button.dataset.id;

        if (action === "increase") {
            changeCartQuantity(id, 1);
        }

        if (action === "decrease") {
            changeCartQuantity(id, -1);
        }

        if (action === "remove") {
            removeFromCart(id);
        }
    });

    // CHECKOUT FORM
    function setupCheckoutForm() {

        const checkoutForm = document.getElementById("checkoutForm");

        if (!checkoutForm || checkoutForm.dataset.cartHandlerReady === "true") {
            return;
        }

        checkoutForm.dataset.cartHandlerReady = "true";

        checkoutForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const cart = getCart();

            const message = document.getElementById("checkoutMessage");

            if (!cart.length) {

                if (message) {
                    message.textContent = translate("emptyMessage");
                }

                return;
            }

            if (!checkoutForm.reportValidity()) {
                return;
            }

            if (message) {
                message.textContent = translate("checkedMessage");
            }

            // REAL ORDER SUBMISSION WILL BE CONNECTED
            // WHEN THE SUPABASE BACKEND IS READY.
        });
    }

    // INITIALIZE CART
    document.addEventListener("DOMContentLoaded", function () {

        updateCartCount();

        renderCart();

        renderCheckout();

        setupCheckoutForm();
    });

    // UPDATE DYNAMIC CONTENT WHEN LANGUAGE CHANGES
    document.addEventListener("softinaLanguageChanged", function () {

        updateCartCount();

        renderCart();

        renderCheckout();
    });

    // INITIAL CART COUNT
    updateCartCount();

})();
