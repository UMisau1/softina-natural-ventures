
document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const trackingForm = document.getElementById("trackingForm");
    const trackingMessage = document.getElementById("trackingMessage");
    const trackingResult = document.getElementById("trackingResult");

    if (!trackingForm) return;

    const statusSteps = [
        { en: "Pending", ha: "Ana jira" },
        { en: "Confirmed", ha: "An tabbatar" },
        { en: "Processing", ha: "Ana shiryawa" },
        { en: "Shipped", ha: "An aika" },
        { en: "Delivered", ha: "An kai kaya" }
    ];

    let currentOrder = null;

    // TRANSLATIONS
    const TEXT = {
        en: {
            cancelled: "Cancelled",
            cancelledTitle: "Order Cancelled",
            cancelledDescription: "This order has been cancelled. Please contact customer support if you need assistance.",
            completed: "Completed",
            current: "Current status",
            awaiting: "Awaiting update",
            addressUnavailable: "Delivery address not available.",
            enterDetails: "Please enter both your order number and email address.",
            trackingUnavailable: "Order tracking will become available when the secure order database is connected. No order has been searched yet.",
            invalidEmail: "Please enter a valid email address.",
            invalidOrder: "Please enter a valid order number.",
            orderDateUnavailable: "Not available",
            unknownStatus: "Status unavailable"
        },
        ha: {
            cancelled: "An soke",
            cancelledTitle: "An soke oda",
            cancelledDescription: "An soke wannan oda. Da fatan za a tuntuɓi sashen taimakon kwastomomi idan kana buƙatar taimako.",
            completed: "An kammala",
            current: "Matsayin yanzu",
            awaiting: "Ana jiran sabuntawa",
            addressUnavailable: "Ba a samu adireshin kai kaya ba.",
            enterDetails: "Da fatan za a shigar da lambar odarka da adireshin email ɗinka.",
            trackingUnavailable: "Za a kunna bin diddigin oda bayan haɗa amintaccen ma'ajiyar bayanan oda. Ba a binciki wata oda ba tukuna.",
            invalidEmail: "Da fatan ka shigar da ingantaccen adireshin email.",
            invalidOrder: "Da fatan ka shigar da ingantacciyar lambar oda.",
            orderDateUnavailable: "Ba a samu ba",
            unknownStatus: "Ba a samu matsayin oda ba"
        }
    };

    function getLanguage() {
        try {
            return localStorage.getItem("softina_language") === "ha"
                ? "ha"
                : "en";
        } catch (error) {
            return "en";
        }
    }

    function translate(key) {
        const language = getLanguage();
        return TEXT[language][key] || TEXT.en[key] || key;
    }

    function formatMoney(amount) {
        return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            maximumFractionDigits: 0
        }).format(Number(amount) || 0);
    }

    // ESCAPE HTML
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (character) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[character];
        });
    }

    // FORMAT DATE
    function formatDate(value) {
        if (!value) return translate("orderDateUnavailable");

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return escapeHTML(value);
        }

        return new Intl.DateTimeFormat(
            getLanguage() === "ha" ? "ha-NG" : "en-NG",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        ).format(date);
    }

    // RENDER ORDER TIMELINE
    function showTimeline(status) {
        const timeline = document.getElementById("trackingTimeline");

        if (!timeline) return;

        if (status === "Cancelled") {
            timeline.innerHTML = `
                <div class="tracking-cancelled">
                    <strong>${translate("cancelledTitle")}</strong>
                    <p>${translate("cancelledDescription")}</p>
                </div>
            `;
            return;
        }

        const currentIndex = statusSteps.findIndex(function (step) {
            return step.en === status;
        });

        if (currentIndex === -1) {
            timeline.innerHTML = `
                <p>${translate("unknownStatus")}</p>
            `;
            return;
        }

        timeline.innerHTML = statusSteps.map(function (step, index) {

            let className = "upcoming";

            if (index < currentIndex) {
                className = "completed";
            }

            if (index === currentIndex) {
                className = "current";
            }

            return `
                <div class="tracking-step ${className}">

                    <span class="tracking-step-marker">
                        ${index < currentIndex ? "✓" : index + 1}
                    </span>

                    <div class="tracking-step-content">

                        <strong>${step[getLanguage()]}</strong>

                        <span>
                            ${
                                index < currentIndex
                                    ? translate("completed")
                                    : index === currentIndex
                                        ? translate("current")
                                        : translate("awaiting")
                            }
                        </span>

                    </div>

                </div>
            `;

        }).join("");
    }

    // DISPLAY ORDER
    function displayOrder(order) {

        const fields = {
            trackingResultNumber: order.orderNumber,
            trackingCustomerName: order.customerName,
            trackingOrderDate: formatDate(order.orderDate),
            trackingOrderTotal: formatMoney(order.total),
            trackingDeliveryAddress: order.deliveryAddress ||
                translate("addressUnavailable"),
            trackingDeliveryNote: order.deliveryNote || ""
        };

        Object.keys(fields).forEach(function (id) {
            const element = document.getElementById(id);

            if (element) {
                element.textContent = fields[id];
            }
        });

        const badge = document.getElementById("trackingStatusBadge");

        if (badge) {

            const status = statusSteps.find(function (step) {
                return step.en === order.status;
            });

            badge.textContent = order.status === "Cancelled"
                ? translate("cancelled")
                : status
                    ? status[getLanguage()]
                    : translate("unknownStatus");

            const safeStatus = [
                "pending",
                "confirmed",
                "processing",
                "shipped",
                "delivered",
                "cancelled"
            ];

            const statusClass = String(order.status || "")
                .toLowerCase()
                .replace(/[^a-z]/g, "");

            badge.className = "tracking-status-badge " +
                (safeStatus.includes(statusClass)
                    ? "status-" + statusClass
                    : "status-pending");
        }

        showTimeline(order.status);

        if (trackingResult) {
            trackingResult.hidden = false;
        }
    }

    // ORDER TRACKING FORM
    trackingForm.addEventListener("submit", function (event) {

        event.preventDefault();

        if (trackingResult) {
            trackingResult.hidden = true;
        }

        if (trackingMessage) {
            trackingMessage.textContent = "";
        }

        const orderNumber = document.getElementById("trackingOrderNumber");
        const email = document.getElementById("trackingEmail");

        if (!orderNumber || !email) return;

        const orderValue = orderNumber.value.trim();
        const emailValue = email.value.trim();

        if (!orderValue) {
            trackingMessage.textContent = translate("invalidOrder");
            return;
        }

        if (!emailValue) {
            trackingMessage.textContent = translate("enterDetails");
            return;
        }

        if (!email.checkValidity()) {
            trackingMessage.textContent = translate("invalidEmail");
            return;
        }

        trackingMessage.textContent = translate("trackingUnavailable");

        // REAL ORDER LOOKUP WILL BE CONNECTED
        // WHEN THE SUPABASE BACKEND IS READY.
    });

    // CLEAR MESSAGE WHEN USER EDITS FORM
    trackingForm.addEventListener("input", function () {
        if (trackingMessage) {
            trackingMessage.textContent = "";
        }
    });

    // UPDATE DISPLAY WHEN LANGUAGE CHANGES
    document.addEventListener("softinaLanguageChanged", function () {

        if (currentOrder && trackingResult && !trackingResult.hidden) {
            displayOrder(currentOrder);
        }
    });

});
