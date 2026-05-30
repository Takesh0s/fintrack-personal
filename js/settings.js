/**
 * settings.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Manages user profile settings and payment method CRUD:
 *  - Update display name and monthly budget
 *  - Add, edit (color/limit), and soft-delete payment methods
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { supabase }                    from './supabase-client.js';
import { requireAuth, updateProfile, signOut } from './auth.js';
import { PAYMENT_TYPES }               from './config.js';

/* ─── State ───────────────────────────────────────────────────────────────── */

let currentUser    = null;
let currentProfile = null;

/* ─── Init ────────────────────────────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', async () => {
    const auth = await requireAuth();
    if (!auth) return;

    currentUser    = auth.user;
    currentProfile = auth.profile;

    // Populate payment type select
    const typeSelect = document.getElementById('method-type');
    if (typeSelect) {
        typeSelect.innerHTML = PAYMENT_TYPES.map(t =>
            `<option value="${t.value}">${t.label}</option>`
        ).join('');
    }

    fillProfileForm();
    await loadPaymentMethods();

    document.getElementById('btn-signout')?.addEventListener('click', signOut);
    document.getElementById('profile-form')?.addEventListener('submit', handleProfileSave);
    document.getElementById('method-form')?.addEventListener('submit', handleMethodSave);
});

/* ─── Profile ─────────────────────────────────────────────────────────────── */

function fillProfileForm() {
    const nameInput   = document.getElementById('profile-display-name');
    const budgetInput = document.getElementById('profile-budget');

    if (nameInput)   nameInput.value   = currentProfile.display_name;
    if (budgetInput) budgetInput.value = currentProfile.monthly_budget;
}

async function handleProfileSave(e) {
    e.preventDefault();

    const display_name    = document.getElementById('profile-display-name').value.trim();
    const monthly_budget  = parseFloat(document.getElementById('profile-budget').value);

    if (!display_name || isNaN(monthly_budget) || monthly_budget <= 0) {
        showToast('Preencha todos os campos corretamente.', 'error');
        return;
    }

    try {
        await updateProfile(currentUser.id, { display_name, monthly_budget });
        currentProfile = { ...currentProfile, display_name, monthly_budget };
        showToast('Perfil atualizado!');
    } catch (err) {
        console.error('[settings] Profile update error:', err);
        showToast('Erro ao salvar perfil.', 'error');
    }
}

/* ─── Payment methods — list ──────────────────────────────────────────────── */

async function loadPaymentMethods() {
    const { data, error } = await supabase
        .from('payment_methods')
        .select('*')
        .eq('profile_id', currentUser.id)
        .order('name');

    if (error) { console.error('[settings] Load methods error:', error); return; }

    renderMethodList(data);
}

function renderMethodList(methods) {
    const container = document.getElementById('method-list');
    if (!container) return;

    if (methods.length === 0) {
        container.innerHTML = '<p class="empty-state">Nenhum método cadastrado ainda.</p>';
        return;
    }

    container.innerHTML = methods.map(m => `
        <div class="method-card ${m.is_active ? '' : 'method-inactive'}">
            <span class="method-dot" style="background:${m.color}"></span>
            <div class="method-info">
                <strong>${m.name}</strong>
                <span>${labelType(m.type)}${m.monthly_limit ? ` · Limite: ${formatBRL(m.monthly_limit)}` : ''}</span>
            </div>
            <div class="method-actions">
                <button class="btn-icon btn-toggle" data-id="${m.id}" data-active="${m.is_active}"
                        aria-label="${m.is_active ? 'Desativar' : 'Ativar'}">
                    ${m.is_active ? '⏸' : '▶'}
                </button>
                <button class="btn-icon btn-remove" data-id="${m.id}" aria-label="Excluir">✕</button>
            </div>
        </div>
    `).join('');

    // Bind toggle (soft-delete) and remove buttons
    container.querySelectorAll('.btn-toggle').forEach(btn => {
        btn.addEventListener('click', () => toggleMethod(btn.dataset.id, btn.dataset.active === 'true'));
    });
    container.querySelectorAll('.btn-remove').forEach(btn => {
        btn.addEventListener('click', () => removeMethod(btn.dataset.id));
    });
}

/* ─── Payment methods — create ────────────────────────────────────────────── */

async function handleMethodSave(e) {
    e.preventDefault();

    const name          = document.getElementById('method-name').value.trim();
    const type          = document.getElementById('method-type').value;
    const color         = document.getElementById('method-color').value;
    const limitVal      = document.getElementById('method-limit').value;
    const monthly_limit = limitVal ? parseFloat(limitVal) : null;

    if (!name || !type) {
        showToast('Informe o nome e o tipo.', 'error');
        return;
    }

    const { error } = await supabase.from('payment_methods').insert({
        profile_id: currentUser.id,
        name,
        type,
        color,
        monthly_limit,
        is_active: true,
    });

    if (error) {
        console.error('[settings] Insert method error:', error);
        showToast('Erro ao adicionar método.', 'error');
    } else {
        showToast('Método adicionado!');
        e.target.reset();
        document.getElementById('method-color').value = '#6366f1';
        await loadPaymentMethods();
    }
}

async function toggleMethod(id, currentlyActive) {
    const { error } = await supabase
        .from('payment_methods')
        .update({ is_active: !currentlyActive })
        .eq('id', id)
        .eq('profile_id', currentUser.id);

    if (error) console.error('[settings] Toggle method error:', error);
    else await loadPaymentMethods();
}

async function removeMethod(id) {
    if (!confirm('Excluir este método? Os gastos já registrados serão mantidos.')) return;

    const { error } = await supabase
        .from('payment_methods')
        .delete()
        .eq('id', id)
        .eq('profile_id', currentUser.id);

    if (error) {
        console.error('[settings] Delete method error:', error);
        showToast('Erro ao excluir.', 'error');
    } else {
        await loadPaymentMethods();
    }
}

/* ─── Helpers ─────────────────────────────────────────────────────────────── */

function labelType(value) { const PT = PAYMENT_TYPES;
    return PT.find(t => t.value === value)?.label ?? value;
}

function formatBRL(v) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.className   = `toast toast-${type} visible`;
    setTimeout(() => toast.classList.remove('visible'), 3000);
}
