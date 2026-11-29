// Mobile optimizations
function setViewportHeight() {
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
}

// Set viewport height on load and resize
setViewportHeight();
window.addEventListener('resize', setViewportHeight);
window.addEventListener('orientationchange', setViewportHeight);

// Background Music - Global variable
let backgroundMusic = null;
let musicStarted = false;

// Initialize background music
function initBackgroundMusic() {
    backgroundMusic = document.getElementById('background-music');
    if (backgroundMusic) {
        backgroundMusic.volume = 0.5;
        
        // Try autoplay (works on some browsers)
        backgroundMusic.play().catch(() => {
            console.log('Autoplay blocked - waiting for user interaction');
        });
    }
}

// Play music - call this directly from user touch/click
function playBackgroundMusic() {
    if (backgroundMusic && !musicStarted) {
        backgroundMusic.currentTime = 0;
        return backgroundMusic.play().then(() => {
            musicStarted = true;
            console.log('Music started successfully');
        }).catch(e => {
            console.log('Music play failed:', e);
        });
    }

    return Promise.resolve();
}

// Initialize music as soon as possible
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBackgroundMusic);
} else {
    initBackgroundMusic();
}

// Prevent zoom on double tap (mobile)
let lastTouchEnd = 0;
document.addEventListener('touchend', function(event) {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
        event.preventDefault();
    }
    lastTouchEnd = now;
}, false);

// Prevent pull-to-refresh on mobile
let touchStartY = 0;
document.addEventListener('touchstart', function(e) {
    touchStartY = e.touches[0].clientY;
}, { passive: true });

document.addEventListener('touchmove', function(e) {
    if (e.target.closest('.open-envelope-content .cards-container')) {
        return;
    }

    if (window.scrollY === 0 && e.touches[0].clientY > touchStartY) {
        e.preventDefault();
    }
}, { passive: false });

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Get elements
    const envelopeContainer = document.getElementById('envelope-container');
    const envelopeWrapper = document.getElementById('envelope-wrapper');
    const envelopeClosed = document.getElementById('envelope-closed');
    const envelopeOpened = document.getElementById('envelope-opened');
    const invitationContent = document.getElementById('invitation-content');
    const clickText = document.getElementById('click-text');
    
    const openEnvelopeCards = document.querySelectorAll('.open-envelope-content .card');
    
    // Modal elements
    const rsvpModal = document.getElementById('rsvp-modal');
    const locationModal = document.getElementById('location-modal');
    const detailsModal = document.getElementById('details-modal');
    const galleryModal = document.getElementById('gallery-modal');
    const registryModal = document.getElementById('registry-modal');
    const closeButtons = document.querySelectorAll('.close-btn');
    const backButtons = document.querySelectorAll('.modal-back-btn');
    
    // Get name and date elements
    const coupleNames = document.querySelector('.couple-names');
    const weddingDate = document.querySelector('.wedding-date');
    let cardRevealTimeoutId = null;

    function resetCardReveal() {
        openEnvelopeCards.forEach(card => {
            card.classList.remove('card-in-view');
            card.style.transitionDelay = '0ms';
        });
    }

    function revealCardsFromTop() {
        if (!openEnvelopeCards.length) {
            return;
        }

        openEnvelopeCards.forEach((card, index) => {
            card.style.transitionDelay = `${Math.min(index * 120, 600)}ms`;
        });

        requestAnimationFrame(() => {
            openEnvelopeCards.forEach(card => {
                card.classList.add('card-in-view');
            });
        });
    }
    
    const MUSIC_START_DELAY_MS = 1200;
    const CARD_REVEAL_AFTER_MUSIC_MS = 1800;

    // Envelope click/touch handler
    function openEnvelope() {
        // Play music shortly after opening interaction.
        setTimeout(() => {
            playBackgroundMusic();
        }, MUSIC_START_DELAY_MS);
        
        // Hide names, date, closed envelope and click text
        if (coupleNames) coupleNames.style.opacity = '0';
        if (weddingDate) weddingDate.style.opacity = '0';
        envelopeClosed.style.opacity = '0';
        clickText.style.opacity = '0';
        
        setTimeout(() => {
            // Hide names, date, and click text completely
            if (coupleNames) coupleNames.style.display = 'none';
            if (weddingDate) weddingDate.style.display = 'none';
            if (clickText) clickText.style.display = 'none';
            // Show open envelope
            envelopeClosed.style.display = 'none';
            envelopeOpened.classList.remove('hidden');
            resetCardReveal();
            
            // Handle video - play once and stop
            const inviteVideo = document.getElementById('invite-video');
            if (inviteVideo) {
                // Video plays once and stops (no loop)
                inviteVideo.play();
            }

            // Let the MP3 play a bit, then reveal cards from top.
            const revealDelay = Math.max(0, MUSIC_START_DELAY_MS + CARD_REVEAL_AFTER_MUSIC_MS - 300);
            cardRevealTimeoutId = setTimeout(() => {
                revealCardsFromTop();
            }, revealDelay);
        }, 300);
    }
    
    envelopeWrapper.addEventListener('click', openEnvelope);
    envelopeWrapper.addEventListener('touchend', function(e) {
        e.preventDefault();
        openEnvelope();
    });

    // Back to envelope button handler
    const backBtn = document.getElementById('back-btn');
    if (backBtn) {
        function goBackToEnvelope() {
            // Reset video
            const inviteVideo = document.getElementById('invite-video');
            if (inviteVideo) {
                inviteVideo.pause();
                inviteVideo.currentTime = 0;
            }
            
            // Reset ring animation
            const ringImage = document.querySelector('.ring-image');
            if (ringImage) {
                ringImage.style.animation = 'none';
                ringImage.style.opacity = '0';
            }
            
            // Reset back button animation
            if (backBtn) {
                backBtn.style.animation = 'none';
                backBtn.style.opacity = '0';
            }
            
            // Reset cards column animations
            const leftColumn = document.querySelector('.left-column');
            const rightColumn = document.querySelector('.right-column');
            if (leftColumn) {
                leftColumn.style.animation = 'none';
            }
            if (rightColumn) {
                rightColumn.style.animation = 'none';
            }

            if (cardRevealTimeoutId) {
                clearTimeout(cardRevealTimeoutId);
                cardRevealTimeoutId = null;
            }

            resetCardReveal();
            
            // Reset flower animation
            const flower = document.querySelector('.flower-above-card');
            if (flower) {
                flower.style.animation = 'none';
                flower.style.opacity = '0';
            }
            
            // Hide open envelope
            envelopeOpened.classList.add('hidden');
            
            // Show envelope elements again
            envelopeClosed.style.display = '';
            envelopeClosed.style.opacity = '1';
            envelopeClosed.style.transform = '';
            
            if (coupleNames) {
                coupleNames.style.display = '';
                coupleNames.style.opacity = '1';
            }
            if (weddingDate) {
                weddingDate.style.display = '';
                weddingDate.style.opacity = '1';
            }
            if (clickText) {
                clickText.style.display = '';
                clickText.style.opacity = '1';
            }
            
            // Reset body scroll
            document.body.style.overflow = '';
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.width = '';
        }
        
        backBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            goBackToEnvelope();
        });
        backBtn.addEventListener('touchend', function(e) {
            e.preventDefault();
            e.stopPropagation();
            goBackToEnvelope();
        });
    }

    // Add hover effect to envelope (desktop only)
    if (window.matchMedia('(hover: hover)').matches) {
        envelopeWrapper.addEventListener('mouseenter', function() {
            clickText.style.transform = 'scale(1.1)';
        });

        envelopeWrapper.addEventListener('mouseleave', function() {
            clickText.style.transform = 'scale(1)';
        });
    }

    // Card click/touch handlers
    let scrollPosition = 0;
    
    function openModal(modal) {
        if (!modal) {
            return;
        }
        scrollPosition = window.pageYOffset || document.documentElement.scrollTop;
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    document.querySelectorAll('.open-envelope-content .card-trigger').forEach(card => {
        card.addEventListener('click', function(e) {
            e.stopPropagation();
            openModal(document.getElementById(this.dataset.modal));
        });
    });
    
    function closeModal(modal) {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
        // Restore scroll position
        window.scrollTo(0, scrollPosition);
    }
    
    // Close modal handlers
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const modal = this.closest('.modal');
            closeModal(modal);
        });
        
        button.addEventListener('touchend', function(e) {
            e.preventDefault();
            const modal = this.closest('.modal');
            closeModal(modal);
        });
    });
    
    // Back button handlers
    backButtons.forEach(button => {
        button.addEventListener('click', function() {
            const modal = this.closest('.modal');
            closeModal(modal);
        });
        
        button.addEventListener('touchend', function(e) {
            e.preventDefault();
            const modal = this.closest('.modal');
            closeModal(modal);
        });
    });

    // Close modal when clicking/touching outside
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeModal(modal);
            }
        });
        
        modal.addEventListener('touchend', function(e) {
            if (e.target === modal) {
                e.preventDefault();
                closeModal(modal);
            }
        });
    });

    // RSVP Form submission
    const rsvpForm = document.getElementById('rsvp-form');
    const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwQWBrsabIW_fhBgqGWlI3Ky5-ub4a96n8B4ttIJol-nPjbGXNnqZ8w7Zze-CAnAyqtkA/exec';
    
    if (rsvpForm) {
        rsvpForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const name = this.querySelector('input[type="text"]').value;
            const phoneInput = this.querySelector('input[type="tel"]');
            const notesInput = this.querySelector('textarea');
            const phone = phoneInput ? phoneInput.value : '';
            const attending = this.querySelector('select').value;
            const notes = notesInput ? notesInput.value : '';
            
            // Show loading state
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Submitting...';
            submitBtn.disabled = true;
            
            // Send data to Google Sheets
            fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: name,
                    phone: phone,
                    attending: attending,
                    notes: notes
                })
            })
            .then(() => {
                alert(`Thank you, ${name}! Your RSVP has been received.`);
                // Reset form
                rsvpForm.reset();
                if (rsvpModal) {
                    closeModal(rsvpModal);
                }
            })
            .catch((error) => {
                console.error('Error:', error);
                alert('There was an error submitting your RSVP. Please try again.');
            })
            .finally(() => {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            });
        });
    }

    // Update location map and directions link
    // You can customize these values
    const venueAddress = encodeURIComponent('Vinrich Lake Resort Riverbank Piliyandala');
    const mapIframe = document.getElementById('venue-map');
    const directionsLink = document.getElementById('directions-link');
    
    if (mapIframe) {
        // Google Maps embed URL - replace with your actual venue coordinates
        // Format: https://www.google.com/maps/embed/v1/place?key=YOUR_API_KEY&q=ADDRESS
        // For now, using a placeholder - you'll need to add your Google Maps API key
        mapIframe.src = `https://www.google.com/maps/embed/v1/place?q=${venueAddress}`;
    }
    
    if (directionsLink) {
        directionsLink.href = `https://www.google.com/maps/dir/?api=1&destination=${venueAddress}`;
    }

    // Add smooth scroll behavior
    document.documentElement.style.scrollBehavior = 'smooth';

    // Add keyboard support for closing modals
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal:not(.hidden)').forEach(closeModal);
        }
    });
    
    // Prevent iOS bounce scroll
    document.body.addEventListener('touchmove', function(e) {
        if (e.target.closest('.modal-content') || e.target.closest('.invitation-content')) {
            return;
        }
    }, { passive: false });
});

