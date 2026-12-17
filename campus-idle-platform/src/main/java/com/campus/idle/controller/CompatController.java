package com.campus.idle.controller;

import com.alibaba.dashscope.aigc.multimodalconversation.MultiModalConversation;
import com.alibaba.dashscope.aigc.multimodalconversation.MultiModalConversationParam;
import com.alibaba.dashscope.aigc.multimodalconversation.MultiModalConversationResult;
import com.alibaba.dashscope.aigc.generation.Generation;
import com.alibaba.dashscope.aigc.generation.GenerationParam;
import com.alibaba.dashscope.aigc.generation.GenerationResult;
import com.alibaba.dashscope.common.MultiModalMessage;
import com.alibaba.dashscope.common.Role;
import com.campus.idle.common.Result;
import com.campus.idle.entity.*;
import com.campus.idle.service.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import javax.annotation.Resource;
import javax.servlet.http.HttpSession;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 前后端兼容层。
 * 前端 vue 页面实际调用的接口路径与字段命名，与原有后端不一致。
 * 这里集中补齐所有缺失接口，并把数据转换成前端期望的结构，
 * 使前端无需修改即可正常工作。原有 Controller 保持不变。
 */
@RestController
@CrossOrigin
public class CompatController {

    @Resource private GoodsService goodsService;
    @Resource private CollectService collectService;
    @Resource private CommentService commentService;
    @Resource private MessageService messageService;
    @Resource private DealRecordService dealRecordService;
    @Resource private DemandService demandService;
    @Resource private ForbidWordService forbidWordService;
    @Resource private UserService userService;

    @Value("${dashscope.api-key:}")
    private String dashscopeApiKey;

    /* ==================== 商品 ==================== */

    /** 首页 /goods/list —— 只展示审核通过的商品 */
    @GetMapping("/goods/list")
    public Map<String, Object> homeGoodsList() {
        Map<String, Object> res = new HashMap<>();
        res.put("code", 200);
        res.put("data", publicGoods());
        return res;
    }

    /** 商品详情 /api/goods/detail?id= —— 仅审核通过的商品对外可见 */
    @GetMapping("/api/goods/detail")
    public Map<String, Object> goodsDetail(@RequestParam Long id) {
        Goods g = goodsService.getById(id);
        Map<String, Object> res = new HashMap<>();
        res.put("code", 200);
        // 待审核或已驳回的商品不对外展示
        res.put("data", (g != null && isPublic(g)) ? g : null);
        return res;
    }

    /** 图书专区 */
    @GetMapping("/api/goods/book")
    public Map<String, Object> bookGoods() { return categoryGoods("图书"); }

    /** 租房专区 */
    @GetMapping("/api/goods/rent")
    public Map<String, Object> rentGoods() { return categoryGoods("租房"); }

    /** 毕业专区 */
    @GetMapping("/api/goods/graduate")
    public Map<String, Object> graduateGoods() { return categoryGoods("毕业"); }

    /** 以物换物专区 */
    @GetMapping("/api/goods/exchange")
    public Map<String, Object> exchangeGoods() { return categoryGoods("换物"); }

    private Map<String, Object> categoryGoods(String category) {
        List<Goods> list = publicGoods().stream()
                .filter(g -> category.equals(g.getCategory())
                        || category.equals(g.getPublishType()))
                .collect(Collectors.toList());
        Map<String, Object> res = new HashMap<>();
        res.put("code", 200);
        res.put("data", list);
        return res;
    }

    /* ==================== 收藏 ==================== */

    /** 收藏列表：前端把结果当商品卡片展示，因此返回商品对象 */
    @GetMapping("/api/collect/list")
    public Map<String, Object> collectList(HttpSession session) {
        List<Goods> result = new ArrayList<>();
        List<Collect> collects = collectService.list();
        if (collects != null) {
            Long userId = currentUserId(session);
            for (Collect c : collects) {
                if (userId != null && c.getUserId() != null && !userId.equals(c.getUserId())) continue;
                Goods g = goodsService.getById(c.getGoodsId());
                if (g != null && isPublic(g)) result.add(g);
            }
        }
        Map<String, Object> res = new HashMap<>();
        res.put("code", 200);
        res.put("data", result);
        return res;
    }

    /** 是否已收藏 */
    @GetMapping("/api/collect/check")
    public Map<String, Object> collectCheck(@RequestParam Long goodsId, HttpSession session) {
        Collect c = collectService.getByUserAndGoods(currentUserId(session), goodsId);
        Map<String, Object> res = new HashMap<>();
        res.put("code", 200);
        res.put("data", c != null);
        return res;
    }

    /** 添加收藏 */
    @PostMapping("/api/collect/add")
    public Map<String, Object> collectAdd(@RequestBody Map<String, Object> body, HttpSession session) {
        Collect c = new Collect();
        c.setUserId(currentUserId(session));
        c.setGoodsId(longOf(body.get("goodsId")));
        collectService.add(c);
        return ok("收藏成功");
    }

    /** 取消收藏（前端按 goodsId 取消） */
    @PostMapping("/api/collect/cancel")
    public Map<String, Object> collectCancel(@RequestBody Map<String, Object> body, HttpSession session) {
        Collect c = collectService.getByUserAndGoods(currentUserId(session), longOf(body.get("goodsId")));
        if (c != null) collectService.delete(c.getId());
        return ok("已取消收藏");
    }

    /* ==================== 留言 ==================== */

    @GetMapping("/api/comment/list")
    public Map<String, Object> commentList(@RequestParam(required = false) Long goodsId) {
        List<GoodsComment> list = goodsId == null
                ? commentService.list()
                : commentService.getByGoodsId(goodsId);
        Map<String, Object> res = new HashMap<>();
        res.put("code", 200);
        res.put("data", list == null ? new ArrayList<>() : list);
        return res;
    }

    @PostMapping("/api/comment/add")
    public Map<String, Object> commentAdd(@RequestBody Map<String, Object> body, HttpSession session) {
        GoodsComment c = new GoodsComment();
        c.setGoodsId(longOf(body.get("goodsId")));
        c.setContent(str(body.get("content")));
        c.setUserId(currentUserId(session));
        User u = userService.getById(c.getUserId());
        c.setUserName(u == null ? "匿名同学" : (u.getNickname() != null ? u.getNickname() : u.getUsername()));
        commentService.add(c);
        return ok("留言成功");
    }

    /* ==================== 消息（私信） ==================== */

    /** 消息列表：只返回与当前用户相关的消息（我发的或我收的），支持按对方用户筛选 */
    @GetMapping("/api/message/list")
    public Map<String, Object> messageList(@RequestParam(required = false) Long withUserId,
                                           HttpSession session) {
        Long me = currentUserId(session);
        List<Message> all = messageService.list();
        List<Message> list = new ArrayList<>();
        if (all != null) {
            for (Message m : all) {
                // 隐私：只保留与我相关的消息
                boolean mine = me != null && (me.equals(m.getSendUserId()) || me.equals(m.getRecvUserId()));
                if (!mine) continue;
                // 指定了对方用户时，只保留与他的会话
                if (withUserId != null) {
                    boolean withHim = withUserId.equals(m.getSendUserId()) || withUserId.equals(m.getRecvUserId());
                    if (!withHim) continue;
                }
                // 组装显示名与时间
                Long otherId = me != null && me.equals(m.getSendUserId()) ? m.getRecvUserId() : m.getSendUserId();
                User other = otherId != null ? userService.getById(otherId) : null;
                m.setOtherName(other == null ? "未知用户" : (other.getNickname() != null ? other.getNickname() : other.getUsername()));
                m.setOtherId(otherId);
                if (m.getTime() == null && m.getCreateTime() != null) m.setTime(m.getCreateTime().toString());
                list.add(m);
            }
        }
        list.sort(Comparator.comparing(m -> m.getCreateTime() == null ? new Date(0) : m.getCreateTime()));
        Map<String, Object> res = new HashMap<>();
        res.put("code", 200);
        res.put("data", list);
        return res;
    }

    /** 会话列表：返回和我聊过天的所有用户（去重），供左侧会话列表展示 */
    @GetMapping("/api/message/users")
    public Map<String, Object> messageUsers(HttpSession session) {
        Long me = currentUserId(session);
        List<Message> all = messageService.list();
        Set<Long> ids = new LinkedHashSet<>();
        if (all != null && me != null) {
            for (Message m : all) {
                if (me.equals(m.getSendUserId()) && m.getRecvUserId() != null) ids.add(m.getRecvUserId());
                if (me.equals(m.getRecvUserId()) && m.getSendUserId() != null) ids.add(m.getSendUserId());
            }
        }
        List<Map<String, Object>> users = new ArrayList<>();
        for (Long id : ids) {
            User u = userService.getById(id);
            Map<String, Object> item = new HashMap<>();
            item.put("id", id);
            item.put("name", u == null ? "未知用户" : (u.getNickname() != null ? u.getNickname() : u.getUsername()));
            item.put("avatar", u == null ? null : u.getAvatar());
            users.add(item);
        }
        Map<String, Object> res = new HashMap<>();
        res.put("code", 200);
        res.put("data", users);
        return res;
    }

    /** 发送私信：当前用户 -> 指定接收人 */
    @PostMapping("/api/message/send")
    public Map<String, Object> messageSend(@RequestBody Map<String, Object> body, HttpSession session) {
        Long me = currentUserId(session);
        Long recvId = longOf(body.get("recvUserId"));
        String content = str(body.get("content"));
        if (recvId == null || content == null || content.trim().isEmpty()) {
            Map<String, Object> r = new HashMap<>();
            r.put("code", 500);
            r.put("msg", "接收人和内容不能为空");
            return r;
        }
        Message m = new Message();
        m.setSendUserId(me);
        m.setRecvUserId(recvId);
        m.setContent(content.trim());
        m.setIsRead(0);
        m.setRead(0);
        m.setCreateTime(new Date());
        messageService.add(m);
        return ok("发送成功");
    }

    @PostMapping("/api/message/read")
    public Map<String, Object> messageRead(@RequestBody Map<String, Object> body) {
        Message m = messageService.getById(longOf(body.get("id")));
        if (m != null) {
            m.setIsRead(1);
            m.setRead(1);
            messageService.update(m);
        }
        return ok("已读");
    }

    /* ==================== 订单 ==================== */

    @GetMapping("/api/order/list")
    public Map<String, Object> orderList(HttpSession session) {
        // 隐私：只返回与当前登录用户相关的订单（我是买家或卖家），
        // 避免任意用户看到别人的交易记录。
        Long me = currentUserId(session);
        List<DealRecord> records = dealRecordService.list();
        List<DealRecord> result = new ArrayList<>();
        if (records != null) {
            for (DealRecord r : records) {
                boolean mine = me != null && (me.equals(r.getBuyerId()) || me.equals(r.getSellerId()));
                if (!mine) continue;
                Goods g = goodsService.getById(r.getGoodsId());
                if (g != null) {
                    r.setGoodsName(g.getTitle());
                    r.setPrice(g.getPrice());
                }
                if (r.getBuyerId() != null) {
                    User b = userService.getById(r.getBuyerId());
                    if (b != null) r.setBuyerName(b.getNickname() != null ? b.getNickname() : b.getUsername());
                }
                if (r.getSellerId() != null) {
                    User s = userService.getById(r.getSellerId());
                    if (s != null) r.setSellerName(s.getNickname() != null ? s.getNickname() : s.getUsername());
                }
                r.setOrderNo(String.format("OD%06d", r.getId()));
                if (r.getStatus() == null) r.setStatus("已成交");
                result.add(r);
            }
        }
        Map<String, Object> res = new HashMap<>();
        res.put("code", 200);
        res.put("data", result);
        return res;
    }

    /* ==================== 求购 ==================== */

    @PostMapping("/api/demand/add")
    public Map<String, Object> demandAdd(@RequestBody Map<String, Object> body, HttpSession session) {
        Demand d = new Demand();
        d.setTitle(str(body.get("title")));
        d.setPrice(str(body.get("price")));
        d.setDesc(str(body.get("desc")));
        // 发布人：优先取请求体传入的，未传则从登录会话读取当前用户
        String publisher = str(body.get("publisher"));
        if (publisher == null || publisher.isEmpty()) {
            publisher = currentUserName(session);
        }
        d.setPublisher(publisher);
        // 记录发布人ID：前端传当前登录用户id，未传则从 session 取
        Long publisherId = longOf(body.get("publisherId"));
        if (publisherId == null) publisherId = currentUserId(session);
        d.setPublisherId(publisherId);
        demandService.add(d);
        return ok("发布求购成功");
    }

    /* ==================== 管理后台 ==================== */

    /** Admin.vue 独立审核页（返回裸数组） */
    @GetMapping("/goods/admin/list")
    public List<Goods> legacyAdminList() { return safeGoods(); }

    @PutMapping("/goods/pass/{id}")
    public Map<String, Object> legacyGoodsPass(@PathVariable Long id) {
        Goods g = goodsService.getById(id);
        if (g != null) { g.setAuditStatus(1); goodsService.update(g); }
        return ok("已通过");
    }

    @PutMapping("/goods/reject/{id}")
    public Map<String, Object> legacyGoodsReject(@PathVariable Long id) {
        Goods g = goodsService.getById(id);
        if (g != null) { g.setAuditStatus(2); goodsService.update(g); }
        return ok("已驳回");
    }

    @GetMapping("/api/admin/audit/list")
    public Map<String, Object> auditList() {
        List<Goods> pending = safeGoods().stream()
                .filter(g -> g.getAuditStatus() == null || g.getAuditStatus() == 0)
                .collect(Collectors.toList());
        Map<String, Object> res = new HashMap<>();
        res.put("code", 200);
        res.put("data", pending);
        return res;
    }

    @PutMapping("/api/admin/audit/pass")
    public Map<String, Object> auditPass(@RequestBody Map<String, Object> body, HttpSession session) {
        Goods g = goodsService.getById(longOf(body.get("id")));
        if (g != null) {
            g.setAuditStatus(1);   // 审核通过 → 上架
            g.setStatus(1);        // 在售
            g.setReason(null);
            g.setAuditUser(currentAdminName(session));
            g.setAuditTime(now());
            goodsService.update(g);
        }
        return ok("审核通过，商品已上架");
    }

    @PutMapping("/api/admin/audit/reject")
    public Map<String, Object> auditReject(@RequestBody Map<String, Object> body, HttpSession session) {
        Goods g = goodsService.getById(longOf(body.get("id")));
        if (g != null) {
            g.setAuditStatus(2);   // 驳回
            g.setStatus(0);        // 不上架
            g.setReason(str(body.get("reason")));
            g.setAuditUser(currentAdminName(session));
            g.setAuditTime(now());
            goodsService.update(g);
        }
        return ok("驳回成功");
    }

    @GetMapping("/api/admin/goods/list")
    public Map<String, Object> adminGoodsList() {
        Map<String, Object> res = new HashMap<>();
        res.put("code", 200);
        res.put("data", safeGoods()); // 后台显示全部（含待审核/已驳回/已下架）
        return res;
    }

    @PostMapping("/api/admin/goods/del")
    public Map<String, Object> adminGoodsDel(@RequestBody Map<String, Object> body) {
        goodsService.delete(longOf(body.get("id")));
        return ok("删除成功");
    }

    /** 下架违规商品：auditStatus=2、status=0，从前台移除但保留记录 */
    @PostMapping("/api/admin/goods/off")
    public Map<String, Object> adminGoodsOff(@RequestBody Map<String, Object> body) {
        Goods g = goodsService.getById(longOf(body.get("id")));
        if (g != null) {
            g.setAuditStatus(2);
            g.setStatus(0);
            g.setReason(str(body.get("reason")) != null ? str(body.get("reason")) : "管理员下架");
            goodsService.update(g);
        }
        return ok("已下架");
    }

    /** 重新上架商品 */
    @PostMapping("/api/admin/goods/on")
    public Map<String, Object> adminGoodsOn(@RequestBody Map<String, Object> body) {
        Goods g = goodsService.getById(longOf(body.get("id")));
        if (g != null) {
            g.setAuditStatus(1);
            g.setStatus(1);
            g.setReason(null);
            goodsService.update(g);
        }
        return ok("已上架");
    }

    @GetMapping("/api/admin/word/list")
    public Map<String, Object> wordList() {
        List<ForbidWord> list = forbidWordService.list();
        Map<String, Object> res = new HashMap<>();
        res.put("code", 200);
        res.put("data", list == null ? new ArrayList<>() : list);
        return res;
    }

    @PostMapping("/api/admin/word/add")
    public Map<String, Object> wordAdd(@RequestBody Map<String, Object> body) {
        ForbidWord w = new ForbidWord();
        w.setWord(str(body.get("word")));
        forbidWordService.add(w);
        return ok("添加成功");
    }

    @PostMapping("/api/admin/word/del")
    public Map<String, Object> wordDel(@RequestBody Map<String, Object> body) {
        forbidWordService.delete(longOf(body.get("id")));
        return ok("删除成功");
    }

    @GetMapping("/api/admin/stat")
    public Map<String, Object> adminStat() {
        List<Goods> goods = safeGoods();
        List<User> users = userService.list();
        List<DealRecord> deals = dealRecordService.list();
        long waitAudit = goods.stream()
                .filter(g -> g.getAuditStatus() == null || g.getAuditStatus() == 0).count();
        Map<String, Object> data = new HashMap<>();
        data.put("totalUser", users == null ? 0 : users.size());
        data.put("totalGoods", goods.size());
        data.put("totalOrder", deals == null ? 0 : deals.size());
        data.put("waitAudit", waitAudit);
        Map<String, Object> res = new HashMap<>();
        res.put("code", 200);
        res.put("data", data);
        return res;
    }

    @GetMapping("/api/admin/user/list")
    public Map<String, Object> adminUserList() {
        List<User> list = userService.list();
        Map<String, Object> res = new HashMap<>();
        res.put("code", 200);
        res.put("data", list == null ? new ArrayList<>() : list);
        return res;
    }

    @PostMapping("/api/admin/user/ban")
    public Map<String, Object> adminUserBan(@RequestBody Map<String, Object> body) {
        User u = userService.getById(longOf(body.get("id")));
        if (u != null) { u.setStatus(0); userService.update(u); }
        return ok("操作成功");
    }

    /* ==================== 以图搜图 ==================== */

    @PostMapping("/api/ai/image-search")
    public Result<Map<String, Object>> imageSearch(@RequestParam("img") MultipartFile file) {
        List<Goods> onSale = publicGoods();
        Map<String, Object> res = new HashMap<>();
        try {
            byte[] bytes = file.getBytes();
            String mime = file.getContentType() == null ? "image/jpeg" : file.getContentType();
            String dataUri = "data:" + mime + ";base64," + Base64.getEncoder().encodeToString(bytes);

            List<Map<String, Object>> content = new ArrayList<>();
            content.add(Collections.singletonMap("image", dataUri));
            content.add(Collections.singletonMap("text",
                    "识别图片中的物品，只返回物品名称和类别的简短关键词，不要解释。"));
            MultiModalMessage msg = MultiModalMessage.builder()
                    .role(Role.USER.getValue()).content(content).build();
            // 修复：原模型 qwen-vl-plus 在本业务空间不存在(model not exist)，导致每次都抛异常降级。
            // 改用与 /api/ai/recognize 一致、已验证可用的 qwen3-vl-plus。
            MultiModalConversationParam param = MultiModalConversationParam.builder()
                    .apiKey(dashscopeApiKey).model("qwen3-vl-plus")
                    .messages(Collections.singletonList(msg)).build();
            MultiModalConversationResult r = new MultiModalConversation().call(param);
            String text = r.getOutput().getChoices().get(0).getMessage().getContent().toString();

            // 按相关度打分排序，只返回命中的商品；无命中则降级返回全部在售商品
            List<Map.Entry<Goods, Integer>> scored = new ArrayList<>();
            for (Goods g : onSale) {
                int score = relevanceScore(text, g);
                if (score > 0) scored.add(new AbstractMap.SimpleEntry<>(g, score));
            }
            scored.sort((a, b) -> b.getValue().compareTo(a.getValue()));
            List<Goods> matched = new ArrayList<>();
            for (Map.Entry<Goods, Integer> e : scored) matched.add(e.getKey());

            boolean degraded = matched.isEmpty();
            res.put("data", degraded ? onSale : matched);
            res.put("keyword", extractKeyword(text));
            res.put("degraded", degraded);
            return Result.success(res);
        } catch (Exception e) {
            // AI 不可用时降级：返回全部在售商品，保证页面可用
            e.printStackTrace();
            res.put("data", onSale);
            res.put("keyword", "");
            res.put("degraded", true);
            return Result.success(res);
        }
    }

    /** 从 AI 返回内容里提取可读关键词，用于前端展示 */
    private String extractKeyword(String text) {
        if (text == null) return "";
        String s = text.replaceAll("[\\[\\]{}\"']", " ").replaceAll("\\s+", " ").trim();
        return s.length() > 120 ? s.substring(0, 120) : s;
    }

    /**
     * 以图搜图相关度评分。
     * 修复原 matches() 方向写反的缺陷：原来判断「AI 简短文本是否包含完整商品标题」，
     * 几乎不可能命中。改为把 AI 识别文本按标点/换行切成词，再统计每个商品字段命中了多少词。
     */
    private int relevanceScore(String text, Goods g) {
        if (text == null || g == null) return 0;
        List<String> tokens = tokenize(text);
        if (tokens.isEmpty()) return 0;
        String field = String.join(" ",
                nz(g.getTitle()), nz(g.getName()), nz(g.getCategory()),
                nz(g.getPublishType()), nz(g.getTags()), nz(g.getTag()),
                nz(g.getDescription()), nz(g.getDesc())).toLowerCase();
        int score = 0;
        for (String token : tokens) {
            String t = token.toLowerCase();
            if (t.length() < 2) continue;
            if (field.contains(t)) {
                score += t.length() >= 3 ? 3 : 2;
            }
        }
        return score;
    }

    /** 按非中文/字母数字的字符切词，保留中英文数字组合 */
    private List<String> tokenize(String text) {
        List<String> out = new ArrayList<>();
        String[] parts = text.split("[^\\p{L}\\p{N}]+");
        for (String p : parts) {
            String q = p.trim();
            if (q.length() >= 2) out.add(q);
        }
        return out;
    }

    private String nz(String s) { return s == null ? "" : s; }

    /* ==================== AI 智能助手 ==================== */


    @PostMapping("/api/ai/chat")
    public Map<String, Object> aiChat(@RequestBody Map<String, Object> body) {
        Map<String, Object> res = new HashMap<>();
        try {
            String systemPrompt =
                "你是「校园闲置平台」的智能小助手，名字叫小闲。你的职责是帮助校园用户解答平台使用问题。" +
                "平台功能包括：发布闲置物品（含AI识图自动填信息）、浏览和搜索商品、收藏、留言、" +
                "私信卖家（商品详情页点「私信卖家」）、求购广场发布求购、交易订单查看、" +
                "个人中心编辑资料/头像/密码、物品需管理员审核通过后才会展示在前台。" +
                "回答要求：用亲切简洁的中文，口语化、友好，控制在150字以内，" +
                "必要时用简短分点。只回答与校园闲置平台、二手交易相关的问题；" +
                "无关问题礼貌说明你是平台助手并引导回平台相关话题。";

            List<com.alibaba.dashscope.common.Message> messages = new ArrayList<>();
            com.alibaba.dashscope.common.Message sys = com.alibaba.dashscope.common.Message.builder()
                    .role(Role.SYSTEM.getValue()).content(systemPrompt).build();
            messages.add(sys);
            Object rawMsgs = body.get("messages");
            if (rawMsgs instanceof List) {
                int count = 0;
                for (Object o : (List<?>) rawMsgs) {
                    if (!(o instanceof Map) || count >= 20) break;
                    Map<?, ?> m = (Map<?, ?>) o;
                    String role = str(m.get("role"));
                    String content = str(m.get("content"));
                    if (content == null || content.trim().isEmpty()) continue;
                    // 防注入：只允许 user / assistant 两种角色
                    String safeRole = "assistant".equals(role) ? Role.ASSISTANT.getValue() : Role.USER.getValue();
                    messages.add(com.alibaba.dashscope.common.Message.builder().role(safeRole).content(content).build());
                    count++;
                }
            }
            if (messages.size() == 1) {
                res.put("code", 500);
                res.put("msg", "请输入你的问题");
                return res;
            }

            GenerationParam param = GenerationParam.builder()
                    .apiKey(dashscopeApiKey)
                    .model("qwen-plus")
                    .messages(messages)
                    .maxTokens(800)
                    .temperature(0.7f)
                    .resultFormat("text")
                    .build();
            GenerationResult result = new Generation().call(param);
            String answer = result.getOutput().getText();
            if (answer == null || answer.trim().isEmpty()) {
                answer = "抱歉，我暂时没能想好怎么回答，你可以换个说法再问我～";
            }
            res.put("code", 200);
            res.put("data", answer.trim());
        } catch (Exception e) {
            res.put("code", 500);
            res.put("msg", "AI 助手暂时开小差了，请稍后再试");
        }
        return res;
    }

    private boolean matches(String text, Goods g) {
        String t = text == null ? "" : text;
        return contains(t, g.getTitle()) || contains(t, g.getCategory())
                || contains(t, g.getPublishType()) || contains(t, g.getTags());
    }

    private boolean contains(String text, String word) {
        return word != null && !word.trim().isEmpty() && text.contains(word.trim());
    }

    /* ==================== 工具方法 ==================== */

    private List<Goods> safeGoods() {
        List<Goods> list = goodsService.list();
        return list == null ? new ArrayList<>() : list;
    }

    /** 前台可见商品：仅审核通过（auditStatus=1）的商品 */
    private List<Goods> publicGoods() {
        return safeGoods().stream().filter(this::isPublic).collect(Collectors.toList());
    }

    /** 是否对外可见：审核状态为 1 才算通过上架 */
    private boolean isPublic(Goods g) {
        return g != null && Integer.valueOf(1).equals(g.getAuditStatus());
    }

    /** 当前登录用户显示名（发布求购等场景用），取不到时用"匿名同学" */
    private String currentUserName(HttpSession session) {
        Object u = session.getAttribute("loginUser");
        if (u instanceof User) {
            User user = (User) u;
            String name = user.getNickname() != null && !user.getNickname().isEmpty()
                    ? user.getNickname() : user.getUsername();
            return name != null && !name.isEmpty() ? name : "匿名同学";
        }
        return "匿名同学";
    }

    /** 当前管理员显示名 */
    private String currentAdminName(HttpSession session) {
        Object u = session.getAttribute("loginUser");
        if (u instanceof User) {
            User user = (User) u;
            return user.getNickname() != null ? user.getNickname() : user.getUsername();
        }
        return "管理员";
    }

    private String now() {
        return new java.text.SimpleDateFormat("yyyy-MM-dd HH:mm").format(new Date());
    }

    /** 当前登录用户：只取 session。取不到返回 null（不显示任何用户数据，避免串号） */
    private Long currentUserId(HttpSession session) {
        Object u = session.getAttribute("loginUser");
        if (u instanceof User && ((User) u).getId() != null) return ((User) u).getId();
        return null;
    }

    private Map<String, Object> ok(String msg) {
        Map<String, Object> res = new HashMap<>();
        res.put("code", 200);
        res.put("msg", msg);
        return res;
    }

    private Long longOf(Object o) {
        if (o == null) return null;
        if (o instanceof Number) return ((Number) o).longValue();
        try { return Long.valueOf(o.toString()); } catch (Exception e) { return null; }
    }

    private String str(Object o) { return o == null ? null : o.toString(); }
}
