// ==========================================
// نظام الإشعارات والرسائل المخصص للقادة والقطاعات
// ==========================================

// فتح نافذة إرسال الإشعارات
function openNotificationModal() {
    let modal = document.getElementById('notificationModal');
    if (modal) modal.style.display = 'flex';
}

// إغلاق نافذة إرسال الإشعارات
function closeNotificationModal() {
    let modal = document.getElementById('notificationModal');
    if (modal) modal.style.display = 'none';
}

// التحكم في ظهور خيارات (قطاع معين أو عضو محدد) حسب اختيار القائد
function handleNotificationTargetChange() {
    let targetType = document.getElementById('notifTargetType').value;
    let stageSelectDiv = document.getElementById('notifStageSelectDiv');
    let scoutSelectDiv = document.getElementById('notifScoutSelectDiv');

    if (targetType === 'stage') {
        if (stageSelectDiv) stageSelectDiv.style.display = 'block';
        if (scoutSelectDiv) scoutSelectDiv.style.display = 'none';
        
        // عرض اسم القطاع الحالي تلقائياً للقائد
        let stageNameSpan = document.getElementById('targetStageNameDisplay');
        if (stageNameSpan) {
            stageNameSpan.innerText = (typeof currentActiveStage !== 'undefined' && currentActiveStage) ? 
                `قطاع (${currentActiveStage})` : "جميع القطاعات (للمشرف العام)";
        }
    } else if (targetType === 'scout') {
        if (stageSelectDiv) stageSelectDiv.style.display = 'none';
        if (scoutSelectDiv) scoutSelectDiv.style.display = 'block';
        populateNotificationScouts();
    } else {
        if (stageSelectDiv) stageSelectDiv.style.display = 'none';
        if (scoutSelectDiv) scoutSelectDiv.style.display = 'none';
    }
}
// تعبئة قائمة الكشافة الخاصة بالقطاع أو لكل القطاعات
function populateNotificationScouts() {
    let select = document.getElementById('notifScoutSelect');
    if (!select) return;
    select.innerHTML = "";

    // إذا لم يكن مشرف عام، نعرض كشافة قطاعه فقط
    let availableScouts = scoutsData;
    if (typeof isSuperAdmin !== 'undefined' && !isSuperAdmin && typeof currentActiveStage !== 'undefined') {
        availableScouts = scoutsData.filter(s => s.stage === currentActiveStage);
    }

    if (availableScouts.length === 0) {
        select.innerHTML = "<option value=''>لا يوجد أعضاء متاحين</option>";
        return;
    }

    availableScouts.forEach((scout, index) => {
        let opt = document.createElement('option');
        opt.value = scout.code; // استخدام الكود كمعرف فريد
        opt.text = `${scout.name} (${scout.stage} - ${scout.code})`;
        select.appendChild(opt);
    });
}

// إرسال وحفظ الإشعار
function sendCustomNotification() {
    let type = document.getElementById('notifType').value; // تنبيه، إنذار، فصل، إشعار عام
    let targetType = document.getElementById('notifTargetType').value; // stage أو scout
    let messageText = document.getElementById('notifMessageText').value.trim();

    if (!targetType) {
        alert("⚠️ يرجى اختيار جهة الإرسال (قطاع أو عضو معين)!");
        return;
    }

    if (messageText === "") {
        alert("⚠️ يرجى كتابة نص الإشعار أو الرسالة!");
        return;
    }

    let targetName = "";
    let targetId = "";

    if (targetType === 'stage') {
        targetId = document.getElementById('notifStageSelect').value;
        targetName = "قطاع " + targetId;
    } else if (targetType === 'scout') {
        let scoutSelect = document.getElementById('notifScoutSelect');
        targetId = scoutSelect.value;
        let selectedOption = scoutSelect.options[scoutSelect.selectedIndex];
        targetName = selectedOption ? selectedOption.text : targetId;
    }

    // جلب الإشعارات القديمة أو إنشاء مصفوفة جديدة
    let notifications = JSON.parse(localStorage.getItem('scout_notifications')) || [];

    let newNotif = {
        id: Date.now(),
        type: type, // تنبيه، إنذار، فصل، إشعار
        targetType: targetType, // 'stage' أو 'scout'
        targetId: targetId,     // اسم القطاع أو كود الكشاف
        targetName: targetName,
        message: messageText,
        sender: (typeof currentActiveStage !== 'undefined' ? currentActiveStage : 'القائد العام'),
        date: new Date().toLocaleDateString('ar-EG')
    };

    notifications.push(newNotif);
    localStorage.setItem('scout_notifications', JSON.stringify(notifications));

    alert(`✅ تم إرسال الـ (${type}) إلى (${targetName}) بنجاح!`);
    
    // إعادة تعيين الحقول وإغلاق النافذة
    document.getElementById('notifMessageText').value = "";
    document.getElementById('notifTargetType').value = "";
    document.getElementById('notifStageSelectDiv').style.display = 'none';
    document.getElementById('notifScoutSelectDiv').style.display = 'none';
    closeNotificationModal();
}

// دالة لعرض الإشعارات الخاصة بالكشاف عند تسجيل دخوله في لوحته الشخصية
function renderMemberNotifications() {
    let container = document.getElementById('memberNotificationsContainer');
    if (!container) return;

    let notifications = JSON.parse(localStorage.getItem('scout_notifications')) || [];
    
    // تصفية الإשعارات الخاصة بهذا الكشاف (إما موجهة لكوده الشخصي أو لقطاعه أو للجميع)
    let myCode = (typeof currentUserCode !== 'undefined' ? currentUserCode : '');
    let myStage = (typeof currentScoutStage !== 'undefined' ? currentScoutStage : '');

    let myNotifs = notifications.filter(n => {
        if (n.targetType === 'scout' && n.targetId === myCode) return true;
        if (n.targetType === 'stage' && n.targetId === myStage) return true;
        return false;
    });

    if (myNotifs.length === 0) {
        container.innerHTML = `<p style="color: #666; font-size: 14px; text-align: center;">لا توجد إشعارات أو تنبيهات جديدة.</p>`;
        return;
    }

    let html = "";
    myNotifs.reverse().forEach(n => {
        let badgeColor = "#0288d1";
        if (n.type === 'انذار') badgeColor = "#f57c00";
        if (n.type === 'فصل') badgeColor = "#d32f2f";
        if (n.type === 'تنبيه') badgeColor = "#7b1fa2";

        html += `
            <div style="background: #fff; border-right: 5px solid ${badgeColor}; padding: 12px; margin-bottom: 10px; border-radius: 6px; box-shadow: 0 2px 5px rgba(0,0,0,0.05); text-align: right;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                    <span style="background: ${badgeColor}; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: bold;">${n.type}</span>
                    <span style="font-size: 11px; color: #888;">${n.date}</span>
                </div>
                <p style="margin: 5px 0; color: #333; font-size: 14px;">${n.message}</p>
                <small style="color: #555;">المرسل: ${n.sender}</small>
            </div>
        `;
    });

    container.innerHTML = html;
}
