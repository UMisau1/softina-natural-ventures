import { supabase } from "../supabase/client.js";

(function () {
    "use strict";

    const CART_KEY = "softina_ventures_cart";

    const form = document.getElementById("checkoutForm");
    const message = document.getElementById("checkoutMessage");
    const submitButton = document.getElementById("placeOrderButton");

    function getCart() {
        try {
            const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");

            if (!Array.isArray(cart)) return [];

            return cart.filter(item =>
                item &&
                item.id &&
                Number.isInteger(Number(item.quantity)) &&
                Number(item.quantity) > 0
            );
        } catch {
            return [];
        }
    }

    function showMessage(text, type) {
        if (!message) return;

        message.textContent = text;
        message.className = "form-status " + type;
    }

    function setLoading(loading) {
        if (!submitButton) return;

        submitButton.disabled = loading;
        submitButton.textContent = loading ? "Submitting Order..." : "Place Order";
    }

    function getField(id) {
        const field = document.getElementById(id);
        return field ? field.value.trim() : "";
    }

    if (!form) return;

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const cart = getCart();

        if (cart.length === 0) {
            showMessage("Your cart is empty. Please add products first.", "error");
            return;
        }

        const customer = {
            name: getField("customerName"),
            email: getField("customerEmail"),
            phone: getField("customerPhone"),
            state: getField("customerState"),
            address: getField("customerAddress"),
            city: getField("customerCity"),
            note: getField("orderNote"),
            payment: getField("paymentMethod")
        };

        if (
            !customer.name ||
            !customer.phone ||
            !customer.state ||
            !customer.address ||
            !customer.city ||
            !customer.payment
        ) {
            showMessage("Please complete all required fields.", "error");
            return;
        }

        const items = cart.map(item => ({
            product_id: String(item.id),
            quantity: Number(item.quantity)
        }));

        const orderData = {
            p_customer_name: customer.name,
            p_customer_email: customer.email,
            p_customer_phone: customer.phone,
            p_customer_state: customer.state,
            p_customer_city: customer.city,
            p_customer_address: customer.address,
            p_order_note: customer.note,
            p_payment_method: customer.payment,
            p_items: items
        };

        setLoading(true);
        showMessage("Submitting your order. Please wait...", "info");

        try {
            const { data, error } = await supabase.rpc(
                "submit_softina_order",
                orderData
            );

            if (error) {
                console.error("Softina order error:", error);
                throw new Error(error.message || "Order submission failed.");
            }

            if (!data || data.success !== true) {
                throw new Error("The order could not be confirmed.");
            }

            localStorage.removeItem(CART_KEY);

            form.reset();

            showMessage(
                "Order submitted successfully! Your Order Number is: " +
                data.order_number +
                ". Total: ₦" +
                Number(data.total_amount).toLocaleString("en-NG"),
                "success"
            );

            document.dispatchEvent(new Event("softina:cart-updated"));

            const cartItems = document.getElementById("checkoutItems");
            const subtotal = document.getElementById("checkoutSubtotal");
            const total = document.getElementById("checkoutTotal");

            if (cartItems) {
                cartItems.innerHTML = "<p>Your order has been submitted.</p>";
            }

            if (subtotal) subtotal.textContent = "₦0";
            if (total) total.textContent = "₦0";

            if (submitButton) {
                submitButton.textContent = "Order Submitted";
                submitButton.disabled = true;
            }

        } catch (error) {
            console.error(error);

            showMessage(
                error.message || "Something went wrong. Please try again.",
                "error"
            );

            setLoading(false);
        }
    });

})();