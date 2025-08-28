// DOM Elements
const contactForm = document.getElementById('contact-form');
const formMessage = document.getElementById('contact-message');

// Handle contact form submission
if (contactForm) {
    contactForm.addEventListener('submit', e => {
        e.preventDefault();

        const name = document.getElementById('contact-name').value;
        const email = document.getElementById('contact-email').value;
        const subject = document.getElementById('contact-subject').value;
        const message = document.getElementById('contact-message').value;

        // Here you would integrate with EmailJS or your backend
        // For now, we'll just show a success message
        showFormMessage('Thank you for your message! We\'ll get back to you soon.', 'success');
        contactForm.reset();
    });
}

// Show form message
function showFormMessage(message, type) {
    if (!formMessage) return;

    formMessage.textContent = message;
    formMessage.className = `form-message ${type}`;

    // Clear message after 5 seconds
    setTimeout(() => {
        formMessage.textContent = '';
        formMessage.className = 'form-message';
    }, 5000);
}