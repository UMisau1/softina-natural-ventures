import { supabase } from "../supabase/client.js";

document.addEventListener("DOMContentLoaded", initializeProducts);

let allProducts = [];

async function initializeProducts() {
    const grid = document.getElementById("productsGrid");
    const searchInput = document.getElementById("productSearch");
    const categoryFilter = document.getElementById("categoryFilter");
    const sortSelect = document.getElementById("productSort");
    const productCount = document.getElementById("productCount");

    if (!grid) return;

    grid.innerHTML = `
        <div class="empty-catalogue">
            <h3>Loading products...</h3>
            <p>Please wait while we load our collection.</p>
        </div>
    `;

    try {
        const { data, error } = await supabase
            .from("products")
            .select(`
                id,
                name,
                name_ha,
                description,
                description_ha,
                price,
                previous_price,
                image_url,
                is_available,
                status,
                categories (
                    name,
                    slug
                )
            `)
            .eq("is_available", true)
            .eq("status", "active")
            .order("created_at", { ascending: false });

        if (error) throw error;

        allProducts = data || [];

        const urlCategory = new URLSearchParams(
            window.location.search
        ).get("category");

        if (urlCategory && categoryFilter) {
            categoryFilter.value = urlCategory;
        }

        if (searchInput) {
            searchInput.addEventListener("input", renderProducts);
        }

        if (categoryFilter) {
            categoryFilter.addEventListener("change", () => {
                const selected = categoryFilter.value;
                const url = new URL(window.location.href);

                if (selected) {
                    url.searchParams.set("category", selected);
                } else {
                    url.searchParams.delete("category");
                }

                history.replaceState({}, "", url);
                renderProducts();
            });
        }

        if (sortSelect) {
            sortSelect.addEventListener("change", renderProducts);
        }

        renderProducts();

    } catch (error) {
        console.error("Products loading error:", error);

        grid.innerHTML = `
            <div class="empty-catalogue">
                <h3>Unable to Load Products</h3>
                <p>Please refresh the page and try again.</p>
            </div>
        `;
    }
}

function renderProducts() {
    const grid = document.getElementById("productsGrid");
    const searchInput = document.getElementById("productSearch");
    const categoryFilter = document.getElementById("categoryFilter");
    const sortSelect = document.getElementById("productSort");
    const productCount = document.getElementById("productCount");

    const language = localStorage.getItem("softina_language") || "en";

    const search = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    const category = categoryFilter
        ? categoryFilter.value
        : "";

    const sort = sortSelect
        ? sortSelect.value
        : "latest";

    let filtered = allProducts.filter(product => {
        const name = language === "ha"
            ? (product.name_ha || product.name)
            : product.name;

        const description = language === "ha"
            ? (product.description_ha || product.description)
            : product.description;

        const categoryName = product.categories?.name || "";

        const matchesSearch =
            name.toLowerCase().includes(search) ||
            (description || "").toLowerCase().includes(search) ||
            categoryName.toLowerCase().includes(search);

        const matchesCategory =
            !category ||
            product.categories?.slug === category;

        return matchesSearch && matchesCategory;
    });

    if (sort === "name-asc") {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (sort === "name-desc") {
        filtered.sort((a, b) => b.name.localeCompare(a.name));
    }

    if (sort === "price-asc") {
        filtered.sort((a, b) => Number(a.price) - Number(b.price));
    }

    if (sort === "price-desc") {
        filtered.sort((a, b) => Number(b.price) - Number(a.price));
    }

    if (productCount) {
        productCount.textContent =
            `${filtered.length} Products`;
    }

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="empty-catalogue">
                <div>🛍️</div>
                <h3>No Products Found</h3>
                <p>There are currently no products in this collection.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered.map(product => {
        const name = language === "ha"
            ? (product.name_ha || product.name)
            : product.name;

        const description = language === "ha"
            ? (product.description_ha || product.description)
            : product.description;

        const image = product.image_url ||
            "images/placeholder.png";

        const previousPrice = Number(product.previous_price || 0);

        const oldPrice = previousPrice > Number(product.price)
            ? `<del>₦${previousPrice.toLocaleString("en-NG")}</del>`
            : "";

        return `
            <article class="product-card">

                <div class="product-image">
                    <img
                        src="${escapeHTML(image)}"
                        alt="${escapeHTML(name)}"
                        loading="lazy"
                        onerror="this.src='images/placeholder.png'"
                    >
                </div>

                <div class="product-info">

                    <h3>${escapeHTML(name)}</h3>

                    <p>${escapeHTML(description || "")}</p>

                    <div class="product-price">
                        <strong>
                            ₦${Number(product.price).toLocaleString("en-NG")}
                        </strong>
                        ${oldPrice}
                    </div>

                    <a href="contact.html" class="btn btn-primary">
                        Contact to Order
                    </a>

                </div>

            </article>
        `;
    }).join("");
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}