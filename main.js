// Real-time data sync configuration
        const STORAGE_KEYS = {
            PRODUCTS: 'thungaarProducts',
            CART: 'thungaarCart',
            SETTINGS: 'thungaarSettings',
            ORDERS: 'thungaarOrders'
        };

        let products = [];
        let cart = [];
        let orders = [];
        let settings = {};

        // Storage event listener for real-time sync between admin and main site
        window.addEventListener('storage', function(e) {
            if (e.key === STORAGE_KEYS.PRODUCTS) {
                console.log('Products updated in admin panel - syncing...');
                loadProductsFromStorage();
                renderProducts();
            } else if (e.key === STORAGE_KEYS.CART) {
                console.log('Cart updated - syncing...');
                loadCartFromStorage();
                updateCartDisplay();
            } else if (e.key === STORAGE_KEYS.SETTINGS) {
                console.log('Settings updated - syncing...');
                loadSettingsFromStorage();
                applySettings();
            } else if (e.key === STORAGE_KEYS.ORDERS) {
                console.log('Orders updated - syncing...');
                loadOrdersFromStorage();
            }
        });

        // Custom Alert/Confirm functions to replace native dialogs
        function showCustomAlert(message) {
            const overlay = document.getElementById('customModalOverlay');
            const messageEl = document.getElementById('customModalMessage');
            const buttonsEl = document.getElementById('customModalButtons');

            messageEl.textContent = message;
            buttonsEl.innerHTML = `<button class="custom-modal-btn confirm" onclick="hideCustomModal()">OK</button>`;
            
            overlay.classList.add('visible');
        }

        function showCustomConfirm(message, callback) {
            const overlay = document.getElementById('customModalOverlay');
            const messageEl = document.getElementById('customModalMessage');
            const buttonsEl = document.getElementById('customModalButtons');

            messageEl.textContent = message;
            buttonsEl.innerHTML = `
                <button class="custom-modal-btn cancel" onclick="hideCustomModal(false)">Cancel</button>
                <button class="custom-modal-btn confirm" onclick="hideCustomModal(true)">Confirm</button>
            `;
            
            window.customModalCallback = callback;
            overlay.classList.add('visible');
        }

        function hideCustomModal(result) {
            const overlay = document.getElementById('customModalOverlay');
            overlay.classList.remove('visible');
            if (window.customModalCallback) {
                window.customModalCallback(result);
                window.customModalCallback = null;
            }
        }

        // Default product data
        const defaultProducts = [
            {
                id: 1,
                name: "Traditional Godhwal Mix",
                price: 250,
                weight: "500g",
                quantity: 100,
                description: "Authentic village-style Godhwal mix made with traditional spices and methods",
                imageData: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTYiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5UcmFkaXRpb25hbCBHb2Rod2FsIE1peDwvdGV4dD48L3N2Zz4=",
            },
            {
                id: 2,
                name: "Village Special Flour",
                price: 180,
                weight: "1kg",
                quantity: 50,
                description: "Stone-ground flour from locally grown wheat, preserving all nutrients",
                imageData: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTYiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5WaWxsYWdlIFNwZWNpYWwgRmxvdXI8L3RleHQ+PC9zdmc+",
            },
            {
                id: 3,
                name: "Homemade Pickles",
                price: 320,
                weight: "500g",
                quantity: 20,
                description: "Traditional pickles made with fresh vegetables and authentic spices",
                imageData: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTYiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5Ib21lbWFkZSBQaWNrbGVzPC90ZXh0Pjwvc3ZnPg==",
            },
            {
                id: 4,
                name: "Village Honey",
                price: 450,
                weight: "500g",
                quantity: 10,
                description: "Pure, raw honey collected from local beekeepers in our village",
                imageData: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTYiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5WaWxsYWdlIEhvbmV5PC90ZXh0Pjwvc3ZnPg==",
            },
            {
                id: 5,
                name: "Traditional Ghee",
                price: 680,
                weight: "500g",
                quantity: 5,
                description: "Pure cow ghee made using traditional churning methods",
                imageData: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTYiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5UcmFkaXRpb25hbCBHaGVlPC90ZXh0Pjwvc3ZnPg==",
            },
            {
                id: 6,
                name: "Village Spice Mix",
                price: 200,
                weight: "250g",
                quantity: 100,
                description: "Secret blend of spices that makes our village food special",
                imageData: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTYiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5WaWxsYWdlIFNwaWNlIE1peDwvdGV4dD48L3N2Zz4=",
            }
        ];

        // Default settings
        const defaultSettings = {
            siteName: "Thungaar Village",
            siteTagline: "Authentic taste and vibes that make our mood & uplift it",
            razorpayKey: "rzp_test_1DP5mmOlF5G5ag",
            deliveryCharge: 0,
            aboutText: "We are here to present you some authentic Godhwal items, directly from our village's kitchen with authentic taste and vibes that make our mood & uplift it."
        };

        /**
         * Load products from localStorage
         */
        function loadProductsFromStorage() {
            const storedProducts = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
            if (storedProducts) {
                try {
                    products = JSON.parse(storedProducts);
                } catch (e) {
                    console.error('Error parsing products from storage:', e);
                    products = defaultProducts;
                    saveProductsToStorage();
                }
            } else {
                products = defaultProducts;
                saveProductsToStorage();
            }
        }

        /**
         * Save products to localStorage
         */
        function saveProductsToStorage() {
            localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
        }

        /**
         * Load cart from localStorage
         */
        function loadCartFromStorage() {
            const storedCart = localStorage.getItem(STORAGE_KEYS.CART);
            if (storedCart) {
                try {
                    cart = JSON.parse(storedCart);
                } catch (e) {
                    console.error('Error parsing cart from storage:', e);
                    cart = [];
                }
            } else {
                cart = [];
            }
        }

        /**
         * Save cart to localStorage
         */
        function saveCartToStorage() {
            localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
        }

        /**
         * Load settings from localStorage
         */
        function loadSettingsFromStorage() {
            const storedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
            if (storedSettings) {
                try {
                    settings = { ...defaultSettings, ...JSON.parse(storedSettings) };
                } catch (e) {
                    console.error('Error parsing settings from storage:', e);
                    settings = defaultSettings;
                }
            } else {
                settings = defaultSettings;
                localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
            }
        }

        /**
         * Apply settings to the site
         */
        function applySettings() {
            // Update site title and other elements based on settings
            document.title = settings.siteName + " - Authentic Taste & Products";
            // You can add more setting applications here
        }

        /**
         * Load orders from localStorage
         */
        function loadOrdersFromStorage() {
            const storedOrders = localStorage.getItem(STORAGE_KEYS.ORDERS);
            if (storedOrders) {
                try {
                    orders = JSON.parse(storedOrders);
                } catch (e) {
                    console.error('Error parsing orders from storage:', e);
                    orders = [];
                }
            } else {
                orders = [];
            }
        }

        /**
         * Save orders to localStorage
         */
        function saveOrdersToStorage() {
            localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
        }

        /**
         * Generate and download invoice
         */
        function generateInvoice(order) {
            const invoiceContent = `
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Invoice - ${order.orderId}</title>
                    <style>
                        body { font-family: Arial, sans-serif; margin: 40px; }
                        .header { text-align: center; margin-bottom: 30px; }
                        .invoice-details { margin-bottom: 20px; }
                        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
                        th { background-color: #f8f9fa; }
                        .total { font-weight: bold; font-size: 1.2em; }
                        .footer { margin-top: 40px; text-align: center; color: #666; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h1>🏘️ Thungaar Village</h1>
                        <h2>INVOICE</h2>
                    </div>
                    
                    <div class="invoice-details">
                        <p><strong>Order ID:</strong> ${order.orderId}</p>
                        <p><strong>Date:</strong> ${new Date(order.date).toLocaleDateString()}</p>
                        <p><strong>Payment ID:</strong> ${order.paymentId}</p>
                        <p><strong>Customer:</strong> ${order.customerName}</p>
                        <p><strong>Email:</strong> ${order.customerEmail}</p>
                        <p><strong>Phone:</strong> ${order.customerPhone}</p>
                    </div>
                    
                    <table>
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Price</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${order.items.map(item => `
                                <tr>
                                    <td>${item.name}</td>
                                    <td>${item.quantity}</td>
                                    <td>₹${item.price}</td>
                                    <td>₹${item.price * item.quantity}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                    
                    <div class="total">
                        <p><strong>Total Amount:</strong> ₹${order.total}</p>
                    </div>
                    
                    <div class="footer">
                        <p>Thank you for shopping with Thungaar Village!</p>
                        <p>Your authentic products will be delivered soon.</p>
                        <p>For any queries, please contact us.</p>
                    </div>
                </body>
                </html>
            `;
            
            // Create blob and download
            const blob = new Blob([invoiceContent], { type: 'text/html' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `invoice-${order.orderId}.html`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        }

        /**
         * Send email notification to admin
         */
        function sendOrderNotification(order) {
            // Using webhook.site for email notifications (free service)
            // In production, you'd use a proper email service
            const notificationData = {
                to: 'shobhitnegi.2511@gmail.com',
                subject: `New Order Received - ${order.orderId}`,
                order_id: order.orderId,
                customer_name: order.customerName,
                customer_email: order.customerEmail,
                customer_phone: order.customerPhone,
                total_amount: order.total,
                items: order.items.map(item => `${item.name} × ${item.quantity}`).join(', '),
                order_date: new Date(order.date).toLocaleDateString(),
                message: `
                    🎉 New Order Received!
                    
                    Order ID: ${order.orderId}
                    Customer: ${order.customerName}
                    Email: ${order.customerEmail}
                    Phone: ${order.customerPhone}
                    Total: ₹${order.total}
                    Items: ${order.items.map(item => `${item.name} × ${item.quantity}`).join(', ')}
                    Date: ${new Date(order.date).toLocaleDateString()}
                    
                    Please check your admin panel for order details.
                `
            };
            
            // Send notification using PHP script
            fetch('email_notification.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(notificationData)
            })
            .then(response => {
                console.log('Order notification sent successfully');
            })
            .catch(error => {
                console.log('Failed to send order notification:', error);
                // Fallback: Log to console
                console.log('New Order Notification:', notificationData);
            });
        }

        /**
         * Creates floating particles for background effect
         */
        function createParticles() {
            const particlesContainer = document.getElementById('particles');
            const particleCount = 20;
            
            for (let i = 0; i < particleCount; i++) {
                const particle = document.createElement('div');
                particle.className = 'particle';
                particle.style.left = Math.random() * 100 + '%';
                particle.style.top = Math.random() * 100 + '%';
                particle.style.width = Math.random() * 6 + 4 + 'px';
                particle.style.height = particle.style.width;
                particle.style.animationDelay = Math.random() * 8 + 's';
                particle.style.animationDuration = (Math.random() * 4 + 6) + 's';
                particlesContainer.appendChild(particle);
            }
        }

        /**
         * Handle scroll effect for header
         */
        window.addEventListener('scroll', () => {
            const header = document.getElementById('header');
            if (window.scrollY > 100) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });

        /**
         * Navigate to admin panel
         */
        function goToAdmin() {
            // In a real implementation, you might want to add authentication
            window.open('admin.html', '_blank');
        }

        /**
         * Render products on the page
         */
        function renderProducts() {
            const productsGrid = document.getElementById('productsGrid');
            
            if (!products || products.length === 0) {
                productsGrid.innerHTML = `
                    <div class="no-products" style="grid-column: 1 / -1;">
                        <i class="fas fa-box-open"></i>
                        <h3>No Products Available</h3>
                        <p>Products will appear here once they are added through the admin panel.</p>
                        <button class="btn" onclick="goToAdmin()" style="margin-top: 1rem; display: inline-block;">
                            <i class="fas fa-plus"></i> Add Products
                        </button>
                    </div>
                `;
                return;
            }

            productsGrid.innerHTML = products.map(product => {
                const imageSrc = product.imageData || product.imageUrl || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTYiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5Qcm9kdWN0IEltYWdlPC90ZXh0Pjwvc3ZnPg==';
                const isSoldOut = (product.quantity || 0) <= 0;
                
                return `
                    <div class="product-card ${isSoldOut ? 'sold-out' : ''}">
                        <div class="product-image">
                            <img src="${imageSrc}" alt="${product.name}" onerror="this.onerror=null;this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgZmlsbD0iI0UwRTBFMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTYiIGZpbGw9IiMzMzMzMzMiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5JbWFnZSBOb3QgRm91bmQ8L3RleHQ+PC9zdmc+';">
                            ${isSoldOut ? '<div class="sold-out-overlay">SOLD OUT</div>' : ''}
                        </div>
                        <div class="product-info">
                            <h3 class="product-title">${product.name}</h3>
                            <p class="product-price">₹${product.price} <small>(${product.weight})</small></p>
                            <p class="product-description">${product.description}</p>
                            <p class="product-stock">Stock: ${product.quantity || 0} available</p>
                            <button class="add-to-cart ${isSoldOut ? 'disabled' : ''}" 
                                    onclick="${isSoldOut ? 'void(0)' : `addToCart(${product.id})`}" 
                                    data-id="${product.id}" 
                                    ${isSoldOut ? 'disabled' : ''}>
                                ${isSoldOut ? 'Sold Out' : 'Add to Cart'}
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        /**
         * Add product to cart
         */
        function addToCart(productId) {
            const product = products.find(p => p.id === productId);
            if (!product) {
                showCustomAlert('Product not found!');
                return;
            }

            // Check if product is in stock
            if ((product.quantity || 0) <= 0) {
                showCustomAlert('Sorry, this product is out of stock!');
                return;
            }

            const existingItem = cart.find(item => item.id === productId);
            
            if (existingItem) {
                // Check if adding one more would exceed available stock
                if (existingItem.quantity >= (product.quantity || 0)) {
                    showCustomAlert('Sorry, no more stock available for this product!');
                    return;
                }
                existingItem.quantity += 1;
            } else {
                cart.push({ ...product, quantity: 1 });
            }
            
            saveCartToStorage();
            updateCartDisplay();
            
            // Visual feedback
            const button = document.querySelector(`button[data-id="${productId}"]`);
            if (button) {
                const originalText = button.textContent;
                button.textContent = 'Added!';
                button.style.background = 'linear-gradient(135deg, #27ae60, #2ecc71)';
                setTimeout(() => {
                    button.textContent = originalText;
                    button.style.background = '';
                }, 1200);
            }
        }

        /**
         * Update cart display
         */
        function updateCartDisplay() {
            const cartCount = document.getElementById('cartCount');
            const cartItems = document.getElementById('cartItems');
            const cartTotal = document.getElementById('cartTotal');
            
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            cartCount.textContent = totalItems;
            
            if (cart.length === 0) {
                cartItems.innerHTML = '<p style="text-align: center; color: #777; padding: 2rem;">Your cart is empty!</p>';
            } else {
                cartItems.innerHTML = cart.map(item => `
                    <div class="cart-item">
                        <div>
                            <h4 style="color: #2c3e50; margin-bottom: 0.5rem;">${item.name}</h4>
                            <p style="color: #666;">₹${item.price} × ${item.quantity}</p>
                        </div>
                        <div style="display: flex; align-items: center; gap: 0.5rem;">
                            <button onclick="changeQuantity(${item.id}, -1)" style="margin: 0; padding: 8px 12px; border: none; background: #f8f9fa; cursor: pointer; border-radius: 5px; transition: all 0.3s;">-</button>
                            <span style="min-width: 20px; text-align: center; font-weight: 600; color: #2c3e50;">${item.quantity}</span>
                            <button onclick="changeQuantity(${item.id}, 1)" style="margin: 0; padding: 8px 12px; border: none; background: #f8f9fa; cursor: pointer; border-radius: 5px; transition: all 0.3s;">+</button>
                            <button onclick="removeFromCart(${item.id})" style="margin-left: 10px; padding: 8px 12px; border: none; background: #e74c3c; color: white; cursor: pointer; border-radius: 5px; transition: all 0.3s;">×</button>
                        </div>
                    </div>
                `).join('');
            }
            
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            cartTotal.textContent = total;
        }

        /**
         * Change quantity of item in cart
         */
        function changeQuantity(productId, change) {
            const item = cart.find(item => item.id === productId);
            if (item) {
                item.quantity += change;
                if (item.quantity <= 0) {
                    removeFromCart(productId);
                } else {
                    saveCartToStorage();
                    updateCartDisplay();
                }
            }
        }

        /**
         * Remove item from cart
         */
        function removeFromCart(productId) {
            cart = cart.filter(item => item.id !== productId);
            saveCartToStorage();
            updateCartDisplay();
        }

        /**
         * Toggle cart sidebar
         */
        function toggleCart() {
            const cartSidebar = document.getElementById('cartSidebar');
            cartSidebar.classList.toggle('open');
        }

        /**
         * Proceed to checkout with Razorpay
         */
        function proceedToCheckout() {
            if (cart.length === 0) {
                showCustomAlert('Your cart is empty!');
                return;
            }
            
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            
            // Razorpay options
            const options = {
                "key": settings.razorpayKey || "rzp_test_1DP5mmOlF5G5ag",
                "amount": total * 100, // Amount in paisa
                "currency": "INR",
                "name": settings.siteName || "Thungaar Village",
                "description": "Authentic Village Products",
                "image": "https://images.unsplash.com/photo-1596766099955-46b51a5e7323?q=80&w=1770&auto=format&fit=crop",
                "order_id": generateOrderId(),
                "handler": function (response) {
                    handlePaymentSuccess(response);
                },
                "prefill": {
                    "name": "Customer Name",
                    "email": "customer@example.com",
                    "contact": "9999999999"
                },
                "notes": {
                    "address": "Thungaar Village Store"
                },
                "theme": {
                    "color": "#1abc9c"
                },
                "modal": {
                    "ondismiss": function() {
                        console.log('Payment modal closed');
                    }
                }
            };
            
            const rzp1 = new Razorpay(options);
            
            rzp1.on('payment.failed', function (response) {
                handlePaymentFailure(response);
            });
            
            rzp1.open();
        }
        
        /**
         * Generate unique order ID
         */
        function generateOrderId() {
            return 'order_' + Math.random().toString(36).substr(2, 9);
        }
        
        /**
         * Handle successful payment
         */
        function handlePaymentSuccess(response) {
            console.log('Payment Success:', response);
            
            const orderSummary = cart.map(item => `${item.name} × ${item.quantity}`).join('\n');
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            
            // Create order
            const order = {
                orderId: response.razorpay_order_id || generateOrderId(),
                paymentId: response.razorpay_payment_id,
                items: [...cart],
                total: total,
                status: 'pending',
                date: new Date().toISOString(),
                customerName: 'Customer', // In a real app, this would come from form
                customerEmail: 'customer@example.com',
                customerPhone: '9999999999'
            };
            
            // Add order to orders array
            orders.push(order);
            saveOrdersToStorage();
            
            // Update product quantities
            cart.forEach(cartItem => {
                const product = products.find(p => p.id === cartItem.id);
                if (product) {
                    product.quantity = Math.max(0, (product.quantity || 0) - cartItem.quantity);
                }
            });
            saveProductsToStorage();
            
            // Generate and download invoice
            generateInvoice(order);
            
            // Send email notification
            sendOrderNotification(order);
            
            showCustomAlert(`🎉 Payment Successful! 
            
Order Details:
${orderSummary}

Payment ID: ${response.razorpay_payment_id}
Order ID: ${response.razorpay_order_id}
Total: ₹${total}

Invoice has been downloaded automatically.
Thank you for shopping with ${settings.siteName || 'Thungaar Village'}!
Your authentic products will be delivered soon.`);
            
            cart = [];
            saveCartToStorage();
            updateCartDisplay();
            toggleCart();
            
            // Refresh products display to show updated quantities
            renderProducts();
        }
        
        /**
         * Handle failed payment
         */
        function handlePaymentFailure(response) {
            console.log('Payment Failed:', response);
            
            showCustomAlert(`❌ Payment Failed!
            
Error Code: ${response.error.code}
Error Description: ${response.error.description}
Reason: ${response.error.reason}

Please try again or contact support.`);
        }

        /**
         * Smooth scrolling for navigation links
         */
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Intersection Observer for animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);

        /**
         * Initialize the application
         */
        function initializeApp() {
            // Load all data from storage
            loadProductsFromStorage();
            loadCartFromStorage();
            loadOrdersFromStorage();
            loadSettingsFromStorage();
            
            // Apply settings
            applySettings();
            
            // Render content
            renderProducts();
            updateCartDisplay();
            
            // Create visual effects
            createParticles();
            
            // Setup animations
            document.querySelectorAll('.product-card, .feature, .section-title').forEach(el => {
                observer.observe(el);
            });

            console.log('Thungaar Village site initialized with real-time sync');
        }

        /**
         * Initialize on DOM content loaded
         */
        document.addEventListener('DOMContentLoaded', initializeApp);

        // Periodically check for updates (fallback for browsers that don't support storage events properly)
        setInterval(() => {
            const currentProductsString = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
            const currentCartString = localStorage.getItem(STORAGE_KEYS.CART);
            const currentOrdersString = localStorage.getItem(STORAGE_KEYS.ORDERS);
            
            if (currentProductsString !== JSON.stringify(products)) {
                console.log('Products changed - updating display');
                loadProductsFromStorage();
                renderProducts();
            }
            
            if (currentCartString !== JSON.stringify(cart)) {
                console.log('Cart changed - updating display');
                loadCartFromStorage();
                updateCartDisplay();
            }
            
            if (currentOrdersString !== JSON.stringify(orders)) {
                console.log('Orders changed - updating');
                loadOrdersFromStorage();
            }
        }, 2000); // Check every 2 seconds