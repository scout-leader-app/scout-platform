// ================= نظام نشر وتنزيل المحتويات والملفات =================

function openPublishModal() {
    let modal = document.getElementById('publishModal');
    if (modal) modal.style.display = 'flex';
}

function closePublishModal() {
    let modal = document.getElementById('publishModal');
    if (modal) modal.style.display = 'none';
}

// دالة لعرض معاينة جميع الصور المختارة
function previewSelectedImages(event) {
    let files = event.target.files;
    let previewContainer = document.getElementById('imagePreviewContainer');
    let previewList = document.getElementById('previewList');
    
    if (!previewContainer || !previewList) return;
    
    previewList.innerHTML = ""; // مسح المعاينة القديمة

    if (files.length > 0) {
        previewContainer.style.display = 'block';
        
        for (let i = 0; i < files.length; i++) {
            let file = files[i];
            if (file.type.startsWith('image/')) {
                let reader = new FileReader();
                reader.onload = function(e) {
                    let img = document.createElement('img');
                    img.src = e.target.result;
                    // حجم الصورة المصغرة لكي تظهر مرتبة بجانب بعضها
                    img.style.width = "70px";
                    img.style.height = "70px";
                    img.style.objectFit = "cover";
                    img.style.borderRadius = "6px";
                    img.style.border = "2px solid #4CAF50";
                    img.style.boxShadow = "0 2px 5px rgba(0,0,0,0.2)";
                    previewList.appendChild(img);
                }
                reader.readAsDataURL(file);
            }
        }
    } else {
        previewContainer.style.display = 'none';
    }
}

// دالة نشر المحتوى المتعدد
function publishNewContent() {
    let titleElement = document.getElementById('contentTitle');
    let fileInput = document.getElementById('contentFile');
    let targetElement = document.getElementById('contentTarget');

    if (!titleElement || !fileInput || !targetElement) return;

    let title = titleElement.value.trim();
    let target = targetElement.value;

    if (!title || fileInput.files.length === 0) {
        alert("⚠️ يرجى إدخال عنوان المحتوى واختيار صورة أو ملف واحد على الأقل!");
        return;
    }

    let files = fileInput.files;
    let mediaContents = JSON.parse(localStorage.getItem('mediaContents')) || [];
    let processedCount = 0;

    for (let i = 0; i < files.length; i++) {
        let file = files[i];
        let reader = new FileReader();

        reader.onload = function(event) {
            let fileDataUrl = event.target.result;

            mediaContents.push({
                id: Date.now() + i,
                title: files.length > 1 ? `${title} (${i + 1})` : title,
                url: fileDataUrl,
                targetStage: target
            });

            processedCount++;

            if (processedCount === files.length) {
                localStorage.setItem('mediaContents', JSON.stringify(mediaContents));
                alert("✅ تم نشر جميع الصور والملفات بنجاح!");
                
                titleElement.value = "";
                fileInput.value = "";
                let previewContainer = document.getElementById('imagePreviewContainer');
                let previewList = document.getElementById('previewList');
                if (previewContainer) previewContainer.style.display = 'none';
                if (previewList) previewList.innerHTML = "";
                closePublishModal();
            }
        };

        reader.readAsDataURL(file);
    }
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

// فتح القائمة الفرعية الرئيسية للمحتويات
function openContentsAdminMenu() {
    let menuModal = document.getElementById('contentsAdminMenuModal');
    if (menuModal) {
        menuModal.style.display = 'flex';
    }
}

// إغلاق القائمة الفرعية الرئيسية
function closeContentsAdminMenu() {
    let menuModal = document.getElementById('contentsAdminMenuModal');
    if (menuModal) {
        menuModal.style.display = 'none';
    }
}

// فتح نافذة النشر من داخل القائمة الفرعية وإغلاق القائمة
function openPublishModalFromMenu() {
    closeContentsAdminMenu();
    openPublishModal(); 
}

// فتح نافذة إدارة وحذف المحتويات من داخل القائمة الفرعية وإغلاق القائمة
function openManageContentsModalFromMenu() {
    closeContentsAdminMenu();
    openManageContentsModal(); 
}

// ================= نظام إدارة وحذف المحتويات المنشورة =================

// فتح نافذة إدارة وحذف المحتويات
function openManageContentsModal() {
    let modal = document.getElementById('manageContentsModal');
    if (modal) {
        modal.style.display = 'flex';
        renderManageContentsList();
    }
}

// إغلاق نافذة إدارة المحتويات
function closeManageContentsModal() {
    let modal = document.getElementById('manageContentsModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// عرض قائمة المحتويات المنشورة مع التاريخ وزر الحذف
function renderManageContentsList() {
    let container = document.getElementById('manageContentsList');
    if (!container) return;

    let mediaContents = JSON.parse(localStorage.getItem('mediaContents')) || [];
    container.innerHTML = "";

    if (mediaContents.length === 0) {
        container.innerHTML = "<p style='text-align:center; color:#ccc;'>لا توجد أي محتويات منشورة حالياً.</p>";
        return;
    }

    mediaContents.forEach((item) => {
        let publishDate = new Date(item.id).toLocaleString('ar-EG', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        let itemCard = document.createElement('div');
        itemCard.style.cssText = "display: flex; align-items: center; justify-content: space-between; background: white; color: #333; padding: 10px 15px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.2);";

        itemCard.innerHTML = `
            <div style="display: flex; align-items: center; gap: 12px;">
                <img src="${item.url}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px; border: 1px solid #ddd;">
                <div>
                    <h4 style="margin: 0 0 5px 0; color: #1565c0; font-size: 15px;">${item.title}</h4>
                    <p style="margin: 0; font-size: 12px; color: #666;">📅 ${publishDate} | 🎯 القطاع: ${item.targetStage}</p>
                </div>
            </div>
            <button onclick="deletePublishedContent(${item.id})" style="background: #d32f2f; color: white; border: none; padding: 8px 12px; border-radius: 5px; cursor: pointer; font-weight: bold;">🗑️ حذف</button>
        `;

        container.appendChild(itemCard);
    });
}

// دالة حذف عنصر معين بناءً على الـ ID الخاص به
function deletePublishedContent(id) {
    if (confirm("⚠️ هل أنت متأكد من رغبتك في حذف هذا المحتوى؟")) {
        let mediaContents = JSON.parse(localStorage.getItem('mediaContents')) || [];
        mediaContents = mediaContents.filter(item => item.id !== id);
        
        localStorage.setItem('mediaContents', JSON.stringify(mediaContents));
        renderManageContentsList();
        alert("✅ تم الحذف بنجاح!");
    }
}
