
// JavaScript form validation for Ketetji Transport & Logistics

document.addEventListener("DOMContentLoaded", function () {
    const forms = document.querySelectorAll(".demo-form");

    forms.forEach(function (form) {
        form.addEventListener("submit", function (event) {
            event.preventDefault();

            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            const feedback = form.querySelector(".form-feedback");

            if (feedback) {
                feedback.textContent =
                    "Thank you! Your form has been completed successfully. This is a demonstration, so no information has been sent.";
            }

            form.reset();
        });
    });
});


// Interactive image gallery lightbox
document.addEventListener("DOMContentLoaded", function () {
    const galleryImages = document.querySelectorAll(".gallery-image");
    const lightbox = document.getElementById("image-lightbox");
    const lightboxImage = document.getElementById("lightbox-image");
    const closeButton = document.getElementById("close-lightbox");

    if (!lightbox || !lightboxImage || !closeButton) {
        return;
    }

    function openLightbox(image) {
        lightboxImage.src = image.src;
        lightboxImage.alt = image.alt;
        lightbox.showModal();
    }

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

    closeButton.addEventListener("click", function () {
        lightbox.close();
    });

    lightbox.addEventListener("click", function (event) {
        if (event.target === lightbox) {
            lightbox.close();
        }
    });
});

