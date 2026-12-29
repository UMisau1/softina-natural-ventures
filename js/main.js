
document.addEventListener("DOMContentLoaded", function () {

    // MOBILE NAVIGATION
    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");

    if (menuToggle && mainNav) {

        menuToggle.addEventListener("click", function () {
            const opened = mainNav.classList.toggle("open");

            menuToggle.setAttribute("aria-expanded", String(opened));
        });

        mainNav.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                mainNav.classList.remove("open");

                menuToggle.setAttribute("aria-expanded", "false");
            });
        });

    }

    // CURRENT YEAR
    document.querySelectorAll(".current-year, #year").forEach(function (element) {
        element.textContent = new Date().getFullYear();
    });

    // READ CATEGORY FROM URL
    const categoryFilter = document.getElementById("categoryFilter");

    if (categoryFilter) {

        const params = new URLSearchParams(window.location.search);
        const category = params.get("category");

        if (category) {
            categoryFilter.value = category;

            // Notify other scripts that the category has changed
            categoryFilter.dispatchEvent(new Event("change", {
                bubbles: true
            }));
        }

    }

    // LANGUAGE CHANGE SUPPORT
    document.addEventListener("softinaLanguageChanged", function (event) {

        const selectedLanguage = event.detail.language;

        document.documentElement.lang = selectedLanguage;

    });

});
