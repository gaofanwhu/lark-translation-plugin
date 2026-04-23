const TRANSLATE_API_URL = '/api/translate';
const SIGNATURE_API_URL = '/api/signature';

const appState = {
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

const serverStatus = document.getElementById('serverStatus');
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

document.addEventListener('DOMContentLoaded', async () => {
    updateServerStatus('服务连接检查中...', '#666');

    chineseTextEl.addEventListener('input', updateCharCount);
    translateBtn.addEventListener('click', handleTranslate);
    clearBtn.addEventListener('click', handleClear);
    copyBtn.addEventListener('click', handleCopy);
    sendToLarkBtn.addEventListener('click', handleSendToLark);

    await checkServerHealth();
    initializeLarkSDK();
});

function updateServerStatus(message, color) {
    serverStatus.textContent = message;
    serverStatus.style.color = color;
}

function updateCharCount() {
    charCountEl.textContent = chineseTextEl.value.length;
}

async function checkServerHealth() {
    try {
        const response = await fetch('/api/health');

        if (!response.ok) {
            throw new Error('health check failed');
        }

        updateServerStatus('✅ 服务端已就绪，无需手动配置 API Key', '#10b981');
    } catch (error) {
        console.error('Health check failed:', error);
        updateServerStatus('❌ 服务端暂不可用，请检查 Vercel 环境变量', '#ef4444');
    }
}

async function initializeLarkSDK() {
    checkIfFromPlusMenu();

    if (!window.h5sdk && !window.tt) {
        console.warn('Lark SDK not available');
        return;
    }

    try {
        const config = await fetchSdkSignature();

        if (!config) {
            return;
        }

        if (window.h5sdk) {
            window.h5sdk.config({
                appId: config.appId,
                timestamp: Number(config.timestamp),
                nonceStr: config.noncestr,
                signature: config.signature,
                jsApiList: ['getTriggerContext', 'sendMessageCard'],
                onSuccess: () => {
                    console.log('Lark SDK config success');
                    appState.larkContext.sdkReady = true;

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

async function fetchSdkSignature() {
    try {
        const response = await fetch(
            `${SIGNATURE_API_URL}?url=${encodeURIComponent(window.location.href)}`
        );
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || '获取 SDK 签名失败');
        }

        if (!data.data?.appId || !data.data?.signature) {
            throw new Error('签名配置不完整');
        }

        return data.data;
    } catch (error) {
        console.error('Failed to fetch SDK signature:', error);
        updateServerStatus('⚠️ 翻译可用，但 Lark SDK 初始化失败', '#f59e0b');
        return null;
    }
}

function checkIfFromPlusMenu() {
    const searchParams = new URLSearchParams(location.search);
    const launchAbility = searchParams.get('required_launch_ability');
    const from = searchParams.get('from');
    const ua = navigator.userAgent.toLowerCase();
    const isMobile = /mobile|android|ios|iphone/.test(ua);
    const isPC = !isMobile;

    if (isMobile && launchAbility) {
        appState.larkContext.isFromPlus =
            launchAbility === 'plus_menu_p2p' || launchAbility === 'plus_menu_group';
    }

    if (isPC && from) {
        appState.larkContext.isFromPlus =
            from === 'plus_menu_p2p' || from === 'plus_menu_group';
    }

    updateSendButtonVisibility();
}

function getTriggerContextFromLark() {
    try {
        const launchQuery = new URLSearchParams(location.search).get('bdp_launch_query');

        if (!launchQuery) {
            console.log('No launch query in URL');
            return;
        }

        const launchQueryObj = JSON.parse(launchQuery);
        appState.larkContext.triggerCode = launchQueryObj.__trigger_id__;

        if (window.tt && window.tt.getTriggerContext) {
            window.tt.getTriggerContext({
                triggerCode: appState.larkContext.triggerCode,
                success: (res) => {
                    appState.larkContext.openChatId = res.openChatId;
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

function updateSendButtonVisibility() {
    sendToLarkBtn.style.display = appState.larkContext.isFromPlus ? 'block' : 'none';
}

async function handleTranslate() {
    const text = chineseTextEl.value.trim();

    if (!text) {
        showError('请输入要翻译的中文文本');
        return;
    }

    try {
        showLoading(true);
        hideError();

        const response = await fetch(TRANSLATE_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text })
        });
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.details || data.error || '翻译失败');
        }

        appState.translation.originalText = text;
        appState.translation.translatedText = data.translation;

        displayResult(data.translation);
    } catch (error) {
        console.error('Translation error:', error);
        showError('翻译失败：' + error.message);
    } finally {
        showLoading(false);
    }
}

function displayResult(translation) {
    translationResultEl.textContent = translation;
    resultSection.style.display = 'block';
}

function handleClear() {
    chineseTextEl.value = '';
    charCountEl.textContent = '0';
    resultSection.style.display = 'none';
    hideError();
}

function handleCopy() {
    const text = appState.translation.translatedText;

    if (!text) {
        showError('还没有可复制的翻译结果');
        return;
    }

    if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
            showMessage('已复制到剪贴板');
        }).catch((err) => {
            console.error('Failed to copy:', err);
            fallbackCopy(text);
        });
    } else {
        fallbackCopy(text);
    }
}

function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    showMessage('已复制到剪贴板');
}

async function handleSendToLark() {
    if (!appState.translation.translatedText) {
        showError('请先完成翻译');
        return;
    }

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
                cardContent,
                success: () => {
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
                            content: '翻译由 OpenAI gpt-4o-mini 提供'
                        }
                    ]
                }
            ]
        }
    };
}

function showLoading(show) {
    loadingSpinner.style.display = show ? 'block' : 'none';
    translateBtn.disabled = show;
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    errorMessage.style.backgroundColor = '#fee';
    errorMessage.style.color = '#ef4444';
    errorMessage.style.borderColor = '#ef4444';
}

function hideError() {
    errorMessage.style.display = 'none';
}

function showMessage(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    errorMessage.style.backgroundColor = '#dcfce7';
    errorMessage.style.color = '#22c55e';
    errorMessage.style.borderColor = '#22c55e';

    setTimeout(() => {
        hideError();
    }, 2000);
}
