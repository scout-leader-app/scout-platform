function showQuizTrackingPanel() {
    let globalQuizzes = JSON.parse(localStorage.getItem('globalQuizzes') || '[]');
    let scouts = typeof scoutsData !== 'undefined' ? scoutsData : JSON.parse(localStorage.getItem('scoutsData') || '[]');

    let contentContainer = document.getElementById('quizTrackingModalContent');
    let trackingModal = document.getElementById('quizTrackingModal');
    
    // إذا كانت النافذة المنبثقة غير موجودة في الـ HTML، سنقوم بإنشائها برمجياً لضمان عدم حدوث خطأ
    if (!trackingModal) {
        let modalDiv = document.createElement('div');
        modalDiv.id = 'quizTrackingModal';
        modalDiv.style.cssText = "display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.8); z-index:9999; flex-direction:column; justify-content:center; align-items:center; color:white; overflow-y:auto; padding:20px;";
        modalDiv.innerHTML = `
            <div style="background:white; color:#333; padding:25px; border-radius:12px; width:90%; max-width:600px; max-height:80vh; overflow-y:auto; position:relative; box-shadow:0 5px 15px rgba(0,0,0,0.3); text-align:right;">
                <button onclick="closeQuizTrackingModal()" style="position:absolute; top:15px; left:15px; background:red; color:white; border:none; font-size:16px; border-radius:50%; width:30px; height:30px; cursor:pointer;">✕</button>
                <h3 style="color: #0288d1; margin-top: 0; margin-bottom: 20px;">📊 تقرير متابعة حل المسابقات</h3>
                <div id="quizTrackingModalContent"></div>
                <br>
                <button onclick="closeQuizTrackingModal()" class="btn-primary" style="background:#d32f2f; width:100%; padding:10px; margin-top:10px; border:none; border-radius:6px; color:white; font-weight:bold; cursor:pointer;">إغلاق النافذة</button>
            </div>
        `;
        document.body.appendChild(modalDiv);
        contentContainer = document.getElementById('quizTrackingModalContent');
        trackingModal = modalDiv;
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
    trackingModal.style.display = 'flex';
}

function closeQuizTrackingModal() {
    let trackingModal = document.getElementById('quizTrackingModal');
    if (trackingModal) {
        trackingModal.style.display = 'none';
    }
}
