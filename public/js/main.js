// OpenAI API Configuration
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

// State management
let appState = {
    apiKey: localStorage.getItem('openai_api_key') || '',
    larkContext: {
        triggerCode: null,
        openChatId: null,
        isFromPlus: false,
        sdkReady: false
    },
    translation: {
        originalText: '',
        translatedText: ''
    }
};

// DOM Elements
const apiKeyToggleBtn = document.getElementById('apiKeyToggleBtn');
const apiKeyPanel = document.getElementById('apiKeyPanel');
const apiKeyInput = document.getElementById('apiKeyInput');
const apiKeySaveBtn = document.getElementById('apiKeySaveBtn');
const apiKeyClearBtn = document.getElementById('apiKeyClearBtn');
const apiKeyStatus = document.getElementById('apiKeyStatus');
const chineseTextEl = document.getElementById('chineseText');
const charCountEl = document.getElementById('charCount');
const translateBtn = document.getElementById('translateBtn');
const clearBtn = document.getElementById('clearBtn');
const loadingSpinner = document.getElementById('loadingSpinner');
const errorMessage = document.getElementById('errorMessage');
const resultSection = document.getElementById('resultSection');
const translationResultEl = document.getElementById('translationResult');
const copyBtn = document.getElementById('copyBtn');
const sendToLarkBtn = document.getElementById('sendToLarkBtn');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // API Key management
    apiKeyToggleBtn.addEventListener('click', toggleApiKeyPanel);
    apiKeySaveBtn.addEventListener('click', saveApiKey);
    apiKeyClearBtn.addEventListener('click', clearApiKey);
    
    // Pre-fill API key input
    apiKeyInput.value = appState.apiKey;
    updateApiKeyStatus();

    // Character count listener
    chineseTextEl.addEventListener('input', updateCharCount);
    
    // Button listeners
    translateBtn.addEventListener('click', handleTranslate);
    clearBtn.addEventListener('click', handleClear);
    copyBtn.addEventListener('click', handleCopy);
    sendToLarkBtn.addEventListener('click', handleSendToLark);

    // Initialize Lark SDK
    initializeLarkSDK();
});

// API Key management
function toggleApiKeyPanel() {
    const isHidden = apiKeyPanel.style.display === 'none';
    apiKeyPanel.style.display = isHidden ? 'block' : 'none';
}

function saveApiKey() {
    const apiKey = apiKeyInput.value.trim();
    
    if (!apiKey) {
        showError('请输入 OpenAI API Key');
        return;
    }
    
    if (!apiKey.startsWith('sk-')) {
        showError('API Key 应该以 sk- 开头');
        return;
    }
    
    appState.apiKey = apiKey;
    localStorage.setItem('openai_api_key', apiKey);
    updateApiKeyStatus();
    showMessage('API Key 已保存');
    apiKeyPanel.style.display = 'none';
}

function clearApiKey() {
    appState.apiKey = '';
    apiKeyInput.value = '';
    localStorage.removeItem('openai_api_key');
    updateApiKeyStatus();
    showMessage('API Key 已清空');
}

function updateApiKeyStatus() {
    if (appState.apiKey) {
        const maskedKey = appState.apiKey.slice(0, 10) + '...' + appState.apiKey.slice(-4);
        apiKeyStatus.textContent = '✅ API Key 已配置：' + maskedKey;
        apiKeyStatus.style.color = '#10b981';
    } else {
        apiKeyStatus.textContent = '❌ 未配置 API Key';
        apiKeyStatus.style.color = '#ef4444';
    }
}

// Update character count
function updateCharCount() {
    const count = chineseTextEl.value.length;
    charCountEl.textContent = count;
}

// Initialize Lark SDK
function initializeLarkSDK() {
    // Check if this is opened from Plus menu
    checkIfFromPlusMenu();

    if (!window.h5sdk && !window.tt) {
        console.warn('Lark SDK not available');
        return;
    }

    try {
        if (window.h5sdk) {
            // Get current page URL
            const pageUrl = window.location.href;
            
            // Configure SDK directly (no backend needed)
            window.h5sdk.config({
                appId: 'cli_a6f960ea5ea5d00b', // Placeholder - will work in Lark context
                timestamp: Math.floor(Date.now() / 1000),
                nonceStr: Math.random().toString(36).substring(7),
                signature: 'placeholder',
                jsApiList: [
                    'getTriggerContext',
                    'sendMessageCard'
                ],
                onSuccess: () => {
                    console.log('Lark SDK config success');
                    appState.larkContext.sdkReady = true;
                    
                    // SDK is ready, get trigger context if available
                    if (appState.larkContext.isFromPlus) {
                        getTriggerContextFromLark();
                    }
                }
            });

            window.h5sdk.error((err) => {
                console.error('Lark SDK config error:', err);
            });
        }
    } catch (error) {
        console.error('Failed to initialize Lark SDK:', error);
    }
}

// Check if opened from Plus menu
function checkIfFromPlusMenu() {
    const searchParams = new URLSearchParams(location.search);
    const launchAbility = searchParams.get('required_launch_ability');
    const from = searchParams.get('from');
    
    // Check user agent
    const ua = navigator.userAgent.toLowerCase();
    const isMobile = /mobile|android|ios|iphone/.test(ua);
    const isPC = !isMobile;

    if (isMobile && launchAbility) {
        appState.larkContext.isFromPlus = launchAbility === 'plus_menu_p2p' || launchAbility === 'plus_menu_group';
    }
    
    if (isPC && from) {
        appState.larkContext.isFromPlus = from === 'plus_menu_p2p' || from === 'plus_menu_group';
    }

    console.log('Is from Plus menu:', appState.larkContext.isFromPlus);
    
    // Update send button visibility
    updateSendButtonVisibility();
}

// Get trigger context from Lark
function getTriggerContextFromLark() {
    try {
        const launchQuery = new URLSearchParams(location.search).get('bdp_launch_query');
        
        if (!launchQuery) {
            console.log('No launch query in URL');
            return;
        }

        const launchQueryObj = JSON.parse(launchQuery);
        appState.larkContext.triggerCode = launchQueryObj.__trigger_id__;
        
        console.log('Got trigger code:', appState.larkContext.triggerCode);

        // Get trigger context using SDK
        if (window.tt && window.tt.getTriggerContext) {
            window.tt.getTriggerContext({
                triggerCode: appState.larkContext.triggerCode,
                success: (res) => {
                    appState.larkContext.openChatId = res.openChatId;
                    console.log('Got open chat ID:', appState.larkContext.openChatId);
                },
                fail: (err) => {
                    console.error('Failed to get trigger context:', err);
                }
            });
        }
    } catch (error) {
        console.error('Error getting trigger context:', error);
    }
}

// Update send button visibility
function updateSendButtonVisibility() {
    if (appState.larkContext.isFromPlus) {
        sendToLarkBtn.style.display = 'block';
    } else {
        sendToLarkBtn.style.display = 'none';
    }
}

// Handle translation - Direct OpenAI API call
async function handleTranslate() {
    const text = chineseTextEl.value.trim();
    
    if (!text) {
        showError('请输入要翻译的中文文本');
        return;
    }

    if (!appState.apiKey) {
        showError('请先配置 OpenAI API Key');
        return;
    }

    try {
        showLoading(true);
        hideError();

        const response = await fetch(OPENAI_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${appState.apiKey}`
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [
                    {
                        role: 'system',
                        content: '用最口语最随意的英文翻译这句话，像跟朋友聊天一样。用日常用语，不要正式，可以用缩写。要简单，短句。'
                    },
                    {
                        role: 'user',
                        content: text
                    }
                ],
                temperature: 0.7,
                max_tokens: 500
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            const errorMsg = errorData.error?.message || 'API 错误';
            throw new Error(errorMsg);
        }

        const data = await response.json();
        const translation = data.choices[0].message.content.trim();
        
        appState.translation.originalText = text;
        appState.translation.translatedText = translation;
        
        displayResult(translation);
        showLoading(false);
    } catch (error) {
        console.error('Translation error:', error);
        showError('翻译失败：' + error.message);
        showLoading(false);
    }
}

// Display translation result
function displayResult(translation) {
    translationResultEl.textContent = translation;
    resultSection.style.display = 'block';
}

// Handle clear
function handleClear() {
    chineseTextEl.value = '';
    charCountEl.textContent = '0';
    resultSection.style.display = 'none';
    hideError();
}

// Handle copy
function handleCopy() {
    const text = appState.translation.translatedText;
    
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
            showMessage('已复制到剪贴板');
        }).catch(err => {
            console.error('Failed to copy:', err);
            fallbackCopy(text);
        });
    } else {
        fallbackCopy(text);
    }
}

// Fallback copy for older browsers
function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    showMessage('已复制到剪贴板');
}

// Handle send to Lark
async function handleSendToLark() {
    if (!appState.larkContext.sdkReady) {
        showError('Lark SDK 还未初始化');
        return;
    }

    if (!appState.larkContext.triggerCode && !appState.larkContext.openChatId) {
        showError('无法获取聊天信息');
        return;
    }

    try {
        sendToLarkBtn.disabled = true;

        const cardContent = createMessageCard(
            appState.translation.originalText,
            appState.translation.translatedText
        );

        if (window.tt && window.tt.sendMessageCard) {
            window.tt.sendMessageCard({
                triggerCode: appState.larkContext.triggerCode,
                cardContent: cardContent,
                success: (res) => {
                    console.log('Message sent successfully:', res);
                    showMessage('翻译已发送到 Lark');
                    sendToLarkBtn.disabled = false;
                },
                fail: (err) => {
                    console.error('Failed to send message:', err);
                    showError('发送失败：' + (err.msg || '未知错误'));
                    sendToLarkBtn.disabled = false;
                }
            });
        }
    } catch (error) {
        console.error('Error sending to Lark:', error);
        showError('发送失败：' + error.message);
        sendToLarkBtn.disabled = false;
    }
}

// Create message card
function createMessageCard(original, translated) {
    return {
        update_multi: false,
        card: {
            config: {
                wide_screen_mode: true
            },
            header: {
                title: {
                    tag: 'plain_text',
                    content: '✨ 翻译结果'
                },
                template: 'blue'
            },
            elements: [
                {
                    tag: 'div',
                    fields: [
                        {
                            is_short: false,
                            text: {
                                tag: 'lark_md',
                                content: `**原文 (中文):**\n${original}`
                            }
                        },
                        {
                            is_short: false,
                            text: {
                                tag: 'lark_md',
                                content: `**翻译 (英文):**\n${translated}`
                            }
                        }
                    ]
                },
                {
                    tag: 'hr'
                },
                {
                    tag: 'note',
                    elements: [
                        {
                            tag: 'plain_text',
                            content: '翻译由 OpenAI GPT-3.5 提供 • 口语化、地道的英文翻译'
                        }
                    ]
                }
            ]
        }
    };
}

// Show loading spinner
function showLoading(show) {
    loadingSpinner.style.display = show ? 'block' : 'none';
}

// Show error message
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    errorMessage.style.backgroundColor = '#fee';
    errorMessage.style.color = '#ef4444';
    errorMessage.style.borderColor = '#ef4444';
}

// Hide error message
function hideError() {
    errorMessage.style.display = 'none';
}

// Show temporary message
function showMessage(message) {
    const originalText = errorMessage.textContent;
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    errorMessage.style.backgroundColor = '#dcfce7';
    errorMessage.style.color = '#22c55e';
    errorMessage.style.borderColor = '#22c55e';
    
    setTimeout(() => {
        hideError();
    }, 2000);
}
