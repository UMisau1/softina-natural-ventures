
document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const loading = document.getElementById("productDetailsLoading");
    const content = document.getElementById("productDetailsContent");
    const errorBox = document.getElementById("productDetailsError");
    const errorText = document.getElementById("productDetailsErrorText");

    const params = new URLSearchParams(window.location.search);
    const productId = params.get("id");

    const product = window.SOFTINA_CURRENT_PRODUCT || null;

    const TEXT = {
        en: {
            noId: "No product ID was provided. Please select a product from the catalogue.",
            unavailable: "Product information is not available yet. The product catalogue will be connected to the database during the integration stage.",
            product: "Product",
            uncategorised: "Uncategorised",
            description: "Product description will be provided soon.",
            available: "Available",
            unavailableStock: "Currently unavailable",
            quantityError: "The requested quantity is greater than the available stock.",
            invalidQuantity: "Please enter a valid quantity.",
            cartUnavailable: "Shopping cart is not available. Please refresh the page.",
            added: "Product added to your cart successfully.",
            addError: "Unable to add this product. Please try again.",
            imageAlt: "Product image"
        },
        ha: {
            noId: "Ba a bayar da lambar kayan da ake nema ba. Da fatan za ka zaɓi kaya daga jerin kayayyaki.",
            unavailable: "Ba a samu bayanan wannan kaya ba tukuna. Za a haɗa jerin kayayyakin da database a matakin haɗa backend.",
            product: "Kaya",
            uncategorised: "Babu rukuni",
            description: "Za a saka bayanin wannan kaya nan ba da jimawa ba.",
            available: "Akwai shi",
            unavailableStock: "Babu shi a yanzu",
            quantityError: "Adadin da ka nema ya fi yawan kayan da ake da su.",
            invalidQuantity: "Da fatan ka shigar da adadi mai inganci.",
            cartUnavailable: "Ba a samu tsarin kwandon sayayya ba. Da fatan ka sake buɗe shafin.",
            added: "An ƙara kayan cikin kwandon sayayyarka cikin nasara.",
            addError: "Ba a iya ƙara wannan kaya ba. Da fatan ka sake gwadawa.",
            imageAlt: "Hoton kaya"
        }
    };

    function getLanguage() {
        try {
            const language = localStorage.getItem("softina_language");
            return language === "ha" ? "ha" : "en";
        } catch (error) {
            return "en";
        }
    }

    function translate(key) {
        return TEXT[getLanguage()][key] || TEXT.en[key] || key;
    }

    function showError(message) {
        if (loading) loading.hidden = true;
        if (content) content.hidden = true;

        if (errorBox) {
            errorBox.hidden = false;
        }

        if (errorText) {
            errorText.textContent = message;
        }
    }

    function formatMoney(amount) {
        return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            maximumFractionDigits: 0
        }).format(Number(amount) || 0);
    }

    function getProductText(englishValue, hausaValue, fallback) {
        if (getLanguage() === "ha" && hausaValue) {
            return hausaValue;
        }

        return englishValue || fallback;
    }

    // CHECK PRODUCT ID
    if (!productId) {
        showError(translate("noId"));
        return;
    }

    // CHECK PRODUCT DATA
    if (
        !product ||
        String(product.id) !== String(productId) ||
        typeof product.name !== "string" ||
        !product.name.trim() ||
        !Number.isFinite(Number(product.price)) ||
        Number(product.price) < 0
    ) {
        showError(translate("unavailable"));
        return;
    }

    // PRODUCT ELEMENTS
    const nameElement = document.getElementById("detailProductName");
    const categoryElement = document.getElementById("detailProductCategory");
    const priceElement = document.getElementById("detailProductPrice");
    const descriptionElement = document.getElementById("detailProductDescription");
    const idElement = document.getElementById("detailProductId");
    const categoryNameElement = document.getElementById("detailCategoryName");
    const stockElement = document.getElementById("detailProductStock");
    const image = document.getElementById("detailProductImage");

    const quantityInput = document.getElementById("detailQuantity");
    const minusButton = document.getElementById("quantityMinus");
    const plusButton = document.getElementById("quantityPlus");
    const addButton = document.getElementById("detailAddToCart");
    const message = document.getElementById("detailCartMessage");

    // STOCK
    const stock = Number(product.stock);
    const validStock = Number.isFinite(stock) && stock > 0
        ? Math.floor(stock)
        : 0;

    // PRODUCT DETAILS
    function renderProductDetails() {

        const name = getProductText(
            product.name,
            product.nameHa,
            product.name
        );

        const category = getProductText(
            product.category,
            product.categoryHa,
            translate("product")
        );

        const description = getProductText(
            product.description,
            product.descriptionHa,
            translate("description")
        );

        if (nameElement) {
            nameElement.textContent = name;
        }

        if (categoryElement) {
            categoryElement.textContent = category;
        }

        if (priceElement) {
            priceElement.textContent = formatMoney(product.price);
        }

        if (descriptionElement) {
            descriptionElement.textContent = description;
        }

        if (idElement) {
            idElement.textContent = product.id;
        }

        if (categoryNameElement) {
            categoryNameElement.textContent = category || translate("uncategorised");
        }

        if (stockElement) {
            stockElement.textContent = validStock > 0
                ? translate("available")
                : translate("unavailableStock");

            stockElement.classList.toggle("in-stock", validStock > 0);
            stockElement.classList.toggle("out-of-stock", validStock <= 0);
        }

        if (image) {
            if (product.image && typeof product.image === "string") {
                image.hidden = false;
                image.src = product.image;
                image.alt = name || translate("imageAlt");

                image.onerror = function () {
                    image.hidden = true;
                };
            } else {
                image.hidden = true;
                image.removeAttribute("src");
            }
        }

        document.title = name + " | Softina Ventures";
    }

    // QUANTITY CONTROLS
    function getQuantity() {
        const quantity = Number(quantityInput ? quantityInput.value : 1);

        if (!Number.isInteger(quantity) || quantity < 1) {
            return 1;
        }

        return Math.min(quantity, validStock || 1);
    }

    function updateQuantity(value) {
        if (!quantityInput) return;

        const quantity = Math.max(
            1,
            Math.min(validStock || 1, Math.floor(Number(value) || 1))
        );

        quantityInput.value = quantity;
    }

    if (quantityInput) {
        quantityInput.min = "1";
        quantityInput.max = String(Math.max(validStock, 1));
        quantityInput.value = "1";

        quantityInput.addEventListener("change", function () {
            updateQuantity(quantityInput.value);
        });

        quantityInput.addEventListener("input", function () {
            if (message) {
                message.textContent = "";
            }
        });
    }

    if (minusButton) {
        minusButton.addEventListener("click", function () {
            updateQuantity(getQuantity() - 1);
        });
    }

    if (plusButton) {
        plusButton.addEventListener("click", function () {
            updateQuantity(getQuantity() + 1);
        });
    }

    // ADD TO CART
    if (addButton) {

        addButton.disabled = validStock <= 0;

        addButton.addEventListener("click", function () {

            if (message) {
                message.textContent = "";
            }

            if (validStock <= 0) {
                if (message) {
                    message.textContent = translate("unavailableStock");
                }
                return;
            }

            const quantity = Number(quantityInput ? quantityInput.value : 1);

            if (!Number.isInteger(quantity) || quantity < 1) {
                if (message) {
                    message.textContent = translate("invalidQuantity");
                }
                return;
            }

            if (quantity > validStock) {
                if (message) {
                    message.textContent = translate("quantityError");
                }
                return;
            }

            if (typeof window.addToCart !== "function") {
                if (message) {
                    message.textContent = translate("cartUnavailable");
                }
                return;
            }

            let added = true;

            for (let i = 0; i < quantity; i++) {

                added = window.addToCart({
                    id: product.id,
                    name: getProductText(
                        product.name,
                        product.nameHa,
                        product.name
                    ),
                    price: Number(product.price),
                    image: product.image || ""
                });

                if (!added) {
                    break;
                }
            }

            if (message) {
                message.textContent = added
                    ? translate("added")
                    : translate("addError");
            }
        });
    }

    // INITIAL RENDER
    renderProductDetails();

    if (loading) {
        loading.hidden = true;
    }

    if (content) {
        content.hidden = false;
    }

    // UPDATE PRODUCT DETAILS WHEN LANGUAGE CHANGES
    document.addEventListener("softinaLanguageChanged", function () {
        renderProductDetails();

        if (message) {
            message.textContent = "";
        }
    });

});
