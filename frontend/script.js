class PhoneRegistration {
    constructor() {
        this.apiBaseUrl = 'http://localhost:3000';
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadRecentRegistrations();
    }

    bindEvents() {
        const form = document.getElementById('registrationForm');
        form.addEventListener('submit', (e) => this.handleSubmit(e));

        const phoneInput = document.getElementById('phone');
        phoneInput.addEventListener('input', (e) => this.validatePhoneInput(e));
        
        
        const calculateBtn = document.getElementById('calculateBtn');
        if (calculateBtn) {
            calculateBtn.addEventListener('click', () => this.calculateValidNumbers());
        }
    }

    validatePhoneInput(e) {
        let value = e.target.value;
        
        value = value.replace(/[^\d]/g, '');
        
        value = value.substring(0, 6);
        e.target.value = value;
    }

    async handleSubmit(e) {
        e.preventDefault();

        const submitBtn = document.getElementById('submitBtn');
        const originalText = submitBtn.textContent;

        try {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Doğrulanıyor...';
            submitBtn.classList.add('loading');

            const formData = {
                name: document.getElementById('name').value.trim(),
                email: document.getElementById('email').value.trim(),
                phone: document.getElementById('phone').value
            };

            if (!this.validateForm(formData)) {
                return;
            }

            const response = await this.makeApiCall('/registration', 'POST', formData);
            this.handleApiResponse(response);

        } catch (error) {
            this.showMessage(error.message || 'Bir hata oluştu. Lütfen tekrar deneyin.', 'error');
            console.error('API Error:', error);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
            submitBtn.classList.remove('loading');
        }
    }

    validateForm(data) {
        if (!data.name) {
            this.showMessage('Lütfen ad soyad giriniz.', 'error');
            return false;
        }

        if (!data.email || !this.isValidEmail(data.email)) {
            this.showMessage('Lütfen geçerli bir e-posta adresi giriniz.', 'error');
            return false;
        }

        if (!data.phone || data.phone.length !== 6) {
            this.showMessage('Lütfen 6 haneli bir telefon numarası giriniz.', 'error');
            return false;
        }

        return true;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    async makeApiCall(endpoint, method, data = null) {
        const url = `${this.apiBaseUrl}${endpoint}`;
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
        };

        if (data) {
            options.body = JSON.stringify(data);
        }

        const response = await fetch(url, options);
        const responseData = await response.json();

        if (!response.ok) {
            const error = new Error(responseData.message || `HTTP error! status: ${response.status}`);
            error.data = responseData;
            throw error;
        }

        return responseData;
    }

    handleApiResponse(response) {
        if (response.status === 'accepted') {
            this.showMessage(response.message, 'success');
            this.clearForm();
            this.loadRecentRegistrations();
        } else {
            this.showMessage(response.message, 'error');
        }
    }

    showMessage(message, type) {
        const messageDiv = document.getElementById('message');
        messageDiv.textContent = message;
        messageDiv.className = `message ${type}`;

        setTimeout(() => {
            messageDiv.textContent = '';
            messageDiv.className = 'message';
        }, 5000);
    }

    clearForm() {
        document.getElementById('name').value = '';
        document.getElementById('email').value = '';
        document.getElementById('phone').value = '';
    }

    async loadRecentRegistrations() {
        try {
            const response = await this.makeApiCall('/registrations', 'GET');
            this.displayRegistrations(response.data);
        } catch (error) {
            console.log('Recent registrations could not be loaded');
        }
    }

    displayRegistrations(registrations) {
        if (!registrations || registrations.length === 0) return;

        const table = document.getElementById('registrationsTable');
        const tbody = document.querySelector('#registrationsList tbody');

        table.style.display = 'block';
        tbody.innerHTML = '';

        registrations.forEach(reg => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${this.escapeHtml(reg.name)}</td>
                <td>${this.escapeHtml(reg.email)}</td>
                <td>${this.escapeHtml(reg.phone)}</td>
                <td>${new Date(reg.created_at).toLocaleString('tr-TR')}</td>
            `;
            tbody.appendChild(row);
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    
    async calculateValidNumbers() {
        const loadingDiv = document.getElementById('calculateLoading');
        const resultDiv = document.getElementById('countResult');
        const calculateBtn = document.getElementById('calculateBtn');

        try {
            
            loadingDiv.style.display = 'block';
            resultDiv.style.display = 'none';
            calculateBtn.disabled = true;
            calculateBtn.textContent = 'Hesaplanıyor...';

            
            const response = await this.makeApiCall('/phone/count', 'GET');

            
            document.getElementById('totalCount').textContent = 
                response.totalValidNumbers.toLocaleString('tr-TR');
            
            
            document.getElementById('countMessage').textContent = response.message;

            
            const numbersGrid = document.getElementById('validNumbersList');
            numbersGrid.innerHTML = '';
            
            const numbersToShow = response.validNumbers.slice(0, 50);
            numbersToShow.forEach(number => {
                const span = document.createElement('span');
                span.className = 'valid-number-item';
                span.textContent = number;
                span.title = 'Click to use this number';
                span.onclick = () => {
                    
                    document.getElementById('phone').value = number;
                    
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    
                    this.showMessage(`Phone number ${number} filled in the form!`, 'success');
                };
                numbersGrid.appendChild(span);
            });

            
            loadingDiv.style.display = 'none';
            resultDiv.style.display = 'block';

        } catch (error) {
            console.error('Calculate error:', error);
            this.showMessage('Failed to calculate valid numbers: ' + error.message, 'error');
            loadingDiv.style.display = 'none';
        } finally {
            
            calculateBtn.disabled = false;
            calculateBtn.textContent = 'Geçerli Numaraları Hesapla';
        }
    }
}


document.addEventListener('DOMContentLoaded', () => {
    new PhoneRegistration();
});