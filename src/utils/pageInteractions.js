// React lifecycle adapter for the original form validation, conditional fields and carousel behavior.
const TEXT_SIZE_STORAGE_KEY = "uwcds-text-size-level";
const MIN_TEXT_SIZE_LEVEL = -2;
const MAX_TEXT_SIZE_LEVEL = 2;
const DEFAULT_TEXT_SIZE_SCALE = 1.1;

function initializeTextSizeControls() {
    const buttons = Array.from(document.querySelectorAll("[data-text-size]"));
    if (!buttons.length) return;

    const savedLevel = Number(window.localStorage.getItem(TEXT_SIZE_STORAGE_KEY));
    let level = Number.isInteger(savedLevel)
        ? Math.min(MAX_TEXT_SIZE_LEVEL, Math.max(MIN_TEXT_SIZE_LEVEL, savedLevel))
        : 0;
    const originalFontSizes = new Map();
    const hasVisibleText = (element) => {
        if (element.closest(".registration-accessibility")) return false;
        const hasText = Array.from(element.childNodes).some(
            (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim()
        );
        return hasText || element.matches("input, textarea, select");
    };

    const rememberTextElements = (root, accountForCurrentScale = true) => {
        const elements = [];
        if (root.nodeType === Node.ELEMENT_NODE) {
            if (hasVisibleText(root)) elements.push(root);
            root.querySelectorAll("*").forEach((element) => elements.push(element));
        }

        elements.forEach((element) => {
            if (hasVisibleText(element) && !originalFontSizes.has(element)) {
                const inheritedScale = accountForCurrentScale
                    ? DEFAULT_TEXT_SIZE_SCALE + level * 0.1
                    : 1;
                originalFontSizes.set(element, {
                    computed: Number.parseFloat(window.getComputedStyle(element).fontSize) / inheritedScale,
                });
            }
        });
    };

    const applyTextSize = (root = document.body) => {
        rememberTextElements(root);
        const scale = DEFAULT_TEXT_SIZE_SCALE + level * 0.1;
        originalFontSizes.forEach((original, element) => {
            element.style.setProperty("font-size", `${original.computed * scale}px`);
        });
    };

    rememberTextElements(document.body, false);
    const textSizeObserver = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            applyTextSize(mutation.target.nodeType === Node.ELEMENT_NODE
                ? mutation.target
                : mutation.target.parentElement || document.body);
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType === Node.ELEMENT_NODE) applyTextSize(node);
            });
        });
    });
    textSizeObserver.observe(document.body, { childList: true, characterData: true, subtree: true });

    buttons.forEach((button) => {
        button.addEventListener("click", () => {
            if (button.dataset.textSize === "increase") {
                level = Math.min(MAX_TEXT_SIZE_LEVEL, level + 1);
            } else if (button.dataset.textSize === "decrease") {
                level = Math.max(MIN_TEXT_SIZE_LEVEL, level - 1);
            } else {
                level = 0;
            }

            window.localStorage.setItem(TEXT_SIZE_STORAGE_KEY, String(level));
            applyTextSize();
        });
    });

    applyTextSize();
}

export function initializePageInteractions() {
const carousel = document.querySelector("[data-carousel]");

if (carousel) {
    const slides = Array.from(carousel.querySelectorAll("[data-slide]"));
    const dots = Array.from(carousel.querySelectorAll("[data-go-to]"));
    let activeSlide = 0;
    let autoplayTimer;
    const interval = Number(carousel.dataset.interval);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const showSlide = (index) => {
        if (!slides.length) return;
        activeSlide = (index + slides.length) % slides.length;
        slides.forEach((slide, slideIndex) => {
            const isActive = slideIndex === activeSlide;
            slide.classList.toggle("slide-active", isActive);
            slide.setAttribute("aria-hidden", String(!isActive));
        });
        dots.forEach((dot, dotIndex) => {
            const isActive = dotIndex === activeSlide;
            dot.classList.toggle("is-current", isActive);
            dot.setAttribute("aria-pressed", String(isActive));
        });
        slides[activeSlide].querySelectorAll("img[data-src]").forEach((image) => {
            image.src = image.dataset.src;
            image.removeAttribute("data-src");
        });
    };

    const resetAutoplay = () => {
        window.clearInterval(autoplayTimer);
        if (slides.length > 1 && interval > 0 && !reducedMotion) {
            autoplayTimer = window.setInterval(() => showSlide(activeSlide + 1), interval);
        }
    };

    carousel.querySelector("[data-previous]")?.addEventListener("click", () => {
        showSlide(activeSlide - 1);
        resetAutoplay();
    });
    carousel.querySelector("[data-next]")?.addEventListener("click", () => {
        showSlide(activeSlide + 1);
        resetAutoplay();
    });
    dots.forEach((dot) => dot.addEventListener("click", () => {
        showSlide(Number(dot.dataset.goTo));
        resetAutoplay();
    }));
    carousel.addEventListener("mouseenter", () => window.clearInterval(autoplayTimer));
    carousel.addEventListener("mouseleave", resetAutoplay);
    carousel.addEventListener("focusin", () => window.clearInterval(autoplayTimer));
    carousel.addEventListener("focusout", (event) => {
        if (!carousel.contains(event.relatedTarget)) resetAutoplay();
    });
    showSlide(0);
    resetAutoplay();
}

const homeUpdates = document.querySelector("[data-home-updates]");

if (homeUpdates) {
    const updatesToggle = homeUpdates.querySelector("[data-updates-toggle]");
    const updateList = homeUpdates.querySelector("[data-update-list]");
    const updatesTrack = homeUpdates.querySelector("[data-updates-track]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (updateList && updatesTrack && !reducedMotion) {
        const duplicateList = updateList.cloneNode(true);
        duplicateList.setAttribute("aria-hidden", "true");
        duplicateList.querySelectorAll("a").forEach((link) => link.setAttribute("tabindex", "-1"));
        updatesTrack.append(duplicateList);
        homeUpdates.classList.add("has-duplicate");
    }

    updatesToggle?.addEventListener("click", () => {
        const isPaused = homeUpdates.classList.toggle("is-paused");
        const label = isPaused ? "अपडेट्स स्क्रॉल फिर शुरू करें" : "अपडेट्स स्क्रॉल रोकें";
        updatesToggle.setAttribute("aria-pressed", String(isPaused));
        updatesToggle.setAttribute("aria-label", label);
        updatesToggle.title = label;
        updatesToggle.innerHTML = `<i class="fa-solid ${isPaused ? "fa-play" : "fa-pause"}" aria-hidden="true"></i>`;
    });
}

const adminSchemeCarousel = document.querySelector("[data-admin-scheme-carousel]");

if (adminSchemeCarousel) {
    const slides = Array.from(adminSchemeCarousel.querySelectorAll("[data-admin-scheme-slide]"));
    const indicators = Array.from(adminSchemeCarousel.querySelectorAll(".admin-login-scheme-indicators span"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let activeSlide = Math.max(0, slides.findIndex((slide) => slide.classList.contains("is-active")));

    const showSlide = (index) => {
        activeSlide = (index + slides.length) % slides.length;
        slides.forEach((slide, slideIndex) => {
            const isActive = slideIndex === activeSlide;
            slide.classList.toggle("is-active", isActive);
            slide.setAttribute("aria-hidden", String(!isActive));
        });
        indicators.forEach((indicator, indicatorIndex) => {
            indicator.classList.toggle("is-current", indicatorIndex === activeSlide);
        });
    };

    showSlide(activeSlide);
    if (slides.length > 1 && !reducedMotion) {
        window.setInterval(() => showSlide(activeSlide + 1), 1000);
    }
}

const form = document.querySelector("#application-form");

if (form && !form.hasAttribute("data-react-managed")) {
    const singlePage = form.hasAttribute("data-single-page");
    const steps = Array.from(form.querySelectorAll("[data-form-step]"));
    const indicators = Array.from(form.querySelectorAll("[data-step-indicator]"));
    const previousButton = form.querySelector("[data-previous-step]");
    const nextButton = form.querySelector("[data-next-step]");
    const submitButton = form.querySelector("[data-submit-application]");
    const stepCount = form.querySelector("[data-step-count]");
    const message = form.querySelector("[data-submission-message]");
    const fundsDetails = form.querySelector("[data-funds-details]");
    const pensionDetailsInput = form.elements.namedItem("pensionDetails");
    const applicationProjectCost = form.elements.namedItem("applicationProjectCost");
    const applicationSupportAmount = form.elements.namedItem("applicationSupportAmount");
    let currentStep = 0;

    const updateFormStep = (index) => {
        if (singlePage) {
            steps.forEach((step) => {
                step.hidden = false;
                step.classList.add("is-visible");
            });
            return;
        }
        currentStep = index;
        steps.forEach((step, stepIndex) => {
            const isCurrent = stepIndex === currentStep;
            step.hidden = !isCurrent;
            step.classList.toggle("is-visible", isCurrent);
        });
        indicators.forEach((indicator, stepIndex) => {
            indicator.classList.toggle("is-current", stepIndex === currentStep);
            indicator.classList.toggle("is-complete", stepIndex < currentStep);
            if (stepIndex === currentStep) {
                indicator.setAttribute("aria-current", "step");
            } else {
                indicator.removeAttribute("aria-current");
            }
        });
        previousButton && (previousButton.hidden = currentStep === 0);
        nextButton && (nextButton.hidden = currentStep === steps.length - 1);
        submitButton && (submitButton.hidden = currentStep !== steps.length - 1);
        if (stepCount) stepCount.textContent = `चरण ${currentStep + 1} / ${steps.length}`;
        if (message) message.hidden = true;
    };

    const processLinks = Array.from(document.querySelectorAll(".registration-process-top a"));
    const businessForm = document.querySelector("#business-details-form");
    const businessTab = document.querySelector("[data-process-business]");

    processLinks.forEach((link, linkIndex) => {
        link.addEventListener("click", (event) => {
            event.preventDefault();
            if (businessTab && link === businessTab) {
                form.style.display = "none";
                if (businessForm) businessForm.style.display = "";
                if (businessForm) businessForm.scrollIntoView({ behavior: "smooth", block: "start" });
                return;
            }
            form.style.display = "";
            if (businessForm) businessForm.style.display = "none";
            updateFormStep(linkIndex);
            form.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    });

    if (businessForm && businessTab) {
        businessForm.style.display = "none";
    }

    const validateStep = (stepIndex) => {
        const fields = Array.from(steps[stepIndex].querySelectorAll("input, select, textarea"));
        const invalidField = fields.find((field) => !field.checkValidity());
        if (invalidField) {
            invalidField.reportValidity();
            invalidField.focus();
            return false;
        }
        return true;
    };

    const updateApplicationCostValidity = () => {
        const cost = Number(applicationProjectCost.value);
        const support = Number(applicationSupportAmount.value);
        applicationSupportAmount.setCustomValidity(
            support > cost ? "सहयोग धनराशि की मांग कुल प्रस्तावित लागत से अधिक नहीं हो सकती।" : ""
        );
    };

    const updateConditionalFields = () => {
        const fundsReceived = form.querySelector('input[name="otherDepartmentFunds"]:checked')?.value === "हाँ";
        fundsDetails.hidden = !fundsReceived;
        ["otherDepartmentName", "otherDepartmentAmount"].forEach((name) => {
            form.elements.namedItem(name).required = fundsReceived;
        });

        const conditionalUploads = [
            { name: "pensionDetails", required: pensionDetailsInput.value.trim() !== "" },
            { name: "notarizedDeclaration", required: form.querySelector('input[name="notarizedDeclaration"]:checked')?.value === "हाँ" },
            { name: "noDoubleBenefitDeclaration", required: form.querySelector('input[name="noDoubleBenefitDeclaration"]:checked')?.value === "हाँ" }
        ];
        conditionalUploads.forEach(({ name, required }) => {
            const field = form.querySelector(`[data-conditional-upload="${name}"]`);
            const upload = field.querySelector('input[type="file"]');
            field.hidden = !required;
            upload.required = required;
            field.classList.toggle("conditional-upload-required", required);
        });
    };

    form.querySelectorAll("[data-file-name]").forEach((input) => {
        const note = input.closest(".upload-field").querySelector("[data-file-label]");
        input.addEventListener("change", () => {
            const file = input.files[0];
            input.setCustomValidity("");
            if (file && file.size > 5 * 1024 * 1024) {
                input.setCustomValidity("फाइल का आकार 5 MB से कम रखें।");
                note.textContent = "फाइल 5 MB से बड़ी है। छोटी फाइल चुनें।";
                note.classList.add("file-error");
                return;
            }
            note.classList.remove("file-error");
            note.textContent = file ? file.name : "PDF, JPG या PNG · अधिकतम 5 MB";
        });
    });

    form.addEventListener("change", (event) => {
        if (event.target.name === "otherDepartmentFunds" || event.target.name === "notarizedDeclaration" || event.target.name === "noDoubleBenefitDeclaration" || event.target.name === "pensionDetails") {
            updateConditionalFields();
        }
    });

    pensionDetailsInput.addEventListener("input", updateConditionalFields);
    [applicationProjectCost, applicationSupportAmount].forEach((input) => {
        input.addEventListener("input", updateApplicationCostValidity);
    });

    if (!singlePage && nextButton && previousButton) {
        nextButton.addEventListener("click", () => {
            if (currentStep === 1) {
                updateConditionalFields();
            }
            if (validateStep(currentStep)) {
                updateFormStep(currentStep + 1);
                form.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });

        previousButton.addEventListener("click", () => {
            updateFormStep(currentStep - 1);
            form.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        updateConditionalFields();
        updateApplicationCostValidity();
        const incompleteStep = steps.findIndex((step) =>
            Array.from(step.querySelectorAll("input, select, textarea")).some((field) => !field.checkValidity())
        );
        if (incompleteStep !== -1) {
            if (!singlePage) {
                updateFormStep(incompleteStep);
            }
            validateStep(incompleteStep);
            return;
        }
        message.innerHTML = `<strong>आपका आवेदन प्रारूप पूरा है।</strong><p>यह डेमो किसी सरकारी ऑनलाइन सबमिशन सेवा से जुड़ा नहीं है। आपका आवेदन या दस्तावेज कहीं भेजे नहीं गए हैं। आवेदन जमा करने के लिए संबंधित विभाग से संपर्क करें।</p><button class="print-button" type="button" data-print-application>इस पृष्ठ को प्रिंट करें</button>`;
        message.hidden = false;
        message.querySelector("[data-print-application]").addEventListener("click", () => window.print());
        message.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    form.addEventListener("reset", () => {
        window.setTimeout(() => {
            form.querySelectorAll("[data-file-name]").forEach((input) => {
                input.setCustomValidity("");
                const note = input.closest(".upload-field").querySelector("[data-file-label]");
                note.classList.remove("file-error");
                note.textContent = "PDF, JPG या PNG · अधिकतम 5 MB";
            });
            updateConditionalFields();
            updateApplicationCostValidity();
            message.hidden = true;
        }, 0);
    });

    updateConditionalFields();
    updateFormStep(0);
}

const registrationForm = document.querySelector("#registration-form");

if (registrationForm) {
    const message = registrationForm.querySelector("[data-registration-message]");

    registrationForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const invalidField = Array.from(registrationForm.elements).find(
            (field) => field.willValidate && !field.checkValidity()
        );
        if (invalidField) {
            invalidField.reportValidity();
            invalidField.focus();
            return;
        }

        message.textContent = "यह डेमो प्रारूप है। आपकी जानकारी जमा या कहीं भेजी नहीं गई है।";
        message.hidden = false;
    });

    registrationForm.addEventListener("reset", () => {
        message.hidden = true;
        message.textContent = "";
    });
}

const businessForm = document.querySelector("#business-details-form");

if (businessForm && !businessForm.hasAttribute("data-react-managed")) {
    const mainApplicantName = document.querySelector('#application-form [name="fullName"]');
    const businessApplicantName = businessForm.elements.namedItem("businessApplicantName");
    const rentDetails = businessForm.querySelector("[data-rent-details]");
    const bankLoanDetails = businessForm.querySelector("[data-bank-loan-details]");
    const projectCostInput = businessForm.elements.namedItem("projectCost");
    const supportAmountInput = businessForm.elements.namedItem("supportAmount");
    const contributionInput = businessForm.elements.namedItem("contribution");
    const contributionNote = businessForm.querySelector("[data-contribution-note]");
    const materialCostInputs = Array.from(businessForm.querySelectorAll("[data-material-cost]"));
    const materialTotal = businessForm.querySelector("[data-material-total]");
    const message = businessForm.querySelector("[data-business-submission-message]");

    const updateBusinessApplicantName = () => {
        businessApplicantName.value = mainApplicantName.value;
    };

    const updateMaterialTotal = () => {
        const total = materialCostInputs.reduce((sum, input) => sum + (Number(input.value) || 0), 0);
        materialTotal.textContent = total.toLocaleString("en-IN");
    };

    const updateConditionalFields = () => {
        const rentedWorkplace = businessForm.querySelector('input[name="workplaceType"]:checked')?.value === "किराये का";
        rentDetails.hidden = !rentedWorkplace;
        businessForm.elements.namedItem("annualRent").required = rentedWorkplace;

        const bankLoan = businessForm.querySelector('input[name="contributionSource"]:checked')?.value === "बैंक ऋण";
        bankLoanDetails.hidden = !bankLoan;
        businessForm.elements.namedItem("bankLoanDetails").required = bankLoan;
    };

    const updateProjectValidity = () => {
        const projectCost = Number(projectCostInput.value);
        const supportAmount = Number(supportAmountInput.value);
        const contribution = Number(contributionInput.value);
        const projectError = supportAmount > projectCost
            ? "मांगी गई सहायता परियोजना की कुल लागत से अधिक नहीं हो सकती।"
            : "";
        const contributionError = projectCost > 0 && contribution < projectCost * 0.25
            ? `लाभार्थी का अंशदान कम-से-कम ₹${Math.ceil(projectCost * 0.25).toLocaleString("en-IN")} होना चाहिए।`
            : "";

        supportAmountInput.setCustomValidity(projectError);
        contributionInput.setCustomValidity(contributionError);
        contributionNote.textContent = projectCost > 0
            ? `इस लागत के लिए 25% अंशदान कम-से-कम ₹${Math.ceil(projectCost * 0.25).toLocaleString("en-IN")} होना चाहिए।`
            : "परियोजना लागत का कम-से-कम 25% लाभार्थी का योगदान होना चाहिए।";
    };

    businessForm.addEventListener("change", (event) => {
        if (event.target.name === "workplaceType" || event.target.name === "contributionSource") {
            updateConditionalFields();
        }
    });
    mainApplicantName.addEventListener("input", updateBusinessApplicantName);
    materialCostInputs.forEach((input) => input.addEventListener("input", updateMaterialTotal));
    [projectCostInput, contributionInput, supportAmountInput].forEach((input) => {
        input.addEventListener("input", updateProjectValidity);
    });

    businessForm.addEventListener("submit", (event) => {
        event.preventDefault();
        updateConditionalFields();
        updateProjectValidity();
        if (!businessForm.checkValidity()) {
            businessForm.reportValidity();
            return;
        }
        message.innerHTML = "<strong>व्यवसाय विवरण प्रारूप पूरा है।</strong><p>यह डेमो किसी सरकारी ऑनलाइन सबमिशन सेवा से जुड़ा नहीं है। आपका विवरण कहीं भेजा नहीं गया है।</p>";
        message.hidden = false;
        message.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    businessForm.addEventListener("reset", () => {
        window.setTimeout(() => {
            updateBusinessApplicantName();
            updateMaterialTotal();
            updateConditionalFields();
            updateProjectValidity();
            message.hidden = true;
        }, 0);
    });

    updateBusinessApplicantName();
    updateMaterialTotal();
    updateConditionalFields();
    updateProjectValidity();
}

const loginForm = document.querySelector("#login-form");

if (loginForm) {
    const sendOtpBtn = loginForm.querySelector("#send-otp-btn");
    const loginSubmitBtn = loginForm.querySelector("#login-submit-btn");
    const message = loginForm.querySelector("[data-login-message]");
    let otpSent = false;
    let otpTimer = null;

    const showMessage = (html, isError = false) => {
        message.innerHTML = html;
        message.hidden = false;
        message.classList.toggle("error", isError);
        message.scrollIntoView({ behavior: "smooth", block: "center" });
    };

    const startOtpTimer = () => {
        let seconds = 300;
        sendOtpBtn.disabled = true;
        sendOtpBtn.innerHTML = `<i class="fa-solid fa-clock" aria-hidden="true"></i> ${seconds}s`;
        otpTimer = setInterval(() => {
            seconds--;
            if (seconds <= 0) {
                clearInterval(otpTimer);
                sendOtpBtn.disabled = false;
                sendOtpBtn.innerHTML = `<i class="fa-solid fa-paper-plane" aria-hidden="true"></i> OTP भेजें`;
            } else {
                sendOtpBtn.innerHTML = `<i class="fa-solid fa-clock" aria-hidden="true"></i> ${seconds}s`;
            }
        }, 1000);
    };

    const validateMobile = (mobile) => {
        return /^[6-9][0-9]{9}$/.test(mobile);
    };

    const validateOtp = (otp) => {
        return /^\d{6}$/.test(otp);
    };

    sendOtpBtn.addEventListener("click", () => {
        const mobile = loginForm.elements.namedItem("mobile").value.trim();
        if (!validateMobile(mobile)) {
            loginForm.elements.namedItem("mobile").reportValidity();
            loginForm.elements.namedItem("mobile").focus();
            return;
        }
        otpSent = true;
        startOtpTimer();
        showMessage(`<strong>OTP भेजा गया!</strong><p>मोबाइल नंबर <b>${mobile}</b> पर 6 अंकों का OTP भेजा गया है। कृपया OTP दर्ज करें।</p>`, false);
    });

    loginForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const mobile = loginForm.elements.namedItem("mobile").value.trim();
        const otp = loginForm.elements.namedItem("otp").value.trim();

        if (!validateMobile(mobile)) {
            loginForm.elements.namedItem("mobile").reportValidity();
            loginForm.elements.namedItem("mobile").focus();
            return;
        }
        if (!validateOtp(otp)) {
            loginForm.elements.namedItem("otp").reportValidity();
            loginForm.elements.namedItem("otp").focus();
            return;
        }

        loginSubmitBtn.disabled = true;
        loginSubmitBtn.innerHTML = `<span class="spinner-border spinner-border-sm" aria-hidden="true"></span> लॉगिन हो रहा है...`;

        setTimeout(() => {
            if (otp === "123456") {
                showMessage(`<strong>लॉगिन सफल!</strong><p>आपका स्वागत है। आवेदन फॉर्म पर पुनर्निर्देशित किया जा रहा है...</p>`, false);
                setTimeout(() => {
                    window.location.href = "/registration";
                }, 1500);
            } else {
                showMessage(`<strong>गलत OTP!</strong><p>दर्ज किया गया OTP सही नहीं है। कृपया सही OTP दर्ज करें।</p>`, true);
                loginSubmitBtn.disabled = false;
                loginSubmitBtn.innerHTML = `<i class="fa-solid fa-right-to-bracket" aria-hidden="true"></i> लॉगिन`;
            }
        }, 1000);
    });

    loginForm.addEventListener("reset", () => {
        if (otpTimer) {
            clearInterval(otpTimer);
            otpTimer = null;
        }
        sendOtpBtn.disabled = false;
        sendOtpBtn.innerHTML = `<i class="fa-solid fa-paper-plane" aria-hidden="true"></i> OTP भेजें`;
        message.hidden = true;
        message.classList.remove("error");
        otpSent = false;
    });
}

const heroCarousel = document.querySelector(".hero-photo-carousel");

if (heroCarousel) {
    const slides = Array.from(heroCarousel.querySelectorAll("[data-slide]"));
    const dots = Array.from(heroCarousel.querySelectorAll("[data-go-to]"));
    let activeSlide = 0;
    let timer;

    const showSlide = (index) => {
        activeSlide = (index + slides.length) % slides.length;
        slides.forEach((slide, slideIndex) => {
            const isActive = slideIndex === activeSlide;
            slide.classList.toggle("slide-active", isActive);
            slide.setAttribute("aria-hidden", String(!isActive));
        });
        dots.forEach((dot, dotIndex) => {
            const isActive = dotIndex === activeSlide;
            dot.classList.toggle("active", isActive);
            dot.setAttribute("aria-selected", String(isActive));
            dot.setAttribute("aria-pressed", String(isActive));
        });
    };

    const start = () => {
        clearInterval(timer);
        timer = setInterval(() => showSlide(activeSlide + 1), 2000);
    };
    const stop = () => clearInterval(timer);

    dots.forEach((dot) => dot.addEventListener("click", () => {
        stop();
        showSlide(Number(dot.dataset.goTo));
        start();
    }));

    heroCarousel.addEventListener("mouseenter", stop);
    heroCarousel.addEventListener("mouseleave", start);

    start();
}

initializeTextSizeControls();
}
