document.addEventListener('DOMContentLoaded', function() {
    // Handle Contact Form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = {
                id: Date.now().toString(),
                timestamp: new Date().toISOString(),
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
                subject: document.getElementById('subject').value,
                message: document.getElementById('message').value,
                status: 'New'
            };
            
            // Get existing forms or initialize empty array
            let contactForms = JSON.parse(localStorage.getItem('contactForms') || '[]');
            
            // Add new form data
            contactForms.push(formData);
            
            // Save back to localStorage
            localStorage.setItem('contactForms', JSON.stringify(contactForms));
            
            // Show success message
            showSuccessMessage();
            
            // Reset form
            this.reset();
        });
    }
    
    // Load contact form data if on the right page
    loadContactFormData();

    // Handle Admission Form
    const admissionForm = document.getElementById('admissionForm');
    if (admissionForm) {
        admissionForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = {
                id: 'AD' + Date.now().toString(),
                timestamp: new Date().toISOString(),
                studentName: document.getElementById('student-name').value,
                fatherName: document.getElementById('father-name').value,
                dob: document.getElementById('dob').value,
                program: document.getElementById('program').value,
                phone: document.getElementById('phone').value,
                previousSchool: document.getElementById('previous-school').value,
                address: document.getElementById('address').value,
                status: 'New'
            };
            
            // Get existing forms or initialize empty array
            let admissionForms = JSON.parse(localStorage.getItem('admissionForms') || '[]');
            
            // Add new form data
            admissionForms.push(formData);
            
            // Save back to localStorage
            localStorage.setItem('admissionForms', JSON.stringify(admissionForms));
            
            // Show success message
            showSuccessMessage('Admission Application Submitted', 'Your application has been submitted successfully. We will review it and get back to you soon.');
            
            // Reset form
            this.reset();
        });
    }
});

function showSuccessMessage(title = 'Thank You!', message = 'Your message has been sent successfully.') {
    // Create success message overlay
    const overlay = document.createElement('div');
    overlay.className = 'success-message';
    overlay.innerHTML = `
        <div class="success-content">
            <i class="fas fa-check-circle"></i>
            <h3>${title}</h3>
            <p>${message}</p>
            <button onclick="this.closest('.success-message').remove()">Close</button>
        </div>
    `;
    
    // Add to page
    document.body.appendChild(overlay);
    
    // Remove after 5 seconds
    setTimeout(() => {
        if (overlay.parentNode) {
            overlay.remove();
        }
    }, 5000);
}

function loadContactFormData() {
    const contactFormsTable = document.getElementById('contactFormsTable');
    if (!contactFormsTable) return;
    
    const contactForms = JSON.parse(localStorage.getItem('contactForms') || '[]');
    
    contactFormsTable.innerHTML = contactForms
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .map(form => `
            <tr>
                <td>${new Date(form.timestamp).toLocaleDateString()}</td>
                <td>${form.name}</td>
                <td>${form.email}</td>
                <td>${form.phone || 'N/A'}</td>
                <td>${form.subject}</td>
                <td>
                    <div class="message-preview" title="${form.message}">
                        ${form.message.substring(0, 50)}${form.message.length > 50 ? '...' : ''}
                    </div>
                </td>
                <td>
                    <span class="status-badge status-${form.status?.toLowerCase() || 'new'}">
                        ${form.status || 'New'}
                    </span>
                </td>
                <td>
                    <button class="action-btn" onclick="viewContactDetails('${form.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                </td>
            </tr>
        `).join('');
}

function viewContactDetails(id) {
    const contactForms = JSON.parse(localStorage.getItem('contactForms') || '[]');
    const form = contactForms.find(f => f.id === id);
    if (!form) return;
    
    const overlay = document.createElement('div');
    overlay.className = 'success-message';
    overlay.innerHTML = `
        <div class="success-content">
            <h3>Contact Form Details</h3>
            <p><strong>Date:</strong> ${new Date(form.timestamp).toLocaleString()}</p>
            <p><strong>Name:</strong> ${form.name}</p>
            <p><strong>Email:</strong> ${form.email}</p>
            <p><strong>Phone:</strong> ${form.phone || 'N/A'}</p>
            <p><strong>Subject:</strong> ${form.subject}</p>
            <p><strong>Message:</strong> ${form.message}</p>
            <p><strong>Status:</strong> ${form.status || 'New'}</p>
            <button onclick="this.closest('.success-message').remove()">Close</button>
        </div>
    `;
    
    document.body.appendChild(overlay);
}

function exportContactData() {
    const contactForms = JSON.parse(localStorage.getItem('contactForms') || '[]');
    const csvContent = "data:text/csv;charset=utf-8,"
        + "Date,Name,Email,Phone,Subject,Message,Status\n"
        + contactForms.map(form => {
            return `${new Date(form.timestamp).toLocaleDateString()},`
                + `"${form.name}",`
                + `"${form.email}",`
                + `"${form.phone || ''}",`
                + `"${form.subject}",`
                + `"${form.message.replace(/"/g, '""')}",`
                + `${form.status || 'New'}`;
        }).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "contact_forms.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function printContactSheet() {
    window.print();
}