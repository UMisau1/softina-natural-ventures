
document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    // TRANSLATIONS
    const AUTH_TEXT = {
        en: {
            shortPassword: "Password must contain at least 8 characters.",
            passwordMismatch: "The passwords do not match.",
            registrationReady: "Registration form is ready. Secure account creation will be enabled when Supabase Authentication is connected.",
            loginUnavailable: "Login is not connected yet. Customer authentication will be enabled after Supabase integration.",
            logoutUnavailable: "Logout will become available when customer authentication is connected.",
            invalidForm: "Please complete all required fields correctly.",
            passwordRequired: "Please enter your password.",
            loginRequired: "Please enter your email address and password."
        },
        ha: {
            shortPassword: "Kalmar sirri dole ta ƙunshi aƙalla haruffa 8.",
            passwordMismatch: "Kalmomin sirrin ba su yi daidai ba.",
            registrationReady: "An shirya fom ɗin rajista. Za a kunna ƙirƙirar asusu cikin tsaro bayan haɗa Supabase Authentication.",
            loginUnavailable: "Ba a haɗa tsarin shiga asusu ba tukuna. Za a kunna shi bayan haɗa Supabase.",
            logoutUnavailable: "Za a kunna fita daga asusu bayan haɗa tsarin tantance masu amfani.",
            invalidForm: "Da fatan ka cika dukkan wuraren da ake buƙata yadda ya kamata.",
            passwordRequired: "Da fatan ka shigar da kalmar sirrinka.",
            loginRequired: "Da fatan ka shigar da adireshin imel da kalmar sirri."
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
        return AUTH_TEXT[language][key] || AUTH_TEXT.en[key] || key;
    }

    function showMessage(element, message) {
        if (!element) return;
        element.textContent = message;
    }

    function clearMessage(element) {
        if (element) {
            element.textContent = "";
        }
    }

    // CUSTOMER REGISTRATION
    const registerForm = document.getElementById("registerForm");

    if (registerForm) {

        registerForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const password = document.getElementById("registerPassword");
            const confirmPassword = document.getElementById("registerConfirmPassword");
            const message = document.getElementById("registerMessage");

            if (!password || !confirmPassword) {
                showMessage(message, translate("invalidForm"));
                return;
            }

            if (!registerForm.reportValidity()) {
                return;
            }

            if (password.value.length < 8) {
                showMessage(message, translate("shortPassword"));
                return;
            }

            if (password.value !== confirmPassword.value) {
                showMessage(message, translate("passwordMismatch"));
                return;
            }

            showMessage(message, translate("registrationReady"));

        });

        registerForm.addEventListener("input", function () {
            clearMessage(document.getElementById("registerMessage"));
        });
    }

    // CUSTOMER LOGIN
    const loginForm = document.getElementById("loginForm");

    if (loginForm) {

        loginForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const email = document.getElementById("loginEmail");
            const password = document.getElementById("loginPassword");
            const message = document.getElementById("loginMessage");

            if (!email || !password) {
                showMessage(message, translate("invalidForm"));
                return;
            }

            if (!loginForm.reportValidity()) {
                return;
            }

            if (!email.value.trim() || !password.value) {
                showMessage(message, translate("loginRequired"));
                return;
            }

            showMessage(message, translate("loginUnavailable"));

        });

        loginForm.addEventListener("input", function () {
            clearMessage(document.getElementById("loginMessage"));
        });
    }

    // CUSTOMER LOGOUT
    const logoutButton = document.getElementById("customerLogoutButton");

    if (logoutButton) {

        logoutButton.addEventListener("click", function (event) {

            event.preventDefault();

            showMessage(
                document.getElementById("accountMessage"),
                translate("logoutUnavailable")
            );

        });
    }

    // UPDATE MESSAGES WHEN LANGUAGE CHANGES
    document.addEventListener("softinaLanguageChanged", function () {
        // Existing messages remain unchanged until the next form action.
    });

});
