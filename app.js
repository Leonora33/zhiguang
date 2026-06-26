// 求职记录伴侣 - 主应用逻辑

// 数据存储键
const STORAGE_KEYS = {
    NOTES: 'job_notes_entries',
    LAST_QUOTE_INDEX: 'last_quote_index',
    SETTINGS: 'job_notes_settings'
};

// 励志语录 - 只保留语录内容
const MOTIVATIONAL_QUOTES = [
    "每一次面试都是一次成长的机会，相信自己，你比想象中更强大！",
    "不要害怕失败，每一次拒绝都是让你更接近合适的机会。",
    "你的价值不取决于别人怎么看你，而取决于你如何看待自己。",
    "求职路上最珍贵的不是你拿到了多少offer，而是你在这个过程中成为了什么样的人。",
    "即使今天没有好消息，也要相信明天会更好。保持前进，机会就在转角。",
    "简历只是一张纸，真正打动面试官的是你的自信和准备。",
    "不要和别人比较，每个人的求职时间线都是独特的。",
    "焦虑是求职的常客，但你可以选择不让它主导你的生活。",
    "每一次投递简历，都是向梦想靠近一步。",
    "休息和努力一样重要，照顾好自己才能走得更远。",
    "每一次尝试都是一道光，照亮前行的路。",
    "相信自己，你已经比昨天更接近目标了。",
    "求职路上，你记录的每一刻都是成长的见证。",
    "保持耐心，最好的机会往往在最意想不到的时候出现。",
    "你的坚持，终将照亮未来的路。"
];

// 预设标签 — 温暖糖果色系
const PRESET_TAGS = [
    { id: 'interview', name: '面试真题', color: '#FF8B66' },
    { id: 'resume', name: '简历优化', color: '#7DD3C0' },
    { id: 'skill', name: '技能提升', color: '#C5B9E0' },
    { id: 'network', name: '人脉内推', color: '#FFB5B5' },
    { id: 'mentality', name: '心态调整', color: '#F5B971' },
    { id: 'salary', name: '薪酬谈判', color: '#FF8B66' },
    { id: 'company', name: '公司文化', color: '#7DD3C0' },
    { id: 'industry', name: '行业洞察', color: '#C5B9E0' }
];

// 应用状态
let appState = {
    currentNotes: [],
    selectedTags: [],
    activeFilter: null,
    currentImage: null,
    isRecording: false,
    recognition: null,
    customTags: [] // 存储用户自定义的标签
};

// DOM元素引用
const elements = {
    // 焦虑抚慰模块
    quoteText: document.getElementById('quoteText'),
    quoteAuthor: document.getElementById('quoteAuthor'),
    refreshQuote: document.getElementById('refreshQuote'),
    
    // 输入模块
    contentInput: document.getElementById('contentInput'),
    charCount: document.getElementById('charCount'),
    recordToggle: document.getElementById('recordToggle'),
    voiceStatus: document.getElementById('voiceStatus'),
    imageDropArea: document.getElementById('imageDropArea'),
    imageUpload: document.getElementById('imageUpload'),
    imagePreview: document.getElementById('imagePreview'),
    ocrSection: document.getElementById('ocrSection'),
    extractText: document.getElementById('extractText'),
    clearOCR: document.getElementById('clearOCR'),
    ocrStatus: document.getElementById('ocrStatus'),
    tagsContainer: document.getElementById('tagsContainer'),
    selectedTags: document.getElementById('selectedTags'),
    saveNote: document.getElementById('saveNote'),
    clearForm: document.getElementById('clearForm'),
    
    // 展示模块
    totalRecords: document.getElementById('totalRecords'),
    filterTags: document.getElementById('filterTags'),
    clearFilter: document.getElementById('clearFilter'),
    recordsList: document.getElementById('recordsList'),
    
    // 底部操作
    exportData: document.getElementById('exportData'),
    importData: document.getElementById('importData'),
    clearAllData: document.getElementById('clearAllData'),
    
    // 模态框
    confirmModal: document.getElementById('confirmModal'),
    modalTitle: document.getElementById('modalTitle'),
    modalMessage: document.getElementById('modalMessage'),
    modalConfirm: document.getElementById('modalConfirm'),
    modalCancel: document.getElementById('modalCancel'),
    
    // 加载动画
    loadingOverlay: document.getElementById('loadingOverlay'),
    loadingText: document.getElementById('loadingText')
};

// 初始化应用
function initApp() {
    console.log('求职记录伴侣初始化...');
    
    // 加载数据
    loadNotes();
    
    // 初始化语录
    showRandomQuote();
    
    // 初始化标签系统
    initTagSystem();
    
    // 初始化语音识别
    initSpeechRecognition();
    
    // 初始化事件监听器
    initEventListeners();
    
    // 渲染记录列表
    renderRecords();
    
    console.log('应用初始化完成！');
}

// 1. 焦虑抚慰模块功能
function showRandomQuote() {
    // 避免连续显示相同的语录
    let lastIndex = parseInt(localStorage.getItem(STORAGE_KEYS.LAST_QUOTE_INDEX) || -1);
    let newIndex;
    
    do {
        newIndex = Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length);
    } while (newIndex === lastIndex && MOTIVATIONAL_QUOTES.length > 1);
    
    const quote = MOTIVATIONAL_QUOTES[newIndex];
    elements.quoteText.textContent = quote;
    
    localStorage.setItem(STORAGE_KEYS.LAST_QUOTE_INDEX, newIndex);
}

// 2. 多模态输入模块功能

// 文本输入处理
function initTextInput() {
    elements.contentInput.addEventListener('input', function() {
        const length = this.value.length;
        elements.charCount.textContent = length;
        
        // 字符数警告
        if (length > 900) {
            elements.charCount.style.color = '#FF3B30';
        } else if (length > 800) {
            elements.charCount.style.color = '#FF9500';
        } else {
            elements.charCount.style.color = '#666666';
        }
    });
}

// 语音识别初始化 - 单按钮切换版本
function initSpeechRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        elements.recognition = new SpeechRecognition();
        
        elements.recognition.lang = 'zh-CN';
        elements.recognition.continuous = false;
        elements.recognition.interimResults = true;
        
        elements.recognition.onstart = function() {
            appState.isRecording = true;
            updateRecordButton(true);
            elements.voiceStatus.textContent = '正在聆听...';
            elements.voiceStatus.style.color = '#2ECC71';
        };
        
        elements.recognition.onresult = function(event) {
            let transcript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }
            
            // 追加到现有内容
            const currentContent = elements.contentInput.value;
            elements.contentInput.value = currentContent + (currentContent ? ' ' : '') + transcript;
            
            // 更新字符计数
            elements.contentInput.dispatchEvent(new Event('input'));
            
            elements.voiceStatus.textContent = '识别完成！';
            elements.voiceStatus.style.color = '#2ECC71';
        };
        
        elements.recognition.onerror = function(event) {
            console.error('语音识别错误:', event.error);
            elements.voiceStatus.textContent = `识别失败: ${event.error}`;
            elements.voiceStatus.style.color = '#FF4444';
            resetRecordingState();
        };
        
        elements.recognition.onend = function() {
            resetRecordingState();
        };
    } else {
        console.warn('浏览器不支持Web Speech API');
        elements.voiceStatus.textContent = '您的浏览器不支持语音识别功能';
        elements.recordToggle.disabled = true;
    }
}

function toggleRecording() {
    if (!elements.recognition) {
        showToast('语音识别不可用', 'error');
        return;
    }
    
    if (appState.isRecording) {
        // 停止录音
        elements.recognition.stop();
    } else {
        // 开始录音
        try {
            elements.recognition.start();
        } catch (error) {
            console.error('开始录音失败:', error);
            elements.voiceStatus.textContent = '录音启动失败，请重试';
            elements.voiceStatus.style.color = '#FF4444';
        }
    }
}

function updateRecordButton(isRecording) {
    const button = elements.recordToggle;
    const icon = button.querySelector('i');
    
    if (isRecording) {
        button.innerHTML = '<i class="fas fa-stop"></i> 停止录音';
        button.style.background = '#FF4444';
        button.style.borderColor = '#FF4444';
        button.classList.add('recording');
    } else {
        button.innerHTML = '<i class="fas fa-microphone"></i> 开始录音';
        button.style.background = '';
        button.style.borderColor = '';
        button.classList.remove('recording');
    }
}

function resetRecordingState() {
    appState.isRecording = false;
    updateRecordButton(false);
    elements.voiceStatus.textContent = '点击按钮开始录音';
    elements.voiceStatus.style.color = '#555555';
}

// 图片处理功能
function initImageHandling() {
    // 拖放上传
    elements.imageDropArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.style.borderColor = '#FF6B8B';
        this.style.background = 'rgba(255, 182, 193, 0.1)';
    });
    
    elements.imageDropArea.addEventListener('dragleave', function(e) {
        e.preventDefault();
        this.style.borderColor = '#FFB6C1';
        this.style.background = 'rgba(255, 255, 255, 0.5)';
    });
    
    elements.imageDropArea.addEventListener('drop', function(e) {
        e.preventDefault();
        this.style.borderColor = '#FFB6C1';
        this.style.background = 'rgba(255, 255, 255, 0.5)';
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleImageFile(files[0]);
        }
    });
    
    // 文件选择上传
    elements.imageUpload.addEventListener('change', function(e) {
        if (this.files.length > 0) {
            handleImageFile(this.files[0]);
        }
    });
    
    // 粘贴图片
    document.addEventListener('paste', function(e) {
        const items = e.clipboardData.items;
        for (let item of items) {
            if (item.type.indexOf('image') !== -1) {
                e.preventDefault();
                const file = item.getAsFile();
                handleImageFile(file);
                break;
            }
        }
    });
}

function handleImageFile(file) {
    // 支持常见的图片格式：JPEG, PNG, WebP, BMP
    const acceptedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/bmp'];
    
    if (!acceptedTypes.includes(file.type.toLowerCase())) {
        showToast('请选择图片文件（支持 JPG、PNG、WebP、BMP 格式）', 'error');
        return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
        showToast('图片大小不能超过5MB', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        appState.currentImage = {
            file: file,
            dataUrl: e.target.result
        };
        
        // 显示预览
        elements.imagePreview.innerHTML = `
            <div class="preview-item">
                <img src="${e.target.result}" alt="预览图片">
                <button class="remove-btn" onclick="removeImage()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        // 显示OCR选项
        elements.ocrSection.style.display = 'block';
        elements.ocrStatus.textContent = '已加载图片，点击提取文字';
    };
    
    reader.readAsDataURL(file);
}

function removeImage() {
    appState.currentImage = null;
    elements.imagePreview.innerHTML = '';
    elements.ocrSection.style.display = 'none';
    elements.imageUpload.value = '';
}

// OCR文字提取
async function extractImageText() {
    if (!appState.currentImage) {
        showToast('请先选择图片', 'warning');
        return;
    }
    
    showLoading('正在提取图片文字...');
    
    try {
        const image = new Image();
        image.src = appState.currentImage.dataUrl;
        
        await new Promise((resolve) => {
            image.onload = resolve;
        });
        
        // 使用Tesseract.js进行OCR
        const worker = await Tesseract.createWorker('chi_sim'); // 简体中文
        const { data: { text } } = await worker.recognize(image);
        await worker.terminate();
        
        // 处理识别结果
        const cleanedText = text.trim();
        if (cleanedText) {
            // 追加到现有内容
            const currentContent = elements.contentInput.value;
            const separator = currentContent ? '\n\n--- 图片识别结果 ---\n' : '';
            elements.contentInput.value = currentContent + separator + cleanedText;
            elements.contentInput.dispatchEvent(new Event('input'));
            
            elements.ocrStatus.textContent = '文字提取成功！';
            elements.ocrStatus.style.color = '#34C759';
            showToast('文字提取完成', 'success');
        } else {
            elements.ocrStatus.textContent = '未识别到文字内容';
            elements.ocrStatus.style.color = '#FF9500';
            showToast('未识别到文字内容', 'warning');
        }
    } catch (error) {
        console.error('OCR处理失败:', error);
        elements.ocrStatus.textContent = '提取失败，请重试';
        elements.ocrStatus.style.color = '#FF3B30';
        showToast('文字提取失败', 'error');
    } finally {
        hideLoading();
    }
}

function clearOCRText() {
    // 这里可以添加更智能的文本清除逻辑
    // 目前只是重置状态
    elements.ocrStatus.textContent = '点击提取图片中的文字';
    elements.ocrStatus.style.color = '#666666';
}

// 3. 标签系统
function initTagSystem() {
    // 加载自定义标签
    loadCustomTags();
    
    // 渲染标签
    renderAllTags();
    
    // 初始化自定义标签输入事件
    initCustomTagInput();
}

function loadCustomTags() {
    try {
        const saved = localStorage.getItem('job_notes_custom_tags');
        if (saved) {
            appState.customTags = JSON.parse(saved);
        }
    } catch (error) {
        console.error('加载自定义标签失败:', error);
        appState.customTags = [];
    }
}

function saveCustomTags() {
    try {
        localStorage.setItem('job_notes_custom_tags', JSON.stringify(appState.customTags));
    } catch (error) {
        console.error('保存自定义标签失败:', error);
    }
}

function renderAllTags() {
    // 渲染预设标签
    elements.tagsContainer.innerHTML = '';
    
    // 先渲染预设标签
    PRESET_TAGS.forEach(tag => {
        const tagElement = document.createElement('div');
        tagElement.className = 'tag';
        tagElement.textContent = tag.name;
        tagElement.dataset.id = tag.id;
        tagElement.dataset.type = 'preset';
        tagElement.style.borderColor = tag.color;
        
        tagElement.addEventListener('click', function() {
            toggleTagSelection(tag.id, tag.name, 'preset', tag.color);
        });
        
        elements.tagsContainer.appendChild(tagElement);
    });
    
    // 再渲染自定义标签
    appState.customTags.forEach(tag => {
        const tagElement = document.createElement('div');
        tagElement.className = 'tag';
        tagElement.textContent = tag.name;
        tagElement.dataset.id = tag.id;
        tagElement.dataset.type = 'custom';
        tagElement.style.borderColor = tag.color || '#808080';
        
        tagElement.addEventListener('click', function() {
            toggleTagSelection(tag.id, tag.name, 'custom', tag.color);
        });
        
        // 添加删除按钮（只在自定义标签上显示）
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'tag-delete-btn';
        deleteBtn.innerHTML = '<i class="fas fa-times"></i>';
        deleteBtn.title = '删除标签';
        deleteBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            deleteCustomTag(tag.id);
        });
        
        tagElement.appendChild(deleteBtn);
        elements.tagsContainer.appendChild(tagElement);
    });
    
    // 渲染筛选标签
    elements.filterTags.innerHTML = '';
    const allFilter = document.createElement('div');
    allFilter.className = 'filter-tag active';
    allFilter.textContent = '全部';
    allFilter.dataset.filter = 'all';
    allFilter.addEventListener('click', function() {
        setActiveFilter('all');
    });
    elements.filterTags.appendChild(allFilter);
    
    // 预设标签筛选器
    PRESET_TAGS.forEach(tag => {
        const filterTag = document.createElement('div');
        filterTag.className = 'filter-tag';
        filterTag.textContent = tag.name;
        filterTag.dataset.filter = tag.id;
        filterTag.style.borderColor = tag.color;
        
        filterTag.addEventListener('click', function() {
            setActiveFilter(tag.id);
        });
        
        elements.filterTags.appendChild(filterTag);
    });
    
    // 自定义标签筛选器
    appState.customTags.forEach(tag => {
        const filterTag = document.createElement('div');
        filterTag.className = 'filter-tag';
        filterTag.textContent = tag.name;
        filterTag.dataset.filter = tag.id;
        filterTag.style.borderColor = tag.color || '#808080';
        
        filterTag.addEventListener('click', function() {
            setActiveFilter(tag.id);
        });
        
        elements.filterTags.appendChild(filterTag);
    });
}

function initCustomTagInput() {
    const customTagInput = document.getElementById('customTagInput');
    const addCustomTagBtn = document.getElementById('addCustomTag');
    
    if (!customTagInput || !addCustomTagBtn) return;
    
    // 输入框回车添加
    customTagInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addCustomTag();
        }
    });
    
    // 按钮点击添加
    addCustomTagBtn.addEventListener('click', addCustomTag);
}

function addCustomTag() {
    const input = document.getElementById('customTagInput');
    const tagName = input.value.trim();
    
    if (!tagName) {
        showToast('请输入标签名称', 'warning');
        return;
    }
    
    if (tagName.length > 20) {
        showToast('标签名称不能超过20个字符', 'warning');
        return;
    }
    
    // 检查是否已存在
    const allTags = [...PRESET_TAGS, ...appState.customTags];
    const exists = allTags.some(tag => tag.name === tagName);
    
    if (exists) {
        showToast('标签已存在', 'warning');
        return;
    }
    
    // 生成唯一的ID和随机颜色
    const tagId = 'custom_' + Date.now();
    const colors = ['#FF8B66', '#7DD3C0', '#C5B9E0', '#FFB5B5', '#F5B971', '#E8C9A0', '#A0D4EC', '#D4B8D4'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    
    // 添加到自定义标签列表
    const newTag = {
        id: tagId,
        name: tagName,
        color: randomColor,
        type: 'custom'
    };
    
    appState.customTags.push(newTag);
    saveCustomTags();
    
    // 重新渲染标签
    renderAllTags();
    
    // 清空输入框
    input.value = '';
    
    // 自动选中新标签
    toggleTagSelection(tagId, tagName, 'custom', randomColor);
    
    showToast('标签添加成功', 'success');
}

function deleteCustomTag(tagId) {
    showConfirmModal(
        '删除标签',
        '确定要删除这个标签吗？使用此标签的记录不会被删除，但会丢失标签关联。',
        function() {
            const index = appState.customTags.findIndex(tag => tag.id === tagId);
            if (index !== -1) {
                appState.customTags.splice(index, 1);
                saveCustomTags();
                
                // 从已选标签中移除
                const selectedIndex = appState.selectedTags.findIndex(tag => tag.id === tagId);
                if (selectedIndex !== -1) {
                    appState.selectedTags.splice(selectedIndex, 1);
                    updateSelectedTagsDisplay();
                }
                
                // 重新渲染
                renderAllTags();
                showToast('标签已删除', 'success');
            }
        }
    );
}

function updateSelectedTagsDisplay() {
    elements.selectedTags.innerHTML = '';
    appState.selectedTags.forEach(tag => {
        const selectedTag = document.createElement('span');
        selectedTag.className = 'selected-tag';
        selectedTag.innerHTML = `
            ${tag.name}
            <button class="remove-tag" onclick="removeSelectedTag('${tag.id}')">
                <i class="fas fa-times"></i>
            </button>
        `;
        elements.selectedTags.appendChild(selectedTag);
    });
}

function toggleTagSelection(tagId, tagName, type = 'preset', color = '#FF7E5F') {
    const index = appState.selectedTags.findIndex(t => t.id === tagId);
    const tagElement = elements.tagsContainer.querySelector(`[data-id="${tagId}"]`);
    
    if (index === -1) {
        // 添加标签
        appState.selectedTags.push({ id: tagId, name: tagName, type, color });
        if (tagElement) {
            tagElement.classList.add('selected');
        }
        
        updateSelectedTagsDisplay();
    } else {
        // 移除标签
        appState.selectedTags.splice(index, 1);
        if (tagElement) {
            tagElement.classList.remove('selected');
        }
        
        updateSelectedTagsDisplay();
    }
}

function removeSelectedTag(tagId) {
    // 在预设标签中查找
    let tag = PRESET_TAGS.find(t => t.id === tagId);
    if (tag) {
        toggleTagSelection(tagId, tag.name, 'preset', tag.color);
        return;
    }
    
    // 在自定义标签中查找
    tag = appState.customTags.find(t => t.id === tagId);
    if (tag) {
        toggleTagSelection(tagId, tag.name, 'custom', tag.color);
    }
}

function setActiveFilter(filter) {
    appState.activeFilter = filter === 'all' ? null : filter;
    
    // 更新UI
    document.querySelectorAll('.filter-tag').forEach(tag => {
        tag.classList.remove('active');
    });
    
    const activeTag = elements.filterTags.querySelector(`[data-filter="${filter}"]`);
    if (activeTag) {
        activeTag.classList.add('active');
    }
    
    // 重新渲染记录
    renderRecords();
}

// 4. 数据存储功能
function loadNotes() {
    try {
        const saved = localStorage.getItem(STORAGE_KEYS.NOTES);
        if (saved) {
            appState.currentNotes = JSON.parse(saved);
        }
    } catch (error) {
        console.error('加载笔记数据失败:', error);
        appState.currentNotes = [];
    }
}

function saveNotes() {
    try {
        localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(appState.currentNotes));
        updateRecordCount();
    } catch (error) {
        console.error('保存笔记数据失败:', error);
        showToast('保存失败，请检查存储空间', 'error');
    }
}

function addNote(content, tags, imageData) {
    const note = {
        id: Date.now().toString(),
        content: content.trim(),
        tags: [...tags],
        timestamp: new Date().toISOString(),
        image: imageData ? imageData.dataUrl : null
    };
    
    appState.currentNotes.unshift(note); // 添加到开头
    saveNotes();
    renderRecords();
    
    return note;
}

function deleteNote(noteId) {
    showConfirmModal(
        '删除记录',
        '确定要删除这条记录吗？此操作不可撤销。',
        function() {
            const index = appState.currentNotes.findIndex(note => note.id === noteId);
            if (index !== -1) {
                appState.currentNotes.splice(index, 1);
                saveNotes();
                renderRecords();
                showToast('记录已删除', 'success');
            }
        }
    );
}

function updateRecordCount() {
    elements.totalRecords.textContent = appState.currentNotes.length;
}

// 5. 内容展示功能
function renderRecords() {
    elements.recordsList.innerHTML = '';
    
    let filteredNotes = appState.currentNotes;
    
    // 应用筛选
    if (appState.activeFilter) {
        filteredNotes = filteredNotes.filter(note => 
            note.tags.some(tag => tag.id === appState.activeFilter)
        );
    }
    
    if (filteredNotes.length === 0) {
        // 显示空状态
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `
            <i class="fas fa-clipboard"></i>
            <h3>${appState.activeFilter ? '该分类暂无记录' : '还没有任何记录'}</h3>
            <p>${appState.activeFilter ? '试试其他分类或开始记录' : '开始记录你的第一个求职灵感吧！'}</p>
        `;
        elements.recordsList.appendChild(emptyState);
        return;
    }
    
    // 渲染记录卡片
    filteredNotes.forEach(note => {
        const card = createNoteCard(note);
        elements.recordsList.appendChild(card);
    });
}

function createNoteCard(note) {
    const card = document.createElement('div');
    card.className = 'record-card';
    card.dataset.id = note.id;
    
    const date = new Date(note.timestamp);
    const timeString = date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    let imageSection = '';
    if (note.image) {
        imageSection = `
            <div class="record-images">
                <div class="record-image" onclick="showImageModal('${note.image}')">
                    <img src="${note.image}" alt="记录图片">
                </div>
            </div>
        `;
    }
    
    const tagsHtml = note.tags.map(tag => 
        `<span class="record-tag" style="background: ${PRESET_TAGS.find(t => t.id === tag.id)?.color || '#FF8B66'}20; color: ${PRESET_TAGS.find(t => t.id === tag.id)?.color || '#FF8B66'};">${tag.name}</span>`
    ).join('');
    
    card.innerHTML = `
        <div class="record-content">${formatNoteContent(note.content)}</div>
        ${imageSection}
        <div class="record-meta">
            <div class="record-tags">${tagsHtml}</div>
            <div class="record-actions">
                <button class="record-action-btn" onclick="copyNoteContent('${note.id}')" title="复制内容">
                    <i class="fas fa-copy"></i>
                </button>
                <button class="record-action-btn delete" onclick="deleteNote('${note.id}')" title="删除记录">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
        <div class="record-time">${timeString}</div>
    `;
    
    return card;
}

function formatNoteContent(content) {
    // 简单格式化：保留换行，转义HTML
    return content
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br>')
        .replace(/--- 图片识别结果 ---/g, '<hr class="ocr-separator"><strong>图片识别结果：</strong><br>');
}

// 6. 工具函数
function copyNoteContent(noteId) {
    const note = appState.currentNotes.find(n => n.id === noteId);
    if (note) {
        navigator.clipboard.writeText(note.content)
            .then(() => showToast('内容已复制到剪贴板', 'success'))
            .catch(() => showToast('复制失败', 'error'));
    }
}

function showImageModal(imageUrl) {
    // 这里可以扩展为模态框显示大图
    window.open(imageUrl, '_blank');
}

function clearForm() {
    elements.contentInput.value = '';
    elements.contentInput.dispatchEvent(new Event('input'));
    
    // 清除选中的标签
    appState.selectedTags.forEach(tag => {
        removeSelectedTag(tag.id);
    });
    
    // 清除图片
    removeImage();
    
    // 重置语音状态
    if (appState.isRecording && elements.recognition) {
        elements.recognition.stop();
    }
    
    showToast('表单已清空', 'info');
}

// 7. 数据导入导出
function exportData() {
    const data = {
        notes: appState.currentNotes,
        exportDate: new Date().toISOString(),
        version: '1.0'
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `求职记录_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast('数据导出成功', 'success');
}

function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const data = JSON.parse(e.target.result);
                
                // 验证数据格式
                if (!data.notes || !Array.isArray(data.notes)) {
                    throw new Error('数据格式不正确');
                }
                
                showConfirmModal(
                    '导入数据',
                    `确定要导入 ${data.notes.length} 条记录吗？这将覆盖现有数据。`,
                    function() {
                        appState.currentNotes = data.notes;
                        saveNotes();
                        renderRecords();
                        showToast('数据导入成功', 'success');
                    }
                );
            } catch (error) {
                console.error('导入数据失败:', error);
                showToast('导入失败：数据格式不正确', 'error');
            }
        };
        
        reader.readAsText(file);
    };
    
    input.click();
}

function clearAllData() {
    showConfirmModal(
        '清空所有数据',
        '确定要清空所有记录吗？此操作不可撤销！',
        function() {
            appState.currentNotes = [];
            saveNotes();
            renderRecords();
            showToast('所有数据已清空', 'info');
        }
    );
}

// 8. UI辅助函数
function showToast(message, type = 'info') {
    // 移除现有的toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <i class="fas fa-${getToastIcon(type)}"></i>
        <span>${message}</span>
    `;
    
    // 添加样式
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: ${getToastColor(type)};
        color: white;
        padding: 12px 20px;
        border-radius: 999px;
        display: flex;
        align-items: center;
        gap: 8px;
        box-shadow: 0 8px 24px rgba(0,0,0,0.12);
        z-index: 2000;
        font-size: 0.875rem;
        font-weight: 500;
        animation: toastSlideIn 0.3s ease;
    `;
    
    document.body.appendChild(toast);
    
    // 自动消失
    setTimeout(() => {
        toast.style.animation = 'toastSlideOut 0.25s ease forwards';
        setTimeout(() => toast.remove(), 260);
    }, 3000);
    
    // 添加动画关键帧
    if (!document.querySelector('#toast-animations')) {
        const style = document.createElement('style');
        style.id = 'toast-animations';
        style.textContent = `
            @keyframes toastSlideIn {
                from { transform: translateX(-50%) translateY(-20px); opacity: 0; }
                to { transform: translateX(-50%) translateY(0); opacity: 1; }
            }
            @keyframes toastSlideOut {
                from { transform: translateX(-50%) translateY(0); opacity: 1; }
                to { transform: translateX(-50%) translateY(-20px); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
}

function getToastIcon(type) {
    switch(type) {
        case 'success': return 'check-circle';
        case 'error': return 'exclamation-circle';
        case 'warning': return 'exclamation-triangle';
        default: return 'info-circle';
    }
}

function getToastColor(type) {
    switch(type) {
        case 'success': return '#7DD3C0';
        case 'error': return '#FF8A80';
        case 'warning': return '#F5B971';
        default: return '#7DD3C0';
    }
}

function showLoading(message) {
    elements.loadingText.textContent = message;
    elements.loadingOverlay.classList.add('active');
}

function hideLoading() {
    elements.loadingOverlay.classList.remove('active');
}

function showConfirmModal(title, message, onConfirm) {
    elements.modalTitle.textContent = title;
    elements.modalMessage.textContent = message;
    elements.confirmModal.classList.add('active');
    
    const handleConfirm = () => {
        elements.confirmModal.classList.remove('active');
        onConfirm();
        cleanupListeners();
    };
    
    const handleCancel = () => {
        elements.confirmModal.classList.remove('active');
        cleanupListeners();
    };
    
    const cleanupListeners = () => {
        elements.modalConfirm.removeEventListener('click', handleConfirm);
        elements.modalCancel.removeEventListener('click', handleCancel);
    };
    
    elements.modalConfirm.addEventListener('click', handleConfirm);
    elements.modalCancel.addEventListener('click', handleCancel);
}

// 9. 事件监听器初始化
function initEventListeners() {
    // 焦虑抚慰模块
    elements.refreshQuote.addEventListener('click', showRandomQuote);
    
    // 文本输入
    initTextInput();
    
    // 语音输入 - 单按钮切换
    elements.recordToggle.addEventListener('click', toggleRecording);
    
    // 图片处理
    initImageHandling();
    
    // OCR功能
    elements.extractText.addEventListener('click', extractImageText);
    elements.clearOCR.addEventListener('click', clearOCRText);
    
    // 表单操作
    elements.saveNote.addEventListener('click', () => {
        const content = elements.contentInput.value.trim();
        
        if (!content) {
            showToast('请先输入内容', 'warning');
            return;
        }
        
        if (content.length > 1000) {
            showToast('内容过长，请控制在1000字符以内', 'warning');
            return;
        }
        
        const note = addNote(content, appState.selectedTags, appState.currentImage);
        
        // 重置表单
        clearForm();
        
        showToast('记录保存成功！', 'success');
    });
    
    elements.clearForm.addEventListener('click', clearForm);
    
    // 筛选器
    elements.clearFilter.addEventListener('click', () => {
        setActiveFilter('all');
    });
    
    // 底部操作
    elements.exportData.addEventListener('click', exportData);
    elements.importData.addEventListener('click', importData);
    elements.clearAllData.addEventListener('click', clearAllData);
    
    // 键盘快捷键
    document.addEventListener('keydown', (e) => {
        // Ctrl+S 保存
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            elements.saveNote.click();
        }
        
        // Ctrl+Enter 保存
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            elements.saveNote.click();
        }
        
        // Esc 清除筛选
        if (e.key === 'Escape') {
            setActiveFilter('all');
        }
    });
}

// 10. 启动应用
document.addEventListener('DOMContentLoaded', initApp);

// 全局函数供内联事件调用
window.removeImage = removeImage;
window.removeSelectedTag = removeSelectedTag;
window.copyNoteContent = copyNoteContent;
window.deleteNote = deleteNote;
window.showImageModal = showImageModal;