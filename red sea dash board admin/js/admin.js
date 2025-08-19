   let admins = [];
        let adminIdCounter = 1;

        // Show alert message
        function showAlert(message, type = 'success') {
            const alertContainer = document.getElementById('alertContainer');
            const alertDiv = document.createElement('div');
            alertDiv.className = `alert alert-${type}`;
            alertDiv.textContent = message;
            
            alertContainer.innerHTML = '';
            alertContainer.appendChild(alertDiv);
            
            setTimeout(() => {
                alertDiv.remove();
            }, 3000);
        }

        // Show add form
        function showAddForm() {
            const form = document.getElementById('addAdminForm');
            form.classList.add('active');
            form.scrollIntoView({ behavior: 'smooth' });
        }

        // Hide add form
        function hideAddForm() {
            const form = document.getElementById('addAdminForm');
            form.classList.remove('active');
            document.getElementById('adminForm').reset();
            document.getElementById('imagePreview').innerHTML = '';
        }

        // Show delete all confirmation
        function showDeleteAllConfirm() {
            if (admins.length === 0) {
                showAlert('No admins to delete!', 'error');
                return;
            }
            
            if (confirm('Are you sure you want to delete ALL admins? This action cannot be undone!')) {
                admins = [];
                renderAdmins();
                showAlert('All admins have been deleted successfully!', 'success');
            }
        }

        // Image preview handler
        document.getElementById('adminImage').addEventListener('change', function(e) {
            const file = e.target.files[0];
            const preview = document.getElementById('imagePreview');
            
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    preview.innerHTML = `<img src="${e.target.result}" alt="Image Preview">`;
                };
                reader.readAsDataURL(file);
            } else {
                preview.innerHTML = '';
            }
        });

        // Form submit handler
        document.getElementById('adminForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const imageFile = formData.get('adminImage');
            
            // Validate inputs
            const name = formData.get('adminName').trim();
            const email = formData.get('adminEmail').trim();
            const phone = formData.get('adminPhone').trim();
            const password = formData.get('adminPassword').trim();

            if (!name || !email || !phone || !password) {
                showAlert('Please fill in all required fields!', 'error');
                return;
            }

            // Check if email already exists
            if (admins.some(admin => admin.email === email)) {
                showAlert('An admin with this email already exists!', 'error');
                return;
            }

            const admin = {
                id: adminIdCounter++,
                name: name,
                email: email,
                phone: phone,
                password: '••••••••', // Hide password for security
                originalPassword: password, // Store original for demo purposes
                image: null
            };

            // Handle image
            if (imageFile && imageFile.size > 0) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    admin.image = e.target.result;
                    addAdmin(admin);
                };
                reader.readAsDataURL(imageFile);
            } else {
                addAdmin(admin);
            }
        });

        function addAdmin(admin) {
            admins.push(admin);
            renderAdmins();
            hideAddForm();
            showAlert('Admin added successfully!', 'success');
        }

        function deleteAdmin(adminId) {
            const admin = admins.find(a => a.id === adminId);
            if (confirm(`Are you sure you want to delete admin "${admin.name}"?`)) {
                admins = admins.filter(admin => admin.id !== adminId);
                renderAdmins();
                showAlert('Admin deleted successfully!', 'success');
            }
        }

        function renderAdmins() {
            const adminsList = document.getElementById('adminsList');
            
            if (admins.length === 0) {
                adminsList.innerHTML = '<div class="no-admins">No admins added yet</div>';
                return;
            }

            adminsList.innerHTML = admins.map(admin => `
                <div class="admin-card">
                    ${admin.image ? 
                        `<img src="${admin.image}" alt="${admin.name}" class="admin-avatar">` :
                        `<div class="admin-avatar default">${admin.name.charAt(0).toUpperCase()}</div>`
                    }
                    <div class="admin-info">
                        <div class="admin-name">${admin.name}</div>
                        <div class="admin-details">
                            <div>📧 ${admin.email}</div>
                            <div>📱 ${admin.phone}</div>
                            <div>🔐 ${admin.password}</div>
                        </div>
                    </div>
                    <div class="admin-actions">
                        <button class="btn btn-danger" onclick="deleteAdmin(${admin.id})">Delete</button>
                    </div>
                </div>
            `).join('');
        }

        // Initial render
        renderAdmins();

        // Add some sample data for demo
        setTimeout(() => {
            const sampleAdmin = {
                id: adminIdCounter++,
                name: 'John Doe',
                email: 'john@example.com',
                phone: '+962 79 123 4567',
                password: '••••••••',
                originalPassword: 'admin123',
                image: null
            };
            admins.push(sampleAdmin);
            renderAdmins();
        }, 1000);