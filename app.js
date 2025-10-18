// Unique Collection - Single Page Application with Page Navigation

class UniqueCollectionApp {
    constructor() {
        this.currentPage = 'home';
        this.pages = ['home', 'purses', 'bangles', 'dupatta', 'hair-accessories', 'marriage-items'];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.handleInitialLoad();
        this.addLoadingAnimations();
        console.log('🌸 Unique Collection - Your Perfect Accessory Destination');
        console.log('✨ Website successfully loaded with navigation functionality');
    }

    setupEventListeners() {
        // Navigation links in header
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetPage = link.getAttribute('data-page');
                this.navigateToPage(targetPage);
            });
        });

        // Category cards on homepage
        const categoryCards = document.querySelectorAll('.category-card');
        categoryCards.forEach(card => {
            card.addEventListener('click', (e) => {
                e.preventDefault();
                const targetPage = card.getAttribute('data-page');
                this.navigateToPage(targetPage);
            });

            // Add keyboard support
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    const targetPage = card.getAttribute('data-page');
                    this.navigateToPage(targetPage);
                }
            });

            // Make cards focusable
            card.setAttribute('tabindex', '0');
            card.setAttribute('role', 'button');
            card.setAttribute('aria-label', `View ${card.querySelector('h3').textContent} collection`);
        });

        // Back buttons on category pages
        const backButtons = document.querySelectorAll('.back-btn');
        backButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const targetPage = button.getAttribute('data-page');
                this.navigateToPage(targetPage);
            });
        });

        // Hero CTA button
        const heroCTA = document.querySelector('.hero-cta');
        if (heroCTA) {
            heroCTA.addEventListener('click', (e) => {
                e.preventDefault();
                const targetPage = heroCTA.getAttribute('data-page');
                this.navigateToPage(targetPage);
            });
        }

        // Handle browser back/forward buttons
        window.addEventListener('popstate', (e) => {
            const page = e.state?.page || this.getPageFromHash();
            this.navigateToPage(page, false);
        });

        // Handle direct hash navigation
        window.addEventListener('hashchange', () => {
            const page = this.getPageFromHash();
            if (page && page !== this.currentPage) {
                this.navigateToPage(page, false);
            }
        });

        // Add smooth scroll behavior for any anchor links
        document.addEventListener('click', (e) => {
            if (e.target.matches('a[href^="#"]')) {
                e.preventDefault();
                const targetId = e.target.getAttribute('href').substring(1);
                const targetElement = document.getElementById(targetId);
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    }

    navigateToPage(targetPage, updateHistory = true) {
        if (!this.pages.includes(targetPage)) {
            console.warn(`Page "${targetPage}" not found`);
            return;
        }

        // Hide current page
        const currentPageElement = document.getElementById(this.currentPage);
        if (currentPageElement) {
            currentPageElement.classList.remove('active');
        }

        // Show target page
        const targetPageElement = document.getElementById(targetPage);
        if (targetPageElement) {
            targetPageElement.classList.add('active');
        }

        // Update navigation active state
        this.updateNavigationState(targetPage);

        // Update current page
        this.currentPage = targetPage;

        // Update URL and browser history
        if (updateHistory) {
            const url = targetPage === 'home' ? '#' : `#${targetPage}`;
            history.pushState({ page: targetPage }, '', url);
        }

        // Scroll to top of new page
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });

        // Update page title
        this.updatePageTitle(targetPage);

        // Add page transition animation
        this.animatePageTransition(targetPageElement);

        // Log navigation for debugging
        console.log(`📍 Navigated to: ${targetPage}`);
    }

    updateNavigationState(activePage) {
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            const linkPage = link.getAttribute('data-page');
            if (linkPage === activePage) {
                link.classList.add('active');
                link.setAttribute('aria-current', 'page');
            } else {
                link.classList.remove('active');
                link.removeAttribute('aria-current');
            }
        });
    }

    updatePageTitle(page) {
        const pageTitles = {
            'home': 'Unique Collection - Your Perfect Accessory Destination',
            'purses': 'Purses Collection - Unique Collection',
            'bangles': 'Bangles Collection - Unique Collection',
            'dupatta': 'Dupatta Collection - Unique Collection',
            'hair-accessories': 'Hair Accessories - Unique Collection',
            'marriage-items': 'Marriage Items - Unique Collection'
        };

        document.title = pageTitles[page] || 'Unique Collection';
    }

    getPageFromHash() {
        const hash = window.location.hash.substring(1);
        return hash || 'home';
    }

    handleInitialLoad() {
        // Check if there's a hash in the URL on page load
        const initialPage = this.getPageFromHash();
        if (initialPage && initialPage !== 'home') {
            this.navigateToPage(initialPage, false);
        } else {
            this.updateNavigationState('home');
            this.updatePageTitle('home');
        }
    }

    animatePageTransition(pageElement) {
        if (!pageElement) return;

        // Add a subtle fade-in animation
        pageElement.style.opacity = '0';
        pageElement.style.transform = 'translateY(20px)';
        
        // Force reflow
        pageElement.offsetHeight;
        
        // Animate to visible state
        pageElement.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        pageElement.style.opacity = '1';
        pageElement.style.transform = 'translateY(0)';
        
        // Clean up styles after animation
        setTimeout(() => {
            pageElement.style.transition = '';
            pageElement.style.transform = '';
        }, 300);
    }

    addLoadingAnimations() {
        // Add staggered animation to category cards
        const categoryCards = document.querySelectorAll('.category-card');
        categoryCards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            
            setTimeout(() => {
                card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, 100 * index);
        });

        // Add animation to product cards when page becomes visible
        this.observeProductCards();
    }

    observeProductCards() {
        // Use Intersection Observer for product cards animation
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        // Observe all product cards
        const productCards = document.querySelectorAll('.product-card');
        productCards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            card.style.transition = `opacity 0.5s ease ${index * 0.1}s, transform 0.5s ease ${index * 0.1}s`;
            observer.observe(card);
        });
    }

    // Utility method to add enhanced interactions
    addEnhancedInteractions() {
        // Add hover sound effects (optional, can be enabled)
        const interactiveElements = document.querySelectorAll('.category-card, .product-card, .btn, .nav-link');
        
        interactiveElements.forEach(element => {
            element.addEventListener('mouseenter', () => {
                // Add subtle scale effect
                if (!element.style.transform.includes('scale')) {
                    element.style.transform += ' scale(1.02)';
                }
            });

            element.addEventListener('mouseleave', () => {
                // Reset scale effect
                element.style.transform = element.style.transform.replace(' scale(1.02)', '');
            });
        });
    }

    // Method to simulate shopping cart functionality (for future enhancement)
    initShoppingFeatures() {
        // This could be expanded to add items to cart, wishlist, etc.
        const productCards = document.querySelectorAll('.product-card');
        
        productCards.forEach(card => {
            // Add quick view functionality
            card.addEventListener('dblclick', () => {
                const productName = card.querySelector('.product-name')?.textContent;
                const productPrice = card.querySelector('.product-price')?.textContent;
                
                if (productName && productPrice) {
                    this.showProductQuickView(productName, productPrice);
                }
            });
        });
    }

    showProductQuickView(name, price) {
        // Simple alert for now - could be enhanced with a modal
        alert(`Quick View:\n\nProduct: ${name}\nPrice: ${price}\n\n✨ Contact us for more details!\nPhone: +91 98765 43210`);
    }

    // Method to handle contact interactions
    initContactFeatures() {
        const socialLinks = document.querySelectorAll('.social-link');
        
        socialLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                // Add tracking or analytics here if needed
                console.log(`🔗 Social link clicked: ${link.textContent.trim()}`);
            });
        });
    }

    // Accessibility enhancements
    enhanceAccessibility() {
        // Add skip navigation
        const skipLink = document.createElement('a');
        skipLink.href = '#main-content';
        skipLink.textContent = 'Skip to main content';
        skipLink.className = 'sr-only';
        skipLink.style.cssText = `
            position: absolute;
            top: -40px;
            left: 6px;
            background: var(--color-pink-500);
            color: white;
            padding: 8px;
            text-decoration: none;
            border-radius: 4px;
            z-index: 1000;
            transition: top 0.3s;
        `;
        
        skipLink.addEventListener('focus', () => {
            skipLink.style.top = '6px';
        });
        
        skipLink.addEventListener('blur', () => {
            skipLink.style.top = '-40px';
        });
        
        document.body.insertBefore(skipLink, document.body.firstChild);

        // Add main content ID
        const main = document.querySelector('.main');
        if (main) {
            main.id = 'main-content';
        }

        // Enhance keyboard navigation
        document.addEventListener('keydown', (e) => {
            // Quick navigation shortcuts
            if (e.altKey) {
                switch(e.key) {
                    case 'h':
                        e.preventDefault();
                        this.navigateToPage('home');
                        break;
                    case 'p':
                        e.preventDefault();
                        this.navigateToPage('purses');
                        break;
                    case 'b':
                        e.preventDefault();
                        this.navigateToPage('bangles');
                        break;
                    case 'd':
                        e.preventDefault();
                        this.navigateToPage('dupatta');
                        break;
                }
            }
        });
    }

    // Initialize all features
    initAllFeatures() {
        this.addEnhancedInteractions();
        this.initShoppingFeatures();
        this.initContactFeatures();
        this.enhanceAccessibility();
        
        console.log('🎉 All features initialized successfully!');
        console.log('💡 Tip: Use Alt+H for Home, Alt+P for Purses, Alt+B for Bangles, Alt+D for Dupatta');
    }
}

// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const app = new UniqueCollectionApp();
    
    // Initialize additional features after a short delay
    setTimeout(() => {
        app.initAllFeatures();
    }, 1000);
});

// Add some utility functions for enhanced user experience
function createRippleEffect(element, event) {
    const ripple = document.createElement('span');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        background: rgba(244, 114, 182, 0.3);
        border-radius: 50%;
        pointer-events: none;
        transform: scale(0);
        animation: ripple 0.6s linear;
    `;
    
    element.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// Add ripple effect to buttons
document.addEventListener('click', (e) => {
    if (e.target.matches('.btn, .category-card, .product-card')) {
        e.target.style.position = 'relative';
        e.target.style.overflow = 'hidden';
        createRippleEffect(e.target, e);
    }
});

// Add CSS for ripple animation
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
    @keyframes ripple {
        to {
            transform: scale(2);
            opacity: 0;
        }
    }
`;
document.head.appendChild(rippleStyle);

// Console information for developers
console.log(`
🌸 Unique Collection - E-commerce Website
========================================

📱 Features:
• Single Page Application with smooth navigation
• Responsive design for all devices
• Category browsing with beautiful product galleries
• Contact information and social media integration
• Accessibility enhancements with keyboard shortcuts
• Smooth animations and transitions

🛍️ Product Categories:
• Purses - Stylish handbags, clutches, and shoulder bags
• Bangles - Traditional and modern bangles in various designs
• Dupatta - Beautiful scarves and dupatta in various fabrics
• Hair Accessories - Elegant clips, bands, and traditional jewelry
• Marriage Items - Complete bridal jewelry and wedding accessories

📍 Contact Information:
• Address: Shop No. 45, Fashion Street, Mumbai
• Phone: +91 98765 43210
• Instagram: @uniquecollection_shop
• Facebook: Unique Collection Shop

⌨️ Keyboard Shortcuts:
• Alt+H - Navigate to Home
• Alt+P - Navigate to Purses
• Alt+B - Navigate to Bangles  
• Alt+D - Navigate to Dupatta

💡 Double-click any product for quick view!
`);

// Export the app class for potential future enhancements
window.UniqueCollectionApp = UniqueCollectionApp;