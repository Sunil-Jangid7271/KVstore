/*
======================================================================
   KV STORE - MAIN INTERACTIVE LOGIC
======================================================================
*/

document.addEventListener('DOMContentLoaded', () => {
    initHeaderScroll();
    initMobileMenu();
    initAnnouncementRotator();
    initHeroSlider();
    initCountdownTimer();
    initCartSystem();
    initFAQAccordion();
    initNewsletter();
    initMockActions();
});

/* --- Header Scroll Effect --- */
function initHeaderScroll() {
    const header = document.getElementById('mainHeader');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

/* --- Mobile Menu Toggle --- */
function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            
            // Toggle menu icon state (hamburger vs close)
            const isActive = navMenu.classList.contains('active');
            menuToggle.innerHTML = isActive 
                ? `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`
                : `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>`;
        });

        // Close menu when clicking a link
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                menuToggle.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>`;
            });
        });
    }
}

/* --- Announcement Bar Rotator --- */
function initAnnouncementRotator() {
    const textEl = document.getElementById('announcementText');
    if (!textEl) return;

    const announcements = [
        "Free Shipping on orders over ₹499 | Easy 30-Day Returns",
        "Use code FIRST10 for 10% off your first purchase!",
        "Handcrafted premium materials & lifetime material warranty"
    ];
    let currentIndex = 0;

    setInterval(() => {
        // Smooth fade out
        textEl.style.opacity = 0;
        textEl.style.transform = 'translateY(-10px)';

        setTimeout(() => {
            currentIndex = (currentIndex + 1) % announcements.length;
            textEl.textContent = announcements[currentIndex];
            // Smooth fade in
            textEl.style.opacity = 1;
            textEl.style.transform = 'translateY(0)';
        }, 300); // matches fade out time
    }, 6000);
}

/* --- Deals of the Day Countdown Timer --- */
function initCountdownTimer() {
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');

    // Set countdown timer for 8 hours, 45 minutes, 30 seconds from page load (and persist/loop it for demo)
    let totalSeconds = (8 * 3600) + (45 * 60) + 30;

    function updateTimer() {
        if (totalSeconds <= 0) {
            // Reset timer back to 24 hours if it reaches 0 for demo purposes
            totalSeconds = 24 * 3600;
        }

        const hrs = Math.floor(totalSeconds / 3600);
        const mins = Math.floor((totalSeconds % 3600) / 60);
        const secs = totalSeconds % 60;

        if (hoursEl) hoursEl.textContent = String(hrs).padStart(2, '0');
        if (minutesEl) minutesEl.textContent = String(mins).padStart(2, '0');
        if (secondsEl) secondsEl.textContent = String(secs).padStart(2, '0');

        totalSeconds--;
    }

    // Run immediately and then every second
    updateTimer();
    setInterval(updateTimer, 1000);
}

/* --- FAQ Accordion --- */
function initFAQAccordion() {
    const faqHeaders = document.querySelectorAll('.faq-header');
    
    faqHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const item = header.parentElement;
            const isActive = item.classList.contains('active');
            
            // Close all other open FAQ items first
            document.querySelectorAll('.faq-item').forEach(otherItem => {
                otherItem.classList.remove('active');
                const icon = otherItem.querySelector('.faq-icon');
                if (icon) icon.textContent = '+';
            });
            
            // Toggle the clicked FAQ item
            if (!isActive) {
                item.classList.add('active');
                const icon = item.querySelector('.faq-icon');
                if (icon) icon.textContent = '×'; // Close mark
            }
        });
    });
}

/* --- Cart & Toast Notification System --- */
/* --- Cart Drawer, Cross-Selling, & checkout Flow System --- */
let cart = [];
let currentStep = 1;

function initCartSystem() {
    const cartCountEl = document.getElementById('cartCount');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartDrawer = document.getElementById('cartDrawer');
    const cartCloseBtn = document.getElementById('cartCloseBtn');
    const cartBtn = document.getElementById('cartBtn');
    
    // Step Pane Elements
    const toAddressBtn = document.getElementById('toAddressBtn');
    const addressForm = document.getElementById('addressForm');
    const placeOrderBtn = document.getElementById('placeOrderBtn');
    const continueShoppingBtn = document.getElementById('continueShoppingBtn');
    
    // Back triggers
    const backToCartBtn = document.getElementById('backToCartBtn');
    const backToAddressBtn = document.getElementById('backToAddressBtn');

    // Open/Close Actions
    function toggleDrawer(isOpen) {
        if (isOpen) {
            cartDrawer.classList.add('active');
            cartOverlay.classList.add('active');
            goToStep(1); // reset to step 1
            renderCart();
        } else {
            cartDrawer.classList.remove('active');
            cartOverlay.classList.remove('active');
        }
    }

    if (cartBtn) cartBtn.addEventListener('click', () => toggleDrawer(true));
    if (cartCloseBtn) cartCloseBtn.addEventListener('click', () => toggleDrawer(false));
    if (cartOverlay) cartOverlay.addEventListener('click', () => toggleDrawer(false));
    if (continueShoppingBtn) continueShoppingBtn.addEventListener('click', () => toggleDrawer(false));

    // Handle checkout steps
    function goToStep(stepNum) {
        currentStep = stepNum;
        
        // Update Indicator Steps
        for (let i = 1; i <= 4; i++) {
            const indicator = document.getElementById(`stepIndicator-${i}`);
            const pane = document.getElementById(`stepPane-${i}`);
            if (indicator) {
                if (i <= stepNum) {
                    indicator.classList.add('active');
                } else {
                    indicator.classList.remove('active');
                }
            }
            if (pane) {
                if (i === stepNum) {
                    pane.classList.add('active');
                } else {
                    pane.classList.remove('active');
                }
            }
        }
    }

    if (toAddressBtn) {
        toAddressBtn.addEventListener('click', () => {
            if (cart.length > 0) goToStep(2);
        });
    }

    if (addressForm) {
        addressForm.addEventListener('submit', (e) => {
            e.preventDefault();
            goToStep(3);
            updateOrderSummary();
        });
    }

    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', () => {
            // Generate a random order ID
            const orderId = '#KV-' + Math.floor(Math.random() * 90000 + 10000);
            const successOrderIdEl = document.getElementById('successOrderId');
            if (successOrderIdEl) successOrderIdEl.textContent = orderId;
            
            goToStep(4);
            
            // Clear cart
            cart = [];
            updateCartBadge();
            showToast('Order placed successfully!', 'success');
        });
    }

    // Back Buttons
    if (backToCartBtn) backToCartBtn.addEventListener('click', () => goToStep(1));
    if (backToAddressBtn) backToAddressBtn.addEventListener('click', () => goToStep(2));

    // Payment Option selection highlights
    const payCards = document.querySelectorAll('.payment-option-card');
    payCards.forEach(card => {
        card.addEventListener('click', () => {
            payCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            const radio = card.querySelector('input[type="radio"]');
            if (radio) radio.checked = true;
        });
    });

    // Add To Cart Event Triggers
    const buyButtons = document.querySelectorAll('.deal-buy-btn');
    const quickAddButtons = document.querySelectorAll('.product-quick-add');

    function handleAddToCart(name, price, img) {
        const existing = cart.find(item => item.id === name);
        if (existing) {
            existing.quantity++;
        } else {
            cart.push({ id: name, name: name, price: price, img: img, quantity: 1 });
        }
        updateCartBadge();
        toggleDrawer(true);
        showToast(`${name} added to cart!`, 'success');
    }

    buyButtons.forEach(button => {
        button.addEventListener('click', () => {
            const parent = button.closest('.deal-card');
            const name = button.getAttribute('data-product');
            const img = parent.querySelector('img').getAttribute('src');
            const priceText = parent.querySelector('.deal-price-current').textContent;
            const price = parseInt(priceText.replace(/[^0-9]/g, ''), 10);
            handleAddToCart(name, price, img);
        });
    });

    quickAddButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            const parent = button.closest('.product-card');
            const name = button.getAttribute('data-product');
            const img = parent.querySelector('img').getAttribute('src');
            const priceText = parent.querySelector('.product-price').textContent;
            const price = parseInt(priceText.replace(/[^0-9]/g, ''), 10);
            handleAddToCart(name, price, img);
        });
    });

    window.addCrossSellToCart = function(name, price) {
        // Resolve dummy image path
        let img = 'assets/deal-backpack.png';
        if (name.includes('Socks')) img = 'assets/deal-shoes.png';
        if (name.includes('Case')) img = 'assets/deal-smartwatch.png';
        if (name.includes('Wrist')) img = 'assets/best-keyboard.png';
        
        handleAddToCart(name, price, img);
        showToast(`Added ${name} to your order!`, 'success');
    };

    function updateCartBadge() {
        const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartCountEl) {
            cartCountEl.textContent = totalQty;
            cartCountEl.style.transform = 'scale(1.4)';
            setTimeout(() => {
                cartCountEl.style.transform = 'scale(1)';
            }, 200);
        }
    }

    function updateOrderSummary() {
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const subtotalEl = document.getElementById('summaryItemsTotal');
        const grandTotalEl = document.getElementById('summaryGrandTotal');
        
        if (subtotalEl) subtotalEl.textContent = `₹${subtotal.toLocaleString('en-IN')}`;
        if (grandTotalEl) grandTotalEl.textContent = `₹${subtotal.toLocaleString('en-IN')}`;
    }

    window.changeQty = function(id, delta) {
        const item = cart.find(item => item.id === id);
        if (item) {
            item.quantity += delta;
            if (item.quantity <= 0) {
                cart = cart.filter(c => c.id !== id);
            }
            updateCartBadge();
            renderCart();
        }
    };

    window.removeCartItem = function(id) {
        cart = cart.filter(c => c.id !== id);
        updateCartBadge();
        renderCart();
    };

    // Render step 1 cart state
    function renderCart() {
        const container = document.getElementById('cartItemsContainer');
        const subtotalEl = document.getElementById('cartSubtotalValue');
        const crossSellContainer = document.getElementById('crossSellContainer');
        const crossSellList = document.getElementById('crossSellList');
        
        if (!container) return;

        if (cart.length === 0) {
            container.innerHTML = `<p class="cart-empty-message">Your cart is empty.</p>`;
            if (subtotalEl) subtotalEl.textContent = '₹0';
            if (toAddressBtn) toAddressBtn.style.display = 'none';
            if (crossSellContainer) crossSellContainer.style.display = 'none';
            return;
        }

        if (toAddressBtn) toAddressBtn.style.display = 'block';

        let html = '';
        cart.forEach(item => {
            html += `
                <div class="cart-item">
                    <div class="cart-item-img-wrapper">
                        <img src="${item.img}" alt="${item.name}" class="cart-item-img">
                    </div>
                    <div class="cart-item-info">
                        <h4 class="cart-item-title">${item.name}</h4>
                        <span class="cart-item-price">₹${item.price.toLocaleString('en-IN')}</span>
                        <div style="margin-top: 8px; display: flex; align-items: center; justify-content: space-between;">
                            <div class="cart-item-actions">
                                <button class="cart-qty-btn" onclick="changeQty('${item.id}', -1)">-</button>
                                <span class="cart-qty-num">${item.quantity}</span>
                                <button class="cart-qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
                            </div>
                            <span class="cart-item-remove" onclick="removeCartItem('${item.id}')">Remove</span>
                        </div>
                    </div>
                </div>
            `;
        });
        container.innerHTML = html;

        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        if (subtotalEl) subtotalEl.textContent = `₹${subtotal.toLocaleString('en-IN')}`;

        // Recommendation Cross-selling engine
        if (crossSellContainer && crossSellList) {
            crossSellContainer.style.display = 'block';
            
            // Suggest based on items in cart
            let recName = "Signature Velvet Gift Box";
            let recPrice = 99;
            
            const hasShoes = cart.some(item => item.name.toLowerCase().includes('shoes'));
            const hasWatch = cart.some(item => item.name.toLowerCase().includes('watch'));
            const hasKeyboard = cart.some(item => item.name.toLowerCase().includes('keyboard'));

            if (hasShoes) {
                recName = "Premium Athletic Socks";
                recPrice = 299;
            } else if (hasWatch) {
                recName = "Smartwatch Screen Protector";
                recPrice = 199;
            } else if (hasKeyboard) {
                recName = "Memory Foam Wrist Rest";
                recPrice = 499;
            }

            crossSellList.innerHTML = `
                <div class="cross-sell-item">
                    <div class="cross-sell-info">
                        <span class="cross-sell-name">${recName}</span>
                        <span class="cross-sell-price">Add for ₹${recPrice}</span>
                    </div>
                    <button class="cross-sell-add-btn" onclick="addCrossSellToCart('${recName}', ${recPrice})">Add +</button>
                </div>
            `;
        }
    }
}

/* --- Toast Notification Helper --- */
function showToast(message, type = 'default') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type === 'success' ? 'toast-success' : ''}`;

    // Inline SVG Icon for Toast
    const iconSvg = type === 'success' 
        ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`
        : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;

    toast.innerHTML = `
        <span class="toast-icon">${iconSvg}</span>
        <span class="toast-content">${message}</span>
    `;

    container.appendChild(toast);

    // Auto remove after 3.5 seconds
    setTimeout(() => {
        toast.classList.add('removing');
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, 3200);
}

/* --- Newsletter form submission mock --- */
function initNewsletter() {
    const form = document.getElementById('newsletterForm');
    const emailInput = document.getElementById('newsletterEmail');

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = emailInput.value;
            showToast(`Subscribed successfully with: ${email}`, 'success');
            emailInput.value = '';
        });
    }
}

/* --- Mock other website actions --- */
function initMockActions() {
    // Search feedback
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.querySelector('.search-btn');

    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const query = searchInput.value.trim();
                if (query) {
                    showToast(`Searching for: "${query}"`, 'default');
                    searchInput.value = '';
                }
            }
        });
    }

    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', () => {
            const query = searchInput.value.trim();
            if (query) {
                showToast(`Searching for: "${query}"`, 'default');
                searchInput.value = '';
            } else {
                showToast('Please type a search query first!', 'default');
            }
        });
    }

    // Profile Click
    const profileBtn = document.getElementById('profileBtn');
    if (profileBtn) {
        profileBtn.addEventListener('click', () => {
            showToast('Account profile feature is coming soon!', 'default');
        });
    }



    // View All links & category clicks
    const viewAllLinks = document.querySelectorAll('.view-all-link');
    viewAllLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            showToast('Category explorer page coming soon!', 'default');
        });
    });

    const logoLink = document.getElementById('logoLink');
    if (logoLink) {
        logoLink.addEventListener('click', (e) => {
            e.preventDefault();
            showToast('Welcome to KV Store!', 'success');
        });
    }

    // Best Sellers Cards click preview
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        card.addEventListener('click', () => {
            const title = card.querySelector('.product-title').textContent;
            showToast(`Opening product details for: ${title}`, 'default');
        });
    });
}

/* --- Hero Slider --- */
function initHeroSlider() {
    const slider = document.getElementById('heroSlider');
    const prevBtn = document.getElementById('sliderPrev');
    const nextBtn = document.getElementById('sliderNext');
    const dots = document.querySelectorAll('.slider-dot');
    
    if (!slider) return;
    
    let currentIndex = 0;
    const totalSlides = 3;
    let autoPlayInterval;

    function showSlide(index) {
        if (index < 0) {
            currentIndex = totalSlides - 1;
        } else if (index >= totalSlides) {
            currentIndex = 0;
        } else {
            currentIndex = index;
        }
        
        // Slide by changing transform translate percentage
        slider.style.transform = `translateX(-${currentIndex * 33.3333}%)`;
        
        // Update dots active class
        dots.forEach(dot => dot.classList.remove('active'));
        if (dots[currentIndex]) {
            dots[currentIndex].classList.add('active');
        }
    }

    function startAutoPlay() {
        autoPlayInterval = setInterval(() => {
            showSlide(currentIndex + 1);
        }, 6000);
    }

    function resetAutoPlay() {
        clearInterval(autoPlayInterval);
        startAutoPlay();
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            showSlide(currentIndex - 1);
            resetAutoPlay();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            showSlide(currentIndex + 1);
            resetAutoPlay();
        });
    }

    dots.forEach((dot, idx) => {
        dot.addEventListener('click', () => {
            showSlide(idx);
            resetAutoPlay();
        });
    });

    startAutoPlay();
}
