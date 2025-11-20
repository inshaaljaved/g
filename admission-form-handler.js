// Handle form submission
document.addEventListener('DOMContentLoaded', function() {
    const admissionForm = document.getElementById('admissionForm');
    
    if (admissionForm) {
        console.log('Found admission form, setting up handler...');
        
        admissionForm.addEventListener('submit', function(event) {
            event.preventDefault();
            console.log('Processing form submission...');
            
            // Collect form data
            const formData = {
                studentName: document.getElementById('student-name').value,
                fatherName: document.getElementById('father-name').value,
                dob: document.getElementById('dob').value,
                program: document.getElementById('program').value,
                phone: document.getElementById('phone').value,
                previousSchool: document.getElementById('previous-school')?.value || '',
                address: document.getElementById('address').value,
                documents: document.getElementById('documents')?.files?.length + ' files attached',
                status: 'New',
                timestamp: new Date().toISOString(),
                source: window.location.pathname
            };

            console.log('Collected form data:', formData);

            try {
                // Get existing forms
                let forms = JSON.parse(localStorage.getItem('admissionForms') || '[]');
                let counters = JSON.parse(localStorage.getItem('formCounters') || '{"admission":0}');
                
                // Increment counter
                counters.admission = (counters.admission || 0) + 1;
                
                // Add form ID
                formData.id = 'AD' + String(counters.admission).padStart(3, '0');
                
                // Add to forms array
                forms.push(formData);
                
                // Save back to localStorage
                localStorage.setItem('admissionForms', JSON.stringify(forms));
                localStorage.setItem('formCounters', JSON.stringify(counters));
                
                console.log('Form saved successfully:', formData);
                
                // Show success message
                const successDiv = document.createElement('div');
                successDiv.className = 'success-message';
                successDiv.innerHTML = `
                    <div class="success-content">
                        <i class="fas fa-check-circle"></i>
                        <h3>Admission form submitted successfully!</h3>
                        <p>Your Reference ID: <strong>${formData.id}</strong></p>
                        <p>Please save this ID for future reference.</p>
                        <button onclick="this.closest('.success-message').remove()">Close</button>
                    </div>
                `;
                document.body.appendChild(successDiv);
                
                // Reset form
                event.target.reset();
                
            } catch (error) {
                console.error('Error saving form:', error);
                
                // Show error message
                const errorDiv = document.createElement('div');
                errorDiv.className = 'success-message';
                errorDiv.innerHTML = `
                    <div class="success-content error">
                        <i class="fas fa-exclamation-circle" style="color: #e53e3e;"></i>
                        <h3 style="color: #e53e3e;">Error</h3>
                        <p>An error occurred while saving your application. Please try again.</p>
                        <button onclick="this.closest('.success-message').remove()">Close</button>
                    </div>
                `;
                document.body.appendChild(errorDiv);
            }
        });
    }
});