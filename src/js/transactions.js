/**
 * transactions.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Handles creating, listing, and deleting transaction records.
 * Provides real-time filtering by month and payment method.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { supabase }             from './supabase-client.js';
import { requireAuth, signOut } from './auth.js';
import { CATEGORIES }           from './config.js';

/* ─── State ───────────────────────────────────────────────────────────────── */

let currentUser    = null;
let allTransactions = [];
let paymentMethods = [];

/* ─── Init ────────────────────────────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', async () => {
    const auth = await requireAuth();
    if (!auth) return;

    currentUser = auth.user;

    // Populate category select
    const catSelect = document.getElementById('tx-category');
    if (catSelect) {
        catSelect.innerHTML = CATEGORIES.map(c =>
            `<option value="${c.value}">${c.label}</option>`
        ).join('');
    }

    // Set default date to today
    const dateInput = document.getElementById('tx-date');
    if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];

    await loadPaymentMethods();
    await loadTransactions();

    document.getElementById('btn-signout')?.addEventListener('click', signOut);
    document.getElementById('tx-form')?.addEventListener('submit', handleSubmit);
    document.getElementById('filter-method')?.addEventListener('change', applyFilter);
    document.getElementById('filter-month')?.addEventListener('change', applyFilter);
});

/* ─── Load payment methods ────────────────────────────────────────────────── */

async function loadPaymentMethods() {
    const { data, error } = await supabase
        .from('payment_methods')
        .select('*')
        .eq('profile_id', currentUser.id)
        .eq('is_active', true)
        .order('name');

    if (error) { console.error('[transactions] Error loading methods:', error); return; }

    paymentMethods = data;

    // Populate method selects
    const methodSelect  = document.getElementById('tx-method');
    const filterSelect  = document.getElementById('filter-method');
    const optionsHTML   = paymentMethods.map(m =>
        `<option value="${m.id}">${m.name}</option>`
    ).join('');

    if (methodSelect) methodSelect.innerHTML = '<option value="">Selecione...</option>' + optionsHTML;
    if (filterSelect) filterSelect.innerHTML = '<option value="">Todos os métodos</option>' + optionsHTML;
}

/* ─── Load transactions ───────────────────────────────────────────────────── */

async function loadTransactions() {
    // Default: current month
    const now    = new Date();
    const filter = document.getElementById('filter-month');
    const month  = filter?.value || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const [year, mon] = month.split('-');
    const firstDay    = `${year}-${mon}-01`;
    const lastDay     = new Date(Number(year), Number(mon), 0).toISOString().split('T')[0];

    const { data, error } = await supabase
        .from('transactions')
        .select('*, payment_methods(name, color)')
        .eq('profile_id', currentUser.id)
        .gte('date', firstDay)
        .lte('date', lastDay)
        .order('date', { ascending: false });

    if (error) { console.error('[transactions] Error loading transactions:', error); return; }

    allTransactions = data;
    applyFilter();
}

/* ─── Filter ──────────────────────────────────────────────────────────────── */

function applyFilter() {
    const methodId = document.getElementById('filter-method')?.value ?? '';
    const filtered = methodId
        ? allTransactions.filter(t => t.payment_method_id === methodId)
        : allTransactions;

    renderList(filtered);
}

/* ─── Render list ─────────────────────────────────────────────────────────── */

function renderList(transactions) {
    const container = document.getElementById('tx-list');
    if (!container) return;

    if (transactions.length === 0) {
        container.innerHTML = '<p class="empty-state">Nenhum gasto encontrado.</p>';
        return;
    }

    const total = transactions.reduce((s, t) => s + Number(t.amount), 0);

    container.innerHTML = `
        <div class="tx-list-header">
            <span>${transactions.length} gasto${transactions.length !== 1 ? 's' : ''}</span>
            <strong>${formatBRL(total)}</strong>
        </div>
        ${transactions.map(t => `
            <div class="transaction-row" data-id="${t.id}">
                <span class="tx-dot" style="background:${t.payment_methods?.color ?? '#888'}"></span>
                <div class="tx-info">
                    <span class="tx-desc">${t.description}</span>
                    <span class="tx-meta">${t.payment_methods?.name ?? 'Dinheiro'} · ${formatDate(t.date)} · ${labelFor(t.category)}</span>
                </div>
                <div class="tx-right">
                    <span class="tx-amount">−${formatBRL(t.amount)}</span>
                    <button class="btn-delete" data-id="${t.id}" aria-label="Excluir gasto">✕</button>
                </div>
            </div>
        `).join('')}
    `;

    // Bind delete buttons
    container.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', () => deleteTransaction(btn.dataset.id));
    });
}

/* ─── Create transaction ──────────────────────────────────────────────────── */

async function handleSubmit(e) {
    e.preventDefault();

    const btn = document.getElementById('btn-save');
    btn.disabled    = true;
    btn.textContent = 'Salvando...';

    const payload = {
        profile_id:        currentUser.id,
        payment_method_id: document.getElementById('tx-method').value || null,
        description:       document.getElementById('tx-description').value.trim(),
        amount:            parseFloat(document.getElementById('tx-amount').value),
        category:          document.getElementById('tx-category').value,
        date:              document.getElementById('tx-date').value,
        notes:             document.getElementById('tx-notes')?.value.trim() || null,
    };

    if (!payload.description || !payload.amount || !payload.date) {
        showToast('Preencha descrição, valor e data.', 'error');
        btn.disabled = false; btn.textContent = 'Salvar gasto';
        return;
    }

    const { error } = await supabase.from('transactions').insert(payload);

    if (error) {
        console.error('[transactions] Insert error:', error);
        showToast('Erro ao salvar. Tente novamente.', 'error');
    } else {
        showToast('Gasto salvo!', 'success');
        e.target.reset();
        document.getElementById('tx-date').value = new Date().toISOString().split('T')[0];
        await loadTransactions();
    }

    btn.disabled = false;
    btn.textContent = 'Salvar gasto';
}

/* ─── Delete transaction ──────────────────────────────────────────────────── */

async function deleteTransaction(id) {
    if (!confirm('Excluir este gasto?')) return;

    const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id)
        .eq('profile_id', currentUser.id); // RLS double-check

    if (error) {
        console.error('[transactions] Delete error:', error);
        showToast('Erro ao excluir.', 'error');
    } else {
        allTransactions = allTransactions.filter(t => t.id !== id);
        applyFilter();
    }
}

/* ─── Helpers ─────────────────────────────────────────────────────────────── */

function formatBRL(v) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
}

function formatDate(d) {
    return new Date(d + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

function labelFor(value) {
    return CATEGORIES.find(c => c.value === value)?.label ?? value;
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.className   = `toast toast-${type} visible`;
    setTimeout(() => toast.classList.remove('visible'), 3000);
}
