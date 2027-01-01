import { supabase } from "../supabase/client.js";

document.addEventListener("DOMContentLoaded", async () => {
    "use strict";

    const language = () =>
        localStorage.getItem("softina_language") === "ha" ? "ha" : "en";

    const messages = {
        en: {
            mismatch: "Passwords do not match.",
            short: "Password must contain at least 8 characters.",
            registering: "Creating your account...",
            logging: "Signing in...",
            success: "Account created. Please check your email to verify your account.",
            loginSuccess: "Login successful.",
            logoutSuccess: "You have logged out successfully.",
            loginRequired: "Please enter your email and password.",
            error: "Something went wrong. Please try again.",
            notLogged: "Please log in to access your account."
        },
        ha: {
            mismatch: "Kalmomin sirrin ba su yi daidai ba.",
            short: "Kalmar sirri dole ta ƙunshi aƙalla haruffa 8.",
            registering: "Ana ƙirƙirar asusunka...",
            logging: "Ana shiga...",
            success: "An ƙirƙiri asusu. Duba imel ɗinka domin tabbatarwa.",
            loginSuccess: "An shiga asusunka cikin nasara.",
            logoutSuccess: "Ka fita daga asusunka cikin nasara.",
            loginRequired: "Shigar da imel da kalmar sirri.",
            error: "An samu matsala. Sake gwadawa.",
            notLogged: "Da fatan ka shiga asusunka."
        }
    };

    const t = key => messages[language()][key] || messages.en[key];

    const show = (id, message) => {
        const element = document.getElementById(id);
        if (element) element.textContent = message;
    };

    // CUSTOMER REGISTRATION
    const registerForm = document.getElementById("registerForm");

    if (registerForm) {
        registerForm.addEventListener("submit", async event => {
            event.preventDefault();

            const fullName = document.getElementById("registerName").value.trim();
            const email = document.getElementById("registerEmail").value.trim();
            const phone = document.getElementById("registerPhone").value.trim();
            const password = document.getElementById("registerPassword").value;
            const confirmPassword = document.getElementById("registerConfirmPassword").value;
            const button = registerForm.querySelector('button[type="submit"]');

            if (!registerForm.reportValidity()) return;

            if (password.length < 8) {
                show("registerMessage", t("short"));
                return;
            }

            if (password !== confirmPassword) {
                show("registerMessage", t("mismatch"));
                return;
            }

            button.disabled = true;
            show("registerMessage", t("registering"));

            try {
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        emailRedirectTo: `${window.location.origin}/login.html`,
                        data: {
                            full_name: fullName,
                            phone: phone,
                            account_type: "customer"
                        }
                    }
                });

                if (error) throw error;

                if (data.session) {
                    window.location.href = "account.html";
                } else {
                    show("registerMessage", t("success"));
                    registerForm.reset();
                }

            } catch (error) {
                show("registerMessage", error.message || t("error"));
            } finally {
                button.disabled = false;
            }
        });
    }

    // CUSTOMER LOGIN
    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", async event => {
            event.preventDefault();

            const email = document.getElementById("loginEmail").value.trim();
            const password = document.getElementById("loginPassword").value;
            const button = loginForm.querySelector('button[type="submit"]');

            if (!loginForm.reportValidity()) return;

            button.disabled = true;
            show("loginMessage", t("logging"));

            try {
                const { data, error } = await supabase.auth.signInWithPassword({
                    email,
                    password
                });

                if (error) throw error;

                if (data.user) {
                    window.location.href = "account.html";
                }

            } catch (error) {
                show("loginMessage", error.message || t("error"));
            } finally {
                button.disabled = false;
            }
        });
    }

    // CUSTOMER ACCOUNT
    const accountPage = document.getElementById("accountCustomerEmail");

    if (accountPage) {
        try {
            const { data, error } = await supabase.auth.getSession();

            if (error) throw error;

            const user = data.session?.user;

            if (!user) {
                show("accountMessage", t("notLogged"));
                window.location.href = "login.html";
                return;
            }

            const fullName = user.user_metadata?.full_name || "Customer";
            const phone = user.user_metadata?.phone || "Not provided";

            show("accountCustomerEmail", user.email || "");
            show("accountCustomerName", fullName);
            show("accountEmail", user.email || "");
            show("accountPhone", phone);

        } catch (error) {
            show("accountMessage", error.message || t("error"));
        }
    }

    // CUSTOMER LOGOUT
    const logoutButton = document.getElementById("customerLogoutButton");

    if (logoutButton) {
        logoutButton.addEventListener("click", async () => {
            logoutButton.disabled = true;

            try {
                const { error } = await supabase.auth.signOut();
                if (error) throw error;

                window.location.href = "login.html";

            } catch (error) {
                show("accountMessage", error.message || t("error"));
                logoutButton.disabled = false;
            }
        });
    }

});
