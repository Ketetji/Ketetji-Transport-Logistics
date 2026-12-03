
/* =========================================
   KETETJI TRANSPORT & LOGISTICS
   JavaScript Functionality
   ========================================= */

document.addEventListener("DOMContentLoaded", function () {

    /* =====================================
       1. Demonstration Form Validation
       ===================================== */

    const forms = document.querySelectorAll(".demo-form");

    forms.forEach(function (form) {

        form.addEventListener("submit", function (event) {

            // Prevent the form from sending information to a server
            event.preventDefault();

            // Check that all required fields are valid
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            // Display a confirmation message
            const feedback = form.querySelector(".form-feedback");

            if (feedback) {
                feedback.textContent =
                    "Thank you! Your form has been completed successfully. This is a demonstration, so no information has been sent.";
            }

            // Clear the completed form
            form.reset();

        });

    });


    /* =====================================
       2. Interactive Image Gallery Lightbox
       ===================================== */

    const galleryImages = document.querySelectorAll(".gallery-image");
    const lightbox = document.getElementById("image-lightbox");
    const lightboxImage = document.getElementById("lightbox-image");
    const closeButton = document.getElementById("close-lightbox");

    // Only initialise the gallery if the required elements exist
    if (lightbox && lightboxImage && closeButton) {

        let previouslyFocusedImage = null;

        // Open the enlarged image
        function openLightbox(image) {

            previouslyFocusedImage = image;

            // Use the responsive image currently selected by the browser
            lightboxImage.src = image.currentSrc || image.src;
            lightboxImage.alt = image.alt;

            lightbox.showModal();

            closeButton.focus();
        }

        // Add click and keyboard interaction to gallery images
        galleryImages.forEach(function (image) {

            image.addEventListener("click", function () {
                openLightbox(image);
            });

            image.addEventListener("keydown", function (event) {

                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openLightbox(image);
                }

            });

        });

        // Close the lightbox using the close button
        closeButton.addEventListener("click", function () {
            lightbox.close();
        });

        // Close the lightbox when clicking outside the image
        lightbox.addEventListener("click", function (event) {

            if (event.target === lightbox) {
                lightbox.close();
            }

        });

        // Restore keyboard focus to the image that was opened
        lightbox.addEventListener("close", function () {

            if (previouslyFocusedImage) {
                previouslyFocusedImage.focus();
                previouslyFocusedImage = null;
            }

        });

    }

});


