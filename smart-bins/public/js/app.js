// Smart Bins - Frontend JavaScript

// Utility function to format dates
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}

// Function to get fill level class based on percentage
function getFillLevelClass(fillLevel) {
    if (fillLevel >= 80) return 'fill-level-high';
    if (fillLevel >= 50) return 'fill-level-medium';
    return 'fill-level-low';
}

// Function to update fill level bars
function updateFillBars() {
    const fillBars = document.querySelectorAll('.fill-bar');
    fillBars.forEach(bar => {
        const fillLevel = parseInt(bar.dataset.fill);
        const fillElement = bar.querySelector('.fill-level');
        const textElement = bar.querySelector('.fill-level-text');
        
        if (fillElement && textElement) {
            fillElement.style.width = fillLevel + '%';
            fillElement.className = 'fill-level ' + getFillLevelClass(fillLevel);
            textElement.textContent = fillLevel + '%';
        }
    });
}

// Function to handle form validation
function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return true;
    
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!input.value.trim()) {
            input.style.borderColor = '#e74c3c';
            isValid = false;
        } else {
            input.style.borderColor = '#ddd';
        }
    });
    
    return isValid;
}

// Function to show/hide loading spinner
function toggleLoading(show = true) {
    let spinner = document.getElementById('loading-spinner');
    
    if (!spinner && show) {
        spinner = document.createElement('div');
        spinner.id = 'loading-spinner';
        spinner.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
        spinner.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0,0,0,0.8);
            color: white;
            padding: 20px;
            border-radius: 8px;
            z-index: 9999;
            font-size: 18px;
        `;
        document.body.appendChild(spinner);
    } else if (spinner && !show) {
        spinner.remove();
    }
}

// Function to show alerts
function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.innerHTML = `
        <i class="fas fa-${type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        ${message}
        <button onclick="this.parentElement.remove()" style="float: right; background: none; border: none; font-size: 18px; cursor: pointer;">&times;</button>
    `;
    
    const container = document.querySelector('.container');
    if (container) {
        container.insertBefore(alertDiv, container.firstChild);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (alertDiv.parentElement) {
                alertDiv.remove();
            }
        }, 5000);
    }
}

// Function to handle AJAX requests
async function makeRequest(url, options = {}) {
    try {
        toggleLoading(true);
        const response = await fetch(url, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Request failed');
        }
        
        return data;
    } catch (error) {
        showAlert(error.message, 'error');
        throw error;
    } finally {
        toggleLoading(false);
    }
}

// Function to confirm actions
function confirmAction(message, callback) {
    if (confirm(message)) {
        callback();
    }
}

// Function to auto-refresh data (for real-time updates)
function startAutoRefresh(intervalMs = 30000) {
    setInterval(() => {
        // Only refresh if page is visible
        if (!document.hidden) {
            window.location.reload();
        }
    }, intervalMs);
}

// Initialize functions when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Update fill level bars
    updateFillBars();
    
    // Add form validation to all forms
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            if (!validateForm(form.id)) {
                e.preventDefault();
                showAlert('Please fill in all required fields.', 'error');
            }
        });
    });
    
    // Add click handlers for delete buttons
    const deleteButtons = document.querySelectorAll('[data-delete]');
    deleteButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const url = this.getAttribute('href') || this.dataset.url;
            const itemType = this.dataset.delete || 'item';
            
            confirmAction(`Are you sure you want to delete this ${itemType}?`, () => {
                if (this.tagName === 'A') {
                    window.location.href = url;
                } else {
                    // Handle form submission
                    const form = document.createElement('form');
                    form.method = 'POST';
                    form.action = url;
                    document.body.appendChild(form);
                    form.submit();
                }
            });
        });
    });
    
    // Auto-refresh for dashboard pages
    if (window.location.pathname.includes('dashboard') || window.location.pathname.includes('admin')) {
        startAutoRefresh(60000); // Refresh every minute
    }
    
    // Show success messages from session
    const urlParams = new URLSearchParams(window.location.search);
    const success = urlParams.get('success');
    if (success) {
        let message = 'Operation completed successfully.';
        switch (success) {
            case 'created':
                message = 'Item created successfully.';
                break;
            case 'updated':
                message = 'Item updated successfully.';
                break;
            case 'deleted':
                message = 'Item deleted successfully.';
                break;
        }
        showAlert(message, 'success');
    }
});

// Quiz functionality
function submitQuiz() {
    const form = document.getElementById('quiz-form');
    if (!form) return;
    
    const answers = [];
    const questions = form.querySelectorAll('.question');
    
    questions.forEach((question, index) => {
        const selectedOption = question.querySelector('input[type="radio"]:checked');
        if (selectedOption) {
            answers.push(parseInt(selectedOption.value));
        } else {
            answers.push(-1); // No answer selected
        }
    });
    
    // Check if all questions are answered
    if (answers.includes(-1)) {
        showAlert('Please answer all questions before submitting.', 'error');
        return;
    }
    
    // Submit the form
    const hiddenInput = document.createElement('input');
    hiddenInput.type = 'hidden';
    hiddenInput.name = 'answers';
    hiddenInput.value = JSON.stringify(answers);
    form.appendChild(hiddenInput);
    
    form.submit();
}

// Export functions for use in other scripts
window.SmartBins = {
    formatDate,
    getFillLevelClass,
    updateFillBars,
    validateForm,
    toggleLoading,
    showAlert,
    makeRequest,
    confirmAction,
    submitQuiz
};