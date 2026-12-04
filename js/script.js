
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. FORM VALIDATION AND AJAX SUBMISSION
    // ==========================================

    const forms = document.querySelectorAll("[data-ajax-form]");

    forms.forEach((form) => {
        form.noValidate = true;

        const feedback = form.querySelector("[data-form-feedback]");
        const submitButton = form.querySelector('button[type="submit"]');

        function getFieldError(field) {
            if (field.validity.valueMissing) {
                return "This field is required.";
            }
            if (field.validity.rangeOverflow) {
                 return "Please enter a date no later than 31 December 9999.";
            }

            if (field.validity.typeMismatch && field.type === "email") {
                return "Please enter a valid email address.";
            }

            if (field.validity.tooShort) {
                return `Please enter at least ${field.minLength} characters.`;
            }

            if (field.validity.tooLong) {
                return `Please enter no more than ${field.maxLength} characters.`;
            }

            if (field.validity.patternMismatch && field.type === "tel") {
                return "Please enter a valid South African phone number.";
            }

            if (field.validity.patternMismatch) {
                return field.title || "Please enter a valid value.";
            }

            if (field.validity.badInput) {
                return "Please enter a valid value.";
            }

            return "";
        }

        function clearFieldError(field) {
            field.classList.remove("invalid");

            const existingError = field.parentElement.querySelector(".form-field-error");

            if (existingError) {
                existingError.remove();
            }
        }

        function showFieldError(field, message) {
            clearFieldError(field);

            field.classList.add("invalid");

            const error = document.createElement("p");
            error.className = "form-field-error";
            error.textContent = message;
            error.setAttribute("role", "alert");

            field.insertAdjacentElement("afterend", error);
        }

        function validateField(field) {
            clearFieldError(field);


            // Custom collection date validation.
            if (field.type === "date" && field.value !== "") {
                const today = new Date();

                const localToday = new Date(
                    today.getTime() - today.getTimezoneOffset() * 60000
                ).toISOString().split("T")[0];

                if (field.value < localToday) {
                    showFieldError(
                        field,
                        "Please select today or a future collection date."
                    );
                    return false;
                }
            }


            // Custom South African phone number validation.
            if (field.type === "tel" && field.value.trim() !== "") {
                const southAfricanPhone = /^(?:\+27|0)[1-9][0-9]{8}$/;

                if (!southAfricanPhone.test(field.value.trim())) {
                    showFieldError(
                        field,
                        "Enter a valid South African number, for example 0821234567 or +27821234567."
                    );
                    return false;
                }
            }

            if (!field.checkValidity()) {
                showFieldError(field, getFieldError(field));
                return false;
            }

            return true;
        }

        const fields = form.querySelectorAll(
            "input:not([type='hidden']):not([name='_gotcha']), textarea, select"
        );

        fields.forEach((field) => {
            field.addEventListener("blur", () => {
                validateField(field);
            });

            field.addEventListener("input", () => {
                if (field.classList.contains("invalid")) {
                    validateField(field);
                }
            });

            field.addEventListener("change", () => {
                if (field.classList.contains("invalid")) {
                    validateField(field);
                }
            });
        });

        form.addEventListener("reset", () => {
            fields.forEach(clearFieldError);

            if (feedback) {
                feedback.textContent = "";
                feedback.className = "form-feedback";
            }
        });

        form.addEventListener("submit", async (event) => {
            event.preventDefault();

            let formIsValid = true;

            fields.forEach((field) => {
                if (!validateField(field)) {
                    formIsValid = false;
                }
            });

            if (!formIsValid) {
                if (feedback) {
                    feedback.textContent =
                        "Please correct the highlighted fields before submitting.";
                    feedback.className = "form-feedback error";
                }

                const firstInvalidField = form.querySelector(".invalid");

                if (firstInvalidField) {
                    firstInvalidField.focus();
                }

                return;
            }

            const honeypot = form.querySelector("[name='_gotcha']");

            if (honeypot && honeypot.value.trim() !== "") {
                return;
            }

            if (feedback) {
                feedback.textContent = "Submitting your information. Please wait.";
                feedback.className = "form-feedback";
            }

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Submitting...";
            }

            try {
                const formData = new FormData(form);

                const response = await fetch(form.action, {
                    method: "POST",
                    body: formData,
                    headers: {
                        Accept: "application/json"
                    }
                });

                if (response.ok) {
                    if (feedback) {
                        feedback.textContent =
                            "Thank you! Your message has been submitted successfully.";
                        feedback.className = "form-feedback success";
                    }

                    form.reset();
                } else {
                    let errorMessage =
                        "Your message could not be submitted. Please try again.";

                    try {
                        const result = await response.json();

                        if (result.errors && result.errors.length > 0) {
                            errorMessage = result.errors
                                .map((error) => error.message)
                                .join(" ");
                        }
                    } catch (error) {
                        console.error("Could not read submission response:", error);
                    }

                    if (feedback) {
                        feedback.textContent = errorMessage;
                        feedback.className = "form-feedback error";
                    }
                }

            } catch (error) {
                console.error("Form submission error:", error);

                if (feedback) {
                    feedback.textContent =
                        "A connection error occurred. Please check your internet connection and try again.";
                    feedback.className = "form-feedback error";
                }

            } finally {
                if (submitButton) {
                    submitButton.disabled = false;

                    submitButton.textContent =
                        form.id === "inquiry-form"
                            ? "Submit Inquiry"
                            : "Send Message";
                }
            }
        });
    });


    // ==========================================
    // 2. DYNAMIC SERVICES, SEARCH, FILTER AND SORT
    // ==========================================

    const servicesContainer = document.getElementById("services-container");

    if (servicesContainer) {

        const services = [
            {
                title: "Local Deliveries",
                category: "local",
                description:
                    "Reliable local transportation and delivery solutions within Johannesburg and surrounding areas.",
                details:
                    "This service is designed for customers who require goods and parcels to be transported between local destinations."
            },
            {
                title: "Long-Distance Transportation",
                category: "long-distance",
                description:
                    "Transportation solutions for customers who need goods moved between different locations.",
                details:
                    "The proposed service focuses on dependable transportation planning and the movement of goods over longer distances."
            },
            {
                title: "Business Logistics Support",
                category: "business",
                description:
                    "Logistics support for businesses that require organised transportation and delivery services.",
                details:
                    "This service aims to assist businesses with transportation coordination and delivery requirements."
            },
            {
                title: "Parcel Collection and Delivery",
                category: "parcel",
                description:
                    "A convenient proposed service for collecting and delivering parcels to intended destinations.",
                details:
                    "Customers can enquire about parcel collection and delivery arrangements through the inquiry form."
            }
        ];

        const searchInput = document.getElementById("service-search");
        const filterSelect = document.getElementById("service-filter");
        const sortSelect = document.getElementById("service-sort");
        const resultsCount = document.getElementById("service-results-count");
        const noServicesMessage = document.getElementById("no-services-message");

        function displayServices() {
            let filteredServices = [...services];

            const searchTerm = searchInput
                ? searchInput.value.trim().toLowerCase()
                : "";

            const selectedCategory = filterSelect
                ? filterSelect.value
                : "all";

            if (searchTerm) {
                filteredServices = filteredServices.filter((service) => {
                    return (
                        service.title.toLowerCase().includes(searchTerm) ||
                        service.description.toLowerCase().includes(searchTerm) ||
                        service.details.toLowerCase().includes(searchTerm)
                    );
                });
            }

            if (selectedCategory !== "all") {
                filteredServices = filteredServices.filter((service) => {
                    return service.category === selectedCategory;
                });
            }

            const sortOrder = sortSelect ? sortSelect.value : "default";

            if (sortOrder === "ascending") {
                filteredServices.sort((a, b) =>
                    a.title.localeCompare(b.title)
                );
            } else if (sortOrder === "descending") {
                filteredServices.sort((a, b) =>
                    b.title.localeCompare(a.title)
                );
            }

            servicesContainer.innerHTML = "";

            filteredServices.forEach((service) => {
                const article = document.createElement("article");
                article.className = "service-card";

                const heading = document.createElement("h3");
                heading.textContent = service.title;

                const description = document.createElement("p");
                description.textContent = service.description;

                const accordion = document.createElement("details");
                accordion.className = "service-accordion";

                const summary = document.createElement("summary");
                summary.textContent = "More Information";

                const details = document.createElement("p");
                details.textContent = service.details;

                accordion.appendChild(summary);
                accordion.appendChild(details);

                const inquiryLink = document.createElement("a");
                inquiryLink.href = "inquiry.html";
                inquiryLink.className = "service-inquiry-link";
                inquiryLink.textContent = "Enquire About This Service";

                article.appendChild(heading);
                article.appendChild(description);
                article.appendChild(accordion);
                article.appendChild(inquiryLink);

                servicesContainer.appendChild(article);
            });

            if (resultsCount) {
                resultsCount.textContent =
                    `${filteredServices.length} service(s) found`;
            }

            if (noServicesMessage) {
                noServicesMessage.hidden = filteredServices.length !== 0;
            }
        }

        if (searchInput) {
            searchInput.addEventListener("input", displayServices);
        }

        if (filterSelect) {
            filterSelect.addEventListener("change", displayServices);
        }

        if (sortSelect) {
            sortSelect.addEventListener("change", displayServices);
        }

        displayServices();
    }


    // ==========================================
    // 3. IMAGE GALLERY LIGHTBOX
    // ==========================================

    const lightbox = document.getElementById("image-lightbox");
    const lightboxImage = document.getElementById("lightbox-image");
    const closeLightbox = document.getElementById("close-lightbox");

    if (lightbox && lightboxImage) {

        const galleryImages = document.querySelectorAll(".gallery-image");
        let previousFocus = null;

        function openLightbox(image) {
            previousFocus = document.activeElement;

            lightboxImage.src = image.src;
            lightboxImage.alt = image.alt;

            if (typeof lightbox.showModal === "function") {
                lightbox.showModal();
            } else {
                lightbox.setAttribute("open", "");
            }

            if (closeLightbox) {
                closeLightbox.focus();
            }
        }

        function closeLightboxDialog() {
            if (typeof lightbox.close === "function") {
                lightbox.close();
            } else {
                lightbox.removeAttribute("open");
            }

            lightboxImage.src = "";

            if (previousFocus) {
                previousFocus.focus();
            }
        }

        galleryImages.forEach((image) => {
            image.addEventListener("click", () => {
                openLightbox(image);
            });

            image.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openLightbox(image);
                }
            });
        });

        if (closeLightbox) {
            closeLightbox.addEventListener("click", closeLightboxDialog);
        }

        lightbox.addEventListener("click", (event) => {
            if (event.target === lightbox) {
                closeLightboxDialog();
            }
        });

        lightbox.addEventListener("close", () => {
            lightboxImage.src = "";

            if (previousFocus) {
                previousFocus.focus();
            }
        });
    }


    // ==========================================
    // 4. SEPARATE INTERACTIVE SERVICE AREA MAPS
    // ==========================================

    // Johannesburg CBD map
    const johannesburgMapElement =
        document.getElementById("johannesburg-map");

    if (johannesburgMapElement) {

        if (typeof L === "undefined") {
            console.error("Leaflet could not load for the Johannesburg map.");
        } else {
            const johannesburgMap = L.map("johannesburg-map", {
                scrollWheelZoom: false
            });

            L.tileLayer(
                "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
                {
                    maxZoom: 19,
                    attribution:
                        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                }
            ).addTo(johannesburgMap);

            const johannesburgMarker = L.marker([
                -26.2041,
                28.0473
            ]).addTo(johannesburgMap);

            johannesburgMarker.bindPopup(
                "<strong>Johannesburg CBD</strong><br>" +
                "Proposed service area for local deliveries, " +
                "parcel collection and business transportation."
            );

            johannesburgMap.setView(
                [-26.2041, 28.0473],
                14
            );

            johannesburgMap.scrollWheelZoom.enable();
        }
    }


    // Sandton map
    const sandtonMapElement =
        document.getElementById("sandton-map");

    if (sandtonMapElement) {

        if (typeof L === "undefined") {
            console.error("Leaflet could not load for the Sandton map.");
        } else {
            const sandtonMap = L.map("sandton-map", {
                scrollWheelZoom: false
            });

            L.tileLayer(
                "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
                {
                    maxZoom: 19,
                    attribution:
                        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                }
            ).addTo(sandtonMap);

            const sandtonMarker = L.marker([
                -26.1076,
                28.0567
            ]).addTo(sandtonMap);

            sandtonMarker.bindPopup(
                "<strong>Sandton, Johannesburg</strong><br>" +
                "Proposed service area supporting businesses, " +
                "retailers and customers requiring logistics services."
            );

            sandtonMap.setView(
                [-26.1076, 28.0567],
                14
            );

            sandtonMap.scrollWheelZoom.enable();
        }
    }

});
