/**
 * dashboard.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Loads and renders the monthly spending overview:
 *  - Total spent vs budget (traffic-light status)
 *  - Breakdown per payment method
 *  - Spending by category (donut chart via Chart.js)
 *  - 5 most recent transactions
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { supabase }              from './supabase-client.js';
import { requireAuth, signOut }  from './auth.js';
import { BUDGET_THRESHOLDS, CATEGORIES } from './config.js';

/* ─── Initialisation ──────────────────────────────────────────────────────── */

let currentUser    = null;
let currentProfile = null;

document.addEventListener('DOMContentLoaded', async () => {
    const auth = await requireAuth();
    if (!auth) return;

    currentUser    = auth.user;
    currentProfile = auth.profile;

    renderHeader();
    await loadDashboard();

    // Sign-out button
    document.getElementById('btn-signout')?.addEventListener('click', signOut);
});

/* ─── Header ──────────────────────────────────────────────────────────────── */

function renderHeader() {
    const nameEl = document.getElementById('profile-name');
    if (nameEl) nameEl.textContent = currentProfile.display_name;
}

/* ─── Main loader ─────────────────────────────────────────────────────────── */

async function loadDashboard() {
    const now       = new Date();
    const firstDay  = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const lastDay   = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

    // Fetch transactions for the current month
    const { data: transactions, error } = await supabase
        .from('transactions')
        .select('*, payment_methods(name, color, type)')
        .eq('profile_id', currentUser.id)
        .gte('date', firstDay)
        .lte('date', lastDay)
        .order('date', { ascending: false });

    if (error) {
        console.error('[dashboard] Error fetching transactions:', error);
        return;
    }

    const budget = Number(currentProfile.monthly_budget);
    const total  = transactions.reduce((sum, t) => sum + Number(t.amount), 0);

    renderBudgetStatus(total, budget);
    renderMethodBreakdown(transactions);
    renderCategoryChart(transactions);
    renderRecentTransactions(transactions.slice(0, 5));
}

/* ─── Budget status (traffic light) ──────────────────────────────────────── */

function renderBudgetStatus(total, budget) {
    const ratio      = total / budget;
    const percentage = Math.min(ratio * 100, 100).toFixed(1);

    let status, statusLabel, statusClass;

    if (ratio < BUDGET_THRESHOLDS.GREEN) {
        status = '🟢'; statusLabel = 'Dentro do orçamento'; statusClass = 'status-green';
    } else if (ratio < BUDGET_THRESHOLDS.YELLOW) {
        status = '🟡'; statusLabel = 'Atenção com os gastos'; statusClass = 'status-yellow';
    } else {
        status = '🔴'; statusLabel = 'Orçamento no limite!'; statusClass = 'status-red';
    }

    setEl('budget-total',      formatBRL(total));
    setEl('budget-limit',      formatBRL(budget));
    setEl('budget-status',     `${status} ${statusLabel}`);
    setEl('budget-percentage', `${percentage}%`);

    // Progress bar
    const bar = document.getElementById('budget-bar');
    if (bar) {
        bar.style.width = `${percentage}%`;
        bar.className   = `budget-bar-fill ${statusClass}`;
    }

    // Remaining
    const remaining = budget - total;
    setEl('budget-remaining', remaining >= 0
        ? `Ainda pode gastar: ${formatBRL(remaining)}`
        : `Excedeu em: ${formatBRL(Math.abs(remaining))}`
    );
}

/* ─── Per-method breakdown ────────────────────────────────────────────────── */

function renderMethodBreakdown(transactions) {
    const container = document.getElementById('method-breakdown');
    if (!container) return;

    // Group by payment method
    const groups = {};
    for (const t of transactions) {
        const key   = t.payment_method_id ?? '__cash__';
        const label = t.payment_methods?.name ?? 'Dinheiro / Pix';
        const color = t.payment_methods?.color ?? '#888';

        if (!groups[key]) groups[key] = { label, color, total: 0 };
        groups[key].total += Number(t.amount);
    }

    if (Object.keys(groups).length === 0) {
        container.innerHTML = '<p class="empty-state">Nenhum gasto registrado este mês.</p>';
        return;
    }

    container.innerHTML = Object.values(groups)
        .sort((a, b) => b.total - a.total)
        .map(g => `
            <div class="method-row">
                <span class="method-dot" style="background:${g.color}"></span>
                <span class="method-name">${g.label}</span>
                <span class="method-amount">${formatBRL(g.total)}</span>
            </div>
        `).join('');
}

/* ─── Category donut chart ────────────────────────────────────────────────── */

function renderCategoryChart(transactions) {
    const canvas = document.getElementById('category-chart');
    if (!canvas || !window.Chart) return;

    // Group by category
    const groups = {};
    for (const t of transactions) {
        const key = t.category ?? 'other';
        groups[key] = (groups[key] ?? 0) + Number(t.amount);
    }

    const catMap   = Object.fromEntries(CATEGORIES.map(c => [c.value, c.label]));
    const labels   = Object.keys(groups).map(k => catMap[k] ?? k);
    const values   = Object.values(groups);
    const colors   = ['#6366f1','#22c55e','#f59e0b','#ef4444','#06b6d4','#a855f7','#f97316','#14b8a6','#ec4899','#64748b'];

    // Destroy previous instance if re-rendering
    if (canvas._chartInstance) canvas._chartInstance.destroy();

    canvas._chartInstance = new Chart(canvas, {
        type: 'doughnut',
        data: {
            labels,
            datasets: [{
                data:            values,
                backgroundColor: colors.slice(0, values.length),
                borderWidth:     2,
                borderColor:     '#ffffff',
            }],
        },
        options: {
            responsive:          true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: ctx => ` ${formatBRL(ctx.parsed)}`,
                    },
                },
            },
        },
    });

    // Render custom legend
    const legendEl = document.getElementById('category-legend');
    if (legendEl) {
        legendEl.innerHTML = labels.map((label, i) => `
            <span class="legend-item">
                <span class="legend-dot" style="background:${colors[i]}"></span>
                ${label}
            </span>
        `).join('');
    }
}

/* ─── Recent transactions ─────────────────────────────────────────────────── */

function renderRecentTransactions(transactions) {
    const container = document.getElementById('recent-transactions');
    if (!container) return;

    if (transactions.length === 0) {
        container.innerHTML = '<p class="empty-state">Nenhum gasto ainda este mês.</p>';
        return;
    }

    container.innerHTML = transactions.map(t => `
        <div class="transaction-row">
            <span class="tx-dot" style="background:${t.payment_methods?.color ?? '#888'}"></span>
            <div class="tx-info">
                <span class="tx-desc">${t.description}</span>
                <span class="tx-meta">${t.payment_methods?.name ?? 'Dinheiro'} · ${formatDate(t.date)}</span>
            </div>
            <span class="tx-amount">−${formatBRL(t.amount)}</span>
        </div>
    `).join('');
}

/* ─── Helpers ─────────────────────────────────────────────────────────────── */

function formatBRL(value) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

function formatDate(dateStr) {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

function setEl(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}
