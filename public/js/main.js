// Smart Bins Main JavaScript

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Smart Bins Application Loaded');
    
    // Initialize all components
    initializeTooltips();
    initializeAlerts();
    initializeFormValidation();
    initializeSearchFeatures();
    initializeCharts();
});

// Initialize Bootstrap tooltips
function initializeTooltips() {
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function(tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
}

// Auto-dismiss alerts
function initializeAlerts() {
    const alerts = document.querySelectorAll('.alert:not(.alert-permanent)');
    alerts.forEach(alert => {
        setTimeout(() => {
            const bsAlert = new bootstrap.Alert(alert);
            if (bsAlert) {
                bsAlert.close();
            }
        }, 5000); // Auto-dismiss after 5 seconds
    });
}

// Form validation helpers
function initializeFormValidation() {
    const forms = document.querySelectorAll('.needs-validation');
    
    Array.from(forms).forEach(form => {
        form.addEventListener('submit', function(event) {
            if (!form.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
            }
            form.classList.add('was-validated');
        });
    });
}

// Search functionality
function initializeSearchFeatures() {
    const searchInputs = document.querySelectorAll('.search-input');
    
    searchInputs.forEach(input => {
        let timeout;
        input.addEventListener('input', function() {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                performSearch(this.value, this.dataset.searchTarget);
            }, 300);
        });
    });
}

// Perform search with debouncing
function performSearch(query, target) {
    if (!query || query.length < 2) return;
    
    console.log(`Searching for: ${query} in ${target}`);
    // Implementation would depend on specific search requirements
}

// Initialize charts (placeholder for future implementation)
function initializeCharts() {
    // Chart.js initialization would go here
    console.log('Charts initialized');
}

// Utility Functions

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Format fill level with appropriate color
function formatFillLevel(fillLevel) {
    let className = 'fill-low';
    if (fillLevel >= 90) className = 'fill-full';
    else if (fillLevel >= 70) className = 'fill-high';
    else if (fillLevel >= 50) className = 'fill-medium';
    
    return `<div class="fill-level-bar">
        <div class="fill-level-progress ${className}" style="width: ${fillLevel}%"></div>
    </div>`;
}

// Get status badge HTML
function getStatusBadge(status) {
    const statusConfig = {
        active: { class: 'status-active', icon: 'check-circle', text: 'Active' },
        full: { class: 'status-full', icon: 'exclamation-triangle', text: 'Full' },
        maintenance: { class: 'status-maintenance', icon: 'tools', text: 'Maintenance' },
        damaged: { class: 'status-damaged', icon: 'x-circle', text: 'Damaged' }
    };
    
    const config = statusConfig[status] || statusConfig.active;
    return `<span class="status-badge ${config.class}">
        <i class="bi bi-${config.icon} me-1"></i>${config.text}
    </span>`;
}

// Get waste type icon and color
function getWasteTypeInfo(type) {
    const typeConfig = {
        wet: { icon: '🍃', color: 'success', name: 'Wet Waste' },
        dry: { icon: '🗂️', color: 'danger', name: 'Dry Waste' },
        recyclable: { icon: '♻️', color: 'primary', name: 'Recyclable' }
    };
    
    return typeConfig[type] || typeConfig.dry;
}

// Show loading spinner
function showLoading(element) {
    if (element) {
        element.innerHTML = '<div class="loading-spinner"></div> Loading...';
        element.disabled = true;
    }
}

// Hide loading spinner
function hideLoading(element, originalText) {
    if (element) {
        element.innerHTML = originalText;
        element.disabled = false;
    }
}

// Show toast notification
function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toast-container') || createToastContainer();
    
    const toastEl = document.createElement('div');
    toastEl.className = `toast align-items-center text-white bg-${type} border-0`;
    toastEl.setAttribute('role', 'alert');
    toastEl.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">${message}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;
    
    toastContainer.appendChild(toastEl);
    const toast = new bootstrap.Toast(toastEl);
    toast.show();
    
    // Remove element after toast is hidden
    toastEl.addEventListener('hidden.bs.toast', () => {
        toastEl.remove();
    });
}

// Create toast container if it doesn't exist
function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container position-fixed top-0 end-0 p-3';
    container.style.zIndex = '1050';
    document.body.appendChild(container);
    return container;
}

// Confirm action with modal
function confirmAction(message, callback, options = {}) {
    const modalEl = document.createElement('div');
    modalEl.className = 'modal fade';
    modalEl.innerHTML = `
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">${options.title || 'Confirm Action'}</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <p>${message}</p>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                    <button type="button" class="btn btn-${options.type || 'primary'}" id="confirm-btn">
                        ${options.confirmText || 'Confirm'}
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modalEl);
    const modal = new bootstrap.Modal(modalEl);
    
    document.getElementById('confirm-btn').addEventListener('click', () => {
        callback();
        modal.hide();
    });
    
    modalEl.addEventListener('hidden.bs.modal', () => {
        modalEl.remove();
    });
    
    modal.show();
}

// AJAX helper function
async function apiRequest(url, options = {}) {
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
        },
    };
    
    const config = { ...defaultOptions, ...options };
    
    try {
        const response = await fetch(url, config);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Request failed');
        }
        
        return data;
    } catch (error) {
        console.error('API Request Error:', error);
        showToast(`Error: ${error.message}`, 'danger');
        throw error;
    }
}

// Update bin status in real-time
async function updateBinStatus(binId, newStatus) {
    try {
        showLoading(document.querySelector(`[data-bin-id="${binId}"] .status-update-btn`));
        
        const response = await apiRequest(`/admin/bins/${binId}`, {
            method: 'PUT',
            body: JSON.stringify({ status: newStatus })
        });
        
        // Update UI
        const statusElement = document.querySelector(`[data-bin-id="${binId}"] .status-badge`);
        if (statusElement) {
            statusElement.outerHTML = getStatusBadge(newStatus);
        }
        
        showToast('Bin status updated successfully', 'success');
        
    } catch (error) {
        console.error('Failed to update bin status:', error);
    } finally {
        hideLoading(
            document.querySelector(`[data-bin-id="${binId}"] .status-update-btn`),
            'Update Status'
        );
    }
}

// Real-time updates (if WebSocket is implemented)
function initializeRealTimeUpdates() {
    // WebSocket connection would go here
    console.log('Real-time updates initialized');
}

// Export functions for global use
window.SmartBins = {
    formatDate,
    formatFillLevel,
    getStatusBadge,
    getWasteTypeInfo,
    showLoading,
    hideLoading,
    showToast,
    confirmAction,
    apiRequest,
    updateBinStatus
};

// Service Worker registration (for future PWA features)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}