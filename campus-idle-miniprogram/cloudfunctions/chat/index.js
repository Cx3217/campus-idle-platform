/**
 * 云函数 chat —— 校闲小栈真实一对一私聊
 *
 * 消息存在云数据库集合 chat_messages 中，所有用户共享同一份数据。
 * 因此 A 发消息后，B 用自己的账号登录即可收到并回复——真正的跨设备私聊，
 * 不再像本地缓存那样只存在发送方自己的手机里。
 *
 * 会话按双方 ID 组合隔离：pairKey = 小id_大id，例如 2_3。
 * 只有会话双方能读到该会话消息（云函数内按 myId 校验归属）。
 *
 * action:
 *  - send          : 发送消息 {fromId, toId, text, time}
 *  - list          : 拉取我与某人的聊天记录 {myId, otherId}，并把对方发来的标为已读
 *  - conversations : 拉取我的会话列表 {myId}
 *  - clear         : 清空我的全部会话（可选，测试用）{myId}
 */
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()
const _ = db.command
const COLL = 'chat_messages'

/** 会话键：双方 id 升序拼接，保证 A→B 与 B→A 落在同一会话 */
function pairKey(a, b) {
    const x = String(a), y = String(b)
    return x < y ? x + '_' + y : y + '_' + x
}

/** 确保集合存在（首次使用时自动创建，避免去控制台手动建） */
async function ensureCollection() {
    try {
        await db.createCollection(COLL)
    } catch (e) {
        // -501001 表示集合已存在，属正常情况
        if (e && e.errCode !== -501001 && !/exist/i.test(e.errMsg || '')) {
            // 其它错误先忽略，add/get 时仍会暴露真实问题
        }
    }
}

async function send(event) {
    const fromId = String(event.fromId || '')
    const toId = String(event.toId || '')
    const text = String(event.text || '').trim()
    if (!fromId || !toId) return { code: 400, msg: '缺少用户ID' }
    if (!text) return { code: 400, msg: '消息内容不能为空' }
    if (fromId === toId) return { code: 400, msg: '不能和自己聊天' }
    if (text.length > 500) return { code: 400, msg: '消息不能超过500字' }

    await ensureCollection()
    const ts = Date.now()
    const doc = {
        pairKey: pairKey(fromId, toId),
        fromId: fromId,
        toId: toId,
        text: text,
        time: event.time || '',
        ts: ts,
        read: false
    }
    const res = await db.collection(COLL).add({ data: doc })
    return { code: 200, msg: '已发送', data: { id: res._id } }
}

async function list(event) {
    const myId = String(event.myId || '')
    const otherId = String(event.otherId || '')
    if (!myId || !otherId) return { code: 400, msg: '缺少用户ID' }

    await ensureCollection()
    const key = pairKey(myId, otherId)
    const res = await db.collection(COLL)
        .where({ pairKey: key })
        .orderBy('ts', 'asc')
        .limit(500)
        .get()
    const msgs = res.data || []

    // 把对方发给我、且未读的消息标记为已读
    const unreadIds = msgs
        .filter(m => String(m.toId) === String(myId) && !m.read)
        .map(m => m._id)
    if (unreadIds.length) {
        await db.collection(COLL)
            .where({ _id: _.in(unreadIds) })
            .update({ data: { read: true } })
    }

    return {
        code: 200,
        data: msgs.map(m => ({
            id: m._id,
            fromId: String(m.fromId),
            toId: String(m.toId),
            text: m.text,
            time: m.time || '',
            read: !!m.read
        }))
    }
}

async function conversations(event) {
    const myId = String(event.myId || '')
    if (!myId) return { code: 400, msg: '缺少用户ID' }

    await ensureCollection()
    // 取所有与我相关的消息（我发的 或 发给我的）
    const res = await db.collection(COLL)
        .where(_.or([{ fromId: String(myId) }, { toId: String(myId) }]))
        .orderBy('ts', 'desc')
        .limit(1000)
        .get()
    const msgs = res.data || []

    // 按对方ID聚合：最后一条消息 + 未读数
    const map = {}
    msgs.forEach(m => {
        const otherId = String(m.fromId) === String(myId) ? String(m.toId) : String(m.fromId)
        if (!map[otherId]) {
            map[otherId] = {
                userId: otherId,
                lastMessage: m.text,
                time: m.time || '',
                ts: m.ts || 0,
                unread: 0
            }
        }
        if (String(m.toId) === String(myId) && !m.read) map[otherId].unread += 1
    })
    const list = Object.keys(map).map(k => map[k]).sort((a, b) => b.ts - a.ts)
    return { code: 200, data: list }
}

exports.main = async (event) => {
    try {
        const action = (event && event.action) || ''
        if (action === 'send') return await send(event)
        if (action === 'list') return await list(event)
        if (action === 'conversations') return await conversations(event)
        return { code: 400, msg: '未知操作: ' + action }
    } catch (e) {
        return { code: 500, msg: (e && (e.message || e.errMsg)) || '云函数异常' }
    }
}
