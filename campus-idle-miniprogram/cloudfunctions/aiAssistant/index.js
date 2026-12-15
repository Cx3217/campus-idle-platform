/**
 * 云函数 aiAssistant —— 校园闲置平台 AI 能力（真 AI，部署在微信云开发）
 *
 * 密钥只存在云端，小程序前端拿不到，朋友扫码即可用真 AI，不依赖开发者电脑。
 *
 * action:
 *  - chat      : 文本对话（qwen-plus）
 *  - recognize : 图片识别（qwen3-vl-plus），参数 imageBase64（不含 data: 前缀）
 */
const https = require('https')

// 百炼 API Key（仅云端可见）
const API_KEY = 'YOUR_DASHSCOPE_API_KEY'
const API_HOST = 'dashscope.aliyuncs.com'
const API_PATH = '/compatible-mode/v1/chat/completions'

const SYSTEM_PROMPT =
    '你是「校闲小栈」的智能小助手，名字叫小闲。你的职责是帮助校园用户解答平台使用问题。' +
    '平台功能包括：发布闲置物品（含AI识图自动填信息）、浏览和搜索商品、收藏、留言、' +
    '私信卖家（商品详情页点「私信卖家」）、求购广场发布求购、交易订单查看、' +
    '个人中心编辑资料/头像/密码、物品需管理员审核通过后才会展示在前台。' +
    '回答要求：用亲切简洁的中文，口语化、友好，控制在150字以内，' +
    '必要时用简短分点。只回答与校闲小栈、二手交易相关的问题；' +
    '无关问题礼貌说明你是平台助手并引导回平台相关话题。'

const RECOGNIZE_PROMPT =
    '你是校闲小栈的物品识别助手。识别这张图片里的闲置物品，严格按照json格式返回，不要多余文字、不要markdown代码块：' +
    '{"goodsName":"物品名称","suggestPrice":"预估价格数字","quality":"成色如全新/9成新","description":"物品描述，50字内","tags":"标签，逗号分隔"}'

/** 调用百炼 OpenAI 兼容接口 */
function callBailian(messages, model, maxTokens) {
    return new Promise((resolve, reject) => {
        const body = JSON.stringify({
            model: model,
            messages: messages,
            max_tokens: maxTokens || 800,
            temperature: 0.7
        })
        const options = {
            hostname: API_HOST,
            path: API_PATH,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + API_KEY,
                'Content-Length': Buffer.byteLength(body)
            },
            timeout: 40000
        }
        const req = https.request(options, res => {
            let data = ''
            res.on('data', chunk => { data += chunk })
            res.on('end', () => {
                try {
                    const json = JSON.parse(data)
                    if (json.error) { reject(new Error(json.error.message || 'API error')); return }
                    const text = json.choices && json.choices[0] && json.choices[0].message &&
                        json.choices[0].message.content
                    resolve(String(text || ''))
                } catch (e) {
                    reject(new Error('解析响应失败: ' + data.slice(0, 100)))
                }
            })
        })
        req.on('timeout', () => { req.destroy(new Error('API 请求超时')) })
        req.on('error', reject)
        req.write(body)
        req.end()
    })
}

exports.main = async (event) => {
    const action = event.action || 'chat'
    try {
        if (action === 'recognize') {
            const b64 = String(event.imageBase64 || '')
            if (!b64) return { code: 400, msg: '缺少图片' }
            const imageUrl = 'data:image/jpeg;base64,' + b64
            const messages = [{
                role: 'user',
                content: [
                    { type: 'image_url', image_url: { url: imageUrl } },
                    { type: 'text', text: RECOGNIZE_PROMPT }
                ]
            }]
            const text = await callBailian(messages, 'qwen3-vl-plus', 500)
            return { code: 200, data: text }
        }

        // 默认：文本对话
        const rawMsgs = Array.isArray(event.messages) ? event.messages.slice(-10) : []
        const messages = [{ role: 'system', content: SYSTEM_PROMPT }]
        for (const m of rawMsgs) {
            if (!m || !m.content) continue
            const role = m.role === 'assistant' ? 'assistant' : 'user'
            messages.push({ role: role, content: String(m.content) })
        }
        if (messages.length === 1) return { code: 400, msg: '请输入问题' }
        const text = await callBailian(messages, 'qwen-plus', 800)
        return { code: 200, data: text || '抱歉，我暂时没能想好怎么回答，你可以换个说法再问我～' }
    } catch (e) {
        return { code: 500, msg: 'AI 开小差了：' + (e.message || '未知错误') }
    }
}
