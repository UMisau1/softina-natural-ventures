import { supabase } from "../supabase/client.js";

document.addEventListener("DOMContentLoaded", () => {
    const contactForm = document.getElementById("contactForm");
    const formNote = document.getElementById("contactFormNote");

    if (!contactForm) return;

    contactForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = document.getElementById("contactName")?.value.trim();
        const email = document.getElementById("contactEmail")?.value.trim();
        const phone = document.getElementById("contactPhone")?.value.trim();
        const subject = document.getElementById("contactSubject")?.value.trim();
        const message = document.getElementById("contactMessage")?.value.trim();

        if (!name || !email || !subject || !message) {
            if (formNote) {
                formNote.textContent = "Please fill in all required fields.";
            }
            return;
        }

        const submitButton = contactForm.querySelector(
            'button[type="submit"], input[type="submit"]'
        );

        const originalText = submitButton
            ? submitButton.textContent
            : "";

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Sending...";
        }

        if (formNote) {
            formNote.textContent = "";
        }

        try {
            const { error } = await supabase
                .from("contact_messages")
                .insert([
                    {
                        full_name: name,
                        email: email,
                        phone: phone || null,
                        subject: subject,
                        message: message
                    }
                ]);

            if (error) throw error;

            contactForm.reset();

            if (formNote) {
                formNote.textContent =
                    "Thank you! Your message has been sent successfully.";
                formNote.style.color = "green";
            }

        } catch (error) {
            console.error("Contact form error:", error);

            if (formNote) {
                formNote.textContent =
                    "Sorry, your message could not be sent. Please try again.";
                formNote.style.color = "red";
            }

        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = originalText || "Send Message";
            }
        }
    });
});