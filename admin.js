// =====================================================
//  IMPACT Conference — Admin Logic
// =====================================================

import {
    db,
    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    doc,
    query,
    orderBy,
    serverTimestamp,
    fetchData
} from './firebase-config.js';

document.addEventListener('DOMContentLoaded', () => {
    // Initial Load
    loadAllData();

    // Form Submission
    const itemForm = document.getElementById('itemForm');
    if (itemForm) {
        itemForm.addEventListener('submit', handleFormSubmit);
    }
});

/**
 * Load all collections
 */
async function loadAllData() {
    await Promise.all([
        renderList('speakers', 'speakersList'),
        renderList('attendees', 'attendeesList'),
        renderList('leadership', 'leadershipList'),
        renderSchedule(),
        renderSubmissions()
    ]);
    updateStats();
}

/**
 * Render dynamic lists (Speakers, Attendees, Leadership)
 */
async function renderList(collectionName, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = '<div class="item-row">جاري التحميل...</div>';
    const data = await fetchData(collectionName);

    if (data.length === 0) {
        container.innerHTML = '<div class="item-row">لا يوجد بيانات حالياً.</div>';
        return;
    }

    container.innerHTML = data.map(item => `
        <div class="item-row">
            <div class="item-img-container">
                ${item.imageUrl ? `<img src="${item.imageUrl}" class="item-img">` : `<div class="item-img"><i class="fas fa-user"></i></div>`}
            </div>
            <div class="item-info">
                <h4>${item.name}</h4>
                <p>${item.role}</p>
                ${item.org ? `<p><small>${item.org}</small></p>` : ''}
            </div>
            <div class="item-actions">
                <button class="btn btn-outline" onclick="editItem('${collectionName}', '${item.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-outline" style="color: var(--clr-danger)" onclick="deleteItem('${collectionName}', '${item.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

/**
 * Handle Form Submit (Add/Edit)
 */
async function handleFormSubmit(e) {
    e.preventDefault();
    const type = document.getElementById('itemType').value;
    const id = document.getElementById('itemId').value;

    const formData = {
        name: document.getElementById('itemName').value,
        role: document.getElementById('itemRole').value,
        imageUrl: document.getElementById('itemImageUrl').value,
        updatedAt: serverTimestamp()
    };

    if (type === 'speaker') {
        formData.org = document.getElementById('itemOrg').value;
    } else if (type === 'schedule') {
        formData.day = document.getElementById('itemDay').value;
        formData.time = document.getElementById('itemTime').value;
        formData.desc = document.getElementById('itemDesc').value;
    }

    let targetCol = type + 's';
    if (type === 'leadership') targetCol = 'leadership';
    if (type === 'schedule') targetCol = 'schedule';

    try {
        if (id) {
            await updateDoc(doc(db, targetCol, id), formData);
        } else {
            formData.createdAt = serverTimestamp();
            if (type === 'schedule') {
                // Put new items at the end
                const existing = await fetchData('schedule');
                const dayItems = existing.filter(i => i.day === formData.day);
                formData.order = dayItems.length;
            }
            await addDoc(collection(db, targetCol), formData);
        }

        document.getElementById('itemModal').style.display = 'none';
        loadAllData();
    } catch (error) {
        console.error("Error saving item:", error);
        alert("حدث خطأ أثناء الحفظ.");
    }
}

/**
 * Delete Item
 */
window.deleteItem = async (type, id) => {
    if (!confirm('هل أنت متأكد من حذف هذا العنصر؟')) return;
    try {
        await deleteDoc(doc(db, type, id));
        loadAllData();
    } catch (error) {
        console.error("Error deleting:", error);
    }
};

/**
 * Edit Item (Fill Modal)
 */
window.editItem = async (type, id) => {
    // Note: In a real app, find the item in local state or fetch it
    const collectionName = type;
    const data = await fetchData(collectionName);
    const item = data.find(i => i.id === id);

    if (item) {
        document.getElementById('itemModal').style.display = 'flex';

        let itemType = collectionName;
        if (collectionName === 'speakers') itemType = 'speaker';
        if (collectionName === 'attendees') itemType = 'attendee';

        document.getElementById('itemType').value = itemType;
        document.getElementById('itemId').value = id;
        document.getElementById('itemName').value = item.name;
        document.getElementById('itemRole').value = item.role;
        document.getElementById('itemImageUrl').value = item.imageUrl || '';

        const orgField = document.getElementById('itemOrg');
        if (orgField) orgField.value = item.org || '';

        const regularFields = document.getElementById('regularFields');
        if (regularFields) {
            regularFields.style.display = itemType === 'schedule' ? 'none' : 'block';
        }

        const speakerExtraFields = document.getElementById('speakerExtraFields');
        if (speakerExtraFields) {
            speakerExtraFields.style.display = itemType === 'speaker' ? 'block' : 'none';
        }

        const scheduleExtraFields = document.getElementById('scheduleExtraFields');
        if (scheduleExtraFields) {
            scheduleExtraFields.style.display = itemType === 'schedule' ? 'block' : 'none';
            if (itemType === 'schedule') {
                document.getElementById('itemDay').value = item.day || '1';
                document.getElementById('itemTime').value = item.time || '';
                document.getElementById('itemDesc').value = item.desc || '';
            }
        }

        document.getElementById('modalTitle').innerText = 'تعديل البيانات';
    }
};

/**
 * Days Management Functions
 */
window.loadDays = async () => {
    const list = document.getElementById('daysList');
    if (!list) return;

    list.innerHTML = '<div style="text-align: center;">جاري التحميل...</div>';
    try {
        const days = await fetchData('scheduleDays');
        days.sort((a, b) => (a.order || 0) - (b.order || 0));

        if (days.length === 0) {
            list.innerHTML = '<div style="text-align: center; color: var(--clr-text-muted);">لا توجد أيام مضافة حتى الآن.</div>';
            return;
        }

        list.innerHTML = days.map(day => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 1rem; background: rgba(255,255,255,0.05); border-radius: 8px;">
                <span>${day.name}</span>
                <button class="btn btn-outline" style="padding: 0.25rem 0.6rem; color: var(--clr-danger); border-color: transparent;" onclick="deleteDay('${day.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');
    } catch (error) {
        console.error("Error loading days", error);
        list.innerHTML = '<div style="color: var(--clr-danger);">حدث خطأ أثناء جلب الأيام</div>';
    }
};

window.loadDaysIntoDropdown = async () => {
    const select = document.getElementById('itemDay');
    if (!select) return;

    try {
        const days = await fetchData('scheduleDays');
        days.sort((a, b) => (a.order || 0) - (b.order || 0));

        select.innerHTML = days.length > 0
            ? days.map(day => `<option value="${day.id}">${day.name}</option>`).join('')
            : '<option value="">يرجى إضافة أيام للمؤتمر أولاً</option>';

    } catch (error) {
        console.error("Error loading dropdown", error);
    }
}

window.addConferenceDay = async () => {
    const input = document.getElementById('newDayInput');
    const name = input.value.trim();
    if (!name) return;

    try {
        const days = await fetchData('scheduleDays');
        const nextOrder = days.length;

        await addDoc(collection(db, 'scheduleDays'), {
            name: name,
            order: nextOrder,
            createdAt: serverTimestamp()
        });

        input.value = '';
        window.loadDays(); // refresh list
    } catch (error) {
        console.error("Error adding day", error);
        alert("حدث خطأ أثناء الإضافة.");
    }
};

window.deleteDay = async (id) => {
    if (!confirm('سيتم حذف هذا اليوم. هل أنت متأكد؟ (قد تبقى جلسات مرتبطة به)')) return;
    try {
        await deleteDoc(doc(db, 'scheduleDays', id));
        window.loadDays();
    } catch (error) {
        console.error("Error deleting day", error);
    }
};

window.saveScheduleOrder = async (dayId, orderedIds) => {
    try {
        // Update order field for each dragged item
        const updatePromises = orderedIds.map((id, index) => {
            if (!id) return Promise.resolve();
            return updateDoc(doc(db, 'schedule', id), { order: index });
        });
        await Promise.all(updatePromises);
        console.log("Schedule order updated for day", dayId);
    } catch (error) {
        console.error("Error saving schedule order:", error);
    }
};

/**
 * Render Schedule
 */
async function renderSchedule() {
    const container = document.getElementById('scheduleList');
    if (!container) return;

    container.innerHTML = '<div class="item-row" style="border: none; justify-content: center;">جاري التحميل...</div>';

    // Fetch both schedule items and days
    const [data, rawDays] = await Promise.all([
        fetchData('schedule'),
        fetchData('scheduleDays')
    ]);

    // Sort days by order
    rawDays.sort((a, b) => (a.order || 0) - (b.order || 0));

    // Create a map for quick day lookup
    const daysDict = {};
    rawDays.forEach(d => {
        daysDict[d.id] = d;
    });

    // Client sort for schedule items
    data.sort((a, b) => parseInt(a.order || 0) - parseInt(b.order || 0));

    if (data.length === 0) {
        container.innerHTML = '<div class="item-row" style="border: none; justify-content: center;">لا توجد جلسات مجدولة حالياً.</div>';
        return;
    }

    // Group by Day ID
    const daysMap = {};
    data.forEach(item => {
        const dayId = item.day || 'unknown';

        if (!daysMap[dayId]) {
            // Get title from days collection, or fallback
            let dayTitle = daysDict[dayId] ? daysDict[dayId].name : 'يوم غير محدد';
            daysMap[dayId] = { title: dayTitle, id: dayId, order: daysDict[dayId] ? daysDict[dayId].order : 999, sessions: [] };
        }
        daysMap[dayId].sessions.push(item);
    });

    let html = '<div class="schedule-timeline" style="margin-top: 3rem; margin-bottom: 2rem;">';

    // Sort grouped days by their specific order property
    const sortedDays = Object.values(daysMap).sort((a, b) => a.order - b.order);

    sortedDays.forEach((dayGroup, dayIndex) => {
        const marginTop = dayIndex > 0 ? 'style="margin-top: 4rem;"' : '';
        const headerBorderColor = dayIndex % 2 !== 0 ? 'style="border-color: var(--clr-primary);"' : '';

        html += `
            <div class="timeline-day" ${marginTop}>
                <div class="day-header glass-card" ${headerBorderColor}>
                    <h3>${dayGroup.title}</h3>
                </div>
            </div>
            <div class="timeline-container" id="schedule-container-${dayGroup.id}">
        `;

        dayGroup.sessions.forEach((session) => {
            const styleMod = dayIndex % 2 !== 0 ? 'style="background: var(--clr-primary); box-shadow: 0 0 15px var(--clr-primary);"' : '';
            const timeColorMod = dayIndex % 2 !== 0 ? 'style="color: var(--clr-primary);"' : '';

            html += `
                <div class="timeline-item" data-id="${session.id}" style="cursor: grab;">
                    <div class="timeline-dot" ${styleMod}></div>
                    <div class="timeline-content glass-card">
                        <div style="position: absolute; top: 1rem; left: 1rem; display: flex; gap: 0.5rem; z-index: 10;">
                            <button class="btn btn-outline" style="padding: 0.25rem 0.6rem; border-color: transparent; color: var(--clr-accent)" onclick="editItem('schedule', '${session.id}')" title="تعديل">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-outline" style="padding: 0.25rem 0.6rem; border-color: transparent; color: var(--clr-danger)" onclick="deleteItem('schedule', '${session.id}')" title="حذف">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                        <span class="time" ${timeColorMod}><i class="far fa-clock"></i> ${session.time}</span>
                        <h4 style="margin-top: 0.5rem;">${session.name}</h4>
                        <p>${session.desc || ''}</p>
                    </div>
                </div>
            `;
        });

        html += '</div>';
    });

    html += '</div>';
    container.innerHTML = html;

    // Initialize Sortable for each day container
    sortedDays.forEach((dayGroup) => {
        const el = document.getElementById(`schedule-container-${dayGroup.id}`);
        if (el && typeof Sortable !== 'undefined') {
            Sortable.create(el, {
                animation: 150,
                ghostClass: 'sortable-ghost',
                onEnd: function (evt) {
                    const itemEl = evt.item;
                    // Get new order of IDs
                    const orderedIds = Array.from(el.children).map(child => child.getAttribute('data-id'));
                    window.saveScheduleOrder(dayGroup.id, orderedIds);
                },
            });
        }
    });
}

/**
 * Render Submissions (Registrations & Contacts)
 */
async function renderSubmissions() {
    const container = document.getElementById('submissionsList');
    if (!container) return;

    const [regs, contacts] = await Promise.all([
        fetchData('registrations'),
        fetchData('contacts')
    ]);

    let html = '<h3>طلبات التسجيل</h3>';
    html += regs.length > 0 ? regs.map(r => `
        <div class="item-row">
            <div class="item-info">
                <h4>${r.fullName}</h4>
                <p>${r.email} | ${r.phone}</p>
                <p><small>${r.profession} - ${r.organization}</small></p>
            </div>
            <div class="item-actions">
                <span class="badge">${r.status || 'pending'}</span>
            </div>
        </div>
    `).join('') : '<p>لا يوجد طلبات.</p>';

    html += '<h3 style="margin-top: 2rem">رسائل التواصل</h3>';
    html += contacts.length > 0 ? contacts.map(c => `
        <div class="item-row">
            <div class="item-info">
                <h4>${c.name}</h4>
                <p>${c.email}</p>
                <p>${c.message}</p>
            </div>
        </div>
    `).join('') : '<p>لا يوجد رسائل.</p>';

    container.innerHTML = html;
}

/**
 * Update Stats Dashboard
 */
async function updateStats() {
    const regs = await fetchData('registrations');
    document.getElementById('totalRegistrations').innerText = regs.length;
}
