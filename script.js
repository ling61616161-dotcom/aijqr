// 大模型配置
const AI_MODELS = {
    'deepseek-ai/DeepSeek-V3.2-Exp': {
        name: 'DeepSeek',
        icon: '🤖',
        apiUrl: 'https://api.moonshot.cn/v1/chat/completions',
        apiKey: 'sk-7IUSDCdsYgEqzVITlbUDEC5B3OUDiLL388dBQoq5bBMXt6c0',
        maxTokens: 2000,
        temperature: 0.7
    },
    'zai-org/GLM-4.6': {
        name: '智谱GLM',
        icon: '🧠',
        apiUrl: 'https://api.moonshot.cn/v1/chat/completions',
        apiKey: 'sk-7IUSDCdsYgEqzVITlbUDEC5B3OUDiLL388dBQoq5bBMXt6c0',
        maxTokens: 2000,
        temperature: 0.7
    },
    'Qwen/Qwen3-VL-32B-Instruct': {
        name: '千问模型',
        icon: '🌟',
        apiUrl: 'https://api.moonshot.cn/v1/chat/completions',
        apiKey: 'sk-7IUSDCdsYgEqzVITlbUDEC5B3OUDiLL388dBQoq5bBMXt6c0',
        maxTokens: 2000,
        temperature: 0.7
    }
};

// 当前选中的模型
let currentModel = 'deepseek-ai/DeepSeek-V3.2-Exp';

// 获取当前模型配置
function getCurrentModelConfig() {
    return AI_MODELS[currentModel];
}

// 切换模型
function switchModel(modelId) {
    if (!AI_MODELS[modelId]) {
        console.error('未知的模型ID:', modelId);
        return;
    }
    
    // 如果已经是当前模型，则不执行切换
    if (currentModel === modelId) {
        return;
    }
    
    console.log('切换模型:', modelId);
    
    // 更新当前模型
    currentModel = modelId;
    
    // 更新UI状态
    updateModelUI();
    
    // 保存用户偏好到localStorage
    saveModelPreference();
    
    // 显示切换成功提示
    showError(`已切换到 ${AI_MODELS[modelId].name} 模型`);
}

// 更新模型选择器UI
function updateModelUI() {
    // 移除所有选项的active类
    elements.modelOptions.forEach(option => {
        option.classList.remove('active');
    });
    
    // 为当前选中的模型添加active类
    const currentOption = document.querySelector(`.model-option[data-model="${currentModel}"]`);
    if (currentOption) {
        currentOption.classList.add('active');
    }
    
    // 更新系统信息中的当前模型显示
    if (elements.currentModelElement) {
        elements.currentModelElement.textContent = currentModel;
    }
    
    // 更新页面标题和欢迎界面
    updatePageTitle();
}

// 更新页面标题和欢迎界面
function updatePageTitle() {
    const modelConfig = getCurrentModelConfig();
    const title = document.querySelector('title');
    const chatHeader = document.querySelector('.chat-header h2');
    const welcomeTitle = document.querySelector('.welcome-screen h3');
    
    if (title) {
        title.textContent = `${modelConfig.name} - 智能对话助手`;
    }
    
    if (chatHeader) {
        chatHeader.textContent = `${modelConfig.name} 智能对话助手`;
    }
    
    if (welcomeTitle) {
        welcomeTitle.textContent = `欢迎使用 ${modelConfig.name}`;
    }
}

// 保存模型偏好到localStorage
function saveModelPreference() {
    try {
        localStorage.setItem('aiModelPreference', currentModel);
        console.log('模型偏好已保存到localStorage');
    } catch (error) {
        console.error('保存模型偏好失败:', error);
    }
}

// 从localStorage加载模型偏好
function loadModelPreference() {
    try {
        const savedModel = localStorage.getItem('aiModelPreference');
        if (savedModel && AI_MODELS[savedModel]) {
            currentModel = savedModel;
            console.log('从localStorage加载模型偏好:', savedModel);
        }
    } catch (error) {
        console.error('加载模型偏好失败:', error);
    }
}

// 错误消息配置
const ERROR_MESSAGES = {
    network: '网络连接错误，请检查网络连接',
    auth: 'API密钥验证失败，请检查API密钥',
    quota: 'API调用额度已用完',
    rate_limit: '请求频率过高，请稍后重试',
    server: '服务器内部错误，请稍后重试',
    unknown: '发生未知错误，请稍后重试'
};

// 全局变量
let currentChatId = null;
let chatHistory = [];
let isTyping = false;
let currentChatMessages = []; // 存储当前对话的消息历史

// DOM 元素引用
const elements = {
    chatInput: null,
    sendBtn: null,
    clearBtn: null,
    chatMessages: null,
    charCount: null,
    inputStatus: null,
    loadingOverlay: null,
    newChatBtn: null,
    chatHistory: null,
    welcomeScreen: null,
    exampleQuestions: null,
    modelOptions: null,
    currentModelElement: null
};

// 初始化应用
function initializeApp() {
    console.log('初始化Moonshot AI应用...');
    
    // 获取DOM元素
    elements.chatContainer = document.querySelector('.chat-container');
    elements.sidebar = document.querySelector('.sidebar');
    elements.chatMain = document.querySelector('.chat-main');
    elements.chatMessages = document.querySelector('.chat-messages');
    elements.chatInput = document.querySelector('.chat-input');
    elements.sendBtn = document.querySelector('.send-btn');
    elements.loadingOverlay = document.querySelector('.loading-overlay');
    elements.inputStatus = document.querySelector('.input-status');
    elements.welcomeScreen = document.querySelector('.welcome-screen');
    elements.charCount = document.querySelector('.char-count');
    elements.chatHistory = document.querySelector('.chat-history');
    elements.newChatBtn = document.getElementById('newChatBtn');
    elements.clearInputBtn = document.getElementById('clearInputBtn');
    elements.clearHistoryBtn = document.getElementById('clearHistoryBtn');
    elements.refreshHistoryBtn = document.getElementById('refreshHistoryBtn');
    elements.historyCount = document.getElementById('historyCount');
    elements.modelOptions = document.querySelectorAll('.model-option');
    elements.currentModelElement = document.getElementById('currentModel');
    
    // 设置事件监听器
    setupEventListeners();
    
    // 加载模型偏好
    loadModelPreference();
    
    // 更新模型UI状态
    updateModelUI();
    
    // 加载聊天历史
    loadChatHistory();
    
    // 创建初始对话
    createNewChat();
    
    // 更新历史对话统计
    updateHistoryStats();
    
    console.log('应用初始化完成');
}

// 设置事件监听器
function setupEventListeners() {
    // 发送按钮点击事件
    elements.sendBtn.addEventListener('click', handleSendMessage);
    
    // 新对话按钮点击事件
    elements.newChatBtn.addEventListener('click', createNewChat);
    
    // 清空输入按钮点击事件
    elements.clearInputBtn.addEventListener('click', clearInput);
    
    // 清空历史按钮点击事件
    elements.clearHistoryBtn.addEventListener('click', clearAllHistory);
    
    // 刷新历史按钮点击事件
    elements.refreshHistoryBtn.addEventListener('click', refreshHistory);
    
    // 输入框键盘事件
    elements.chatInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    });
    
    // 输入框输入事件（字符计数）
    elements.chatInput.addEventListener('input', function() {
        const length = elements.chatInput.value.length;
        elements.charCount.textContent = `${length}/4000`;
        
        // 自动调整高度
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 200) + 'px';
    });
    
    // 示例问题点击事件
    const exampleQuestions = document.querySelectorAll('.example-question');
    exampleQuestions.forEach(question => {
        question.addEventListener('click', function() {
            elements.chatInput.value = this.textContent.trim();
            elements.chatInput.focus();
            
            // 触发输入事件以更新字符计数
            elements.chatInput.dispatchEvent(new Event('input'));
        });
    });
    
    // 模型选择器点击事件
    elements.modelOptions.forEach(option => {
        option.addEventListener('click', function() {
            const modelId = this.getAttribute('data-model');
            switchModel(modelId);
        });
    });
}

// 处理键盘事件
function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        handleSendMessage();
    }
    
    // 自动调整输入框高度
    if (event.key === 'Enter' && event.shiftKey) {
        setTimeout(() => {
            autoResizeTextarea();
        }, 0);
    }
}

// 处理输入变化
function handleInputChange() {
    const text = elements.chatInput.value;
    const charCount = text.length;
    
    // 更新字符计数
    elements.charCount.textContent = `${charCount}/4000`;
    
    // 启用/禁用发送按钮
    elements.sendBtn.disabled = charCount === 0 || charCount > 4000;
    
    // 自动调整高度
    autoResizeTextarea();
}

// 自动调整输入框高度
function autoResizeTextarea() {
    elements.chatInput.style.height = 'auto';
    elements.chatInput.style.height = Math.min(elements.chatInput.scrollHeight, 120) + 'px';
}

// 清空输入
function clearInput() {
    elements.chatInput.value = '';
    handleInputChange();
    elements.chatInput.focus();
    
    // 显示提示信息
    showError('输入已清空');
}

// 处理发送消息
async function handleSendMessage() {
    const message = elements.chatInput.value.trim();
    
    if (!message || isTyping) {
        return;
    }
    
    // 隐藏欢迎界面
    hideWelcomeScreen();
    
    // 添加用户消息
    addMessage('user', message);
    
    // 清空输入框
    clearInput();
    
    // 显示加载状态
    showLoading(true);
    
    try {
        // 隐藏加载状态（打字机效果会显示自己的加载状态）
        showLoading(false);
        
        // 调用Moonshot API（内部会处理打字机效果）
        const response = await callMoonshotAPI(message);
        
        // 自动保存到聊天历史（增强版）
        saveToChatHistoryEnhanced(message, response);
        
    } catch (error) {
        // 隐藏加载状态
        showLoading(false);
        
        // 显示错误消息
        showError(error.message || ERROR_MESSAGES.unknown);
        
        console.error('API调用错误:', error);
    }
}

// 调用AI API
async function callMoonshotAPI(message) {
    const modelConfig = getCurrentModelConfig();
    
    console.log('开始调用AI API...');
    console.log('当前模型:', currentModel);
    console.log('模型名称:', modelConfig.name);
    console.log('API URL:', modelConfig.apiUrl);
    console.log('API密钥长度:', modelConfig.apiKey ? modelConfig.apiKey.length : 0);
    console.log('API密钥前6位:', modelConfig.apiKey ? modelConfig.apiKey.substring(0, 6) : '无');
    
    // 检查API密钥
    if (!modelConfig.apiKey || modelConfig.apiKey.trim() === '') {
        throw new Error('API密钥未配置，请检查配置');
    }
    
    // 检查API密钥是否完整（API密钥通常以sk-开头，长度至少20位）
    if (modelConfig.apiKey.length < 20 || !modelConfig.apiKey.startsWith('sk-')) {
        throw new Error(`API密钥格式可能不正确。当前密钥长度: ${modelConfig.apiKey.length}，请检查是否提供了完整的API密钥`);
    }
    
    // 构建消息数组，包含对话历史
    const messages = [];
    
    // 添加之前的对话历史（最多保留最近10轮对话）
    if (currentChatMessages.length > 0) {
        // 计算要保留的消息数量（最多20条消息，即10轮对话）
        const maxMessages = 20;
        const startIndex = Math.max(0, currentChatMessages.length - maxMessages);
        
        for (let i = startIndex; i < currentChatMessages.length; i++) {
            const msg = currentChatMessages[i];
            messages.push({
                role: msg.role,
                content: msg.content
            });
        }
        
        console.log(`使用对话历史: ${messages.length} 条消息`);
    }
    
    // 添加当前用户消息
    messages.push({
        role: 'user',
        content: message
    });
    
    const requestBody = {
        model: currentModel,
        messages: messages,
        max_tokens: modelConfig.maxTokens,
        temperature: modelConfig.temperature,
        stream: true  // 启用流式响应
    };
    
    console.log('请求体:', JSON.stringify(requestBody, null, 2));
    
    try {
        const response = await fetch(modelConfig.apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${modelConfig.apiKey}`
            },
            body: JSON.stringify(requestBody)
        });
        
        console.log('API响应状态:', response.status, response.statusText);
        
        if (!response.ok) {
            let errorData = {};
            try {
                errorData = await response.json();
                console.log('错误响应数据:', errorData);
            } catch (parseError) {
                console.log('无法解析错误响应:', parseError);
            }
            throw new Error(getErrorMessage(response.status, errorData));
        }
        
        // 处理流式响应
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullContent = '';
        
        // 创建打字机效果的消息
        const typingMessage = createTypingMessage('assistant');
        
        try {
            while (true) {
                const { done, value } = await reader.read();
                
                if (done) {
                    break;
                }
                
                const chunk = decoder.decode(value, { stream: true });
                const lines = chunk.split('\n');
                
                for (const line of lines) {
                    if (line.startsWith('data: ') && line !== 'data: [DONE]') {
                        try {
                            const jsonData = JSON.parse(line.substring(6));
                            if (jsonData.choices && jsonData.choices[0].delta && jsonData.choices[0].delta.content) {
                                const contentChunk = jsonData.choices[0].delta.content;
                                fullContent += contentChunk;
                                
                                // 智能延迟控制：根据内容长度调整打字速度
                                const delay = calculateTypingDelay(contentChunk, fullContent.length);
                                
                                // 更新打字机效果
                                typingMessage.updateContent(fullContent);
                                
                                // 添加智能延迟，模拟更自然的打字效果
                                await new Promise(resolve => setTimeout(resolve, delay));
                            }
                        } catch (e) {
                            console.log('解析流数据出错:', e, '数据:', line);
                        }
                    }
                }
            }
        } catch (streamError) {
            console.error('流式响应处理出错:', streamError);
            // 如果流处理出错，移除打字机消息
            typingMessage.element.parentElement.remove();
            throw streamError;
        } finally {
            reader.releaseLock();
        }
        
        // 完成打字机效果
        typingMessage.complete();
        
        console.log('流式响应完成，内容长度:', fullContent.length);
        return fullContent;
        
    } catch (error) {
        console.error('API调用过程中发生错误:', error);
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            throw new Error('网络连接失败，请检查网络连接');
        }
        throw error;
    }
}

// 专业打字延迟计算
function calculateTypingDelay(contentChunk, totalLength) {
    // 基础延迟设置
    let delay = 25; // 基础延迟25ms，更自然的节奏
    
    // 根据内容长度和类型智能调整
    const chunkLength = contentChunk.length;
    
    // 内容类型权重：单个字符更快，多个字符适当放慢
    if (chunkLength === 1) {
        delay = 20; // 单个字符快速显示
    } else if (chunkLength <= 3) {
        delay = 25 + chunkLength * 3; // 短词组
    } else {
        delay = 30 + chunkLength * 2; // 长词组
    }
    
    // 根据总长度动态调整节奏
    if (totalLength < 15) {
        // 开头阶段：快速建立内容框架
        delay = Math.max(15, delay - 8);
    } else if (totalLength < 50) {
        // 内容展开阶段：正常速度
        delay = Math.max(20, Math.min(45, delay));
    } else if (totalLength < 150) {
        // 主体内容阶段：稍慢便于阅读
        delay = Math.max(25, Math.min(60, delay + Math.floor(totalLength / 30)));
    } else {
        // 结尾阶段：放慢速度，便于用户消化
        delay = Math.min(75, delay + Math.floor(totalLength / 25));
    }
    
    // 标点符号智能停顿
    const lastChar = contentChunk[contentChunk.length - 1];
    if (lastChar === '。' || lastChar === '！' || lastChar === '？') {
        delay += 40; // 句子结束：较长停顿
    } else if (lastChar === '，' || lastChar === '；') {
        delay += 25; // 分句：中等停顿
    } else if (lastChar === '、' || lastChar === '：') {
        delay += 15; // 列举：短停顿
    }
    
    // 确保延迟在合理范围内
    return Math.max(15, Math.min(80, delay));
}

// 获取错误消息
function getErrorMessage(status, errorData) {
    console.log('获取错误消息，状态码:', status, '错误数据:', errorData);
    
    switch (status) {
        case 400:
            return '请求参数错误: ' + (errorData.error?.message || '请检查输入内容');
        case 401:
            return ERROR_MESSAGES.auth + (errorData.error?.message ? ` (${errorData.error.message})` : '');
        case 403:
            return ERROR_MESSAGES.quota + (errorData.error?.message ? ` (${errorData.error.message})` : '');
        case 404:
            return 'API端点不存在，请检查API URL配置';
        case 429:
            return ERROR_MESSAGES.rate_limit + (errorData.error?.message ? ` (${errorData.error.message})` : '');
        case 500:
        case 502:
        case 503:
            return ERROR_MESSAGES.server + (errorData.error?.message ? ` (${errorData.error.message})` : '');
        default:
            return errorData.error?.message || ERROR_MESSAGES.unknown + ` (状态码: ${status})`;
    }
}

// 添加消息到聊天界面
function addMessage(role, content) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;
    
    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    messageContent.textContent = content;
    
    const timeSpan = document.createElement('span');
    timeSpan.className = 'message-time';
    timeSpan.textContent = new Date().toLocaleTimeString('zh-CN', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    messageDiv.appendChild(messageContent);
    messageDiv.appendChild(timeSpan);
    
    elements.chatMessages.appendChild(messageDiv);
    
    // 添加到当前对话历史
    currentChatMessages.push({
        role: role,
        content: content,
        timestamp: Date.now()
    });
    
    console.log(`添加消息到对话历史，角色: ${role}, 内容长度: ${content.length}`);
    
    // 滚动到底部
    scrollToBottom();
}

// 创建打字机效果的消息
function createTypingMessage(role) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;
    
    const messageContent = document.createElement('div');
    messageContent.className = 'message-content typing';
    
    // 添加打字机光标
    const cursorSpan = document.createElement('span');
    cursorSpan.className = 'typing-cursor';
    cursorSpan.textContent = '|';
    
    messageContent.appendChild(cursorSpan);
    
    const timeSpan = document.createElement('span');
    timeSpan.className = 'message-time';
    timeSpan.textContent = new Date().toLocaleTimeString('zh-CN', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    messageDiv.appendChild(messageContent);
    messageDiv.appendChild(timeSpan);
    
    elements.chatMessages.appendChild(messageDiv);
    
    // 滚动到底部
    scrollToBottom();
    
    return {
        element: messageContent,
        cursor: cursorSpan,
        content: '',
        updateContent: function(text) {
            this.content = text;
            
            // 专业内容格式化：智能分段和排版
            const formattedText = this.formatProfessionalContent(text);
            
            // 移除光标，添加格式化文本，然后重新添加光标
            this.cursor.remove();
            this.element.innerHTML = formattedText;
            this.element.appendChild(this.cursor);
            
            // 平滑滚动到底部
            this.smoothScrollToBottom();
        },
        
                // 专业内容格式化
        formatProfessionalContent: function(text) {
            if (!text.trim()) return text;
            
            // 清理多余的空格和换行
            let cleanedText = text.replace(/\s+/g, ' ').trim();
            
            // 按句子分割（中文标点符号）
            const sentenceRegex = /([^。！？]+[。！？])/g;
            const sentences = [];
            let match;
            
            while ((match = sentenceRegex.exec(cleanedText)) !== null) {
                sentences.push(match[0].trim());
            }
            
            // 处理剩余文本
            const remaining = cleanedText.replace(sentenceRegex, '').trim();
            if (remaining) {
                sentences.push(remaining);
            }
            
            let formatted = '';
            let currentParagraph = '';
            let sentenceCount = 0;
            
            // 智能段落分组：每2-3个句子为一组
            for (let i = 0; i < sentences.length; i++) {
                const sentence = sentences[i];
                
                if (currentParagraph) {
                    currentParagraph += ' ';
                }
                currentParagraph += sentence;
                sentenceCount++;
                
                // 段落结束条件：达到3个句子，或遇到重要标点，或是最后一句
                const shouldEndParagraph = sentenceCount >= 3 || 
                                         sentence.endsWith('。') || 
                                         i === sentences.length - 1;
                
                if (shouldEndParagraph && currentParagraph.trim()) {
                    formatted += '<p class="professional-paragraph">' + currentParagraph.trim() + '</p>';
                    currentParagraph = '';
                    sentenceCount = 0;
                }
            }
            
            return formatted || '<p class="professional-paragraph">' + cleanedText + '</p>';
        },
        
        // 平滑滚动动画
        smoothScrollToBottom: function() {
            const messagesContainer = elements.chatMessages;
            const targetScrollTop = messagesContainer.scrollHeight;
            const currentScrollTop = messagesContainer.scrollTop;
            const distance = targetScrollTop - currentScrollTop;
            
            if (distance > 0) {
                // 使用缓动函数实现平滑滚动
                messagesContainer.scrollTop = currentScrollTop + distance * 0.3;
            }
        },
        complete: function() {
            // 移除打字机效果，转换为普通消息
            this.cursor.remove();
            this.element.classList.remove('typing');
            
            // 添加到当前对话历史
            currentChatMessages.push({
                role: role,
                content: this.content,
                timestamp: Date.now()
            });
            
            console.log(`打字机消息完成，角色: ${role}, 内容长度: ${this.content.length}`);
        }
    };
}

// 滚动到底部
function scrollToBottom() {
    elements.chatMessages.scrollTop = elements.chatMessages.scrollHeight;
}

// 显示/隐藏加载状态
function showLoading(show) {
    isTyping = show;
    elements.loadingOverlay.style.display = show ? 'flex' : 'none';
    elements.sendBtn.disabled = show;
}

// 显示错误消息
function showError(message) {
    elements.inputStatus.textContent = `错误: ${message}`;
    elements.inputStatus.style.color = '#e74c3c';
    
    setTimeout(() => {
        elements.inputStatus.textContent = '';
    }, 5000);
}

// 隐藏欢迎界面
function hideWelcomeScreen() {
    if (elements.welcomeScreen) {
        elements.welcomeScreen.style.display = 'none';
    }
}

// 创建新对话
function createNewChat() {
    // 生成新的聊天ID
    currentChatId = Date.now().toString();
    
    // 清空消息区域
    elements.chatMessages.innerHTML = '';
    
    // 清空当前对话历史
    currentChatMessages = [];
    
    // 显示欢迎界面
    if (elements.welcomeScreen) {
        elements.welcomeScreen.style.display = 'block';
    }
    
    // 清空输入框
    clearInput();
    
    // 添加到聊天历史
    addToChatHistory(currentChatId);
    
    // 显示提示信息
    showError('已创建新对话，对话历史已清空');
    
    console.log('创建新对话，ID:', currentChatId);
    console.log('清空对话历史，当前消息数:', currentChatMessages.length);
}

// 添加到聊天历史
function addToChatHistory(chatId) {
    // 检查是否已存在相同ID的历史项
    const existingItems = elements.chatHistory.querySelectorAll('.chat-history-item');
    for (let item of existingItems) {
        if (item.dataset.chatId === chatId) {
            // 如果已存在，则更新标题
            const messageCount = currentChatMessages.length;
            item.textContent = `对话 ${new Date().toLocaleDateString('zh-CN')} (${messageCount}条)`;
            return;
        }
    }
    
    // 创建新的历史项
    const historyItem = document.createElement('div');
    historyItem.className = 'chat-history-item';
    historyItem.dataset.chatId = chatId;
    historyItem.textContent = `对话 ${new Date().toLocaleDateString('zh-CN')} (0条)`;
    historyItem.addEventListener('click', () => loadChat(chatId));
    
    elements.chatHistory.appendChild(historyItem);
    
    // 更新统计
    updateHistoryStats();
}

// 更新聊天历史标题
function updateChatHistoryTitle() {
    const historyItems = elements.chatHistory.querySelectorAll('.chat-history-item');
    historyItems.forEach(item => {
        if (item.dataset.chatId === currentChatId) {
            const messageCount = currentChatMessages.length;
            item.textContent = `对话 ${new Date().toLocaleDateString('zh-CN')} (${messageCount}条)`;
        }
    });
}

// 加载聊天
function loadChat(chatId) {
    console.log('加载聊天:', chatId);
    
    // 查找对应的聊天记录
    const chat = chatHistory.find(chat => chat.id === chatId);
    if (!chat) {
        console.error('未找到聊天记录:', chatId);
        showError('未找到指定的聊天记录');
        return;
    }
    
    // 设置当前聊天ID
    currentChatId = chatId;
    
    // 清空消息区域
    elements.chatMessages.innerHTML = '';
    
    // 清空当前对话历史
    currentChatMessages = [];
    
    // 隐藏欢迎界面
    hideWelcomeScreen();
    
    // 重新添加所有消息
    chat.messages.forEach(msg => {
        addMessage(msg.role, msg.content);
    });
    
    // 清空输入框
    clearInput();
    
    // 显示提示信息
    showError(`已加载对话，共 ${chat.messages.length} 条消息`);
    
    console.log('加载对话完成，消息数:', chat.messages.length);
}

// 加载聊天历史
function loadChatHistory() {
    const savedHistory = localStorage.getItem('moonshot_chat_history');
    if (savedHistory) {
        chatHistory = JSON.parse(savedHistory);
        
        // 渲染历史列表
        renderChatHistory();
    }
}

// 保存到聊天历史
function saveToChatHistory(userMessage, assistantMessage) {
    if (!currentChatId) return;
    
    const chat = chatHistory.find(chat => chat.id === currentChatId);
    
    if (chat) {
        chat.messages.push(
            { role: 'user', content: userMessage },
            { role: 'assistant', content: assistantMessage }
        );
    } else {
        chatHistory.push({
            id: currentChatId,
            timestamp: Date.now(),
            messages: [
                { role: 'user', content: userMessage },
                { role: 'assistant', content: assistantMessage }
            ]
        });
    }
    
    localStorage.setItem('moonshot_chat_history', JSON.stringify(chatHistory));
}

// 调试函数
function debugAI() {
    console.log('=== Moonshot AI 调试信息 ===');
    console.log('API配置:', MOONSHOT_CONFIG);
    console.log('当前聊天ID:', currentChatId);
    console.log('聊天历史:', chatHistory);
    console.log('DOM元素:', elements);
    console.log('输入框内容:', elements.chatInput.value);
    console.log('==========================');
}

// 清空所有历史对话
function clearAllHistory() {
    if (chatHistory.length === 0) {
        showError('没有历史对话可清空');
        return;
    }
    
    // 确认对话框
    if (confirm('确定要清空所有历史对话吗？此操作不可撤销！')) {
        // 清空聊天历史数组
        chatHistory = [];
        
        // 清空localStorage
        localStorage.removeItem('moonshot_chat_history');
        
        // 清空历史列表显示
        elements.chatHistory.innerHTML = '';
        
        // 更新统计
        updateHistoryStats();
        
        // 显示成功消息
        showError('所有历史对话已清空');
        
        console.log('清空所有历史对话完成');
    }
}

// 刷新历史对话列表
function refreshHistory() {
    // 重新加载聊天历史
    loadChatHistory();
    
    // 重新渲染历史列表
    renderChatHistory();
    
    // 更新统计
    updateHistoryStats();
    
    // 显示刷新消息
    showError('历史对话列表已刷新');
    
    console.log('刷新历史对话列表完成');
}

// 渲染聊天历史列表
function renderChatHistory() {
    // 清空现有历史列表
    elements.chatHistory.innerHTML = '';
    
    // 按时间倒序排列（最新的在前面）
    const sortedHistory = chatHistory.sort((a, b) => b.timestamp - a.timestamp);
    
    // 渲染每个历史对话项
    sortedHistory.forEach(chat => {
        const historyItem = document.createElement('div');
        historyItem.className = 'chat-history-item';
        historyItem.dataset.chatId = chat.id;
        
        // 格式化时间
        const date = new Date(chat.timestamp);
        const timeStr = date.toLocaleDateString('zh-CN') + ' ' + date.toLocaleTimeString('zh-CN', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        // 获取第一条用户消息作为预览
        const firstUserMessage = chat.messages.find(msg => msg.role === 'user');
        const preview = firstUserMessage ? 
            (firstUserMessage.content.length > 30 ? 
                firstUserMessage.content.substring(0, 30) + '...' : 
                firstUserMessage.content) : 
            '新对话';
        
        historyItem.innerHTML = `
            <div class="history-item-content">
                <div class="history-item-title">对话 ${timeStr}</div>
                <div class="history-item-preview">${preview}</div>
                <div class="history-item-stats">${chat.messages.length} 条消息</div>
            </div>
            <button class="delete-history-item" title="删除此对话">🗑️</button>
        `;
        
        // 添加点击事件（加载对话）
        historyItem.addEventListener('click', (e) => {
            // 防止删除按钮的点击触发加载
            if (!e.target.classList.contains('delete-history-item')) {
                loadChat(chat.id);
            }
        });
        
        // 添加删除按钮事件
        const deleteBtn = historyItem.querySelector('.delete-history-item');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // 阻止冒泡
            deleteChatHistory(chat.id);
        });
        
        elements.chatHistory.appendChild(historyItem);
    });
}

// 删除单个历史对话
function deleteChatHistory(chatId) {
    if (confirm('确定要删除此对话吗？此操作不可撤销！')) {
        // 从数组中删除
        chatHistory = chatHistory.filter(chat => chat.id !== chatId);
        
        // 更新localStorage
        localStorage.setItem('moonshot_chat_history', JSON.stringify(chatHistory));
        
        // 重新渲染历史列表
        renderChatHistory();
        
        // 更新统计
        updateHistoryStats();
        
        // 如果删除的是当前对话，创建新对话
        if (currentChatId === chatId) {
            createNewChat();
        }
        
        // 显示成功消息
        showError('对话已删除');
        
        console.log('删除历史对话完成，ID:', chatId);
    }
}

// 更新历史对话统计
function updateHistoryStats() {
    if (elements.historyCount) {
        elements.historyCount.textContent = chatHistory.length;
    }
}

// 增强的保存到聊天历史函数（自动保存）
function saveToChatHistoryEnhanced(userMessage, assistantMessage) {
    if (!currentChatId) return;
    
    const chat = chatHistory.find(chat => chat.id === currentChatId);
    
    if (chat) {
        chat.messages.push(
            { role: 'user', content: userMessage },
            { role: 'assistant', content: assistantMessage }
        );
        chat.timestamp = Date.now(); // 更新最后活跃时间
    } else {
        chatHistory.push({
            id: currentChatId,
            timestamp: Date.now(),
            messages: [
                { role: 'user', content: userMessage },
                { role: 'assistant', content: assistantMessage }
            ]
        });
    }
    
    // 自动保存到localStorage
    localStorage.setItem('moonshot_chat_history', JSON.stringify(chatHistory));
    
    // 更新历史列表显示
    renderChatHistory();
    
    // 更新统计
    updateHistoryStats();
    
    console.log('自动保存聊天历史完成');
}

// 测试API连接
async function testAPIConnection() {
    console.log('开始测试API连接...');
    
    const testMessage = '你好，请回复"测试成功"来确认API连接正常。';
    
    try {
        showLoading(true);
        const response = await callMoonshotAPI(testMessage);
        showLoading(false);
        
        console.log('API连接测试成功:', response);
        showError('API连接测试成功！AI回复: ' + response);
        
        // 添加测试消息到聊天界面
        addMessage('user', testMessage);
        addMessage('assistant', response);
        
    } catch (error) {
        showLoading(false);
        console.error('API连接测试失败:', error);
        showError('API连接测试失败: ' + error.message);
    }
}

// 显示API配置信息
function showAPIConfig() {
    console.log('当前API配置:');
    console.log('API URL:', MOONSHOT_CONFIG.apiUrl);
    console.log('模型:', MOONSHOT_CONFIG.model);
    console.log('API密钥长度:', MOONSHOT_CONFIG.apiKey ? MOONSHOT_CONFIG.apiKey.length : 0);
    
    // 在界面上显示配置信息（隐藏敏感信息）
    const maskedKey = MOONSHOT_CONFIG.apiKey ? 
        MOONSHOT_CONFIG.apiKey.substring(0, 6) + '...' + MOONSHOT_CONFIG.apiKey.substring(MOONSHOT_CONFIG.apiKey.length - 4) : 
        '未设置';
    
    showError(`API配置信息 - URL: ${MOONSHOT_CONFIG.apiUrl}, 模型: ${MOONSHOT_CONFIG.model}, API密钥: ${maskedKey}`);
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 添加延迟确保DOM完全加载
    setTimeout(() => {
        initializeApp();
    }, 100);
});

// 全局调试接口
window.debugAI = debugAI;
window.testAPIConnection = testAPIConnection;
window.showAPIConfig = showAPIConfig;

console.log('Moonshot AI 脚本加载完成');