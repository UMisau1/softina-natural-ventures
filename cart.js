(function () {
    "use strict";

    const CART_KEY = "softina_ventures_cart";

    const TEXT = {
        en: {
            empty: "Your cart is empty",
            description: "You have not added any products to your cart yet.",
            explore: "Explore Products",
            remove: "Remove",
            decrease: "Decrease quantity",
            increase: "Increase quantity",
            summary: "Order Summary",
            items: "Total Items",
            subtotal: "Subtotal",
            total: "Total",
            checkout: "Proceed to Checkout",
            continue: "Continue Shopping"
        },
        ha: {
            empty: "Kwandon sayayya babu komai",
            description: "Ba ka saka wani kaya a cikin kwandon sayayyarka ba tukuna.",
            explore: "Duba Kayayyaki",
            remove: "Cire",
            decrease: "Rage adadin kaya",
            increase: "Ƙara adadin kaya",
            summary: "Takaitaccen Oda",
            items: "Jimillar Kaya",
            subtotal: "Jimilla",
            total: "Jimillar Kuɗi",
            checkout: "Ci gaba zuwa Biyan Kuɗi",
            continue: "Ci gaba da Sayayya"
        }
    };

    function language() {
        return localStorage.getItem("softina_language") === "ha" ? "ha" : "en";
    }

    function t(key) {
        return TEXT[language()][key] || TEXT.en[key] || key;
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[char];
        });
    }

    function getCart() {
        try {
            const cart = JSON.parse(localStorage.getItem(CART_KEY));
            if (!Array.isArray(cart)) return [];

            return cart.filter(item =>
                item &&
                item.id !== undefined &&
                typeof item.name === "string" &&
                Number.isFinite(Number(item.price)) &&
                Number(item.price) >= 0 &&
                Number.isInteger(Number(item.quantity)) &&
                Number(item.quantity) > 0
            ).map(item => ({
                id: String(item.id),
                name: item.name,
                price: Number(item.price),
                image: typeof item.image === "string" ? item.image : "",
                quantity: Number(item.quantity)
            }));
        } catch (error) {
            console.error("Cart loading error:", error);
            return [];
        }
    }

    function saveCart(cart) {
        try {
            localStorage.setItem(CART_KEY, JSON.stringify(cart));
            updateCartCount();
            return true;
        } catch (error) {
            console.error("Cart saving error:", error);
            return false;
        }
    }

    function money(amount) {
        return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            maximumFractionDigits: 0
        }).format(Number(amount) || 0);
    }

    function totalQuantity(cart) {
        return cart.reduce((sum, item) => sum + item.quantity, 0);
    }

    function subtotal(cart) {
        return cart.reduce((sum, item) =>
            sum + item.price * item.quantity, 0
        );
    }

    function safeImage(value) {
        if (!value) return "";

        try {
            const url = new URL(value, window.location.href);
            return ["http:", "https:"].includes(url.protocol)
                ? url.href
                : "";
        } catch {
            return "";
        }
    }

    function updateCartCount() {
        const count = totalQuantity(getCart());

        document.querySelectorAll(".cart-count, #cartCount").forEach(el => {
            el.textContent = count;
        });
    }

    // ADD PRODUCT
    window.addToCart = function (product) {
        if (
            !product ||
            product.id === undefined ||
            !product.name ||
            !Number.isFinite(Number(product.price)) ||
            Number(product.price) < 0
        ) {
            alert("Invalid product information.");
            return false;
        }

        const cart = getCart();
        const existing = cart.find(item => item.id === String(product.id));

        if (existing) {
            existing.quantity++;
        } else {
            cart.push({
                id: String(product.id),
                name: String(product.name),
                price: Number(product.price),
                image: product.image || product.image_url || "",
                quantity: 1
            });
        }

        if (!saveCart(cart)) {
            alert("Unable to save your cart.");
            return false;
        }

        renderCart();
        renderCheckout();
        return true;
    };

    // REMOVE PRODUCT
    window.removeFromCart = function (id) {
        const cart = getCart().filter(item => item.id !== String(id));

        saveCart(cart);
        renderCart();
        renderCheckout();
    };

    // CHANGE QUANTITY
    window.changeCartQuantity = function (id, change) {
        const cart = getCart();
        const item = cart.find(product => product.id === String(id));

        if (!item) return;

        item.quantity += Number(change);

        const updated = cart.filter(product => product.quantity > 0);

        saveCart(updated);
        renderCart();
        renderCheckout();
    };

    // OLD CART FUNCTION COMPATIBILITY
    window.displayCart = renderCart;
    window.getTotalQuantity = function () {
        return totalQuantity(getCart());
    };
    window.increaseQuantity = function (id) {
        changeCartQuantity(id, 1);
    };
    window.decreaseQuantity = function (id) {
        changeCartQuantity(id, -1);
    };
    window.removeItem = removeFromCart;

    // DISPLAY CART
    function renderCart() {
        const container =
            document.getElementById("cartContainer") ||
            document.getElementById("cartItems");

        if (!container) return;

        const cart = getCart();

        if (!cart.length) {
            container.innerHTML = `
                <div class="empty-cart">
                    <h3>${escapeHTML(t("empty"))}</h3>
                    <p>${escapeHTML(t("description"))}</p>
                    <a href="products.html" class="btn btn-primary">
                        ${escapeHTML(t("explore"))}
                    </a>
                </div>
            `;
            updateCartCount();
            return;
        }

        const itemsHTML = cart.map(item => {
            const image = safeImage(item.image);

            return `
                <article class="cart-item">
                    <div class="cart-item-image">
                        ${
                            image
                            ? `<img src="${escapeHTML(image)}"
                                alt="${escapeHTML(item.name)}">`
                            : `<div class="cart-image-placeholder">Softina</div>`
                        }
                    </div>

                    <div class="cart-item-details">
                        <h3>${escapeHTML(item.name)}</h3>
                        <strong>${money(item.price)}</strong>

                        <div class="quantity-control">
                            <button type="button"
                                data-cart-action="decrease"
                                data-id="${escapeHTML(item.id)}"
                                aria-label="${escapeHTML(t("decrease"))}">−</button>

                            <span>${item.quantity}</span>

                            <button type="button"
                                data-cart-action="increase"
                                data-id="${escapeHTML(item.id)}"
                                aria-label="${escapeHTML(t("increase"))}">+</button>
                        </div>

                        <button type="button"
                            class="remove-cart-item"
                            data-cart-action="remove"
                            data-id="${escapeHTML(item.id)}">
                            ${escapeHTML(t("remove"))}
                        </button>
                    </div>

                    <div class="cart-item-total">
                        ${money(item.price * item.quantity)}
                    </div>
                </article>
            `;
        }).join("");

        const total = subtotal(cart);

        container.innerHTML = `
            <div class="cart-items">
                ${itemsHTML}
            </div>

            <div class="cart-summary">
                <h3>${escapeHTML(t("summary"))}</h3>

                <p>
                    ${escapeHTML(t("items"))}:
                    <strong>${totalQuantity(cart)}</strong>
                </p>

                <p>
                    ${escapeHTML(t("subtotal"))}:
                    <strong>${money(total)}</strong>
                </p>

                <hr>

                <h3>
                    ${escapeHTML(t("total"))}:
                    ${money(total)}
                </h3>

                <a href="checkout.html" class="checkout-button">
                    ${escapeHTML(t("checkout"))}
                </a>

                <a href="products.html" class="continue-shopping">
                    ${escapeHTML(t("continue"))}
                </a>
            </div>
        `;

        updateCartCount();
    }

    // CHECKOUT SUMMARY
    function renderCheckout() {
        const container = document.getElementById("checkoutItems");
        if (!container) return;

        const cart = getCart();

        if (!cart.length) {
            container.innerHTML = `<p>${escapeHTML(t("empty"))}</p>`;
        } else {
            container.innerHTML = cart.map(item => `
                <div class="checkout-item">
                    <span>
                        ${escapeHTML(item.name)} × ${item.quantity}
                    </span>
                    <strong>${money(item.price * item.quantity)}</strong>
                </div>
            `).join("");
        }

        const total = subtotal(cart);

        const sub = document.getElementById("checkoutSubtotal");
        const grand = document.getElementById("checkoutTotal");

        if (sub) sub.textContent = money(total);
        if (grand) grand.textContent = money(total);
    }

    // CART BUTTONS
    document.addEventListener("click", function (event) {
        const button = event.target.closest("[data-cart-action]");
        if (!button) return;

        const id = button.dataset.id;
        const action = button.dataset.cartAction;

        if (action === "increase") changeCartQuantity(id, 1);
        if (action === "decrease") changeCartQuantity(id, -1);
        if (action === "remove") removeFromCart(id);
    });

    // INITIALIZE
    document.addEventListener("DOMContentLoaded", function () {
        updateCartCount();
        renderCart();
        renderCheckout();
    });

    document.addEventListener("softinaLanguageChanged", function () {
        updateCartCount();
        renderCart();
        renderCheckout();
    });

    updateCartCount();

})();