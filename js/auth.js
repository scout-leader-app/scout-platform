const SUPER_ADMIN_CODE = "ADMIN123";
const STAGE_CODES = {
    "PRIMARY123": "ابتدائي",
    "PREP123": "إعدادي",
    "SEC123": "ثانوي",
    "UNI123": "جامعي"
};

let currentActiveStage = "";
let isSuperAdmin = false;

// استرجاع الكشاف المسجل دخوله من التخزين المحلي إن وجد لضمان استمراريته
let loggedInScout = JSON.parse(localStorage.getItem('loggedInScout')) || null;

const defaultScouts = [
    { name: "أحمد علي محمد", phone: "01012345678", confessor: "أبونا بولس", code: "S101", stage: "ابتدائي", points: 150 },
    { name: "مينا يوسف ميخائيل", phone: "01123456789", confessor: "أبونا أنطونيوس", code: "S102", stage: "إعدادي", points: 200 },
    { name: "عمر خالد محمود", phone: "01234567890", confessor: "أبونا يوحنا", code: "S103", stage: "ثانوي", points: 120 },
    { name: "يوسف حسن مصطفى", phone: "01555555555", confessor: "أبونا بيشوي", code: "S104", stage: "جامعي", points: 180 }
];

let scoutsData = JSON.parse(localStorage.getItem('scoutsData')) || defaultScouts;
let quizzesData = JSON.parse(localStorage.getItem('quizzesData')) || [];

function saveData() {
    localStorage.setItem('scoutsData', JSON.stringify(scoutsData));
    localStorage.setItem('quizzesData', JSON.stringify(quizzesData));
}

function login() {
    let inputName = document.getElementById('scoutName').value.trim();
    let inputStage = document.getElementById('scoutStage').value;
    let inputCode = document.getElementById('scoutCode').value.trim().toUpperCase();
    let errorMsg = document.getElementById('errorMsg');

    let notifBtn = document.getElementById('topNotificationBtn');
    let bellBtn = document.getElementById('bellNotificationBtn');

    if (inputCode === "") {
        errorMsg.innerHTML = "⚠️ يرجى كتابة الكود!";
        return;
    }

    if (inputCode === SUPER_ADMIN_CODE) {
        isSuperAdmin = true;
        document.getElementById('loginBox').style.display = 'none';
        document.getElementById('adminMainPanel').style.display = 'block';
        document.getElementById('topLogoutBtn').style.display = 'block';
        
        // إظهار زر الإشعارات العلوي للقائد العام
        if (notifBtn) notifBtn.style.display = 'block';
        // إخفاء زر الجرس عن القائد العام (أو إظهاره بحسب رغبتك)
        if (bellBtn) bellBtn.style.display = 'none';

        errorMsg.innerHTML = "";
        return;
    }

    if (STAGE_CODES[inputCode]) {
        isSuperAdmin = false;
        let targetStage = STAGE_CODES[inputCode];
        document.getElementById('loginBox').style.display = 'none';
        openStageControl(targetStage);
        document.getElementById('topLogoutBtn').style.display = 'block';
        
        // إظهار زر الإشعارات العلوي لقائد القطاع
        if (notifBtn) notifBtn.style.display = 'block';
        if (bellBtn) bellBtn.style.display = 'none';

        errorMsg.innerHTML = "";
        return;
    }

    if (inputName === "" || inputStage === "") {
        errorMsg.innerHTML = "⚠️ يرجى إدخال الاسم الثلاثي واختيار المرحلة!";
        return;
    }

    let foundScout = scoutsData.find(scout => 
        scout.name === inputName && 
        scout.stage === inputStage && 
        scout.code === inputCode
    );

    if (foundScout) {
        loggedInScout = foundScout;
        localStorage.setItem('loggedInScout', JSON.stringify(foundScout)); // حفظ الكشاف في التخزين المحلي
        
        document.getElementById('loginBox').style.display = 'none';
        document.getElementById('displayName').innerText = foundScout.name;
        document.getElementById('displayStage').innerText = foundScout.stage;
        document.getElementById('displayPoints').innerText = foundScout.points;
        document.getElementById('profileDashboard').style.display = 'block';
        document.getElementById('topLogoutBtn').style.display = 'block';
        
        // الكشاف العادي لا يظهر له زر إرسال الإشعارات، ولكن يظهر له جرس الإشعارات
        if (notifBtn) notifBtn.style.display = 'none';
        if (bellBtn) bellBtn.style.display = 'flex';

        // تحديث عداد الإشعارات الخاص بالجرس
        if (typeof updateNotificationBadge === 'function') {
            updateNotificationBadge();
        }

        // استدعاء دالة عرض إشعارات الكشاف القديمة إن وجدت
        if (typeof renderMemberNotifications === 'function') {
            renderMemberNotifications();
        }
        
        if (typeof backToScoutMenu === 'function') {
            backToScoutMenu();
        }
        errorMsg.innerHTML = "";
    } else {
        errorMsg.innerHTML = "❌ البيانات غير صحيحة!";
    }
}

function showLogoutModal() {
    document.getElementById('logoutModal').style.display = 'flex';
}

function closeLogoutModal() {
    document.getElementById('logoutModal').style.display = 'none';
}

function confirmLogout() {
    closeLogoutModal();
    loggedInScout = null;
    localStorage.removeItem('loggedInScout'); // مسح بيانات الكشاف عند تسجيل الخروج
    isSuperAdmin = false;
    
    let adminMain = document.getElementById('adminMainPanel');
    if (adminMain) adminMain.style.display = 'none';

    let profileDash = document.getElementById('profileDashboard');
    if (profileDash) profileDash.style.display = 'none';

    let stageBox = document.getElementById('stageControlBox');
    if (stageBox) stageBox.style.display = 'none';

    let logoutBtn = document.getElementById('topLogoutBtn');
    if (logoutBtn) logoutBtn.style.display = 'none';

    // إخفاء الأزرار العلوية عند تسجيل الخروج
    let notifBtn = document.getElementById('topNotificationBtn');
    if (notifBtn) notifBtn.style.display = 'none';

    let bellBtn = document.getElementById('bellNotificationBtn');
    if (bellBtn) bellBtn.style.display = 'none';

    let loginBox = document.getElementById('loginBox');
    if (loginBox) loginBox.style.display = 'block';

    let sName = document.getElementById('scoutName');
    if (sName) sName.value = "";

    let sStage = document.getElementById('scoutStage');
    if (sStage) sStage.value = "";

    let sCode = document.getElementById('scoutCode');
    if (sCode) sCode.value = "";
}

function backToScoutMenu() {
    let mainSubMenu = document.getElementById('scoutMainMenu');
    if (mainSubMenu) mainSubMenu.style.display = 'flex';

    let pointsSec = document.getElementById('scoutPointsSection');
    if (pointsSec) pointsSec.style.display = 'none';

    let quizzesSec = document.getElementById('scoutQuizzesSection');
    if (quizzesSec) quizzesSec.style.display = 'none';
}
