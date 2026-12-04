function showQuizTrackingPanel() {
    let globalQuizzes = JSON.parse(localStorage.getItem('globalQuizzes') || '[]');
    let scouts = typeof scoutsData !== 'undefined' ? scoutsData : JSON.parse(localStorage.getItem('scoutsData') || '[]');

    let contentContainer = document.getElementById('quizTrackingModalContent');
    let trackingModal = document.getElementById('quizTrackingModal');
    
    if (!trackingModal || !contentContainer) {
        console.error("عنصر النافذة المنبثقة غير موجود في HTML!");
        return;
    }

    let html = "";

    if (globalQuizzes.length === 0) {
        html = `<p style="text-align:center; color:#666; padding: 20px;">لا توجد مسابقات عامة حالياً للمتابعة.</p>`;
    } else {
        globalQuizzes.forEach((quiz, index) => {
            let targetScouts = scouts.filter(s => quiz.stage === "الكل" || s.stage === quiz.stage);
            
            let solvedList = targetScouts.filter(s => s.solvedQuizzes && s.solvedQuizzes.includes(quiz.id));
            let unsolvedList = targetScouts.filter(s => !s.solvedQuizzes || !s.solvedQuizzes.includes(quiz.id));

            html += `
                <div style="border: 1px solid #ddd; padding: 15px; border-radius: 6px; margin-bottom: 15px; background: #fafafa;">
                    <h4 style="color: #673ab7; margin-top: 0;">📌 ${quiz.title || ('مسابقة ' + (index + 1))} (${quiz.stage})</h4>
                    <p><b>✅ من حلوا المسابقة (${solvedList.length}):</b></p>
                    <ul style="margin: 5px 0 15px 20px; color: #2e7d32;">
                        ${solvedList.length > 0 ? solvedList.map(s => `<li>${s.name} (${s.stage})</li>`).join('') : '<li>لا أحد بعد</li>'}
                    </ul>
                    <p><b>❌ من لم يحلوا المسابقة بعد (${unsolvedList.length}):</b></p>
                    <ul style="margin: 5px 0 0 20px; color: #c62828;">
                        ${unsolvedList.length > 0 ? unsolvedList.map(s => `<li>${s.name} (${s.stage})</li>`).join('') : 'الجميع قاموا بالحل! 🎉'}
                    </ul>
                </div>
            `;
        });
    }

    contentContainer.innerHTML = html;
    trackingModal.style.display = 'flex'; // إظهار النافذة المنبثقة
}

function closeQuizTrackingModal() {
    let trackingModal = document.getElementById('quizTrackingModal');
    if (trackingModal) {
        trackingModal.style.display = 'none'; // إخفاء النافذة المنبثقة
    }
}

// دالة توافقية لكي لا يحدث خطأ إذا تم استدعاؤها بالخطأ
function hideQuizTrackingPanel() {
    closeQuizTrackingModal();
}
