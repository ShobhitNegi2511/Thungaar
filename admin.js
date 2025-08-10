// Real-time sync configuration - same keys as main site
        const STORAGE_KEYS = {
            PRODUCTS: 'thungaarProducts',
            CART: 'thungaarCart',
            SETTINGS: 'thungaarSettings',
            ORDERS: 'thungaarOrders'
        };

        let products = [];
        let orders = [];
        let editingProductId = null;
        let currentImageData = null;
        let editImageData = null;
        let settings = {};

        // Storage event listener for cross-tab synchronization
        window.addEventListener('storage', function(e) {
            if (e.key === STORAGE_KEYS.PRODUCTS) {
                console.log('Products updated externally - syncing admin panel...');
                showSyncStatus('syncing');
                loadProductsFromStorage();
                loadProductsTable();
                updateDashboardStats();
                setTimeout(() => showSyncStatus('synced'), 1000);
            } else if (e.key === STORAGE_KEYS.ORDERS) {
                console.log('Orders updated externally - syncing admin panel...');
                showSyncStatus('syncing');
                loadOrdersFromStorage();
                loadOrdersTable();
                updateDashboardStats();
                setTimeout(() => showSyncStatus('synced'), 1000);
            }
        });

        // Custom Alert/Confirm functions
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

        // Sync status indicator
        function showSyncStatus(status) {
            const syncStatus = document.getElementById('syncStatus');
            syncStatus.className = 'sync-status';
            
            switch(status) {
                case 'synced':
                    syncStatus.classList.add('synced');
                    syncStatus.innerHTML = '<i class="fas fa-check-circle"></i> Connected & Synced';
                    break;
                case 'syncing':
                    syncStatus.classList.add('syncing');
                    syncStatus.innerHTML = '<i class="fas fa-sync-alt fa-spin"></i> Syncing...';
                    break;
                case 'error':
                    syncStatus.classList.add('error');
                    syncStatus.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Sync Error';
                    break;
            }
        }

        // Default product data - same as main site
        const defaultProducts = [
            {
                id: 1,
                name: "Traditional Godhwal Mix",
                price: 250,
                weight: "500g",
                quantity: 100, // Added quantity
                description: "Authentic village-style Godhwal mix made with traditional spices and methods",
                imageData: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTYiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5UcmFkaXRpb25hbCBHb2Rod2FsIE1peDwvdGV4dD48L3N2Zz4=",
            },
            {
                id: 2,
                name: "Village Special Flour",
                price: 180,
                weight: "1kg",
                quantity: 50, // Added quantity
                description: "Stone-ground flour from locally grown wheat, preserving all nutrients",
                imageData: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTYiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5WaWxsYWdlIFNwZWNpYWwgRmxvdXI8L3RleHQ+PC9zdmc+",
            },
            {
                id: 3,
                name: "Homemade Pickles",
                price: 320,
                weight: "500g",
                quantity: 20, // Added quantity
                description: "Traditional pickles made with fresh vegetables and authentic spices",
                imageData: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTYiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5Ob21lbWFkZSBQaWNrbGVzPC90ZXh0Pjwvc3ZnPg==",
            },
            {
                id: 4,
                name: "Village Honey",
                price: 450,
                weight: "500g",
                quantity: 10, // Added quantity
                description: "Pure, raw honey collected from local beekeepers in our village",
                imageData: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTYiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5WaWxsYWdlIEhvbmV5PC90ZXh0Pjwvc3ZnPg==",
            },
            {
                id: 5,
                name: "Traditional Ghee",
                price: 680,
                weight: "500g",
                quantity: 5, // Added quantity
                description: "Pure cow ghee made using traditional churning methods",
                imageData: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTYiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5UcmFkaXRpb25hbCBHaGVlPC90ZXh0Pjwvc3ZnPg==",
            },
            {
                id: 6,
                name: "Village Spice Mix",
                price: 200,
                weight: "250g",
                quantity: 100, // Added quantity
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

        // Storage functions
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

        function saveProductsToStorage() {
            localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
            showSyncStatus('syncing');
            setTimeout(() => showSyncStatus('synced'), 800);
        }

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

        function saveSettingsToStorage() {
            localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
            showSyncStatus('syncing');
            setTimeout(() => showSyncStatus('synced'), 800);
        }

        // Orders management functions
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

        function saveOrdersToStorage() {
            localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
            showSyncStatus('syncing');
            setTimeout(() => showSyncStatus('synced'), 800);
        }

        function loadOrdersTable() {
            const tbody = document.getElementById('ordersTableBody');
            const container = document.getElementById('ordersTableContainer');
            
            if (!orders || orders.length === 0) {
                container.innerHTML = `
                    <div class="no-products-admin">
                        <i class="fas fa-shopping-cart"></i>
                        <h3>No Orders Yet</h3>
                        <p>Orders will appear here once customers start placing orders.</p>
                    </div>
                `;
                return;
            }

            // Restore table if it was replaced with no-orders message
            if (!document.getElementById('ordersTableBody')) {
                container.innerHTML = `
                    <table class="orders-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer Details</th>
                                <th>Products</th>
                                <th>Total</th>
                                <th>Status</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="ordersTableBody"></tbody>
                    </table>
                `;
            }

            const newTbody = document.getElementById('ordersTableBody');
            newTbody.innerHTML = orders.map(order => `
                <tr>
                    <td>${order.orderId}</td>
                    <td>
                        <strong>${order.customerName || 'N/A'}</strong><br>
                        <small>${order.customerEmail || 'N/A'}</small><br>
                        <small>${order.customerPhone || 'N/A'}</small>
                    </td>
                    <td>
                        ${order.items.map(item => `${item.name} × ${item.quantity}`).join('<br>')}
                    </td>
                    <td>₹${order.total}</td>
                    <td>
                        <span class="status-badge status-${order.status.toLowerCase()}">${order.status}</span>
                    </td>
                    <td>${new Date(order.date).toLocaleDateString()}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-edit" onclick="updateOrderStatus('${order.orderId}', 'processing')">
                                <i class="fas fa-cog"></i> Process
                            </button>
                            <button class="btn-edit" onclick="updateOrderStatus('${order.orderId}', 'shipped')">
                                <i class="fas fa-shipping-fast"></i> Ship
                            </button>
                            <button class="btn-edit" onclick="updateOrderStatus('${order.orderId}', 'delivered')">
                                <i class="fas fa-check"></i> Deliver
                            </button>
                        </div>
                    </td>
                </tr>
            `).join('');
        }

        function updateOrderStatus(orderId, newStatus) {
            const orderIndex = orders.findIndex(o => o.orderId === orderId);
            if (orderIndex !== -1) {
                orders[orderIndex].status = newStatus;
                saveOrdersToStorage();
                loadOrdersTable();
                showCustomAlert(`Order ${orderId} status updated to ${newStatus}`);
            }
        }

        // Image handling functions
        function handleImageUpload(input, previewId) {
            const file = input.files[0];
            if (!file) return;

            // Validate file type
            if (!file.type.startsWith('image/')) {
                showCustomAlert('Please select a valid image file.');
                input.value = '';
                return;
            }

            // Validate file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                showCustomAlert('Image size should be less than 5MB.');
                input.value = '';
                return;
            }

            const reader = new FileReader();
            reader.onload = function(e) {
                const base64Data = e.target.result;
                
                // Store the image data
                if (previewId === 'productImagePreview') {
                    currentImageData = base64Data;
                } else if (previewId === 'editProductImagePreview') {
                    editImageData = base64Data;
                }

                // Show preview
                const previewContainer = document.getElementById(previewId);
                const previewImg = document.getElementById(previewId + 'Img');
                
                previewImg.src = base64Data;
                previewContainer.style.display = 'block';
            };
            reader.readAsDataURL(file);
        }

        function removeImage(previewId, inputId) {
            const previewContainer = document.getElementById(previewId);
            const input = document.getElementById(inputId);
            
            previewContainer.style.display = 'none';
            input.value = '';
            
            // Clear stored image data
            if (previewId === 'productImagePreview') {
                currentImageData = null;
            } else if (previewId === 'editProductImagePreview') {
                editImageData = null;
            }
        }

        // Drag and drop functionality
        function setupDragAndDrop() {
            const uploadContainers = document.querySelectorAll('.file-upload-container');
            
            uploadContainers.forEach(container => {
                container.addEventListener('dragover', function(e) {
                    e.preventDefault();
                    container.classList.add('dragover');
                });

                container.addEventListener('dragleave', function(e) {
                    e.preventDefault();
                    container.classList.remove('dragover');
                });

                container.addEventListener('drop', function(e) {
                    e.preventDefault();
                    container.classList.remove('dragover');
                    
                    const files = e.dataTransfer.files;
                    if (files.length > 0) {
                        const input = container.querySelector('input[type="file"]');
                        input.files = files;
                        
                        // Trigger the change event
                        const event = new Event('change', { bubbles: true });
                        input.dispatchEvent(event);
                    }
                });
            });
        }

        // Tab management
        function showTab(tabName, btn) {
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            document.querySelectorAll('.tab-btn').forEach(b => {
                b.classList.remove('active');
            });

            document.getElementById(tabName).classList.add('active');
            btn.classList.add('active');

            if (tabName === 'products') {
                loadProductsTable();
            } else if (tabName === 'orders') {
                loadOrdersTable();
            } else if (tabName === 'settings') {
                loadSettingsForm();
            }
        }

        // Product management
        function addProduct() {
            const name = document.getElementById('productName').value.trim();
            const price = document.getElementById('productPrice').value;
            const weight = document.getElementById('productWeight').value.trim();
            const quantity = document.getElementById('productQuantity').value;
            const description = document.getElementById('productDescription').value.trim();

            if (!name || !price || !weight || !quantity || !description) {
                showCustomAlert('Please fill all fields');
                return;
            }

            if (!currentImageData) {
                showCustomAlert('Please upload a product image');
                return;
            }

            const newProduct = {
                id: Date.now(),
                name: name,
                price: parseInt(price),
                weight: weight,
                quantity: parseInt(quantity), // Added quantity
                imageData: currentImageData,
                description: description
            };

            products.push(newProduct);
            saveProductsToStorage();
            loadProductsTable();
            updateDashboardStats();

            // Clear form
            clearProductForm();

            showCustomAlert('Product added successfully! The change will appear on the main site immediately.');
        }

        function clearProductForm() {
            document.getElementById('productName').value = '';
            document.getElementById('productPrice').value = '';
            document.getElementById('productWeight').value = '';
            document.getElementById('productQuantity').value = ''; // Clear quantity
            document.getElementById('productDescription').value = '';
            removeImage('productImagePreview', 'productImage');
        }

        function loadProductsTable() {
            const tbody = document.getElementById('productsTableBody');
            const container = document.getElementById('productsTableContainer');
            
            if (!products || products.length === 0) {
                container.innerHTML = `
                    <div class="no-products-admin">
                        <i class="fas fa-box-open"></i>
                        <h3>No Products Found</h3>
                        <p>Add your first product using the form above to get started.</p>
                    </div>
                `;
                return;
            }

            // Restore table if it was replaced with no-products message
            if (!document.getElementById('productsTableBody')) {
                container.innerHTML = `
                    <table class="products-table">
                        <thead>
                            <tr>
                                <th>Image</th>
                                <th>Name</th>
                                <th>Price</th>
                                <th>Weight</th>
                                <th>Quantity</th>
                                <th>Description</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="productsTableBody"></tbody>
                    </table>
                `;
            }

            const newTbody = document.getElementById('productsTableBody');
            newTbody.innerHTML = products.map(product => `
                <tr>
                    <td><img src="${product.imageData || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBmaWxsPSIjRTBFMEUwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMCIgZmlsbD0iIzMzMzMzMyIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk4vQTwvdGV4dD48L3N2Zz4='}" alt="${product.name}" onerror="this.onerror=null;this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBmaWxsPSIjRTBFMEUwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMCIgZmlsbD0iIzMzMzMzMyIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk4vQTwvdGV4dD48L3N2Zz4=';"/></td>
                    <td>${product.name}</td>
                    <td>₹${product.price}</td>
                    <td>${product.weight}</td>
                    <td>${product.quantity}</td> {/* Display quantity */}
                    <td style="max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${product.description}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-edit" onclick="editProduct(${product.id})">
                                <i class="fas fa-edit"></i> Edit
                            </button>
                            <button class="btn-delete" onclick="deleteProduct(${product.id})">
                                <i class="fas fa-trash"></i> Delete
                            </button>
                        </div>
                    </td>
                </tr>
            `).join('');
        }

        function editProduct(id) {
            const product = products.find(p => p.id === id);
            if (!product) return;

            editingProductId = id;
            
            document.getElementById('editProductName').value = product.name;
            document.getElementById('editProductPrice').value = product.price;
            document.getElementById('editProductWeight').value = product.weight;
            document.getElementById('editProductQuantity').value = product.quantity; // Set quantity
            document.getElementById('editProductDescription').value = product.description;

            // Show existing image if available
            if (product.imageData) {
                editImageData = product.imageData;
                const previewContainer = document.getElementById('editProductImagePreview');
                const previewImg = document.getElementById('editProductImagePreviewImg');
                
                previewImg.src = product.imageData;
                previewContainer.style.display = 'block';
            }

            document.getElementById('editModal').style.display = 'block';
        }

        function updateProduct() {
            if (!editingProductId) return;

            const productIndex = products.findIndex(p => p.id === editingProductId);
            if (productIndex === -1) return;

            const name = document.getElementById('editProductName').value.trim();
            const price = document.getElementById('editProductPrice').value;
            const weight = document.getElementById('editProductWeight').value.trim();
            const quantity = document.getElementById('editProductQuantity').value; // Get quantity
            const description = document.getElementById('editProductDescription').value.trim();

            if (!name || !price || !weight || !quantity || !description) {
                showCustomAlert('Please fill all fields');
                return;
            }

            if (!editImageData) {
                showCustomAlert('Please upload a product image');
                return;
            }

            products[productIndex] = {
                ...products[productIndex],
                name: name,
                price: parseInt(price),
                weight: weight,
                quantity: parseInt(quantity), // Update quantity
                imageData: editImageData,
                description: description
            };

            saveProductsToStorage();
            loadProductsTable();
            closeEditModal();
            showCustomAlert('Product updated successfully! The change will appear on the main site immediately.');
        }

        function deleteProduct(id) {
            showCustomConfirm('Are you sure you want to delete this product? This action cannot be undone.', (result) => {
                if (result) {
                    products = products.filter(p => p.id !== id);
                    saveProductsToStorage();
                    loadProductsTable();
                    updateDashboardStats();
                    showCustomAlert('Product deleted successfully! The change will appear on the main site immediately.');
                }
            });
        }

        function closeEditModal() {
            document.getElementById('editModal').style.display = 'none';
            editingProductId = null;
            editImageData = null;
            removeImage('editProductImagePreview', 'editProductImage');
        }

        // Dashboard functions
        function updateDashboardStats() {
            document.getElementById('totalProducts').textContent = products.length;
            document.getElementById('totalOrders').textContent = orders.length;
            
            const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
            document.getElementById('totalRevenue').textContent = `₹${totalRevenue}`;
            
            const pendingOrders = orders.filter(order => order.status === 'pending').length;
            document.getElementById('pendingOrders').textContent = pendingOrders;
        }

        // Settings functions  
        function loadSettingsForm() {
            document.getElementById('siteName').value = settings.siteName || '';
            document.getElementById('siteTagline').value = settings.siteTagline || '';
            document.getElementById('razorpayKey').value = settings.razorpayKey || '';
            document.getElementById('deliveryCharge').value = settings.deliveryCharge || 0;
            document.getElementById('aboutText').value = settings.aboutText || '';
        }

        function saveSettings() {
            settings = {
                siteName: document.getElementById('siteName').value.trim(),
                siteTagline: document.getElementById('siteTagline').value.trim(),
                razorpayKey: document.getElementById('razorpayKey').value.trim(),
                deliveryCharge: parseInt(document.getElementById('deliveryCharge').value) || 0,
                aboutText: document.getElementById('aboutText').value.trim()
            };

            saveSettingsToStorage();
            showCustomAlert('Settings saved successfully! Changes will reflect on the main site immediately.');
        }

        // Navigation functions
        function viewMainSite() {
            window.open('index.html', '_blank');
        }

        function logout() {
            showCustomConfirm('Are you sure you want to logout?', (result) => {
                if (result) {
                    showCustomAlert('Logged out successfully!');
                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 1000);
                }
            });
        }

        // Modal handling
        window.onclick = function(event) {
            const modal = document.getElementById('editModal');
            if (event.target === modal) {
                closeEditModal();
            }
        }

        // Initialize application
        function initializeAdmin() {
            // Load data from storage
            loadProductsFromStorage();
            loadOrdersFromStorage();
            loadSettingsFromStorage();
            
            // Update UI
            loadProductsTable();
            loadOrdersTable();
            updateDashboardStats();
            setupDragAndDrop();
            
            // Set initial sync status
            showSyncStatus('synced');
            
            console.log('Admin panel initialized with real-time sync');
        }

        // Initialize on DOM load
        document.addEventListener('DOMContentLoaded', initializeAdmin);

        // Periodic sync check (fallback)
        setInterval(() => {
            const currentProductsString = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
            if (currentProductsString && currentProductsString !== JSON.stringify(products)) {
                console.log('External product changes detected - syncing admin panel');
                loadProductsFromStorage();
                loadProductsTable();
                updateDashboardStats();
            }
        }, 3000);