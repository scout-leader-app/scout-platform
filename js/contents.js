// ================= نظام نشر وتنزيل المحتويات والملفات =================

function openPublishModal() {
    let modal = document.getElementById('publishModal');
    if (modal) modal.style.display = 'flex';
}

function closePublishModal() {
    let modal = document.getElementById('publishModal');
    if (modal) modal.style.display = 'none';
}

function publishNewContent() {
    let titleElement = document.getElementById('contentTitle');
    let fileInput = document.getElementById('contentFile');
    let targetElement = document.getElementById('contentTarget');

    if (!titleElement || !fileInput || !targetElement) return;

    let title = titleElement.value.trim();
    let target = targetElement.value;

    if (!title || fileInput.files.length === 0) {
        alert("⚠️ يرجى إدخال عنوان المحتوى واختيار ملف أو صورة من جهازك!");
        return;
    }

    let file = fileInput.files[0];
    let reader = new FileReader();

    // قراءة الملف وتحويله إلى مسار بيانات رقمي (Data URL)
    reader.onload = function(event) {
        let fileDataUrl = event.target.result;

        let mediaContents = JSON.parse(localStorage.getItem('mediaContents')) || [];
        mediaContents.push({
            id: Date.now(),
            title: title,
            url: fileDataUrl, // تخزين الملف المرفوع كبيانات داخل المتصفح
            targetStage: target
        });

        localStorage.setItem('mediaContents', JSON.stringify(mediaContents));
        alert("✅ تم نشر الملف بنجاح!");
        
        titleElement.value = "";
        fileInput.value = "";
        closePublishModal();
    };

    reader.readAsDataURL(file);
}

function openContentsModal() {
    const listContainer = document.getElementById('contentsList');
    if (!listContainer) return;
    listContainer.innerHTML = "";

    let mediaContents = JSON.parse(localStorage.getItem('mediaContents')) || [];
    let userStage = loggedInScout ? loggedInScout.stage : "";
    let availableFiles = mediaContents.filter(item => item.targetStage === "ALL" || item.targetStage === userStage);

    if (availableFiles.length === 0) {
        listContainer.innerHTML = "<p style='text-align:center;'>لا توجد ملفات أو صور متاحة للتنزيل حالياً.</p>";
    } else {
        availableFiles.forEach(file => {
            let itemHtml = `
                <div style="background:#222; padding:15px; border-radius:8px; display:flex; justify-content:space-between; align-items:center;">
                    <span>📄 ${file.title}</span>
                    <a href="${file.url}" download target="_blank" style="background:#2196F3; color:white; padding:8px 15px; text-decoration:none; border-radius:5px; font-weight:bold;">
                        ⬇️ تنزيل
                    </a>
                </div>
            `;
            listContainer.innerHTML += itemHtml;
        });
    }

    let contentsModal = document.getElementById('contentsModal');
    if (contentsModal) contentsModal.style.display = 'flex';
}

function closeContentsModal() {
    let modal = document.getElementById('contentsModal');
    if (modal) modal.style.display = 'none';
}
