// Sprinkle App - Main JavaScript

// State Management
const STATE_KEY = 'sprinkle_state';

let state = {
    totalBalance: 0,
    seedBubble: null,
    goalBubbles: [],
    allocationRules: {}, // bubbleId -> percentage
    onboardingCompleted: false
};

// DOM Elements
const welcomeScreen = document.getElementById('welcomeScreen');
const mainContent = document.getElementById('mainContent');
const initialBalanceInput = document.getElementById('initialBalance');
const startBtn = document.getElementById('startBtn');
const totalBalanceEl = document.getElementById('totalBalance');
const bubbleWorld = document.getElementById('bubbleWorld');
const sidePanel = document.getElementById('sidePanel');
const closePanelBtn = document.getElementById('closePanelBtn');
const panelContent = document.getElementById('panelContent');
const addGoalBtn = document.getElementById('addGoalBtn');
const addIncomeBtn = document.getElementById('addIncomeBtn');
const feedbackBtn = document.getElementById('feedbackBtn');
const resetBtn = document.getElementById('resetBtn');
const addGoalModal = document.getElementById('addGoalModal');
const addIncomeModal = document.getElementById('addIncomeModal');
const cancelGoalBtn = document.getElementById('cancelGoalBtn');
const createGoalBtn = document.getElementById('createGoalBtn');
const cancelIncomeBtn = document.getElementById('cancelIncomeBtn');
const addIncomeConfirmBtn = document.getElementById('addIncomeConfirmBtn');

// Initialize App
function init() {
    loadState();

    if (state.seedBubble === null) {
        showWelcomeScreen();
    } else {
        showMainContent();
    }

    setupEventListeners();
}

// Event Listeners
function setupEventListeners() {
    startBtn.addEventListener('click', handleStart);
    addGoalBtn.addEventListener('click', showAddGoalModal);
    addIncomeBtn.addEventListener('click', showAddIncomeModal);
    feedbackBtn.addEventListener('click', () => {
        window.open('https://forms.gle/At6PbducvduGr9j2A', '_blank');
    });
    resetBtn.addEventListener('click', handleReset);
    closePanelBtn.addEventListener('click', closeSidePanel);
    cancelGoalBtn.addEventListener('click', hideAddGoalModal);
    createGoalBtn.addEventListener('click', handleCreateGoal);
    cancelIncomeBtn.addEventListener('click', hideAddIncomeModal);
    addIncomeConfirmBtn.addEventListener('click', handleAddIncome);
}

// Welcome Screen
function showWelcomeScreen() {
    welcomeScreen.classList.remove('hidden');
    mainContent.classList.add('hidden');
}

function hideWelcomeScreen() {
    welcomeScreen.classList.add('hidden');
    mainContent.classList.remove('hidden');
}

function handleStart() {
    const balance = parseAmount(initialBalanceInput.value);

    if (balance === null) {
        showToast('Please enter a valid balance (positive number)', 'error');
        return;
    }

    state.totalBalance = balance;
    state.seedBubble = {
        id: 'seed',
        type: 'seed',
        name: 'Available Funds',
        emoji: '💰',
        currentAmount: balance,
        targetAmount: null
    };

    saveState();
    hideWelcomeScreen();
    showMainContent();

    // Show onboarding if first time
    if (!state.onboardingCompleted) {
        setTimeout(() => startOnboarding(), 500);
    }
}

function showMainContent() {
    hideWelcomeScreen();
    updateTotalBalance();
    renderBubbles();
}

// State Management
function saveState() {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
}

function loadState() {
    const saved = localStorage.getItem(STATE_KEY);
    if (saved) {
        state = JSON.parse(saved);
    }
}

function handleReset() {
    if (confirm('Are you sure you want to reset the app? All data will be lost.')) {
        localStorage.removeItem(STATE_KEY);
        location.reload();
    }
}

// UI Updates
function updateTotalBalance() {
    totalBalanceEl.textContent = formatCurrency(state.totalBalance);
}

function formatCurrency(amount) {
    return '$' + amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Safely parse and round monetary values
function parseAmount(value) {
    const parsed = parseFloat(value);
    if (isNaN(parsed) || parsed < 0) return null;
    return Math.round(parsed * 100) / 100; // Round to 2 decimals
}

// Toast Notifications
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add('show'), 10);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Confetti Animation
function triggerConfetti(element) {
    const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe'];
    const confettiCount = 30;

    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = '50%';
        confetti.style.top = '50%';
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.setProperty('--tx', `${(Math.random() - 0.5) * 200}px`);
        confetti.style.setProperty('--ty', `${(Math.random() - 0.5) * 200}px`);
        confetti.style.setProperty('--r', `${Math.random() * 360}deg`);

        element.appendChild(confetti);

        setTimeout(() => confetti.remove(), 1000);
    }
}

// Bubble Rendering
function renderBubbles() {
    bubbleWorld.innerHTML = '';

    const worldRect = bubbleWorld.getBoundingClientRect();
    const centerX = worldRect.width / 2;
    const centerY = worldRect.height / 2;

    // Render seed bubble at center
    if (state.seedBubble) {
        const seedEl = createBubbleElement(state.seedBubble, centerX, centerY);
        bubbleWorld.appendChild(seedEl);
    }

    // Render goal bubbles in a circle around seed
    const radius = 200;
    state.goalBubbles.forEach((bubble, index) => {
        const angle = (index / state.goalBubbles.length) * 2 * Math.PI;
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);

        const bubbleEl = createBubbleElement(bubble, x, y);
        bubbleWorld.appendChild(bubbleEl);
    });
}

function createBubbleElement(bubble, x, y) {
    const div = document.createElement('div');
    div.className = 'bubble';
    div.dataset.bubbleId = bubble.id;

    if (bubble.type === 'seed') {
        div.classList.add('seed');
    } else {
        div.classList.add('goal');

        // Apply color based on progress
        const progress = bubble.targetAmount > 0 ? (bubble.currentAmount / bubble.targetAmount) * 100 : 0;

        if (bubble.completed) {
            div.classList.add('completed'); // Gold
        } else if (progress >= 75) {
            div.classList.add('progress-high'); // Green
        } else if (progress >= 50) {
            div.classList.add('progress-medium'); // Yellow
        } else {
            div.classList.add('progress-low'); // Red
        }
    }

    // Calculate bubble size based on amount
    const baseSize = 80;
    const maxSize = 200;
    let size = baseSize;

    if (bubble.type === 'goal' && bubble.targetAmount > 0) {
        const progress = Math.min(bubble.currentAmount / bubble.targetAmount, 1);
        size = baseSize + (maxSize - baseSize) * progress;
    } else if (bubble.type === 'seed') {
        size = 120;
    }

    div.style.width = size + 'px';
    div.style.height = size + 'px';
    div.style.left = (x - size / 2) + 'px';
    div.style.top = (y - size / 2) + 'px';

    // Adjust font sizes based on bubble size - more conservative to prevent overflow
    const emojiSize = Math.min(Math.max(20, size * 0.22), 40);
    const nameSize = Math.min(Math.max(10, size * 0.10), 14);
    const progressSize = Math.min(Math.max(10, size * 0.09), 16);
    const amountSize = Math.min(Math.max(8, size * 0.065), 10);

    // Build bubble content with progress ring for goals
    let bubbleHTML = '';

    if (bubble.type === 'goal') {
        const progress = Math.min((bubble.currentAmount / bubble.targetAmount) * 100, 100);
        const circumference = 2 * Math.PI * 45; // radius of 45%
        const offset = circumference - (progress / 100) * circumference;

        // Determine ring color based on progress (complementary to bubble background)
        let ringColor = 'rgba(255, 255, 255, 0.8)'; // default
        if (bubble.completed) {
            ringColor = 'rgba(255, 165, 0, 0.9)'; // Orange for gold bubble
        } else if (progress >= 75) {
            ringColor = 'rgba(255, 255, 255, 0.9)'; // White for green
        } else if (progress >= 50) {
            ringColor = 'rgba(51, 51, 51, 0.7)'; // Dark for yellow
        } else {
            ringColor = 'rgba(255, 255, 255, 0.9)'; // White for red
        }

        bubbleHTML = `
            <svg class="progress-ring" width="100%" height="100%" viewBox="0 0 100 100">
                <circle class="progress-ring-bg" cx="50" cy="50" r="45" />
                <circle class="progress-ring-fill" cx="50" cy="50" r="45"
                        style="stroke-dasharray: ${circumference}; stroke-dashoffset: ${offset}; stroke: ${ringColor};" />
            </svg>
            <div class="bubble-content">
                <div class="bubble-emoji" style="font-size: ${emojiSize}px">${bubble.emoji}</div>
                <div class="bubble-name" style="font-size: ${nameSize}px; max-width: ${size * 0.85}px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${bubble.name}</div>
                <div class="bubble-progress" style="font-size: ${progressSize}px">${progress.toFixed(0)}%</div>
                <div class="bubble-amount" style="font-size: ${amountSize}px; max-width: ${size * 0.85}px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${formatCurrency(bubble.currentAmount)} / ${formatCurrency(bubble.targetAmount)}</div>
            </div>
        `;
    } else {
        bubbleHTML = `
            <div class="bubble-emoji" style="font-size: ${emojiSize}px">${bubble.emoji}</div>
            <div class="bubble-name" style="font-size: ${nameSize}px; max-width: ${size * 0.85}px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${bubble.name}</div>
            <div class="bubble-amount" style="font-size: ${progressSize}px; max-width: ${size * 0.85}px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${formatCurrency(bubble.currentAmount)}</div>
        `;
    }

    div.innerHTML = bubbleHTML;
    div.addEventListener('click', () => openSidePanel(bubble.id));

    // Add animation class
    setTimeout(() => div.classList.add('bubble-appear'), 10);

    return div;
}

// Side Panel
function openSidePanel(bubbleId) {
    const bubble = bubbleId === 'seed' ? state.seedBubble : state.goalBubbles.find(b => b.id === bubbleId);

    if (!bubble) return;

    if (bubble.type === 'seed') {
        renderSeedPanel(bubble);
    } else {
        renderGoalPanel(bubble);
    }

    sidePanel.classList.add('open');
}

function closeSidePanel() {
    sidePanel.classList.remove('open');
}

function renderSeedPanel(bubble) {
    panelContent.innerHTML = `
        <div class="panel-header">
            <div class="panel-emoji">${bubble.emoji}</div>
            <div class="panel-title">${bubble.name}</div>
        </div>

        <div class="panel-stats">
            <div class="stat-row">
                <span class="stat-label">Available Amount:</span>
                <span class="stat-value">${formatCurrency(bubble.currentAmount)}</span>
            </div>
        </div>

        <p style="color: #666; font-size: 14px;">
            Available Funds holds your unassigned money. Create goals and transfer money from here to save for specific targets.
        </p>
    `;
}

function renderGoalPanel(bubble) {
    const progress = bubble.targetAmount > 0 ? (bubble.currentAmount / bubble.targetAmount) * 100 : 0;
    const remaining = Math.max(0, bubble.targetAmount - bubble.currentAmount);

    panelContent.innerHTML = `
        <div class="panel-header">
            <div class="panel-emoji">${bubble.emoji}</div>
            <div class="panel-title">${bubble.name}</div>
        </div>

        <div class="panel-stats">
            <div class="stat-row">
                <span class="stat-label">Current Amount:</span>
                <span class="stat-value">${formatCurrency(bubble.currentAmount)}</span>
            </div>
            <div class="stat-row">
                <span class="stat-label">Target Amount:</span>
                <span class="stat-value">${formatCurrency(bubble.targetAmount)}</span>
            </div>
            <div class="stat-row">
                <span class="stat-label">Remaining:</span>
                <span class="stat-value">${formatCurrency(remaining)}</span>
            </div>
            <div class="stat-row">
                <span class="stat-label">Progress:</span>
                <span class="stat-value">${progress.toFixed(1)}%</span>
            </div>
        </div>

        <div class="progress-bar">
            <div class="progress-fill" style="width: ${Math.min(progress, 100)}%"></div>
        </div>

        <div class="panel-actions">
            ${bubble.currentAmount >= bubble.targetAmount && !bubble.completed ? `
                <div class="action-section" style="background: linear-gradient(135deg, #d4edda, #c3e6cb); border: 2px solid #28a745;">
                    <h4 style="color: #155724;">🎉 Goal Reached!</h4>
                    <p style="color: #155724; font-size: 13px; margin-bottom: 15px;">You've reached your target! Mark it as completed when ready.</p>
                    <button class="btn btn-success" onclick="markAsCompleted('${bubble.id}')">Mark as Completed</button>
                </div>
            ` : ''}

            ${bubble.completed ? `
                <div class="action-section" style="background: linear-gradient(135deg, #fff3cd, #ffeaa7); border: 2px solid #ffc107;">
                    <h4 style="color: #856404;">🏆 Goal Completed!</h4>
                    <p style="color: #856404; font-size: 13px; margin-bottom: 0;">This goal has been completed.</p>
                </div>
            ` : ''}

            <div class="action-section">
                <h4>Add Money from Available Funds</h4>
                <div class="input-group mb-10">
                    <span class="currency">$</span>
                    <input type="number" id="addAmount" placeholder="0.00" step="0.01" min="0.01">
                </div>
                <button class="btn btn-primary" onclick="transferToGoal('${bubble.id}')">Transfer to Goal</button>
            </div>

            <div class="action-section">
                <h4>Return Money to Available Funds</h4>
                <div class="input-group mb-10">
                    <span class="currency">$</span>
                    <input type="number" id="removeAmount" placeholder="0.00" step="0.01" min="0.01">
                </div>
                <button class="btn btn-secondary" onclick="transferFromGoal('${bubble.id}')">Return to Available</button>
            </div>

            <div class="action-section" style="border: 1px solid #dc3545;">
                <h4 style="color: #dc3545;">Delete Goal</h4>
                <p class="help-text" style="margin-bottom: 10px;">Deleting will return all money to Available Funds.</p>
                <button class="btn btn-danger" onclick="deleteGoal('${bubble.id}')">Delete Goal</button>
            </div>
        </div>
    `;
}

// Goal Management
function showAddGoalModal() {
    document.getElementById('goalName').value = '';
    document.getElementById('goalTarget').value = '';
    document.getElementById('goalEmoji').value = '';
    addGoalModal.classList.remove('hidden');
}

function hideAddGoalModal() {
    addGoalModal.classList.add('hidden');
}

function handleCreateGoal() {
    const name = document.getElementById('goalName').value.trim();
    const target = parseAmount(document.getElementById('goalTarget').value);
    const emoji = document.getElementById('goalEmoji').value.trim() || '🎯';

    if (!name) {
        showToast('Please enter a goal name', 'error');
        return;
    }

    if (target === null || target <= 0) {
        showToast('Please enter a valid target amount', 'error');
        return;
    }

    const newGoal = {
        id: 'goal_' + Date.now(),
        type: 'goal',
        name: name,
        emoji: emoji,
        currentAmount: 0,
        targetAmount: target,
        completed: false
    };

    state.goalBubbles.push(newGoal);
    state.allocationRules[newGoal.id] = 0; // Default allocation

    saveState();
    hideAddGoalModal();
    renderBubbles();
    showToast(`Goal "${name}" created!`, 'success');
}

function deleteGoal(bubbleId) {
    if (!confirm('Are you sure you want to delete this goal? All money will be returned to Available Funds.')) {
        return;
    }

    const bubbleIndex = state.goalBubbles.findIndex(b => b.id === bubbleId);
    if (bubbleIndex === -1) return;

    const bubble = state.goalBubbles[bubbleIndex];

    // Return money to seed
    state.seedBubble.currentAmount = parseAmount(state.seedBubble.currentAmount + bubble.currentAmount);

    // Remove bubble
    state.goalBubbles.splice(bubbleIndex, 1);
    delete state.allocationRules[bubbleId];

    saveState();
    closeSidePanel();
    renderBubbles();
    showToast(`Goal "${bubble.name}" deleted`, 'success');
}

function markAsCompleted(bubbleId) {
    const bubble = state.goalBubbles.find(b => b.id === bubbleId);
    if (!bubble) return;

    bubble.completed = true;

    saveState();
    renderBubbles();

    // Trigger confetti after re-render
    setTimeout(() => {
        const bubbleEl = document.querySelector(`[data-bubble-id="${bubbleId}"]`);
        if (bubbleEl) {
            triggerConfetti(bubbleEl);
        }
    }, 100);

    openSidePanel(bubbleId); // Refresh panel
    showToast(`🎉 Congratulations! "${bubble.name}" completed!`, 'success');
}

// Money Transfers
window.transferToGoal = function(bubbleId) {
    const amount = parseAmount(document.getElementById('addAmount').value);

    if (amount === null || amount <= 0) {
        showToast('Please enter a valid amount', 'error');
        return;
    }

    if (amount > state.seedBubble.currentAmount) {
        showToast('Insufficient funds in Available Funds', 'error');
        return;
    }

    const bubble = state.goalBubbles.find(b => b.id === bubbleId);
    if (!bubble) return;

    // Prevent overfunding - cap at target amount
    const remaining = bubble.targetAmount - bubble.currentAmount;
    const actualAmount = Math.min(amount, remaining);

    if (actualAmount <= 0) {
        showToast('Goal already fully funded! Edit the target to add more.', 'error');
        return;
    }

    if (actualAmount < amount) {
        showToast(`Only ${formatCurrency(actualAmount)} needed to reach goal. Transferred that amount.`, 'success');
    }

    const wasNotComplete = bubble.currentAmount < bubble.targetAmount;

    state.seedBubble.currentAmount = parseAmount(state.seedBubble.currentAmount - actualAmount);
    bubble.currentAmount = parseAmount(bubble.currentAmount + actualAmount);

    // Check if goal just reached
    const isNowComplete = bubble.currentAmount >= bubble.targetAmount;
    if (wasNotComplete && isNowComplete) {
        saveState();
        renderBubbles();

        // Trigger celebration after re-render
        setTimeout(() => {
            const bubbleEl = document.querySelector(`[data-bubble-id="${bubbleId}"]`);
            if (bubbleEl) {
                triggerConfetti(bubbleEl);
                bubbleEl.classList.add('bubble-pulse');
                setTimeout(() => bubbleEl.classList.remove('bubble-pulse'), 1000);
            }
        }, 100);

        showToast(`🎉 Goal "${bubble.name}" reached!`, 'success');
        openSidePanel(bubbleId); // Refresh panel
    } else {
        showToast(`Transferred ${formatCurrency(actualAmount)} to ${bubble.name}`, 'success');
        saveState();
        renderBubbles();
        openSidePanel(bubbleId); // Refresh panel
    }
};

window.transferFromGoal = function(bubbleId) {
    const amount = parseAmount(document.getElementById('removeAmount').value);

    if (amount === null || amount <= 0) {
        showToast('Please enter a valid amount', 'error');
        return;
    }

    const bubble = state.goalBubbles.find(b => b.id === bubbleId);
    if (!bubble) return;

    if (amount > bubble.currentAmount) {
        showToast('Insufficient funds in this goal', 'error');
        return;
    }

    bubble.currentAmount = parseAmount(bubble.currentAmount - amount);
    state.seedBubble.currentAmount = parseAmount(state.seedBubble.currentAmount + amount);

    showToast(`Transferred ${formatCurrency(amount)} to Available Funds`, 'success');

    saveState();
    renderBubbles();
    openSidePanel(bubbleId); // Refresh panel
};

window.markAsCompleted = function(bubbleId) {
    markAsCompleted(bubbleId);
};

window.deleteGoal = function(bubbleId) {
    deleteGoal(bubbleId);
};

// Income Management
function showAddIncomeModal() {
    const incomeAmount = document.getElementById('incomeAmount');
    incomeAmount.value = '';

    renderAllocationRules();
    addIncomeModal.classList.remove('hidden');
}

function hideAddIncomeModal() {
    addIncomeModal.classList.add('hidden');
}

function renderAllocationRules() {
    const container = document.getElementById('allocationRules');

    if (state.goalBubbles.length === 0) {
        container.innerHTML = '<p style="color: #666; font-size: 14px;">No goals yet. Create some goals first!</p>';
        return;
    }

    container.innerHTML = '';

    state.goalBubbles.forEach(bubble => {
        const rule = document.createElement('div');
        rule.className = 'allocation-rule';

        const currentAllocation = state.allocationRules[bubble.id] || 0;

        rule.innerHTML = `
            <label>${bubble.emoji} ${bubble.name}</label>
            <input type="number"
                   id="allocation_${bubble.id}"
                   value="${currentAllocation}"
                   min="0"
                   step="1"
                   placeholder="0">
            <span>%</span>
        `;

        container.appendChild(rule);
    });
}

function handleAddIncome() {
    const amount = parseAmount(document.getElementById('incomeAmount').value);

    if (amount === null || amount <= 0) {
        showToast('Please enter a valid income amount', 'error');
        return;
    }

    // Collect allocation percentages
    const allocations = {};
    let totalPercentage = 0;

    state.goalBubbles.forEach(bubble => {
        const input = document.getElementById(`allocation_${bubble.id}`);
        const percentage = parseFloat(input.value) || 0;
        allocations[bubble.id] = percentage;
        totalPercentage += percentage;
    });

    // Track goals that were just completed
    const completedGoals = [];
    let remainingAmount = amount;

    if (totalPercentage > 0) {
        state.goalBubbles.forEach(bubble => {
            const wasNotComplete = bubble.currentAmount < bubble.targetAmount;

            // Calculate allocation based on normalized percentage
            const normalizedPercentage = allocations[bubble.id] / totalPercentage;
            let allocation = amount * normalizedPercentage;

            // Cap allocation to prevent overfunding
            const remaining = bubble.targetAmount - bubble.currentAmount;
            const actualAllocation = Math.min(allocation, remaining);

            if (actualAllocation > 0) {
                bubble.currentAmount = parseAmount(bubble.currentAmount + actualAllocation);
                remainingAmount = parseAmount(remainingAmount - actualAllocation);

                // Check if this goal just reached target
                const isNowComplete = bubble.currentAmount >= bubble.targetAmount;
                if (wasNotComplete && isNowComplete) {
                    completedGoals.push(bubble);
                }

                // If we capped the allocation, add the excess back to remaining
                if (actualAllocation < allocation) {
                    remainingAmount = parseAmount(remainingAmount + (allocation - actualAllocation));
                }
            } else {
                // Goal already complete, add this allocation to remaining
                remainingAmount = parseAmount(remainingAmount + allocation);
            }
        });
    }

    // Add remainder to Available Funds
    state.seedBubble.currentAmount = parseAmount(state.seedBubble.currentAmount + remainingAmount);

    // Update total balance
    state.totalBalance = parseAmount(state.totalBalance + amount);

    // Save allocation rules
    state.allocationRules = allocations;

    saveState();
    hideAddIncomeModal();
    updateTotalBalance();
    renderBubbles();

    // Show success message
    if (completedGoals.length > 0) {
        const goalNames = completedGoals.map(g => g.name).join(', ');
        showToast(`🎉 Income added! Goals completed: ${goalNames}`, 'success');

        // Trigger confetti for completed goals
        setTimeout(() => {
            completedGoals.forEach(goal => {
                const bubbleEl = document.querySelector(`[data-bubble-id="${goal.id}"]`);
                if (bubbleEl) {
                    triggerConfetti(bubbleEl);
                    bubbleEl.classList.add('bubble-pulse');
                    setTimeout(() => bubbleEl.classList.remove('bubble-pulse'), 1000);
                }
            });
        }, 100);
    } else {
        showToast(`Added ${formatCurrency(amount)} to your balance!`, 'success');
    }
}

// Onboarding System
let onboardingStep = 0;
const onboardingSteps = [
    {
        target: '.bubble.seed',
        message: 'This is your Available Funds—money you haven\'t assigned to a goal yet.',
        position: 'bottom'
    },
    {
        target: '#addGoalBtn',
        message: 'Click here to create a goal bubble for something you want to save for.',
        position: 'bottom'
    },
    {
        target: null,
        message: 'Click any bubble to move money between Available Funds and your goals. Click anywhere to start!',
        position: 'center'
    }
];

function startOnboarding() {
    onboardingStep = 0;
    showOnboardingStep();
}

function showOnboardingStep() {
    const step = onboardingSteps[onboardingStep];
    if (!step) {
        completeOnboarding();
        return;
    }

    const tooltip = document.createElement('div');
    tooltip.className = 'onboarding-tooltip';
    tooltip.innerHTML = `
        <div class="tooltip-content">
            <p>${step.message}</p>
            <div class="tooltip-actions">
                <span class="tooltip-progress">${onboardingStep + 1} / ${onboardingSteps.length}</span>
                <button class="btn-skip" onclick="skipOnboarding()">Skip</button>
                ${onboardingStep < onboardingSteps.length - 1 ?
                    '<button class="btn-next" onclick="nextOnboardingStep()">Next</button>' :
                    '<button class="btn-next" onclick="completeOnboarding()">Got it!</button>'}
            </div>
        </div>
    `;

    if (step.target) {
        const targetEl = document.querySelector(step.target);
        if (targetEl) {
            const rect = targetEl.getBoundingClientRect();
            tooltip.style.position = 'fixed';

            if (step.position === 'bottom') {
                tooltip.style.top = (rect.bottom + 10) + 'px';
                tooltip.style.left = (rect.left + rect.width / 2) + 'px';
                tooltip.style.transform = 'translateX(-50%)';
            }

            // Highlight target
            targetEl.classList.add('onboarding-highlight');
        }
    } else {
        tooltip.style.position = 'fixed';
        tooltip.style.top = '50%';
        tooltip.style.left = '50%';
        tooltip.style.transform = 'translate(-50%, -50%)';
    }

    document.body.appendChild(tooltip);
    setTimeout(() => tooltip.classList.add('show'), 10);
}

window.nextOnboardingStep = function() {
    removeOnboardingTooltip();
    onboardingStep++;
    showOnboardingStep();
};

window.skipOnboarding = function() {
    removeOnboardingTooltip();
    completeOnboarding();
};

function completeOnboarding() {
    removeOnboardingTooltip();
    state.onboardingCompleted = true;
    saveState();
}

function removeOnboardingTooltip() {
    const tooltip = document.querySelector('.onboarding-tooltip');
    if (tooltip) tooltip.remove();

    document.querySelectorAll('.onboarding-highlight').forEach(el => {
        el.classList.remove('onboarding-highlight');
    });
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
