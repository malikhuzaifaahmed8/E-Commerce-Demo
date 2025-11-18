   document.addEventListener('DOMContentLoaded', function() {
    const header = document.querySelector('.header');
    const floatingCart = document.getElementById('floating-add-to-cart');
    const heroSection = document.querySelector('.hero'); // Update this selector if your hero section has a different class
    let heroHeight = heroSection ? heroSection.offsetHeight : 0;
    let lastScrollTop = 0;
    
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        // Sticky header
        if (scrollTop > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Show floating cart only after passing the hero section
        if (scrollTop > heroHeight) {
            floatingCart.classList.add('active');
        } else {
            floatingCart.classList.remove('active');
        }

        // Optionally hide when scrolling up near the threshold
        if (scrollTop < lastScrollTop && scrollTop < heroHeight + 300) {
            floatingCart.classList.remove('active');
        }

        lastScrollTop = scrollTop <= 0 ? 0 : scrollTop; // For mobile or negative scrolling
    });


            // Mobile Menu Toggle
            const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
            const nav = document.querySelector('.nav');
            
            mobileMenuToggle.addEventListener('click', function() {
                nav.classList.toggle('active');
                mobileMenuToggle.classList.toggle('active');
            });

            // Product Carousel
            const carouselSlides = document.querySelectorAll('.carousel-slide');
            const thumbs = document.querySelectorAll('.thumb');
            
            thumbs.forEach((thumb, index) => {
                thumb.addEventListener('click', () => {
                    // Remove active class from all slides and thumbs
                    carouselSlides.forEach(slide => slide.classList.remove('active'));
                    thumbs.forEach(t => t.classList.remove('active-thumb'));
                    
                    // Add active class to clicked thumb and corresponding slide
                    thumb.classList.add('active-thumb');
                    carouselSlides[index].classList.add('active');
                });
            });
            
            // Auto-advance carousel
            let currentSlide = 0;
            function showNextSlide() {
                carouselSlides.forEach(slide => slide.classList.remove('active'));
                thumbs.forEach(t => t.classList.remove('active-thumb'));
                
                currentSlide = (currentSlide + 1) % carouselSlides.length;
                
                carouselSlides[currentSlide].classList.add('active');
                thumbs[currentSlide].classList.add('active-thumb');
            }
            
            setInterval(showNextSlide, 5000);

            // Product Selection
            const optionCards = document.querySelectorAll('.option-card');
            const ctaButton = document.querySelector('#add-to-cart');
            const floatingCartBtn = document.querySelector('#floating-add-to-cart .btn');
            const floatingCartPrice = document.querySelector('#floating-add-to-cart .price');
            
            const prices = {
                1: 59.95,
                2: 99.90,
                3: 148.35
            };
            
            let selectedOption = 3; // Default to 3 sets
            
            optionCards.forEach(card => {
                card.addEventListener('click', function() {
                    optionCards.forEach(c => c.classList.remove('active'));
                    this.classList.add('active');
                    
                    selectedOption = this.getAttribute('data-option');
                    updatePrice(selectedOption);
                });
            });
            
            function updatePrice(option) {
                const price = prices[option];
                const isSubscription = subscriptionToggle.checked;
                const finalPrice = isSubscription ? price * 0.8 : price;
                
                ctaButton.textContent = `ADD TO CART - $${finalPrice.toFixed(2)}`;
                floatingCartPrice.textContent = `$${finalPrice.toFixed(2)}`;
            }

            // Subscription Toggle
            const subscriptionToggle = document.getElementById('subscription-toggle');
            const toggleLabels = document.querySelectorAll('.toggle-label');
            
            subscriptionToggle.addEventListener('change', function() {
                toggleLabels.forEach(label => label.classList.toggle('active'));
                updatePrice(selectedOption);
            });

            // Shopping Cart Functionality
            const cartIcon = document.getElementById('cart-icon');
            const cartSidebar = document.getElementById('cart-sidebar');
            const cartOverlay = document.getElementById('cart-overlay');
            const closeCart = document.getElementById('close-cart');
            const cartItems = document.getElementById('cart-items');
            const cartTotalPrice = document.getElementById('cart-total-price');
            const cartCount = document.querySelector('.cart-count');
            const shippingProgress = document.getElementById('shipping-progress');
            const progressFill = document.getElementById('progress-fill');
            const progressAmount = document.getElementById('progress-amount');
            
            let cart = [];
            
            function updateCart() {
                // Clear cart items
                cartItems.innerHTML = '';
                
                if (cart.length === 0) {
                    cartItems.innerHTML = `
                        <div class="empty-cart">
                            <i class="fas fa-shopping-cart" style="font-size: 3rem; margin-bottom: 15px; opacity: 0.3;"></i>
                            <p>Your cart is empty</p>
                        </div>
                    `;
                    cartTotalPrice.textContent = '$0.00';
                    cartCount.textContent = '0';
                    shippingProgress.style.display = 'none';
                    return;
                }
                
                // Show shipping progress bar
                shippingProgress.style.display = 'block';
                
                // Add items to cart
                let total = 0;
                cart.forEach((item, index) => {
                    total += item.price * item.quantity;
                    
                    const cartItemElement = document.createElement('div');
                    cartItemElement.className = 'cart-item';
                    cartItemElement.innerHTML = `
                        <div class="cart-item-image">
                            <img src="${item.image}" alt="${item.name}">
                        </div>
                        <div class="cart-item-details">
                            <div class="cart-item-name">${item.name}</div>
                            <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                            <div class="cart-item-actions">
                                <button class="quantity-btn decrease-quantity" data-index="${index}">-</button>
                                <span class="cart-item-quantity">${item.quantity}</span>
                                <button class="quantity-btn increase-quantity" data-index="${index}">+</button>
                                <button class="remove-item" data-index="${index}">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    `;
                    cartItems.appendChild(cartItemElement);
                });
                
                // Update total and count
                cartTotalPrice.textContent = `$${total.toFixed(2)}`;
                cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
                
                // Update shipping progress
                const freeShippingThreshold = 99;
                const progressPercentage = Math.min((total / freeShippingThreshold) * 100, 100);
                progressFill.style.width = `${progressPercentage}%`;
                progressAmount.textContent = `$${total.toFixed(2)}`;
                
                // Add event listeners to quantity buttons
                document.querySelectorAll('.decrease-quantity').forEach(btn => {
                    btn.addEventListener('click', function() {
                        const index = this.getAttribute('data-index');
                        if (cart[index].quantity > 1) {
                            cart[index].quantity--;
                            updateCart();
                        }
                    });
                });
                
                document.querySelectorAll('.increase-quantity').forEach(btn => {
                    btn.addEventListener('click', function() {
                        const index = this.getAttribute('data-index');
                        cart[index].quantity++;
                        updateCart();
                    });
                });
                
                document.querySelectorAll('.remove-item').forEach(btn => {
                    btn.addEventListener('click', function() {
                        const index = this.getAttribute('data-index');
                        cart.splice(index, 1);
                        updateCart();
                    });
                });
            }
            
            // Add to cart functionality
            function addToCart() {
                const isSubscription = subscriptionToggle.checked;
                
                const price = isSubscription ? prices[selectedOption] * 0.8 : prices[selectedOption];
                const name = `Manly Hygiene Kit - ${selectedOption} Set${selectedOption > 1 ? 's' : ''}`;
                
                // Check if item already in cart
                const existingItemIndex = cart.findIndex(item => item.name === name);
                
                if (existingItemIndex !== -1) {
                    cart[existingItemIndex].quantity++;
                } else {
                    cart.push({
                        name: name,
                        price: price,
                        quantity: 1,
                        image: 'https://images.unsplash.com/photo-1595878715977-2e8f8df18ea8?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=100&q=80'
                    });
                }
                
                updateCart();
                
                // Show confirmation
                const originalText = ctaButton.textContent;
                ctaButton.textContent = 'ADDED TO CART!';
                ctaButton.style.background = 'linear-gradient(135deg, #3C7F3A, #2A6B27)';
                
                setTimeout(() => {
                    ctaButton.textContent = originalText;
                    ctaButton.style.background = '';
                }, 2000);
            }
            
            ctaButton.addEventListener('click', addToCart);
            floatingCartBtn.addEventListener('click', addToCart);
            
            // Cart sidebar toggle
            cartIcon.addEventListener('click', function() {
                cartSidebar.classList.add('active');
                cartOverlay.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
            
            closeCart.addEventListener('click', function() {
                cartSidebar.classList.remove('active');
                cartOverlay.classList.remove('active');
                document.body.style.overflow = '';
            });
            
            cartOverlay.addEventListener('click', function() {
                cartSidebar.classList.remove('active');
                cartOverlay.classList.remove('active');
                document.body.style.overflow = '';
            });

            // Sale Timer
            function updateTimer() {
                const now = new Date();
                const blackFriday = new Date(now.getFullYear(), 10, 24); // November 24
                
                // If Black Friday has passed this year, set it for next year
                if (now > blackFriday) {
                    blackFriday.setFullYear(blackFriday.getFullYear() + 1);
                }
                
                const diff = blackFriday - now;
                
                const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((diff % (1000 * 60)) / 1000);
                
                document.getElementById('days').textContent = days.toString().padStart(2, '0');
                document.getElementById('hours').textContent = hours.toString().padStart(2, '0');
                document.getElementById('minutes').textContent = minutes.toString().padStart(2, '0');
                document.getElementById('seconds').textContent = seconds.toString().padStart(2, '0');
            }
            
            setInterval(updateTimer, 1000);
            updateTimer();

            // Chatbot Functionality
            const chatbotIcon = document.getElementById('chatbot-icon');
            const chatbotContainer = document.getElementById('chatbot-container');
            const closeChatbot = document.getElementById('close-chatbot');
            const chatbotMessages = document.getElementById('chatbot-messages');
            const chatbotInput = document.getElementById('chatbot-input');
            const sendMessage = document.getElementById('send-message');
            
            chatbotIcon.addEventListener('click', function() {
                chatbotContainer.classList.add('active');
            });
            
            closeChatbot.addEventListener('click', function() {
                chatbotContainer.classList.remove('active');
            });
            
            function addMessage(text, isUser = false) {
                const messageElement = document.createElement('div');
                messageElement.className = `message ${isUser ? 'user' : 'bot'}`;
                messageElement.textContent = text;
                chatbotMessages.appendChild(messageElement);
                chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
            }
            
            function getBotResponse(userMessage) {
                const lowerMessage = userMessage.toLowerCase();
                
                if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
                    return "Hello! I'm the Manly assistant. How can I help you with our hygiene products today?";
                } else if (lowerMessage.includes('price') || lowerMessage.includes('cost')) {
                    return "Our Complete Hygiene Kit starts at $59.95 for one set, with discounts for multiple sets. Check out our pricing options on the page!";
                } else if (lowerMessage.includes('ship') || lowerMessage.includes('delivery')) {
                    return "We offer free shipping on orders over $99. Standard delivery takes 3-5 business days, with expedited options available.";
                } else if (lowerMessage.includes('ingredient') || lowerMessage.includes('natural')) {
                    return "All Manly products are made with 100% natural ingredients, free from harsh chemicals, and gentle on sensitive skin.";
                } else if (lowerMessage.includes('return') || lowerMessage.includes('refund')) {
                    return "We offer a 60-day money-back guarantee. If you're not satisfied, you can return the products for a full refund.";
                } else if (lowerMessage.includes('subscription')) {
                    return "With our subscription service, you save 20% and get free shipping on recurring orders. You can cancel anytime.";
                } else if (lowerMessage.includes('sensitive') || lowerMessage.includes('skin')) {
                    return "Yes! Our products are specially formulated to be gentle on sensitive skin while effectively fighting odor.";
                } else if (lowerMessage.includes('work') || lowerMessage.includes('effective')) {
                    return "Most customers notice a difference after the first use, with optimal results within the first week of consistent use.";
                } else if (lowerMessage.includes('product') || lowerMessage.includes('kit')) {
                    return "Our Complete Hygiene Kit includes shampoo, conditioner, body wash, and deodorant - everything you need for daily freshness.";
                } else if (lowerMessage.includes('discount') || lowerMessage.includes('sale')) {
                    return "We're currently running a Black Friday sale with up to 45% off multi-set purchases. Check the timer on the page for details!";
                } else if (lowerMessage.includes('gift') || lowerMessage.includes('free')) {
                    return "With your first order, you'll receive 4 free gifts: a travel bag, shower scrubber, sample pack, and e-book.";
                } else if (lowerMessage.includes('contact') || lowerMessage.includes('help')) {
                    return "You can reach our customer service team at support@manly.com or call us at 1-800-MANLY-HELP.";
                } else {
                    return "I'm here to help with questions about Manly products, pricing, shipping, or anything else. What would you like to know?";
                }
            }
            
            sendMessage.addEventListener('click', function() {
                const message = chatbotInput.value.trim();
                if (message) {
                    addMessage(message, true);
                    chatbotInput.value = '';
                    
                    // Simulate typing delay
                    setTimeout(() => {
                        const response = getBotResponse(message);
                        addMessage(response);
                    }, 1000);
                }
            });
            
            chatbotInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    sendMessage.click();
                }
            });

            // FAQ Accordion
            const faqItems = document.querySelectorAll('.faq-item');
            
            faqItems.forEach(item => {
                const question = item.querySelector('.faq-question');
                
                question.addEventListener('click', () => {
                    // Close all other items
                    faqItems.forEach(otherItem => {
                        if (otherItem !== item) {
                            otherItem.classList.remove('active');
                        }
                    });
                    
                    // Toggle current item
                    item.classList.toggle('active');
                });
            });

            // Testimonial Slider
            const testimonialSlides = document.querySelectorAll('.testimonial-slide');
            const sliderDots = document.querySelectorAll('.slider-dot');
            let currentTestimonial = 0;
            
            function showTestimonial(n) {
                testimonialSlides.forEach(slide => slide.classList.remove('active'));
                sliderDots.forEach(dot => dot.classList.remove('active'));
                
                currentTestimonial = (n + testimonialSlides.length) % testimonialSlides.length;
                
                testimonialSlides[currentTestimonial].classList.add('active');
                sliderDots[currentTestimonial].classList.add('active');
            }
            
            sliderDots.forEach((dot, index) => {
                dot.addEventListener('click', () => {
                    showTestimonial(index);
                });
            });
            
            // Auto-advance testimonials
            setInterval(() => {
                showTestimonial(currentTestimonial + 1);
            }, 7000);

            // Review System
            const ratingStars = document.querySelectorAll('.rating-input .star');
            const submitReview = document.getElementById('submit-review');
            const reviewsGrid = document.getElementById('reviews-grid');
            
            let selectedRating = 0;
            
            ratingStars.forEach(star => {
                star.addEventListener('click', function() {
                    const rating = parseInt(this.getAttribute('data-rating'));
                    selectedRating = rating;
                    
                    // Update star display
                    ratingStars.forEach((s, index) => {
                        if (index < rating) {
                            s.classList.add('active');
                        } else {
                            s.classList.remove('active');
                        }
                    });
                });
            });
            
            submitReview.addEventListener('click', function() {
                const name = document.getElementById('review-name').value.trim();
                const text = document.getElementById('review-text').value.trim();
                
                if (!name || !text || selectedRating === 0) {
                    alert('Please fill out all fields and select a rating.');
                    return;
                }
                
                // Create new review element
                const reviewElement = document.createElement('div');
                reviewElement.className = 'user-review';
                reviewElement.innerHTML = `
                    <div class="user-review-header">
                        <div class="user-review-name">${name}</div>
                        <div class="user-review-rating">${'★'.repeat(selectedRating)}${'☆'.repeat(5-selectedRating)}</div>
                    </div>
                    <div class="user-review-text">${text}</div>
                `;
                
                // Add to reviews grid
                reviewsGrid.prepend(reviewElement);
                
                // Reset form
                document.getElementById('review-name').value = '';
                document.getElementById('review-text').value = '';
                ratingStars.forEach(star => star.classList.remove('active'));
                selectedRating = 0;
                
                // Show success message
                alert('Thank you for your review!');
            });

            // Smooth Scrolling
            const navLinks = document.querySelectorAll('.nav-list a');
            
            navLinks.forEach(link => {
                link.addEventListener('click', function(e) {
                    e.preventDefault();
                    
                    const targetId = this.getAttribute('href');
                    const targetSection = document.querySelector(targetId);
                    
                    if (targetSection) {
                        window.scrollTo({
                            top: targetSection.offsetTop - 80,
                            behavior: 'smooth'
                        });
                        
                        // Close mobile menu if open
                        nav.classList.remove('active');
                        mobileMenuToggle.classList.remove('active');
                    }
                });
            });

            // Scroll Animations
            const animateElements = document.querySelectorAll('.animate-on-scroll');
            
            function checkScroll() {
                animateElements.forEach(element => {
                    const elementTop = element.getBoundingClientRect().top;
                    const windowHeight = window.innerHeight;
                    
                    if (elementTop < windowHeight - 100) {
                        element.classList.add('animated');
                    }
                });
            }
            
            window.addEventListener('scroll', checkScroll);
            checkScroll(); // Check on page load
        });