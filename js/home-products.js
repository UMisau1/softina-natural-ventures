import { supabase } from "../supabase/client.js";

document.addEventListener("DOMContentLoaded", loadHomeProducts);

async function loadHomeProducts() {
    const container = document.getElementById("featuredProducts");

    if (!container) return;

    container.innerHTML = `
        <div class="loading-message">
            Loading products...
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
                is_featured,
                is_available,
                categories(name)
            `)
            .eq("is_available", true)
            .eq("is_featured", true)
            .order("created_at", { ascending: false })
            .limit(8);

        if (error) throw error;

        if (!data || data.length === 0) {
            container.innerHTML = `
                <p class="loading-message">
                    No featured products available at the moment.
                </p>
            `;
            return;
        }

        const language = localStorage.getItem("softina_language") || "en";

        container.innerHTML = data.map(product => {
            const name = language === "ha"
                ? (product.name_ha || product.name)
                : product.name;

            const description = language === "ha"
                ? (product.description_ha || product.description)
                : product.description;

            const image = product.image_url || "images/placeholder.png";

            const oldPrice = product.previous_price
                ? `<del>₦${Number(product.previous_price).toLocaleString()}</del>`
                : "";

            return `
                <article class="product-card">
                    <div class="product-image">
                        <img
                            src="${escapeHTML(image)}"
                            alt="${escapeHTML(name)}"
                            loading="lazy"
                        >
                    </div>

                    <div class="product-info">
                        <h3>${escapeHTML(name)}</h3>

                        <p>${escapeHTML(description || "")}</p>

                        <div class="product-price">
                            <strong>
                                ₦${Number(product.price).toLocaleString()}
                            </strong>
                            ${oldPrice}
                        </div>

                        <a href="products.html" class="btn btn-primary">
                            View Product
                        </a>
                    </div>
                </article>
            `;
        }).join("");

    } catch (error) {
        console.error("Products loading error:", error);

        container.innerHTML = `
            <p class="loading-message">
                Unable to load products. Please try again later.
            </p>
        `;
    }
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